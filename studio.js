const el=(tag,cls,parent,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;parent&&parent.append(e);return e};
function panel(id,cls,title,docked){const w=el('div',cls,document.body);w.id=id;w.hidden=true;const body=el('div','body',w);makeWin(w,title,()=>w.hidden=true,docked);return body}
// ---------- Façon Prophet-5 : 5 voix, 2 VCO, filtre 4 pôles, Poly-Mod, LFO ----------
const SECTIONS=[['Poly-Mod',[['pmEnv','Env filtre',0],['pmOsc','Osc B',0]],[['pmA','Fréq A',0],['pmF','Filtre',0]]],
['LFO',[['lfoF','Fréquence',4],['lfoA','Quantité',0]],[['lA','Fréq A',1],['lB','Fréq B',1],['lF','Filtre',0]]],
['Oscillateur A',[['aF','Fréquence',5],['aPW','Largeur',5]],[['aSaw','Scie',1],['aSq','Pulse',0]]],
['Oscillateur B',[['bF','Fréquence',5],['bFine','Fin',1],['bPW','Largeur',5]],[['bSaw','Scie',1],['bTri','Triangle',0],['bSq','Pulse',0]]],
['Mixer',[['mA','Osc A',7],['mB','Osc B',6],['mN','Bruit',0]],[]],
['Filtre',[['cut','Coupure',5],['res','Résonance',2],['amt','Env',5],['fa','Attack',1],['fd','Decay',5],['fs','Sustain',5],['fr','Release',4]],[['kbd','Clavier',1]]],
['Amplificateur',[['aa','Attack',1],['ad','Decay',5],['as','Sustain',8],['ar','Release',4],['vol','Volume',6]],[]],
['Jeu',[['glide','Glide',0],['det','Désaccord',3]],[['uni','Unisson',0]]]];
const DEF={};SECTIONS.forEach(([,k,s])=>[...k,...s].forEach(([id,,v])=>DEF[id]=v));
const PRESETS={'Cuivres':{fa:4,cut:4,amt:7,aa:3},'Nappe':{aa:7,ar:8,fa:7,cut:5,lfoA:1,lfoF:5,det:5,aSaw:1},'Basse':{aF:3,bF:3,cut:3,amt:6,fd:3,fs:2,res:4,as:6,ar:2},
'Cloche Poly-Mod':{pmOsc:6,pmA:1,bF:8,mB:0,cut:8,ad:7,as:0,ar:7},'Lead unisson':{uni:1,det:6,glide:4,cut:7,res:3},'Cordes':{aa:6,ar:6,aSq:1,aPW:3,cut:6,amt:2,lA:0,lB:1,lfoA:.6}};
// Sons « façon » : réglages approchants, à partir d’artistes connus pour avoir utilisé le Prophet-5
Object.assign(PRESETS,{
'Style Jarre · nappe façon Oxygène':{aa:6,ar:8,as:9,cut:4.5,res:3,det:6,lfoA:.8,lfoF:5,lB:1,lA:0},
'Style Jarre · séquence façon Équinoxe':{aSaw:1,bSq:1,bSaw:0,cut:3,amt:6,res:5,fd:2.5,fs:1,ad:3,as:1,ar:2},
'Style Jarre · solo sifflé':{aSaw:0,bSaw:0,bTri:1,mA:0,mB:9,cut:8,glide:5,aa:2,as:9,ar:5,lfoA:.8,lfoF:6.5,lB:1,lA:0},
'Phil Collins · In the Air Tonight (nappe)':{aa:5,ar:7,as:9,cut:3.5,amt:2,fa:6,fs:7,det:2,aSq:0,mB:7},
'Kim Carnes · Bette Davis Eyes (intro)':{aSaw:0,aSq:1,aPW:2.5,bSq:1,bSaw:0,bPW:3,cut:6,amt:4,fd:4,fs:3,ad:5,as:5,ar:5,det:4},
'Japan / Sakamoto · Ghosts':{pmOsc:4,pmF:1,bF:7,mB:2,cut:6,res:4,amt:3,fd:4,fs:1,ad:6,as:0,ar:6},
'Radiohead · Everything in Its Right Place':{bSaw:0,bTri:1,aSaw:0,aSq:1,aPW:5,cut:4.5,amt:3,fd:6,fs:3,aa:0,ad:7,as:3,ar:5,det:2},
'The Cars · Let’s Go (mélodie)':{pmA:1,pmEnv:6,fa:0,fd:4,fs:2,cut:7,amt:3,res:3,as:7,ar:3},
'Talking Heads · This Must Be the Place (flûte)':{aSaw:0,bSaw:0,bTri:1,mA:0,mB:9,mN:.5,cut:5.5,amt:1,aa:3,as:9,ar:3,lfoA:.5,lfoF:6,lB:1,lA:0},
'Pink Floyd · Run Like Hell (ligne)':{aSq:1,aPW:3,cut:5,amt:6,res:5,fd:3,fs:1,ad:4,as:2,ar:2},
'Hall & Oates · I Can’t Go for That':{aSaw:0,aSq:1,aPW:4,mB:3,bSaw:0,bTri:1,cut:5,amt:2,aa:2,as:8,ar:4},
'Frankie G. T. H. · Relax (cuivres)':{aF:3,bF:3,fa:2,fd:5,fs:4,cut:4,amt:8,res:2,det:5,ar:3},
'John Carpenter · pouls sombre':{aF:3,bF:2,aSq:1,aPW:3,cut:3,amt:4,res:4,fd:3,fs:2,ad:6,as:4,ar:3},
'Vangelis · cuivres Blade Runner':{fa:6,fd:7,fs:6,cut:3.5,amt:7,res:2,aa:4,as:9,ar:8,det:6,lfoA:.4,lfoF:5.5}});
const P5={v:{...DEF},notes:new Map(),last:0,lfo:null,
on(n){audio();this.off(n);const v=this.v,t=A.currentTime;while(this.notes.size>=(v.uni?1:5))this.off(this.notes.keys().next().value);
  if(!this.lfo){this.lfo=A.createOscillator();this.lfo.type='triangle';this.lfo.start();this.depth=A.createGain();this.lfo.connect(this.depth)}
  this.tune();
  const hz=k=>440*2**((k-69)/12),f=[0,1].map(()=>A.createBiquadFilter()),amp=A.createGain(),pm=A.createGain(),all=[];f[0].connect(f[1]);f[1].connect(amp);amp.connect(M.p5);
  const live=[],lfos=[];let pmG,ng;const lfo=(id,p,s)=>{{const g=A.createGain();g.gain.value=v[id]*v.lfoA*s;lfos.push([g,id,s]);this.depth.connect(g);g.connect(p);all.push({stop:x=>setTimeout(()=>g.disconnect(),(x-A.currentTime)*1000)})}};
  const osc=(type,pw,semi,cents,level,isA)=>{const o=A.createOscillator(),g=A.createGain();if(type=='pulse')o.setPeriodicWave(pulse(.5+(pw-5)*.08));else o.type=type;
    const goal=hz(n+semi);o.frequency.setValueAtTime(v.glide&&this.last?hz(this.last+semi):goal,t);o.frequency.setTargetAtTime(goal,t,.002+v.glide*v.glide*.004);o.detune.value=cents+((v.tune??5)-5)*20;g.gain.value=level/25;o.connect(g);g.connect(f[0]);o.start(t);all.push(o);live.push({o,g,isA,pulse:type=='pulse'});lfo(isA?'lA':'lB',o.detune,30);return o};
  const stack=v.uni?[-2,-1,0,1,2]:[0];
  for(const u of stack){const d=u*v.det*3,k=v.uni?.45:1,a=[],b=[];
    const sa=Math.round((v.aF-5)*4.8),bs=Math.round((v.bF-5)*4.8)-(v.lowF?60:0),bc=d+v.bFine*4+v.det,mk=(list,sw,...p)=>{list.push(osc(...p));const l=live.at(-1);l.sw=sw;l.d=d};
    mk(a,'aSaw','sawtooth',0,sa,d,v.aSaw*v.mA*k,1);mk(a,'aSq','pulse',v.aPW,sa,d,v.aSq*v.mA*k,1);
    mk(b,'bSaw','sawtooth',0,bs,bc,v.bSaw*v.mB*k);mk(b,'bTri','triangle',0,bs,bc,v.bTri*v.mB*k*1.5);mk(b,'bSq','pulse',v.bPW,bs,bc,v.bSq*v.mB*k);
    if(v.pmOsc){const src=A.createOscillator(),g=A.createGain();src.type='triangle';src.frequency.value=hz(n+bs);g.gain.value=v.pmOsc*(v.pmA?400:250);src.connect(g);pmG=g;if(v.pmA)a.forEach(o=>g.connect(o.detune));if(v.pmF)f.forEach(x=>g.connect(x.detune));src.start(t);all.push(src)}
    if(v.pmEnv&&v.pmA)a.forEach(o=>{o.detune.setTargetAtTime(d+v.pmEnv*240,t,.005+v.fa*v.fa*.01);o.detune.setTargetAtTime(d+v.pmEnv*24*v.fs,t+.02+v.fa*v.fa*.03,.03+v.fd*v.fd*.02)})}
  {const nb=A.createBuffer(1,A.sampleRate,A.sampleRate),x=nb.getChannelData(0);for(let j=0;j<x.length;j++)x[j]=Math.random()*2-1;const s=A.createBufferSource(),g=A.createGain();s.buffer=nb;s.loop=true;g.gain.value=v.mN/30;ng=g;s.connect(g);g.connect(f[0]);s.start(t);all.push(s)}
  const cut=Math.min(16000,40*2**(v.cut*.85)*(v.kbd?2**((n-60)/24):1)),peak=Math.min(18000,cut*2**(v.amt*.5*(1+(v.pmF?v.pmEnv/10:0)))),fa=.003+v.fa*v.fa*.03,aa=.004+v.aa*v.aa*.03;
  f.forEach((x,i)=>{x.Q.value=i?v.res*1.4-3:v.res*.6-3;x.frequency.setValueAtTime(cut,t);x.frequency.linearRampToValueAtTime(peak,t+fa);x.frequency.setTargetAtTime(Math.max(30,cut+(peak-cut)*v.fs/10),t+fa,.02+v.fd*v.fd*.02);lfo('lF',x.detune,200)});
  amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(v.vol/10,t+aa);amp.gain.setTargetAtTime(v.vol*v.as/100,t+aa,.02+v.ad*v.ad*.02);
  this.last=n;this.notes.set(n,{all,amp,live,lfos,f,ng,pm:pmG,k:v.uni?.45:1,r:.02+v.ar*v.ar*.02})},
tune(){if(this.live)this.notes.forEach((x,n)=>this.live(n,x));if(this.lfo){const v=this.v;this.lfo.type=v.lsaw?'sawtooth':v.lsq?'square':'triangle';this.lfo.frequency.value=.1+this.v.lfoF**2*.15;this.depth.gain.value=1+(v.wheel||0)/5}},
off(n){const x=this.notes.get(n);if(!x)return;this.notes.delete(n);const t=A.currentTime;if(this.v.rel)x.r=Math.max(x.r,.8);x.amp.gain.cancelScheduledValues(t);x.amp.gain.setTargetAtTime(0,t,x.r);x.all.forEach(o=>o.stop(t+x.r*6))}};
const p5=panel('poly5','p5','Façon Prophet-5 · 5 voix',true),face=el('div','face',p5),draws=[];
el('img',0,face).src='prophet.jpg';
const preset=el('select',0,p5);for(const n of ['Initial',...Object.keys(PRESETS)])preset.add(new Option(n,n));
function applyP(n){Object.assign(P5.v,DEF,PRESETS[n]);preset.value=n;draws.forEach(f=>f());P5.tune()}
preset.onchange=()=>{applyP(preset.value);preset.blur();setTarget('p5');P5.on(60);setTimeout(()=>P5.off(60),700)};
const at=(e,x,y)=>{e.style.left=(x-10)/9.8+'%';e.style.top=(y-10)/2.04+'%';face.append(e);return e};
// potards posés sur la photo : [réglage, x, y]
for(const[id,x,y]of[['pmEnv',52,62],['pmOsc',98,62],['lfoA',50,113],['lfoF',101,113],['wheel',49,163],['aF',242,62],['aPW',350,62],['bF',242,113],['bFine',292,113],['bPW',422,113],['glide',240,165],['mA',443,62],['mB',489,62],['mN',535,62],['det',535,113],['cut',624,62],['res',669,62],['amt',715,62],['fa',601,111],['fd',646,111],['fs',691,111],['fr',737,111],['tune',808,60],['aa',807,111],['ad',852,111],['as',898,111],['ar',944,111],['vol',880,166]]){
  if(!(id in P5.v))P5.v[id]=DEF[id]=id=='tune'?5:0;
  const b=at(el('b','kn'),x,y);b.title=id;const show=()=>b.style.transform=`translate(-50%,-50%) rotate(${P5.v[id]*27-135}deg)`,put=v=>{P5.v[id]=Math.max(0,Math.min(10,v));show();P5.tune()};draws.push(show);show();
  let sy,sv;b.onpointerdown=e=>{e.preventDefault();audio();sy=e.clientY;sv=P5.v[id];b.setPointerCapture(e.pointerId)};b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId))put(sv+(sy-e.clientY)/12)};b.onwheel=e=>{e.preventDefault();put(P5.v[id]-Math.sign(e.deltaY)*.5)}}
// interrupteurs
for(const[id,x,y]of[['pmA',141,63],['pmPW',167,63],['pmF',193,63],['lsaw',141,115],['ltri',167,115],['lsq',193,115],['lA',88,166],['lB',115,166],['wpa',141,166],['wpb',167,166],['lF',193,166],['aSaw',285,63],['aSq',311,63],['sync',390,63],['bSaw',331,115],['bTri',357,115],['bSq',383,115],['lowF',461,115],['kbdB',488,115],['uni',288,166],['rev',584,62],['kbd',757,63],['rel',809,168]]){
  if(!(id in P5.v))P5.v[id]=DEF[id]=id=='ltri'||id=='kbdB'?1:0;
  const b=at(el('button','led'),x,y);b.title=id;const show=()=>b.classList.toggle('on',!!P5.v[id]);draws.push(show);show();
  b.onclick=()=>{const v=P5.v[id]?0:1;if(id[0]=='l'&&['lsaw','ltri','lsq'].includes(id))P5.v.lsaw=P5.v.ltri=P5.v.lsq=0;P5.v[id]=v;draws.forEach(f=>f());P5.tune()}}
// programmateur : Bank change de page, 1 à 8 rappellent les sons
let bank=0;const pnames=()=>Object.keys(PRESETS),disp=at(el('span','disp',0,'1'),500,166);
at(el('button','prog'),463,166).onclick=()=>{bank=(bank+1)%Math.ceil(pnames().length/8);disp.textContent=bank+1};
for(let i=0;i<8;i++)at(el('button','prog'),539+i*26,168).onclick=()=>{const n=pnames()[bank*8+i];if(n){applyP(n);disp.textContent=(bank+1)+''+(i+1)}};
at(el('button','prog'),331,166).onclick=()=>applyP('Initial');
let target='2600';
const assign=document.createElement('select');assign.id='assign';for(const[v,t]of[['2600','2600'],['p5','Prophet'],['ms','MS-20']])assign.add(new Option('Clavier → '+t,v));$('kbd').querySelector('.title').children[1].replaceChildren(assign);assign.onchange=()=>{setTarget(assign.value);assign.blur()};
function setTarget(t){releaseAll();target=t;$({p5:'poly5',ms:'ms20',ln:'linn','2600':'i2600'}[t]||'kbd')&&($({p5:'poly5',ms:'ms20',ln:'linn','2600':'i2600'}[t]).hidden=false);$('assign').value=t;say('Mon clavier joue : '+$('assign').selectedOptions[0].text)}
// ---------- Façon Mini Pops 7 : 10 touches × 2 (A/B) = 20 rythmes combinables, 15 sons ----------
const NA=['Waltz','Samba','Mambo','Rumba','Tango','Bossa nova','Rock 1','Rock 2','March 2/4','Swing'],
NB=['Jazz waltz','Meringue','Cha-cha','Beguine','Habanera','Slow rock','Rock 3','Rock 4','March 6/8','Latin swing'];
// sons : BD SD S2 RS HH CY C2 CB CG LB SB CL (+ QJ GU TB toujours joués). Chiffres = pas (0-15) d’une mesure
const R={Waltz:'BD 0|SD 4 8|HH 4 8',Samba:'BD 0 3 4 7 8 11 12 15|RS 2 5 9 12|HH 0 2 4 6 8 10 12 14|LB 6 14',Mambo:'BD 0 6 8 14|CB 0 4 6 10 12|CG 3 7 11 15|CL 0 6 12',
Rumba:'BD 0 3 8 11|CL 0 3 6 10 12|HH 0 2 4 6 8 10 12 14|CG 6 7 14 15',Tango:'BD 0 4 8 12|SD 0 4 8 12 14 15','Bossa nova':'BD 0 3 4 7 8 11 12 15|RS 0 3 6 10 13|HH 0 2 4 6 8 10 12 14',
'Rock 1':'BD 0 8 10|SD 4 12|HH 0 2 4 6 8 10 12 14','Rock 2':'BD 0 3 8 11|SD 4 12|HH 0 2 4 6 8 10 12 14|CY 0','March 2/4':'BD 0 8|SD 4 6 7 12|CY 0',Swing:'BD 0 8|HH 4 12|CY 0 4 7 8 12 15',
'Jazz waltz':'BD 0|CY 0 4 7 8|HH 4',Meringue:'BD 0 4 8 12|S2 2 3 6 7 10 11 14 15|CB 0 4 8 12','Cha-cha':'BD 0 8|CB 0 4 8 12|CG 6 14 15|HH 2 6 10 14',Beguine:'BD 0 6 8 12|RS 2 4 7 10 12|HH 0 4 8 12|SB 14 15',
Habanera:'BD 0 3 4 6 8 11 12 14|SD 6 14','Slow rock':'BD 0 8|SD 4 12|HH 0 1 2 4 5 6 8 9 10 12 13 14','Rock 3':'BD 0 2 7 8 10|SD 4 12 15|HH 0 2 4 6 8 10 12 14','Rock 4':'BD 0 6 8 11 14|SD 4 12|C2 0 4 8 12',
'March 6/8':'BD 0 8|SD 4 6 12 14|CY 0 8','Latin swing':'BD 0 6 8 14|CL 0 3 6 10 12|CY 0 4 7 8 12 15|CG 2 10'};
const drum={sel:['Rock 1'],bank:0,bpm:120,vol:6,bal:5,qj:0,gu:0,tb:0,on:false,step:0,next:0};let nz;
// [type, fréquence, durée, niveau] ; n = bruit filtré
const SND={BD:['s',60,.3,1],SD:['n',1800,.16,.5],S2:['n',3200,.08,.4],RS:['q',1700,.03,.3],HH:['n',8000,.04,.25],CY:['n',6000,.35,.2],C2:['n',9000,.6,.18],CB:['q',800,.12,.18],CG:['s',330,.14,.5],LB:['s',420,.09,.45],SB:['s',600,.07,.4],CL:['s',2500,.05,.35],QJ:['n',2600,.25,.3],GU:['n',4200,.09,.3],TB:['n',7500,.07,.3]};
function hit(k,t,level=1){const[type,f,d,v]=SND[k],g=A.createGain(),bal=k=='BD'?(10-drum.bal)/5:k[0]=='S'&&k!='SB'?drum.bal/5:1;g.gain.setValueAtTime(Math.max(.0002,v*level*bal*drum.vol/10),t);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(M.dr);let s;
  if(type=='n'){if(!nz){nz=A.createBuffer(1,A.sampleRate,A.sampleRate);nz.getChannelData(0).forEach((_,j,a)=>a[j]=Math.random()*2-1)}s=A.createBufferSource();s.buffer=nz;const h=A.createBiquadFilter();h.type='bandpass';h.frequency.value=f;h.Q.value=.8;s.connect(h);h.connect(g)}
  else{s=A.createOscillator();s.type=type=='q'?'square':'sine';s.frequency.setValueAtTime(f*(type=='s'?1.6:1),t);s.frequency.exponentialRampToValueAtTime(f,t+.03);s.connect(g)}
  s.start(t);s.stop(t+d)}
setInterval(()=>{if(!drum.on||!A)return;while(drum.next<A.currentTime+.12){const i=drum.step,played=new Set();
  for(const n of drum.sel){const waltz=/altz/.test(n),st=i%(waltz?12:16);for(const part of R[n].split('|')){const[k,...x]=part.split(' ');if(x.includes(''+st))played.add(k)}}
  played.forEach(k=>hit(k,drum.next));
  if(i%2==0)drum.tb&&hit('TB',drum.next,drum.tb/10);if(i%8==4)drum.qj&&hit('QJ',drum.next,drum.qj/10);if(i%4==2)drum.gu&&hit('GU',drum.next,drum.gu/10);
  lamp.classList.toggle('on',i%4==0);drum.step++;drum.next+=60/drum.bpm/4}},25);
const dm=panel('drums','mp7','Rythmes façon Mini Pops 7',true),dtop=el('div','top',dm),mkb=el('div','mkeys',dm);
const slider=(txt,k,min,max)=>{const l=el('label',0,dtop,txt),i=el('input',0,l);i.type='range';i.min=min;i.max=max;i.value=drum[k];i.setAttribute('orient','vertical');i.oninput=()=>drum[k]=+i.value;l.prepend(i)};
for(const a of[['Tempo','bpm',60,220],['Volume','vol',0,10],['Balance','bal',0,10],['Quijada','qj',0,10],['Guiro','gu',0,10],['Tambourin','tb',0,10]])slider(...a);
const ctl=el('div','ctl',dtop),lamp=el('i','lamp',ctl),ab=el('button',0,ctl),go=el('button','go',ctl);
function drumUI(){ab.textContent=drum.bank?'Rythmes B':'Rythmes A';go.textContent=drum.on?'■ Stop':'▶ Start';[...mkb.children].forEach((b,i)=>{b.children[0].textContent=NA[i];b.children[1].textContent=NB[i];b.classList.toggle('on',drum.sel.includes((drum.bank?NB:NA)[i]));b.classList.toggle('b',!!drum.bank)})}
for(let i=0;i<10;i++){const b=el('button',0,mkb);el('span',0,b);el('span',0,b);b.onclick=()=>{const n=(drum.bank?NB:NA)[i];drum.sel=drum.sel.includes(n)?drum.sel.filter(x=>x!=n):[...drum.sel,n];drumUI()}}
ab.onclick=()=>{drum.bank^=1;drum.sel=[];drumUI()};
function drumRun(on){audio();if(on&&!drum.on){drum.step=0;drum.next=A.currentTime+.05}drum.on=on;drumUI()}
go.onclick=()=>drumRun(!drum.on);drumUI();
// ---------- Salon en ligne : chacun envoie le son réel de ses instruments aux autres (WebRTC) ----------
let peer=null,tx=null,calls=[],datas=[];
const room=panel('room','wood','Salon en ligne',false),code=el('input',0,room),join=el('button',0,room,'Rejoindre (privé)'),open_=el('button',0,room,'Salon ouvert'),pick26=el('button',0,room,'Je joue le 2600'),pickP=el('button',0,room,'Je joue le Prophet'),quit=el('button',0,room,'Quitter'),state=el('output',0,room,'Privé : même code que votre ami. Ouvert : tout le monde.');
code.placeholder='Code du salon';code.maxLength=20;pick26.onclick=()=>setTarget('2600');pickP.onclick=()=>setTarget('p5');
const status=()=>state.textContent=calls.length?'Connecté : '+(calls.length+1)+' musiciens':'En attente d’un autre musicien…';
function listen(call){const a=new Audio();a.autoplay=true;
  call.on('stream',s=>{if(!call.scoped){call.scoped=1;window.RA=window.RA||A.createAnalyser();A.createMediaStreamSource(s).connect(RA)}if(!calls.includes(call)){calls.push(call);call.audio=a}a.srcObject=s;try{call.peerConnection.getReceivers().forEach(r=>{r.playoutDelayHint=0;r.jitterBufferTarget=0})}catch(e){}a.play().catch(()=>state.textContent='Touchez la page pour entendre les autres.');status()});
  call.on('close',()=>{calls=calls.filter(x=>x!=call);a.srcObject=null;status()})}
addEventListener('pointerdown',()=>calls.forEach(c=>c.audio.play().catch(()=>{})));
const lib=()=>window.Peer?Promise.resolve():new Promise((ok,ko)=>{const s=el('script',0,document.head);s.src=window.PEER_SRC||'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js';s.onload=ok;s.onerror=ko});
function leave(){peer&&peer.destroy();peer=null;calls.forEach(c=>c.audio.srcObject=null);calls=[];datas=[];state.textContent='Hors salon.'}
const answer=p=>p.on('call',c=>{c.answer(tx.stream);listen(c)});
async function enter(k){audio();leave();state.textContent='Connexion…';try{await lib()}catch(e){state.textContent='Pas de connexion au service en ligne.';return}
  if(!tx){tx=A.createMediaStreamDestination();M.an.connect(tx)}
  const id='xeal2600-'+k,opt=window.PEER_OPTS||{};peer=new Peer(id,opt);answer(peer);peer.on('open',status);
  // premier arrivé : il tient la liste des musiciens (4 au maximum)
  peer.on('connection',c=>{if(datas.length>=3){c.on('open',()=>c.close());return}hook(c);c.on('open',()=>{c.send({ids:datas.map(d=>d.peer)});datas.push(c)});c.on('close',()=>datas=datas.filter(d=>d!=c))});
  peer.on('error',e=>{if(e.type!='unavailable-id'){state.textContent='Erreur réseau : '+e.type;return}
    peer.destroy();peer=new Peer(opt);answer(peer);peer.on('connection',hook);peer.on('error',x=>state.textContent='Erreur réseau : '+x.type);
    peer.on('open',()=>{const c=peer.connect(id,{serialization:'json'});hook(c);c.on('data',m=>{if(!m.ids)return;for(const o of m.ids)hook(peer.connect(o,{serialization:'json'}));for(const other of[id,...m.ids])listen(peer.call(other,tx.stream))})})})}
join.onclick=()=>{const k=code.value.trim().toLowerCase().replace(/[^a-z0-9]/g,'');k.length<4?state.textContent='Code : au moins 4 lettres ou chiffres.':enter('p-'+k)};
open_.onclick=()=>enter('ouvert');quit.onclick=leave;
// ---------- aiguillage du clavier ----------
const local={on:noteOn,off:noteOff},mineNotes=new Map();
noteOn=n=>{mineNotes.set(n,target);target=='p5'?P5.on(n):target=='ms'?MS.on(n):target=='ln'?(audio(),LN.hit((n+96-36)%16)):local.on(n)};
noteOff=n=>{const i=mineNotes.get(n)||target;mineNotes.delete(n);i=='p5'?P5.off(n):i=='ms'?MS.off(n):i=='ln'?0:local.off(n)};
const show=id=>[()=>toggle(id),()=>!$(id).hidden];
MENUS.Affichage.splice(2,0,['Prophet',...show('poly5')],['Boîte à rythmes',...show('drums')],['Salon en ligne',...show('room')]);
MENUS.Son.push(['Clavier joue le 2600',()=>setTarget('2600'),()=>target=='2600'],['Clavier joue le Prophet',()=>setTarget('p5'),()=>target=='p5']);
// ---------- Invitation (lien + QR code) et voix ----------
const make=el('button','go',0,'Inviter un ami'),share=el('button',0,0,'Envoyer le lien'),qr=el('div','qr'),link=el('input',0),mic=el('button',0,0,'🎙 Activer le micro'),mvol=el('label',0,0,'Volume des amis'),mr=el('input',0,mvol);
room.prepend(make);room.append(mic,mvol,qr,link,share);link.readOnly=true;link.hidden=share.hidden=true;mr.type='range';mr.min=0;mr.max=10;mr.value=10;
const clean=v=>v.trim().toLowerCase().replace(/[^a-z0-9]/g,'');
function invite(k){const url=location.href.split('#')[0]+'#salon='+k,q=qrcode(0,'M');q.addData(url);q.make();qr.innerHTML=q.createImgTag(4,8);link.value=url;link.hidden=share.hidden=false}
make.onclick=()=>{const abc='abcdefghjkmnpqrstuvwxyz23456789',k=[...crypto.getRandomValues(new Uint8Array(6))].map(x=>abc[x%abc.length]).join('');code.value=k;invite(k);enter('p-'+k)};
share.onclick=async()=>{try{if(navigator.share)await navigator.share({title:'Viens jouer au synthé',url:link.value});else{await navigator.clipboard.writeText(link.value);say('Lien copié')}}catch(e){link.select()}};
join.addEventListener('click',()=>{const k=clean(code.value);if(k.length>3)invite(k)});
let micStream=null,micGain=null,micOn=false;
function ensureTx(){audio();if(!tx){tx=A.createMediaStreamDestination();M.an.connect(tx)}}
mic.onclick=async()=>{ensureTx();
  if(!micStream){try{micStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){state.textContent='Micro refusé ou absent (le site doit être en HTTPS).';return}
    micGain=A.createGain();micGain.gain.value=0;A.createMediaStreamSource(micStream).connect(micGain);micGain.connect(tx)}
  micOn=!micOn;micGain.gain.value=micOn?1:0;mic.textContent=micOn?'🔴 Micro ouvert (couper)':'🎙 Activer le micro';mic.classList.toggle('on',micOn)};
mr.oninput=()=>calls.forEach(c=>c.audio.volume=mr.value/10);
// lien d’invitation ouvert : le code est déjà rempli, il reste un bouton à toucher
function fromLink(){const m=location.hash.match(/^#salon=([a-z0-9]{4,20})$/);if(!m)return;code.value=m[1];$('room').hidden=false;join.textContent='▶ Rejoindre mon ami';join.classList.add('go');state.textContent='Invitation reçue : touchez « Rejoindre mon ami ».'}
addEventListener('hashchange',fromLink);fromLink();
MENUS.Affichage.splice(3,0,['MS-20',...show('ms20')]);MENUS.Son.push(['Clavier joue le MS-20',()=>setTarget('ms'),()=>target=='ms']);
