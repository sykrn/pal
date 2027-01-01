// Pengenal suara di perangkat: Whisper tiny (OpenAI, MIT) lewat ONNX Runtime Web (Microsoft, MIT). Suara tidak dikirim ke mana pun.
import * as ort from './ort.mjs';
let E,D,DT,MEL,VOC,MAP;const SOT=[50258,50275,50359,50363],EOT=50257;
function mel(){const m=h=>h<1000?h/(200/3):15+Math.log(h/1000)/(Math.log(6.4)/27),v=k=>k<15?k*200/3:1000*Math.exp(Math.log(6.4)/27*(k-15)),p=[...Array(82)].map((_,i)=>v(m(8000)*i/81));
 return[...Array(80)].map((_,i)=>{const[a,b,c]=p.slice(i,i+3),w=[];for(let k=0;k<201;k++){const f=k*40,x=Math.min((f-a)/(b-a),(c-f)/(c-b));if(x>0)w.push([k,x*2/(c-a)])}return w})}
const WIN=Float64Array.from({length:400},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/400)),CS=Float64Array.from({length:400},(_,i)=>Math.cos(2*Math.PI*i/400)),SN=Float64Array.from({length:400},(_,i)=>Math.sin(2*Math.PI*i/400));
// FFT 400 = 16 x 25: cukup cepat tanpa pustaka
const A=25,B=16,tr=new Float64Array(400),ti=new Float64Array(400);
function daya(x,o,P){for(let r=0;r<A;r++){for(let k=0;k<B;k++){let a=0,b=0;for(let n=0;n<B;n++){const j=n*A+r,v=x[o+j]*WIN[j],q=(n*k*A)%400;a+=v*CS[q];b-=v*SN[q]}const q=r*k,c=CS[q],s=SN[q];tr[r*B+k]=a*c+b*s;ti[r*B+k]=b*c-a*s}}
 for(let k=0;k<201;k++){const k1=k%B,k2=(k-k1)/B;let a=0,b=0;for(let r=0;r<A;r++){const q=(r*k2*B)%400,u=tr[r*B+k1],w=ti[r*B+k1];a+=u*CS[q]+w*SN[q];b+=w*CS[q]-u*SN[q]}P[k]=a*a+b*b}}
function fitur(s,sec){const N=16000*sec,x=new Float64Array(N+400),n=Math.min(s.length,N);for(let i=0;i<n;i++)x[200+i]=s[i];for(let i=0;i<200;i++){x[i]=x[400-i];x[N+200+i]=x[N+198-i]}
 const T=sec*100,F=new Float32Array(80*T),P=new Float64Array(201);let mx=-99;for(let t=0;t<T;t++){daya(x,t*160,P);for(let i=0;i<80;i++){let e=0;for(const[k,w]of MEL[i])e+=P[k]*w;const l=Math.log10(Math.max(e,1e-10));F[i*T+t]=l;if(l>mx)mx=l}}
 for(let i=0;i<F.length;i++)F[i]=(Math.max(F[i],mx-8)+4)/4;return new ort.Tensor('float32',F,[1,80,T])}
// ubah laju sampel ke 16 kHz dengan penyaring sinc
function ke16(x,sr){if(sr===16000)return x;const r=sr/16000,n=Math.floor(x.length/r),y=new Float32Array(n),c=Math.min(1,1/r)*.94,H=Math.ceil(12/c);for(let i=0;i<n;i++){const p=i*r,a=Math.max(0,Math.ceil(p-H)),b=Math.min(x.length-1,Math.floor(p+H));let s=0,w=0;for(let j=a;j<=b;j++){const d=j-p,u=Math.PI*d*c,h=(d===0?1:Math.sin(u)/u)*(.5+.5*Math.cos(Math.PI*d/H));s+=x[j]*h;w+=h}y[i]=s/w}return y}
async function dec(T,H){const n=Math.max(...T.map(t=>t.length)),b=T.length,I=new BigInt64Array(b*n).fill(BigInt(EOT));T.forEach((t,i)=>t.forEach((v,j)=>I[i*n+j]=BigInt(v)));const[,f,d]=H.dims,h=new Float32Array(b*f*d);for(let i=0;i<b;i++)h.set(H.data,i*f*d);
 const fd={input_ids:new ort.Tensor('int64',I,[b,n]),encoder_hidden_states:new ort.Tensor('float32',h,[b,f,d]),use_cache_branch:new ort.Tensor('bool',[false],[1])};for(const k of D.inputNames)if(k.startsWith('past'))fd[k]=new ort.Tensor('float32',new Float32Array(0),[b,6,0,64]);
 const o=await D.run(fd,['logits']),L=o.logits.data,V=o.logits.dims[2];return{n,V,L}}
const lse=(L,o,V)=>{let m=-1e9,s=0;for(let i=0;i<V;i++)if(L[o+i]>m)m=L[o+i];for(let i=0;i<V;i++){const d=L[o+i]-m;if(d>-20)s+=Math.exp(d)}return m+Math.log(s)};
async function skor(list,H){const R=[];for(let q=0;q<list.length;q+=8){const T=list.slice(q,q+8).map(t=>[...SOT,...t,EOT]),{n,V,L}=await dec(T,H);T.forEach((t,i)=>{let s=0;for(let j=4;j<t.length;j++){const o=(i*n+j-1)*V;s+=L[o+t[j]]-lse(L,o,V)}R.push(s)})}return R}
const teks=ids=>new TextDecoder().decode(Uint8Array.from(ids.map(i=>VOC[i]||'').join(''),c=>MAP.get(c)??32)).trim();
async function bebas(H,mx){const t=[...SOT];let s=0,L0;for(let k=0;k<mx;k++){const{n,V,L}=await dec([t],H),o=(n-1)*V,z=lse(L,o,V);if(!k)L0=Float32Array.from({length:EOT+1},(_,i)=>L[o+i]-z);let b=0,m=-1e9;for(let i=0;i<=EOT;i++){if(!k&&(i===EOT||i===220))continue;if(L[o+i]>m){m=L[o+i];b=i}}s+=m-z;if(b===EOT)break;t.push(b);
  // tebakan yang berulang-ulang dihentikan
  const q=t.slice(4),l=q.length;if(l>=6&&[1,2,3].some(p=>q.slice(-p).join()===q.slice(-2*p,-p).join()&&q.slice(-p).join()===q.slice(-3*p,-2*p).join()))break}return{d:teks(t.slice(4)),s,L0}}
const J={
 async muat({enc,dec:dc,wasm,data}){DT=data;VOC=data.voc;MAP=new Map();let n=0;for(let b=0;b<256;b++)MAP.set(String.fromCodePoint(b>32&&b<127||b>160&&b<173||b>173?b:256+n++),b);MEL=mel();ort.env.wasm.numThreads=1;ort.env.wasm.wasmBinary=wasm;ort.env.logLevel='error';
  const o={executionProviders:['wasm'],graphOptimizationLevel:'all',logSeverityLevel:3};E=await ort.InferenceSession.create(enc,o);D=await ort.InferenceSession.create(dc,o);return 1},
 // x: suara, sec: panjang jendela, c: indeks calon yang dinilai, mx: panjang tebakan bebas
 async dengar({x,sr,sec,c,p,mx,semua}){const t0=performance.now();x=ke16(x,sr);let m=0;for(const v of x)m=Math.max(m,Math.abs(v));if(m)x=x.map(v=>v/m*.5);const o=await E.run({input_features:fitur(x,sec)}),H=o.last_hidden_state||Object.values(o)[0],t1=performance.now(),b=await bebas(H,mx),t2=performance.now(),s=Array(c.length).fill(null);
  // calon pertama adalah sasaran; calon lain yang huruf awalnya saja sudah kalah tidak perlu dihitung
  if(c.length){s[0]=(await skor([c[0]],H))[0];const adj=i=>s[i]-p[i],bt=i=>b.L0[c[i][0]]-p[i],ix=c.map((_,i)=>i).slice(1).sort((x,y)=>bt(y)-bt(x));let top=adj(0);
   for(let q=0;q<ix.length;q+=8){const g=ix.slice(q,q+8).filter(i=>semua||bt(i)>top-1);if(!g.length)break;const v=await skor(g.map(i=>c[i]),H);g.forEach((i,j)=>{s[i]=v[j];top=Math.max(top,adj(i))});if(!semua&&top-adj(0)>8)break}}return{d:b.d,s:b.s,n:s.filter(x=>x!==null).length,skor:s,ms:[t1-t0,t2-t1,performance.now()-t2].map(Math.round)}}};
let antre=Promise.resolve();onmessage=e=>{const{id,f,a}=e.data;antre=antre.then(()=>J[f](a)).then(r=>postMessage({id,r}),x=>postMessage({id,x:String(x?.message||x)}))};
