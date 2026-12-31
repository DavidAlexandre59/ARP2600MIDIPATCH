// ---------- Magnétophone à bande 16 pistes + vue studio ----------
const TP={playing:false,rec:false,pos:0,start:0,max:300,bpm:()=>drum.bpm,
tr:Array.from({length:16},()=>({src:'',arm:false,m:false,s:false,vol:7,pan:5,data:null,len:0,peaks:[]}))};
(()=>{
const win=(id,cls,name)=>{const b=panel(id,cls,name,true),w=$(id),bar=el('div','ibar');w.querySelector('.title').after(bar);w.home=desk;desk.append(w);w.classList.add('inst');w.hidden=true;
  const m=el('button','mx',0,'⛶');w.querySelector('.title').lastChild.before(m);m.onclick=()=>{const on=!w.classList.contains('max');insts.forEach(x=>x.classList.remove('max'));w.classList.toggle('max',on);w.style.zIndex=++top_;fitBody(w)};insts.push(w);watch.observe(w);
  tidy.Instruments.push([name,()=>{w.hidden=!w.hidden},()=>!w.hidden]);return{b,w,bar}};
const M_=win('tape','tapew','Magnéto 16 pistes'),D=win('daw','daww','Pistes · vue studio');
const S=(t,a,p)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e};
const bar=()=>240/TP.bpm(),now=()=>TP.playing?Math.max(0,A.currentTime-TP.start):TP.pos,heard=t=>!t.m&&(t.s||!TP.tr.some(x=>x.s));
// vumètres
const vus=el('div','vus',M_.b),needles=[],leds=[];for(let i=0;i<16;i++){const s=S('svg',{viewBox:'0 0 112 70'},vus);S('rect',{width:112,height:70,rx:4,fill:'#f7e6b0'},s);
  for(let k=0;k<11;k++){const a=(-50+k*10)*Math.PI/180;S('line',{x1:56+50*Math.sin(a),y1:66-50*Math.cos(a),x2:56+57*Math.sin(a),y2:66-57*Math.cos(a),stroke:k>7?'#b00':'#222','stroke-width':1.5},s)}
  S('text',{x:56,y:56,'text-anchor':'middle','font-size':11,'font-weight':700},s).textContent='VU';S('text',{x:8,y:64,'font-size':11,'font-weight':700},s).textContent=i+1;
  needles.push(S('line',{x1:56,y1:66,x2:56,y2:14,stroke:'#111','stroke-width':2,transform:'rotate(-48 56 66)'},s));leds.push(S('circle',{cx:101,cy:60,r:5,fill:'#511'},s))}
// bobines et têtes
const deck=S('svg',{viewBox:'0 0 1000 340',class:'deck16'},M_.b),reels=[],tapes=[];
const tapeLine=S('path',{fill:'none',stroke:'#4a2614','stroke-width':7},deck);
for(const x of[170,830]){tapes.push(S('circle',{cx:x,cy:165,r:100,fill:'#4a2816'}));const g=S('g',{},deck);S('circle',{cx:x,cy:165,r:152,fill:'#c3c7cc',stroke:'#555','stroke-width':2},g);g.append(tapes.at(-1));
  for(const a of[20,140,260])S('path',{d:`M${x-22} 117L${x-68} 43A140 140 0 0 1 ${x+68} 43L${x+22} 117Z`,transform:`rotate(${a} ${x} 165)`,fill:'#141414',opacity:.8,stroke:'#ddd','stroke-width':3},g);
  S('circle',{cx:x,cy:165,r:42,fill:'#dfe2e5',stroke:'#333'},g);for(const a of[0,120,240])S('circle',{cx:x,cy:136,r:5,fill:'#333',transform:`rotate(${a} ${x} 165)`},g);S('circle',{cx:x,cy:165,r:13,fill:'#222'},g);reels.push({g,x})}
for(const x of[335,665])S('circle',{cx:x,cy:305,r:20,fill:'#d8dbde',stroke:'#444','stroke-width':3},deck);
S('rect',{x:405,y:275,width:190,height:60,rx:10,fill:'#bfc3c8',stroke:'#444'},deck);['EFF.','ENREG.','LECT.'].forEach((n,i)=>{S('rect',{x:420+i*56,y:284,width:44,height:28,rx:4,fill:'#222'},deck);S('text',{x:442+i*56,y:328,'text-anchor':'middle','font-size':10,'font-weight':700},deck).textContent=n});
S('rect',{x:385,y:20,width:230,height:62,rx:8,fill:'#0b0b0b'},deck);const counter=S('text',{x:500,y:64,'text-anchor':'middle','font-size':36,fill:'#ff4a2a','font-family':'monospace'},deck);
const tx=(y,z,s,e)=>{const t=S('text',{x:500,y,'text-anchor':'middle','font-size':z,'font-weight':700,fill:'#1a1a1a',...e},deck);t.textContent=s};tx(140,46,'JamSyn',{'font-style':'italic'});tx(166,13,'BANDE 2 POUCES · 16 PISTES');
const lampRec=S('circle',{cx:545,cy:215,r:10,fill:'#511'},deck);S('circle',{cx:455,cy:215,r:10,fill:'#2f6'},deck);tx(245,10,'SECTEUR          ENREG.',{'xml:space':'preserve'});
const trans=el('div','trans',M_.b),btn=(t,f,c)=>{const b=el('button',c,trans,t);b.onclick=()=>{audio();f()};return b};
const cmd=(c,v,remote)=>{audio();if(!remote&&c!='loc')v=now();if(remote&&(c=='play'||c=='rec')&&!TP.playing&&v!=null)TP.pos=v;TP.force=remote;if(!remote&&TP.send){TP.flush();TP.send({tp:'cmd',c,v})}c=='loc'?locate(v):c=='stop'?stop():play(c=='rec')};
btn('⏮',()=>cmd('loc',0));btn('◀◀',()=>cmd('loc',now()-bar()));btn('▶▶',()=>cmd('loc',now()+bar()));btn('■',()=>cmd('stop'));const bPlay=btn('▶',()=>cmd('play'),'pl'),bRec=btn('●',()=>cmd(TP.rec?'stop':'rec'),'rc');
// tranches et pistes
const strips=el('div','strips',M_.b),list=el('div','dlist',D.b),views=[];
const knob=(parent,t,key,label,color)=>{const l=el('label',0,parent),b=el('b',0,l);el('small',0,l,label);b.style.setProperty('--c',color);const show=()=>b.style.transform=`rotate(${t[key]*27-135}deg)`,put=v=>{t[key]=Math.max(0,Math.min(10,v));show();mix()};show();
  let y,s;b.onpointerdown=e=>{e.preventDefault();y=e.clientY;s=t[key];b.setPointerCapture(e.pointerId)};b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId))put(s+(y-e.clientY)/12)};b.onwheel=e=>{e.preventDefault();put(t[key]-Math.sign(e.deltaY)*.5)};return show};
const sources=sel=>{sel.add(new Option('Entrée',''));sel.add(new Option('Tous les instruments','*'));for(const k in BUS)sel.add(new Option(BUS[k][1],k))};
TP.tr.forEach((t,i)=>{const c=el('div','strip',strips);el('b','no',c,String(i+1));const k1=knob(c,t,'vol','NIVEAU','#d33'),k2=knob(c,t,'pan','PAN','#27c'),arm=el('button','arm',c,'ARM'),st=el('i','st',c),in1=el('select',0,c);sources(in1);
  const row=el('div','drow',list);el('b',0,row,String(i+1).padStart(2,'0'));const in2=el('select',0,row);sources(in2);const R=el('button','r',row,'R'),Mu=el('button','m',row,'M'),So=el('button','s',row,'S'),X=el('button',0,row,'✕');X.title='Effacer la piste';
  const set=v=>{if(TP.rec)return say('Arrêtez l’enregistrement d’abord');t.src=v;if(!v)t.arm=false;refresh()};in1.onchange=()=>set(in1.value);in2.onchange=()=>set(in2.value);
  const arming=()=>{audio();if(TP.rec)return say('Arrêtez l’enregistrement d’abord');if(!t.src)return say('Choisissez d’abord l’instrument de la piste '+(i+1));t.arm=!t.arm;refresh();mix()};arm.onclick=R.onclick=arming;
  Mu.onclick=()=>{t.m=!t.m;refresh();mix()};So.onclick=()=>{t.s=!t.s;refresh();mix()};
  X.onclick=()=>{if(!t.len||TP.rec)return;if(X.textContent=='✕'){X.textContent='Sûr ?';setTimeout(()=>X.textContent='✕',2500);return}X.textContent='✕';erase(i);TP.send&&TP.send({tp:'erase',i})};
  const who=el('em',0,c);views.push(()=>{who.textContent=TP.label(t);in1.value=in2.value=t.src;k1();k2();for(const b of[arm,R])b.classList.toggle('on',t.arm);Mu.classList.toggle('on',t.m);So.classList.toggle('on',t.s);st.className='st'+(t.arm?' a':t.len?' f':'')})});
TP.played=TP.played||(()=>true);TP.local=Array(16).fill(0);TP.far=TP.far||(()=>0);TP.flush=TP.flush||(()=>{});TP.hears=TP.hears||(()=>true);TP.mine=TP.mine||(()=>true);TP.label=TP.label||(()=>'');const refresh=()=>views.forEach(f=>f());
// moteur
function erase(i){const t=TP.tr[i];t.data=null;t.len=0;t.peaks=[];stopSrc(t);refresh();persist(i)}
function nodes(t){if(t.g)return;t.g=A.createGain();t.p=A.createStereoPanner();t.an=A.createAnalyser();t.an.fftSize=1024;t.g.connect(t.p);t.p.connect(t.an);t.an.connect(M.local)}
function mix(){if(!A)return;for(const t of TP.tr)if(t.g){t.g.gain.value=heard(t)?t.vol/7:0;t.p.pan.value=(t.pan-5)/5}}
function stopSrc(t){if(t.node){try{t.node.stop()}catch(e){}t.node=null}}
function stopRec(t){const n=t.proc;if(!n)return;n.port.postMessage(0)}
const peaks=(t,a,b)=>{for(let k=a>>11;k<=(b-1)>>11;k++){let m=0;for(let j=k<<11,e=Math.min(t.len,(k+1)<<11);j<e;j+=8)m=Math.max(m,Math.abs(t.data[0][j]),Math.abs(t.data[1][j]));t.peaks[k]=m}};
// l’enregistrement se fait dans le fil audio (AudioWorklet) : chaque bloc porte son numéro d’échantillon, sans trou ni recouvrement
const WORK=`registerProcessor('tape',class extends AudioWorkletProcessor{constructor(){super();this.n=0;this.l=new Float32Array(4096);this.r=new Float32Array(4096);this.on=true;this.port.onmessage=()=>{this.send();this.on=false;this.port.postMessage({end:1})}}
send(){if(this.n)this.port.postMessage({f:this.f,l:this.l.slice(0,this.n),r:this.r.slice(0,this.n)});this.n=0}
process(i){if(!this.on)return false;const c=i[0];if(!this.n)this.f=currentFrame;if(c.length){this.l.set(c[0],this.n);this.r.set(c[1]||c[0],this.n)}else{this.l.fill(0,this.n,this.n+128);this.r.fill(0,this.n,this.n+128)}this.n+=128;if(this.n>=4096)this.send();return true}})`;
let mod=null;const module=()=>mod||(mod=A.audioWorklet.addModule(URL.createObjectURL(new Blob([WORK],{type:'application/javascript'}))));
function record(t,i){const sr=A.sampleRate,p=new AudioWorkletNode(A,'tape',{channelCount:2,channelCountMode:'explicit',outputChannelCount:[2]}),mute=A.createGain();mute.gain.value=0;t.from=t.src;t.mon=A.createAnalyser();t.mon.fftSize=1024;if(TP.hears(t.src)){tap[t.src].connect(t.mon);tap[t.src].connect(p)}p.connect(mute);mute.connect(A.destination);t.proc=p;const startAt=TP.start;let first=null;
  p.port.onmessage=({data:m})=>{if(m.end){if(first!=null){const fade=Math.min(240,(t.len-first)>>1);for(const d of t.data)for(let j=0;j<fade;j++){d[first+j]*=j/fade;d[t.last-1-j]*=j/fade}}try{tap[t.from].disconnect(p);tap[t.from].disconnect(t.mon)}catch(e){}p.disconnect();t.proc=null;t.mon=null;persist(i);refresh();if(first!=null&&TP.done)TP.done(i,first,t.last);return}
    let at=m.f-Math.round(startAt*sr),l=m.l,r=m.r;if(!TP.played(t.from)){l=new Float32Array(l.length);r=new Float32Array(r.length)}if(at<0){if(at+l.length<=0)return;l=l.subarray(-at);r=r.subarray(-at);at=0}
    const end=at+l.length;if(end>TP.max*sr){stop();return}if(!t.data||end>t.data[0].length){const size=Math.max(end,(t.data?.[0].length||sr*20)*2);t.data=[0,1].map(c=>{const n=new Float32Array(size);t.data&&n.set(t.data[c]);return n})}
    if(first==null)first=at;t.data[0].set(l,at);t.data[1].set(r,at);t.last=end;t.len=Math.max(t.len,end);peaks(t,at,end)}}
const toBuffer=(ctx,t)=>{const b=ctx.createBuffer(2,t.len,A?A.sampleRate:48000);b.copyToChannel(t.data[0].subarray(0,t.len),0);b.copyToChannel(t.data[1].subarray(0,t.len),1);return b};
async function play(rec){const armed=TP.tr.filter(t=>t.arm&&t.src);if(rec&&!armed.length&&!TP.force)return say('Armez au moins une piste');if(TP.playing&&!rec)return;
  if(rec){if(!A.audioWorklet)return say('Enregistrement impossible : ouvrez le site en HTTPS');try{await module();tap['*']=tap['*']||A.createGain();for(const k in BUS)if(tap[k]){try{tap[k].disconnect(tap['*'])}catch(x){}TP.hears(k)&&tap[k].connect(tap['*'])}}catch(e){mod=null;return say('Enregistrement impossible depuis un fichier local : mettez le site en ligne')}}
  const from=now();if(TP.playing)halt(false);const busy=drum.on||LN.on||Object.values(EX).some(x=>x.playing)||loops.some(x=>x.src);
  const at=busy?nextBar():A.currentTime+.08;if(!busy)T0=at-from;TP.start=at-from;TP.playing=true;TP.rec=rec;
  TP.tr.forEach(t=>{nodes(t);if(rec&&t.arm&&t.src){if(TP.mine(t))record(t,TP.tr.indexOf(t));return}if(t.len&&from<t.len/A.sampleRate){const b=toBuffer(A,t);t.node=A.createBufferSource();t.node.buffer=b;t.node.connect(t.g);t.node.start(at,from)}});mix();state()}
function halt(disarm){const rec=TP.rec;TP.pos=now();TP.playing=TP.rec=false;TP.tr.forEach((t,i)=>{stopSrc(t);if(t.proc){stopRec(t);if(disarm)t.arm=false}});if(rec&&disarm)say('Pistes enregistrées et désarmées (protégées)');refresh();state()}
function stop(){if(TP.playing)halt(true)}
function locate(s){const was=TP.playing&&!TP.rec;if(TP.playing)halt(true);TP.pos=Math.max(0,Math.min(TP.max,s));if(was)play(false)}
const state=()=>{bPlay.classList.toggle('on',TP.playing);bRec.classList.toggle('on',TP.rec);lampRec.setAttribute('fill',TP.rec?'#f22':'#511')};
TP.api={cmd,erase,refresh,mix:()=>mix(),
  write(i,at,l,r,add){const t=TP.tr[i],end=at+l.length,sr=A.sampleRate;if(end>TP.max*sr)return;if(!t.data||end>t.data[0].length){const size=Math.max(end,(t.data?.[0].length||0)*1.5|0);t.data=[0,1].map(c=>{const n=new Float32Array(size);t.data&&n.set(t.data[c]);return n})}if(add){for(let j=0;j<l.length;j++){t.data[0][at+j]+=l[j];t.data[1][at+j]+=r[j]}}else{t.data[0].set(l,at);t.data[1].set(r,at)}t.len=Math.max(t.len,end);peaks(t,at,end)},
  saved(i){persist(i);refresh()}};
// vue studio
const cv=el('canvas',0,el('div','dlanes',D.b)),cx=cv.getContext('2d');cv.width=760;cv.height=16*30+22;const BARS=32,LC=['#4aa3ff','#ff9f43','#2ecc71','#c56bff','#ff5c6c','#ffd21f'];let scroll=0;
cv.onpointerdown=e=>{audio();const r=cv.getBoundingClientRect();if((e.clientY-r.top)/r.height*cv.height<22&&!TP.rec)cmd('loc',Math.floor(scroll+(e.clientX-r.left)/r.width*BARS)*bar())};
function draw(){const w=cv.width,pos=now(),bw=w/BARS,cur=pos/bar();if(cur<scroll||cur>scroll+BARS-1)scroll=Math.max(0,Math.floor(cur/BARS)*BARS);
  cx.fillStyle='#24262b';cx.fillRect(0,0,w,cv.height);cx.font='10px system-ui';for(let k=0;k<BARS;k++){cx.fillStyle='#3a3d44';cx.fillRect(k*bw,0,1,cv.height);cx.fillStyle='#aaa';cx.fillText(scroll+k+1,k*bw+3,14)}
  if(A)TP.tr.forEach((t,i)=>{if(!t.len)return;const y=22+i*30,px=2048/A.sampleRate/bar()*bw,x0=-scroll*bw;cx.fillStyle=t.proc?'#e22':LC[i%6];cx.globalAlpha=.28;cx.fillRect(x0,y+2,t.len/2048*px,26);cx.globalAlpha=heard(t)?1:.3;
    for(let k=Math.max(0,Math.floor(-x0/px));k<t.peaks.length&&x0+k*px<w;k++){const h=Math.min(13,(t.peaks[k]||0)*40);cx.fillRect(x0+k*px,y+15-h,Math.max(1,px),2*h+1)}cx.globalAlpha=1});
  cx.fillStyle=TP.rec?'#f33':'#fff';cx.fillRect((cur-scroll)*bw,0,2,cv.height)}
// animation : bobines, compteur, aiguilles
let ang=0,last=0,prev=0;const buf=new Float32Array(1024),lv=Array(16).fill(0);
(function anim(ts){requestAnimationFrame(anim);if(M_.w.hidden&&D.w.hidden)return;const pos=now(),dt=Math.min(.1,(ts-last)/1000||0);last=ts;ang+=(TP.playing?190*dt:0)+(!TP.playing?(pos-prev)*120:0);prev=pos;
  if(!D.w.hidden)draw();if(M_.w.hidden)return;const f=Math.min(1,pos/TP.max),rad=[135-75*f,60+75*f];
  reels.forEach((r,i)=>{r.g.setAttribute('transform',`rotate(${ang%360} ${r.x} 165)`);tapes[i].setAttribute('r',rad[i])});tapeLine.setAttribute('d',`M170 ${165+rad[0]}L335 325L405 305H595L665 325L830 ${165+rad[1]}`);
  counter.textContent=[Math.floor(pos/60),Math.floor(pos%60),Math.floor(pos*100%100)].map(n=>String(n).padStart(2,'0')).join(':');
  TP.tr.forEach((t,i)=>{let v=0;const read=an=>{an.getFloatTimeDomainData(buf);for(let j=0;j<1024;j+=2)v=Math.max(v,Math.abs(buf[j]))};
    const src=t.src=='*'?M?.an:tap[t.src];if(src){if(t.probeKey!=t.src){t.probe=A.createAnalyser();t.probe.fftSize=1024;src.connect(t.probe);t.probeKey=t.src}read(t.probe)}
    if(TP.playing&&t.node)read(t.an);if(t.mon)read(t.mon);
    TP.local[i]=v;lv[i]=Math.max(v,TP.far(i),lv[i]*.9);needles[i].setAttribute('transform',`rotate(${-48+Math.min(96,lv[i]*220)} 56 66)`);leds[i].setAttribute('fill',lv[i]>.45?'#f22':'#511')})})(0);
// sauvegarde de la bande dans le navigateur, et export du mixage
const db=new Promise(ok=>{try{const q=indexedDB.open('jamsyn-tape',1);q.onupgradeneeded=()=>q.result.createObjectStore('t');q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)}catch(e){ok(null)}});
const persist=async i=>{const d=await db;if(!d)return;const t=TP.tr[i],s=d.transaction('t','readwrite').objectStore('t');t.len?s.put({data:[t.data[0].slice(0,t.len),t.data[1].slice(0,t.len)],src:t.src},i):s.delete(i)};
db.then(d=>{if(!d)return;TP.tr.forEach((t,i)=>{const q=d.transaction('t').objectStore('t').get(i);q.onsuccess=()=>{const r=q.result;if(!r)return;t.data=Array.isArray(r.data)?r.data:[r.data,r.data.slice()];t.len=t.data[0].length;t.src=t.src||r.src;const n=t.len;for(let k=0;k<=(n-1)>>11;k++){let m=0;for(let j=k<<11;j<Math.min(n,(k+1)<<11);j+=8)m=Math.max(m,Math.abs(t.data[0][j]));t.peaks[k]=m}refresh()}})});
const conf=()=>{try{localStorage.jamsynTape=JSON.stringify(TP.tr.map(t=>[t.src,t.vol,t.pan,t.m,t.s]))}catch(e){}};
try{JSON.parse(localStorage.jamsynTape||'[]').forEach(([src,vol,pan,m,s],i)=>Object.assign(TP.tr[i],{src,vol,pan,m,s}))}catch(e){}setInterval(conf,2000);refresh();
async function exportMix(){const on=TP.tr.filter(t=>t.len&&heard(t));if(!on.length)return say('La bande est vide');const sr=A?A.sampleRate:48000,n=Math.max(...on.map(t=>t.len)),o=new OfflineAudioContext(2,n,sr);
  for(const t of on){const b=toBuffer(o,t),s=o.createBufferSource(),g=o.createGain(),p=o.createStereoPanner();s.buffer=b;g.gain.value=t.vol/7;p.pan.value=(t.pan-5)/5;s.connect(g);g.connect(p);p.connect(o.destination);s.start()}
  const r=await o.startRendering(),L=r.getChannelData(0),R=r.getChannelData(1),v=new DataView(new ArrayBuffer(44+n*4)),peak=Math.max(1,L.reduce((m,x,i)=>Math.max(m,Math.abs(x),Math.abs(R[i])),0)),str=(p,x)=>[...x].forEach((c,i)=>v.setUint8(p+i,c.charCodeAt(0)));
  str(0,'RIFF');v.setUint32(4,36+n*4,true);str(8,'WAVEfmt ');[[16,16,4],[20,1,2],[22,2,2],[24,sr,4],[28,sr*4,4],[32,4,2],[34,16,2]].forEach(([p,x,s])=>s==4?v.setUint32(p,x,true):v.setUint16(p,x,true));str(36,'data');v.setUint32(40,n*4,true);
  for(let i=0;i<n;i++){v.setInt16(44+i*4,L[i]/peak*32767,true);v.setInt16(46+i*4,R[i]/peak*32767,true)}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([v],{type:'audio/wav'}));a.download='jamsyn-mix.wav';a.click()}
for(const x of[M_,D]){el('button',0,x.bar,'Exporter le mix (.wav)').onclick=exportMix;el('button',0,x.bar,x==M_?'Voir les pistes':'Voir le magnéto').onclick=()=>{const w=x==M_?D.w:M_.w;w.hidden=false}}
})();
