const P={},base={};for(const c of C)base[c[0]]=P[c[0]]=c[4];
let A,N,M,V=[],poly=1,cables=[],stack=[],age=0;
const time=v=>.002*Math.pow(5000,v/10);
const set=(p,v,t=.01)=>p.setTargetAtTime(v,A.currentTime,t);
// entrées à curseur : [source pré-câblée, destination, échelle]
const CH={m0:['sh','p1',240],m1:['env','p1',240],m2:['lfot','p1',120],m3:['sh','p2',240],m4:['env','p2',240],m5:['o1pul','p2',200],m6:['noise','p2',50],m7:['noise','p3',100],m8:['env','p3',240],m9:['o2sin','p3',200],m10:['env','p3',60],
x3:['ring','vcf',.04],v1:['o1pul','vcf',.04],v2:['o2pul','vcf',.04],v3:['o3saw','vcf',.04],no:['noise','vcf',.04],fe:['env','fc',720],x4:['o2sin','fc',240],
x7:['vcfo','vca',1/9],x8:['ring','vca',1/9],x9:['ar','gain',.05],vca:['env','gain',.125],y0:['vcfo','mix',1/9],y1:['vcao','mix',1/9],y7:['o1saw','rm1',.1],y8:['o2sin','rm2',.1]};
// entrées sans curseur : [source pré-câblée, destination, échelle]
const FX={k1:[null,'p1',1200],k2:[null,'p2',1200],k3:[null,'p3',1200],kb:[null,'fc',480],shin:['noise','shin',1],inv:[null,'inv',1],lag:[null,'lag',1]};
function pulse(d){const r=new Float32Array(64),i=new Float32Array(64);for(let n=1;n<64;n++){r[n]=2*Math.sin(2*Math.PI*n*d)/(n*Math.PI);i[n]=2*(1-Math.cos(2*Math.PI*n*d))/(n*Math.PI)}return A.createPeriodicWave(r,i)}
function audio(){
  if(A){if(A.state!='running')A.resume();return}
  try{navigator.audioSession.type='playback'}catch(e){}
  A=new(window.AudioContext||window.webkitAudioContext)();A.resume();
  const rev=A.createConvolver(),b=A.createBuffer(2,A.sampleRate*2,A.sampleRate);for(let c=0;c<2;c++){const x=b.getChannelData(c);for(let j=0;j<x.length;j++)x[j]=(Math.random()*2-1)*Math.pow(1-j/x.length,3)}rev.buffer=b;
  M={in:A.createGain(),p5:A.createGain(),dr:A.createGain(),ms:A.createGain(),pno:A.createGain(),ln:A.createGain(),vcs:A.createGain(),em:A.createGain(),mel:A.createGain(),rmi:A.createGain(),tr:A.createGain(),eko:A.createGain(),cr:A.createGain(),aks:A.createGain(),rev,comp:A.createDynamicsCompressor(),an:A.createAnalyser()};rev.connect(M.in);M.local=A.createGain();{const l=A.createDynamicsCompressor();l.threshold.value=-4;l.knee.value=4;l.ratio.value=20;l.attack.value=.003;l.release.value=.2;M.local.connect(l);l.connect(M.an)}M.comp.connect(M.an);M.an.connect(A.destination);chain();
  voices();
  const buf=new Float32Array(32);setInterval(()=>{if(!(P.z2>0&&P.z1>0))return;for(const v of V)if(A.currentTime-v.last>1/(1+P.z2*1.5)){v.last=A.currentTime;v.dst.shin.getFloatTimeDomainData(buf);set(v.src.sh.offset,buf[31]*P.z1/10,.003)}},15);
}
function makeVoice(){
  const live=[];
  const G=(v=1)=>{const g=A.createGain();g.gain.value=v;return g};
  const K=()=>{const c=A.createConstantSource();c.offset.value=0;c.start();live.push(c);return c};
  const O=(type)=>{const o=A.createOscillator();if(type)o.type=type;o.start();live.push(o);return o};
  const src={},dst={},vco=[];
  [['saw','pul'],['tri','saw','sin','pul'],['tri','saw','sin','pul']].forEach((waves,i)=>{const n=i+1,freq=K(),det=G();dst['p'+n]=det;
    const v={freq,osc:{}};for(const w of waves){const o=O({saw:'sawtooth',tri:'triangle',sin:'sine'}[w]);o.frequency.value=0;freq.connect(o.frequency);det.connect(o.detune);src['o'+n+w]=o;v.osc[w]=o}vco.push(v)});
  const nb=A.createBuffer(1,A.sampleRate,A.sampleRate),d=nb.getChannelData(0);for(let j=0;j<d.length;j++)d[j]=Math.random()*2-1;
  const noise=A.createBufferSource();noise.buffer=nb;noise.loop=true;noise.start();live.push(noise);
  const f=[0,1].map(()=>A.createBiquadFilter());dst.vcf=f[0];f[0].connect(f[1]);dst.fc=G();f.forEach(x=>dst.fc.connect(x.detune));
  const amp=G(0),mix=G(.9),wet=G(0),ring=G(0);dst.vca=amp;dst.gain=amp.gain;dst.mix=mix;dst.rm1=ring;dst.rm2=ring.gain;
  mix.connect(M.in);mix.connect(wet);wet.connect(M.rev);
  dst.inv=G(-1);dst.lag=A.createBiquadFilter();dst.lag.frequency.value=4;dst.shin=A.createAnalyser();dst.shin.fftSize=32;
  const lfo=O('triangle'),lfq=O('square'),vib=G(0);lfo.connect(vib);[1,2,3].forEach(n=>vib.connect(dst['p'+n]));
  Object.assign(src,{noise,ring,vcfo:f[1],vcao:amp,mixo:mix,env:K(),ar:K(),sh:K(),lfot:lfo,lfos:lfq,invo:dst.inv,lago:dst.lag});
  const ch={};for(const id in {...CH,...FX}){const[n,to,s]=CH[id]||FX[id],g=G(CH[id]?0:s);g.connect(dst[to]);ch[id]={g,s,from:null,normal:n}}
  N={src,dst,ch,vco,f,wet,mix,vib,lfo,lfq,live,note:48,held:null,age:0,last:0};
  for(const id in ch)wire(id);
  return N;
}
function voices(){
  while(V.length<poly)V.push(makeVoice());
  V.splice(poly).forEach(v=>{v.mix.disconnect();v.wet.disconnect();v.live.forEach(o=>o.stop())});
  V.forEach(v=>v.held=null);stack=[];update();V.forEach(release);
}
function setPoly(n){poly=n;if(A)voices()}
// branche une entrée : câble s'il y en a un, sinon pré-câblage
function wire(id){
  const c=N.ch[id],cab=cables.find(w=>w[1]==id),name=cab?cab[0]:c.normal;
  if(c.from){c.from[0].disconnect(c.from[1]);c.from=null}
  if(!name)return;
  const d=A.createDelay(.01);d.delayTime.value=0;N.src[name].connect(d);d.connect(c.g);c.from=[N.src[name],d];
}
function rewire(){if(!A)return;for(const v of V){N=v;for(const id in N.ch)wire(id)}update()}
function update(){
  if(!A)return;
  for(N of V){const note=N.note;
  N.vco.forEach((v,i)=>{const lf=P[['s270_863','s510_863','s774_863'][i]]>.5,oc=P['o'+(i+1)];
    const hz=lf?.1*Math.pow(2,oc):440*Math.pow(2,(note-69)/12+(oc-base['o'+(i+1)])*.6+(P['f'+(i+1)]-5)/60);
    set(v.freq.offset,hz,.003+(P.s265_1350<.5?P.po*P.po*.004:0));
    v.osc.pul.setPeriodicWave(pulse(.5+(P[['pw1','pw','x0'][i]]-5)*.08))});
  set(N.lfo.frequency,.2+P.ls*1.5);set(N.lfq.frequency,.2+P.ls*1.5);set(N.vib.gain,P.vd*10);
  for(const id in CH)set(N.ch[id].g.gain,P[id]*N.ch[id].s);
  const patched=cables.some(w=>w[1]=='kb');if(patched)set(N.ch.kb.g.gain,P.kb*480);
  const cut=Math.min(16000,40*Math.pow(1000,P.fc/10)*Math.pow(2,patched?0:P.kb/10*note/12)*Math.pow(2,(P.x1-5)/10));
  N.f.forEach((f,i)=>{set(f.frequency,cut);f.Q.value=P.q*(i?1.2:2)-3});
  set(N.ch.vca.g.gain,P.vca/8);set(N.wet.gain,P.rv/20);
  set(N.src.vcao.gain,P.y2/10);
}
}
function env(p,pts){p.cancelScheduledValues(A.currentTime);for(const[v,dt,tc]of pts)p.setTargetAtTime(v,A.currentTime+dt,tc)}
function start(v,n){v.note=n;v.held=n;v.age=++age;update();const a=time(P.a);env(v.src.env.offset,[[1,0,a/3],[P.su/10,a,time(P.d)/3]]);env(v.src.ar.offset,[[1,0,time(P.x5)/3]])}
function release(v){v.held=null;env(v.src.env.offset,[[0,0,time(P.r)/4]]);env(v.src.ar.offset,[[0,0,time(P.x6)/4]])}
function noteOn(n){audio();if(poly==1){stack=stack.filter(x=>x!=n);stack.push(n);start(V[0],n);return}
  start(V.find(v=>v.held==n)||[...V].sort((a,b)=>(a.held!=null)-(b.held!=null)||a.age-b.age)[0],n)}
function noteOff(n){if(!A)return;if(poly==1){stack=stack.filter(x=>x!=n);if(stack.length){V[0].note=V[0].held=stack[stack.length-1];update()}else release(V[0]);return}
  V.forEach(v=>{if(v.held==n)release(v)})}
function level(){if(!A)return 0;const d=new Float32Array(M.an.fftSize);M.an.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((s,x)=>s+x*x,0)/d.length)}
