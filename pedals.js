const g=(v=1)=>{const n=A.createGain();n.gain.value=v;return n};
const osc=(f,dest,depth)=>{const o=A.createOscillator(),d=g(depth);o.frequency.value=f;o.connect(d);dest.forEach(x=>d.connect(x));o.start();return{o,d}};
const bq=(type,f,q=.7)=>{const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b};
const shape=fn=>{const w=A.createWaveShaper(),c=new Float32Array(1024);for(let i=0;i<1024;i++)c[i]=fn(i/511.5-1);w.curve=c;return w};
function box(){const i=g(),o=g(),dry=g(),wet=g(0);i.connect(dry);dry.connect(o);wet.connect(o);return{i,o,dry,wet}}
const mix=(b,m)=>{b.wet.gain.value=m;b.dry.gain.value=1-m*.6};
function modDelay(base,depth,fbk){const b=box(),d=A.createDelay(.1),f=g(fbk);d.delayTime.value=base;b.i.connect(d);d.connect(b.wet);d.connect(f);f.connect(d);const l=osc(.5,[d.delayTime],depth);
  b.set=([r,p,m])=>{l.o.frequency.value=.05+r*.5;l.d.gain.value=depth*p/10;mix(b,m/10)};return b}
function drive(hard){const b=box(),pre=g(),w=shape(x=>hard?Math.max(-.6,Math.min(.6,x*4)):Math.tanh(x*3)),t=bq('lowpass',3000),v=g();b.dry.disconnect();b.i.connect(pre);pre.connect(w);w.connect(t);t.connect(v);v.connect(b.o);
  b.set=([d,tone,l])=>{pre.gain.value=.5+d*(hard?2:.8);t.frequency.value=400+tone*700;v.gain.value=l/10};return b}
const FX_TYPES={
phaser:{name:'Phaser « Petit Caillou »',color:'#e96b1c',knobs:[['Rate',3],['Couleur',5],['Mix',8]],make(){const b=box(),s=[1,2,3,4].map(i=>bq('allpass',300*i,.6)),f=g(0);s.reduce((a,x)=>(a.connect(x),x),b.i);s[3].connect(b.wet);s[3].connect(f);const d=A.createDelay();d.delayTime.value=.003;f.connect(d);d.connect(s[0]);const l=osc(.5,s.map(x=>x.detune),2400);b.set=([r,c,m])=>{l.o.frequency.value=.05+r*r*.08;f.gain.value=c*.07;mix(b,m/10)};return b}},
reverb:{name:'Réverb Cathédrale',color:'#2b4c7e',knobs:[['Durée',5],['Tonalité',6],['Mix',4]],make(){const b=box(),c=A.createConvolver(),t=bq('lowpass',5000);b.i.connect(c);c.connect(t);t.connect(b.wet);let last;b.set=([len,tone,m])=>{t.frequency.value=800+tone*900;mix(b,m/10);if(len==last)return;last=len;const n=Math.floor(A.sampleRate*(.3+len*.5)),buf=A.createBuffer(2,n,A.sampleRate);for(let k=0;k<2;k++){const x=buf.getChannelData(k);for(let j=0;j<n;j++)x[j]=(Math.random()*2-1)*Math.pow(1-j/n,3)}c.buffer=buf};return b}},
delay:{name:'Écho à bande',color:'#3d6b47',knobs:[['Temps',4],['Répét.',4],['Mix',4]],make(){const b=box(),d=A.createDelay(1.5),f=g(.4),t=bq('lowpass',2500);b.i.connect(d);d.connect(t);t.connect(f);f.connect(d);t.connect(b.wet);osc(.7,[d.delayTime],.0015);b.set=([x,r,m])=>{d.delayTime.setTargetAtTime(.04+x*.1,A.currentTime,.05);f.gain.value=r*.09;mix(b,m/10)};return b}},
chorus:{name:'Chorus Lagon',color:'#1aa6a0',knobs:[['Rate',2],['Depth',5],['Mix',6]],make:()=>modDelay(.022,.008,0)},
flanger:{name:'Flanger Jet',color:'#8a8f98',knobs:[['Rate',1],['Depth',7],['Mix',7]],make:()=>modDelay(.004,.0035,.6)},
drive:{name:'Overdrive Crème',color:'#d9c27a',knobs:[['Gain',4],['Tone',5],['Level',6]],make:()=>drive(false)},
fuzz:{name:'Fuzz Volcan',color:'#a3202a',knobs:[['Fuzz',7],['Tone',5],['Level',5]],make:()=>drive(true)},
trem:{name:'Trémolo Optique',color:'#6a3d9a',knobs:[['Vitesse',5],['Depth',7],['Level',7]],make(){const b=box(),v=g(),out=g();b.dry.disconnect();b.i.connect(v);v.connect(out);out.connect(b.o);const l=osc(5,[v.gain],.5);b.set=([r,d,lv])=>{l.o.frequency.value=.5+r;l.d.gain.value=d/20;v.gain.value=1-d/20;out.gain.value=lv/7};return b}},
wah:{name:'Auto-Wah Canard',color:'#e8c21a',knobs:[['Vitesse',3],['Plage',6],['Mix',8]],make(){const b=box(),f=bq('bandpass',700,6),v=g(2.5);b.i.connect(f);f.connect(v);v.connect(b.wet);const l=osc(2,[f.detune],2000);b.set=([r,p,m])=>{l.o.frequency.value=.2+r*.7;l.d.gain.value=p*360;mix(b,m/10)};return b}},
crush:{name:'Broyeur 8 bits',color:'#222831',knobs:[['Bits',5],['Tone',8],['Mix',8]],make(){const b=box(),w=A.createWaveShaper(),t=bq('lowpass',8000);b.i.connect(w);w.connect(t);t.connect(b.wet);b.set=([bits,tone,m])=>{const s=Math.max(2,Math.round(24-bits*2.2));w.curve=shape(x=>Math.round(x*s)/s).curve;t.frequency.value=500+tone*1000;mix(b,m/10)};return b}}};
let pedals=[];
// chaîne : synthé → pédales allumées, dans l'ordre d'ajout → compresseur → sortie
const BUS={'2600':['in','2600','#ffd21f'],p5:['p5','Prophet','#ff3b3b'],ms:['ms','MS-20','#c56bff'],ln:['ln','LinnDrum','#2a8cff'],drums:['dr','Mini Pops','#2ee05a']};
// chaque instrument a sa propre chaîne : instrument → ses pédales allumées → sortie
function chain(){if(!M)return;for(const p of pedals){if(!p.fx){p.fx=FX_TYPES[p.type].make();p.fx.set(p.v)}p.fx.o.disconnect()}
  for(const k in BUS){let last=M[BUS[k][0]];last.disconnect();for(const p of pedals)if(p.to==k&&p.on){last.connect(p.fx.i);last=p.fx.o}if(!tap[k]){tap[k]=A.createGain();tap[k].connect(['drums','ln','tr','eko','cr'].includes(k)?M.local:M.comp)}last.connect(tap[k])}}
function addPedal(type,v,on=false,to){const t=FX_TYPES[type];if(!t||pedals.length>=12)return;const p={type,on,to:BUS[to]?to:(typeof target!='undefined'?target:'2600'),v:v?[...v]:t.knobs.map(k=>k[1]),fx:null},el=document.createElement('div');p.el=el;pedals.push(p);
  el.className='pedal p-'+type;el.style.setProperty('--col',t.color);el.innerHTML='<div class="knobs"></div><div class="nom"></div><i class="led"></i><button class="foot" aria-label="Activer la pédale"></button>';el.querySelector('.nom').textContent=t.name;
  t.knobs.forEach(([label],i)=>{const k=document.createElement('label');k.innerHTML='<b></b><small></small>';k.children[1].textContent=label;const b=k.children[0],show=()=>b.style.transform=`rotate(${p.v[i]*27-135}deg)`,put=x=>{p.v[i]=Math.max(0,Math.min(10,x));show();p.fx&&p.fx.set(p.v)};show();
    let y,s;b.onpointerdown=e=>{e.preventDefault();y=e.clientY;s=p.v[i];b.setPointerCapture(e.pointerId)};b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId))put(s+(y-e.clientY)/12)};b.onwheel=e=>{e.preventDefault();put(p.v[i]-Math.sign(e.deltaY)*.5)};el.querySelector('.knobs').append(k)});
  const light=()=>el.classList.toggle('lit',p.on);el.querySelector('.foot').onclick=()=>{audio();p.on=!p.on;light();chain()};light();
  const sel=document.createElement('select');for(const k in BUS)sel.add(new Option('← '+BUS[k][1],k));sel.value=p.to;sel.onchange=()=>{p.to=sel.value;chain()};p.sel=sel;el.append(sel);
  makeWin(el,t.name,()=>{pedals=pedals.filter(x=>x!=p);p.fx&&p.fx.o.disconnect();el.remove();chain()},true);chain()}
const fxState=()=>pedals.map(p=>({type:p.type,to:p.to,on:p.on,v:[...p.v]}));
function fxLoad(list){for(const p of pedals){p.fx&&p.fx.o.disconnect();p.el.remove()}pedals=[];chain();for(const p of list)addPedal(p.type,p.v,p.on,p.to)}
// câbles instrument → pédale → pédale, et prise à glisser depuis le titre de chaque instrument
const WNS='http://www.w3.org/2000/svg',wires=document.createElementNS(WNS,'svg');wires.id='wires';document.body.append(wires);
const insId={ln:'linn',ms:'ms20','2600':'i2600',p5:'poly5',drums:'drums'};let pull=null;
(function draw(t){requestAnimationFrame(draw);let d='';const path=(a,b,c)=>{const sag=50+Math.sin(t/600+a[0])*4;d+=`<path stroke="${c}" d="M${a}C${a[0]},${a[1]+sag} ${b[0]},${b[1]+sag} ${b}"/><circle fill="${c}" cx="${a[0]}" cy="${a[1]}" r="5"/><circle fill="${c}" cx="${b[0]}" cy="${b[1]}" r="5"/>`};
  for(const k in BUS){const ins=document.getElementById(insId[k]);if(!ins||ins.hidden)continue;let r=ins.getBoundingClientRect(),from=[r.left+r.width/2,r.bottom-6];
    for(const p of pedals.filter(x=>x.to==k)){const q=p.el.getBoundingClientRect();path(from,[q.left+14,q.top+34],BUS[k][2]);from=[q.right-14,q.top+34]}}
  if(pull)path(pull.from,pull.to,BUS[pull.k][2]);if(wires.dataset.d!==d){wires.dataset.d=d;wires.innerHTML=d}})(0);
function jack(k){const t=document.getElementById(insId[k]).querySelector('.title'),b=document.createElement('button');b.className='out';b.textContent='◉';b.title='Tirer un câble vers une pédale';b.style.background=BUS[k][2];t.children[1].after(b);
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);const r=b.getBoundingClientRect();pull={k,from:[r.x+10,r.y+10],to:[e.clientX,e.clientY]}};
  b.onpointermove=e=>{if(pull)pull.to=[e.clientX,e.clientY]};
  b.onpointerup=e=>{if(!pull)return;const p=pedals.find(x=>x.el===document.elementFromPoint(e.clientX,e.clientY)?.closest('.pedal'));if(p){audio();p.to=k;p.sel.value=k;chain()}pull=null};b.onpointercancel=()=>pull=null}
