// ---------- VCS 3 « Putney » : façade photo, matrice 16 × 16, enveloppe trapèze, joystick ----------
function ems(x,cfg){
const w=x.w,ID=w.id,BUSKEY=x.key;w.classList.remove('wood','vcs','pro','s-vcs');
{const st=document.createElement('style');st.textContent=`#${ID}{max-width:min(620px,96vw)!important;background:#1d120a!important;border:0}
#${ID}>.body{position:static!important;transform:none!important;translate:none!important;width:100%!important;max-width:100%!important;margin:0;padding:0;display:block}
#${ID} .body svg{display:block;width:100%;height:auto;max-height:calc(86vh - 56px);margin:auto;user-select:none}#${ID} [data-h]{cursor:pointer;touch-action:none}#desk>#${ID}.inst.max{width:min(620px,96vw)!important}`;document.head.append(st)}
// potards : [nom, x, y, rayon, valeur de départ]  (coordonnées relevées sur la photo)
const KV=[['f1',104,182,23,5],['ft1',156,180,13,5],['sh1',186,144,13,5],['l1a',222,178,13,7],['l1b',274,176,13,0],
['f2',115,262,21,5.1],['ft2',165,262,13,5],['sh2',193,228,13,5],['l2a',229,259,13,0],['l2b',281,257,13,7],
['f3',126,337,21,2],['ft3',175,335,13,5],['sh3',202,304,13,5],['l3a',234,332,13,0],['l3b',282,330,13,0],
['ncol',136,401,12,5],['nlev',182,400,12,0],['in1',238,399,12,0],['in2',284,398,12,0],['of1',340,396,12,5],['of2',385,395,12,5],
['ring',341,173,14,6],['ffreq',406,171,14,6],['fres',459,169,14,4],['flev',515,167,14,6],
['att',340,255,13,2],['on',390,253,13,4],['dec',454,251,13,4],['off',506,250,13,10],
['rmix',340,330,13,3],['rlev',387,328,13,6],['trap',448,326,13,6],['sig',498,325,13,8],
['rx',411,477,12,6],['ry',349,532,12,6],['o1',343,643,21,6],['p1',399,643,16,3],['p2',470,642,16,7],['o2',529,642,21,6]];
const K=cfg.knobs||KV,DEF={jx:.5,jy:.5};for(const[k,,,,v]of KV)DEF[k]=v;
// lignes = sources 1 à 16 ; colonnes = destinations A à P
const ROWS=['Osc 1 sinus','Osc 1 dent de scie','Osc 2 carré','Osc 2 rampe','Osc 3 carré','Osc 3 rampe','Bruit','Entrée 1','Entrée 2','Filtre','Trapèze','Signal enveloppe','Anneau','Réverbération','Joystick ↔','Joystick ↕'];
const COLS=['Vu-mètre','Sortie 1','Sortie 2','Entrée enveloppe','Anneau A','Anneau B','Entrée réverb','Entrée filtre','Fréquence osc 1','Fréquence osc 2','Fréquence osc 3','Décroissance','Mélange réverb','Fréquence filtre','Niveau sortie 1','Niveau sortie 2'];
const P0=['0:3','3:3','11:1','11:2'];
x.v={...DEF};x.pins=new Set(P0);let n=null,note=48,held=false,env={stage:0,t:0};
const G=(v=1)=>{const g=A.createGain();g.gain.value=v;return g},to=(p,v)=>p.setTargetAtTime(v,A.currentTime,.015),C_=()=>{const c=A.createConstantSource();c.offset.value=0;c.start();return c};
const shape=(kind,s)=>{const re=new Float32Array(24),im=new Float32Array(24),d=(s-5)/5;for(let h=1;h<24;h++){
  if(kind=='sine')im[h]=h==1?1:Math.abs(d)*.6/(h*h)*(d>0?1:(h%2?-1:1));
  else if(kind=='saw')im[h]=(1-Math.abs(d))/h+Math.abs(d)*(h%2?(d<0?1:-1)/(h*h):0);
  else{const duty=.5+d*.45;re[h]=Math.sin(2*Math.PI*h*duty)/(h*Math.PI);im[h]=(1-Math.cos(2*Math.PI*h*duty))/(h*Math.PI)}}return A.createPeriodicWave(re,im)};
function build(){if(n)return;const src=ROWS.map(()=>G(0)),dst=COLS.map(()=>G()),osc=[[1,0],[1,1],[2,2],[2,3],[3,4],[3,5]].map(([num,row])=>{const o=A.createOscillator();o.start();o.connect(src[row]);return o});
  const noise=A.createBufferSource(),nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=nb.getChannelData(0);for(let j=0;j<d.length;j++)d[j]=Math.random()*2-1;noise.buffer=nb;noise.loop=true;noise.start();
  const ncol=A.createBiquadFilter();noise.connect(ncol);ncol.connect(src[6]);
  // enveloppe : VCA sur la colonne D, tension trapèze sur la ligne 11
  const ev=C_(),vca=G(0),sig=G();ev.connect(vca.gain);dst[3].connect(vca);vca.connect(sig);sig.connect(src[11]);ev.connect(src[10]);
  const ring=G(0);dst[4].connect(ring);dst[5].connect(ring.gain);ring.connect(src[12]);
  const rev=A.createConvolver(),ir=A.createBuffer(2,A.sampleRate*2.2,A.sampleRate);for(let c=0;c<2;c++){const y=ir.getChannelData(c);for(let j=0;j<y.length;j++)y[j]=(Math.random()*2-1)*Math.pow(1-j/y.length,3)*.3}rev.buffer=ir;const dry=G(),wet=G();dst[6].connect(dry);dst[6].connect(rev);rev.connect(wet);dry.connect(src[13]);wet.connect(src[13]);
  const f1=A.createBiquadFilter(),f2=A.createBiquadFilter(),self=A.createOscillator(),selfG=G(0);self.start();self.connect(selfG);dst[7].connect(f1);f1.connect(f2);f2.connect(src[9]);selfG.connect(src[9]);
  const sh=C_(),sv=C_();sh.connect(src[14]);sv.connect(src[15]);
  const out=[0,1].map(i=>{const tone=A.createBiquadFilter(),vol=G(0),pan=A.createStereoPanner();tone.type='highshelf';tone.frequency.value=1800;dst[1+i].connect(tone);tone.connect(vol);vol.connect(pan);pan.connect(M[BUSKEY]);return{tone,vol,pan}});
  const meter=A.createAnalyser();dst[0].connect(meter);out.forEach(o=>o.pan.connect(meter));
  // destinations de commande
  const cents=(col,params,amt)=>{const g=G(amt);dst[col].connect(g);params.forEach(p=>g.connect(p))};
  cents(8,[osc[0].detune,osc[1].detune],2400);cents(9,[osc[2].detune,osc[3].detune],2400);cents(10,[osc[4].detune,osc[5].detune],2400);cents(13,[f1.detune,f2.detune,self.detune],3600);
  cents(12,[wet.gain],1);cents(14,[out[0].vol.gain],.5);cents(15,[out[1].vol.gain],.5);
  const decay=A.createAnalyser();decay.fftSize=32;dst[11].connect(decay);
  src[11].gain.value=1;
  n={src,dst,osc,ncol,sig,ev,vca,rev,dry,wet,f1,f2,self,selfG,sh,sv,out,meter,decay,links:[],wave:[]};wire();update()}
function wire(){if(!n)return;for(const[s,d]of n.links)s.disconnect(d);n.links=[...x.pins].map(p=>{const[r,c]=p.split(':').map(Number),d=A.createDelay(.01);d.delayTime.value=0;n.src[r].connect(d);d.connect(n.dst[c]);return[n.src[r],d]})}
function update(){if(!n)return;const v=x.v,k=2**((note-48)/12),f=(a,b)=>16*2**(v[a]*.95)*2**((v[b]-5)/60);
  const fr=[f('f1','ft1')*k,f('f2','ft2')*k,.05*2**(v.f3*1.2)*2**((v.ft3-5)/60)];
  n.osc.forEach((o,i)=>{const u=i>>1;to(o.frequency,fr[u]);const kind=i==0?'sine':i==2||i==4?'sq':'saw',s=v['sh'+(u+1)];if(n.wave[i]!==s){n.wave[i]=s;o.setPeriodicWave(shape(kind,s))}});
  [['l1a',0],['l1b',1],['l2a',2],['l2b',3],['l3a',4],['l3b',5]].forEach(([id,r])=>to(n.src[r].gain,v[id]/14));
  n.ncol.type=v.ncol<5?'lowpass':'highpass';to(n.ncol.frequency,v.ncol<5?200*2**(v.ncol*1.3):20*2**((v.ncol-5)*1.6));to(n.src[6].gain,v.nlev/10);to(n.src[7].gain,v.in1/10);to(n.src[8].gain,v.in2/10);
  const cut=20*2**(v.ffreq*.95);to(n.f1.frequency,cut);to(n.f2.frequency,cut);to(n.self.frequency,cut);n.f1.Q.value=v.fres*1.6;n.f2.Q.value=v.fres*1.2;to(n.selfG.gain,Math.max(0,v.fres-7.5)/6);to(n.src[9].gain,v.flev/8);
  to(n.src[12].gain,v.ring/6);to(n.src[13].gain,v.rlev/8);to(n.dry.gain,1-v.rmix/10);to(n.wet.gain,v.rmix/10);
  to(n.src[10].gain,v.trap/10);to(n.sig.gain,v.sig/8);to(n.sh.offset,(v.jx-.5)*2*v.rx/10);to(n.sv.offset,(.5-v.jy)*2*v.ry/10);to(n.src[14].gain,1);to(n.src[15].gain,1);
  n.out.forEach((o,i)=>{to(o.vol.gain,v['o'+(i+1)]/12);to(o.tone.gain,(v['of'+(i+1)]-5)*3);o.pan.pan.value=(v['p'+(i+1)]-5)/5})}
// enveloppe trapèze : attaque, maintien, décroissance, repos (Off au maximum : pas de répétition)
const T_=a=>.004+a*a*.035,go=(v,tc)=>{const p=n.ev.offset;p.cancelScheduledValues(A.currentTime);p.setTargetAtTime(v,A.currentTime,tc)};
function trigger(){audio();build();env={stage:1,t:A.currentTime};go(1,T_(x.v.att)/3)}
setInterval(()=>{if(!n)return;const v=x.v,now=A.currentTime,dt=now-env.t,buf=new Float32Array(32);n.decay.getFloatTimeDomainData(buf);const dec=T_(Math.max(0,Math.min(10,v.dec+buf[31]*5)));
  if(env.stage==1&&dt>T_(v.att))env={stage:2,t:now};else if(env.stage==2&&!held&&dt>(v.on>=10?1e9:T_(v.on))){env={stage:3,t:now};go(0,dec/3)}
  else if(env.stage==3&&dt>dec)env={stage:4,t:now};else if((env.stage==4||env.stage==0)&&v.off<9.8&&dt>T_(v.off))trigger()},10);
function ensure(){audio();build()}
x.on=k=>{ensure();note=k;x.held.set(k,1);held=true;update();trigger()};
x.off=k=>{x.held.delete(k);if(!x.held.size){held=false;if(n&&env.stage){env={stage:3,t:A.currentTime};go(0,T_(x.v.dec)/3)}}};
if(BUSKEY=='vcs'){up3=update;pins3=()=>{wire();draw()}}x.repin=()=>{wire();draw()};
// ----- façade -----
const S=(t,a,p)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e};
x.body.textContent='';const svg=S('svg',{viewBox:cfg.view||'18 88 582 677',width:'100%'},x.body);S('image',{preserveAspectRatio:'none',...cfg.image},svg);
const marks={},tip=(e,t)=>{S('title',{},e).textContent=t};
for(const[id,cx,cy,r]of K){const g=S('g',{'data-h':id},svg);S('circle',{cx,cy,r:r+3,fill:'transparent'},g);const l=S('line',{x1:cx,y1:cy-2,x2:cx,y2:cy-r+1,stroke:'#ff4a2a','stroke-width':r>17?3:2.2,'stroke-linecap':'round'},g);marks[id]=[l,cx,cy]}
const[px,pdx,py,pdy]=cfg.matrix||[154.5,7.1,498,6.08],pinX=c=>px+c*pdx,pinY=r=>py+r*pdy,pins={};
for(let r=0;r<16;r++)for(let c=0;c<16;c++){const g=S('g',{'data-h':`p${r}:${c}`},svg);S('rect',{x:pinX(c)-pdx/2,y:pinY(r)-pdy/2,width:pdx,height:pdy,fill:'transparent'},g);tip(g,ROWS[r]+' → '+COLS[c]);
  pins[r+':'+c]=S('circle',{cx:pinX(c),cy:pinY(r),r:Math.min(pdx,pdy)*.43,fill:r<6?'#f4f4f4':r<9?'#f2c81e':r<14?'#e23a2a':'#2a9a55',stroke:'#111','stroke-width':.7},g)}
const[mx,my]=cfg.meter||[455,418],[jx0,jy0]=cfg.joy||[419,535],jr=cfg.jr||30;const needle=S('line',{x1:mx,y1:my,x2:mx,y2:my-33,stroke:'#b00','stroke-width':1.6},svg);
const stick=S('line',{x1:jx0,y1:jy0+1,x2:jx0,y2:jy0-29,stroke:'#d8d8d8','stroke-width':6,'stroke-linecap':'round','pointer-events':'none'},svg),joy=S('circle',{cx:jx0,cy:jy0,r:jr,fill:'transparent','data-h':'joy'},svg),ball=S('circle',{r:8,fill:'#1c1c1e',stroke:'#aaa','stroke-width':1.5,'pointer-events':'none'},svg);
const btn=(cx,cy,h,t)=>{const c=S('circle',{cx,cy,r:11,fill:'transparent','data-h':h},svg);tip(c,t);return c},att=(cfg.buttons||[[474,532],[366,221]]).map((p,i)=>btn(...p,'trig'+i,'Attack'));
const lamp=S('circle',{cx:(cfg.lamp||[481,478])[0],cy:(cfg.lamp||[481,478])[1],r:6,fill:'transparent','pointer-events':'none'},svg),help=S('text',{x:(cfg.help||[309,755])[0],y:(cfg.help||[309,755])[1],'text-anchor':'middle','font-size':11,fill:'#fff','font-family':'Arial'},svg);
function draw(){for(const id in marks){const[l,cx,cy]=marks[id];l.setAttribute('transform',`rotate(${x.v[id]*27-135} ${cx} ${cy})`)}for(const k in pins)pins[k].setAttribute('opacity',x.pins.has(k)?1:0);
  const bx=jx0+(x.v.jx-.5)*44,by=jy0-29+(x.v.jy-.5)*44;stick.setAttribute('x2',bx);stick.setAttribute('y2',by);ball.setAttribute('cx',bx);ball.setAttribute('cy',by)}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let drag=null;const set=(id,v)=>{x.v[id]=clamp(v,0,10);update();draw();help.textContent=id+' : '+x.v[id].toFixed(1)};
const move=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());x.v.jx=clamp((p.x-jx0)/(jr*1.7)+.5,0,1);x.v.jy=clamp((p.y-jy0)/(jr*1.7)+.5,0,1);update();draw()};
svg.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-h]')?.dataset.h;if(!h)return;e.preventDefault();ensure();if(target!=BUSKEY)setTarget(BUSKEY);
  if(h.startsWith('trig'))return trigger();if(h[0]=='p'&&h.includes(':')){const k=h.slice(1);x.pins.has(k)?x.pins.delete(k):x.pins.add(k);const[r,c]=k.split(':');help.textContent=ROWS[r]+' → '+COLS[c]+(x.pins.has(k)?'':' (retirée)');wire();draw();return}
  drag={h,y:e.clientY,v:x.v[h]};svg.setPointerCapture(e.pointerId);if(h=='joy')move(e)});
svg.addEventListener('pointermove',e=>{if(drag)drag.h=='joy'?move(e):set(drag.h,drag.v+(drag.y-e.clientY)/12)});for(const t of['pointerup','pointercancel'])svg.addEventListener(t,()=>drag=null);
svg.addEventListener('wheel',e=>{const h=e.target.closest('[data-h]')?.dataset.h;if(h&&marks[h]){e.preventDefault();set(h,x.v[h]-Math.sign(e.deltaY)*.5)}},{passive:false});
x.set=p=>{Object.assign(x.v,DEF,p);update();draw()};x.draws=x.draws||[];x.draws.length=0;x.draws.push(draw);
// sons de départ
const PRE={'Initial':[{},P0],'Bourdon (tient seul)':[{f1:4,f2:4.02,off:0,on:8,att:6,dec:6,rmix:6},['0:1','3:2','1:6','13:2']],'Style Jarre · vents':[{nlev:8,ffreq:6,fres:7,f3:2.5,off:0,att:6,on:5,dec:7,rmix:7,l3a:6},['6:7','9:3','11:6','13:1','13:2','4:13']],
'Style Pink Floyd · On the Run':[{f3:8,l3a:8,ffreq:5,fres:8},['0:7','3:7','4:13','9:3','11:1','11:2']],'Style Doctor Who · soucoupe':[{f3:6,l3a:8,rmix:7},['0:4','3:5','4:8','12:3','11:6','13:1','13:2']],'Cloche en anneau':[{att:0,on:0,dec:7,f2:7.3,rmix:5},['0:4','3:5','12:3','11:6','13:1','13:2']],'Stick · hauteur et filtre':[{},['0:3','3:3','11:1','11:2','14:8','14:9','15:13']]};
x.preset.textContent='';for(const k in PRE)x.preset.add(new Option(k,k));x.apply=k=>{const[v,p]=PRE[k]||PRE.Initial;x.preset.value=k;x.pins=new Set(p);x.set(v);wire();draw()};x.preset.onchange=()=>{x.apply(x.preset.value);x.preset.blur()};
try{const s=JSON.parse(localStorage['jamsyn'+ID]||'null');if(s){x.pins=new Set(s.p);Object.assign(x.v,s.v);x.w.hidden=s.h}}catch(e){}
setInterval(()=>{try{localStorage['jamsyn'+ID]=JSON.stringify({v:x.v,p:[...x.pins],h:w.hidden})}catch(e){}},1500);
setInterval(()=>{if(w.hidden)return;draw();let p=0;if(n){const b=new Float32Array(256);n.meter.getFloatTimeDomainData(b);for(const s of b)p=Math.max(p,Math.abs(s))}needle.setAttribute('transform',`rotate(${-42+Math.min(84,p*200)} ${mx} ${my})`);lamp.setAttribute('fill',n?'#ff3020':'transparent')},80);
cfg.extra&&cfg.extra(x,svg,S,trigger);draw();fitBody(w);
}

{const x=EX.vcs;x.w.classList.remove('wood','vcs','pro','s-vcs');ems(x,{image:{href:'vcs.jpg',x:18,y:88,width:582,height:677}})}
// ===== Synthi AKS : même moteur que le VCS 3, dans sa valise, façade seule =====
{const x=addInst('aks','synthi','EMS Synthi AKS (façon)','#3aa0ff','aks');
const knobs=[['ffreq',347,155,15,6],['fres',398,155,15,4],['flev',450,155,15,6],['ring',510,155,15,6],['att',369,216,15,2],['on',429,216,15,4],['dec',488,216,15,4],['off',548,216,15,10],['trap',606,216,15,6],['sig',667,216,15,8],
['f1',130,211,22,5],['sh1',189,216,14,5],['l1a',250,216,14,7],['l1b',311,216,14,0],['f2',125,276,22,5.1],['sh2',185,279,14,5],['l2a',247,279,14,0],['l2b',309,279,14,7],['f3',119,343,22,2],['sh3',184,344,14,5],['l3a',246,346,14,0],['l3b',309,346,14,0],
['ncol',118,413,15,5],['nlev',183,413,15,0],['of1',245,413,15,5],['of2',308,413,15,5],['o1',114,486,15,6],['p1',179,486,15,3],['p2',242,486,15,7],['o2',308,486,15,6],['rmix',610,282,15,3],['rlev',672,282,15,6],['in1',615,344,15,0],['in2',679,344,15,0],['rx',607,409,15,6],['ry',687,409,15,6]];
ems(x,{knobs,view:'90 28 622 532',image:{href:'aks.jpg',x:90,y:28,width:622,height:532},matrix:[417,9.13,303,8.66],meter:[236,176],joy:[647,477],jr:34,buttons:[[708,470]],lamp:[398,192],help:[400,552]});
}
