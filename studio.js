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
  const hz=k=>440*2**((k-69)/12),f=[0,1].map(()=>A.createBiquadFilter()),amp=A.createGain(),pm=A.createGain(),all=[];f[0].connect(f[1]);f[1].connect(amp);amp.connect(M.in);
  const lfo=(on,p,s)=>{if(on&&v.lfoA){const g=A.createGain();g.gain.value=v.lfoA*s;this.depth.connect(g);g.connect(p);all.push({stop:x=>setTimeout(()=>g.disconnect(),(x-A.currentTime)*1000)})}};
  const osc=(type,pw,semi,cents,level,isA)=>{const o=A.createOscillator(),g=A.createGain();if(type=='pulse')o.setPeriodicWave(pulse(.5+(pw-5)*.08));else o.type=type;
    const goal=hz(n+semi);o.frequency.setValueAtTime(v.glide&&this.last?hz(this.last+semi):goal,t);o.frequency.setTargetAtTime(goal,t,.002+v.glide*v.glide*.004);o.detune.value=cents;g.gain.value=level/25;o.connect(g);g.connect(f[0]);o.start(t);all.push(o);lfo(isA?v.lA:v.lB,o.detune,30);return o};
  const stack=v.uni?[-2,-1,0,1,2]:[0];
  for(const u of stack){const d=u*v.det*3,k=v.uni?.45:1,a=[],b=[];
    if(v.aSaw)a.push(osc('sawtooth',0,Math.round((v.aF-5)*4.8),d,v.mA*k,1));if(v.aSq)a.push(osc('pulse',v.aPW,Math.round((v.aF-5)*4.8),d,v.mA*k,1));
    const bs=Math.round((v.bF-5)*4.8),bc=d+v.bFine*4+v.det;
    if(v.bSaw)b.push(osc('sawtooth',0,bs,bc,v.mB*k));if(v.bTri)b.push(osc('triangle',0,bs,bc,v.mB*k*1.5));if(v.bSq)b.push(osc('pulse',v.bPW,bs,bc,v.mB*k));
    if(v.pmOsc){const src=A.createOscillator(),g=A.createGain();src.type='triangle';src.frequency.value=hz(n+bs);g.gain.value=v.pmOsc*(v.pmA?400:250);src.connect(g);if(v.pmA)a.forEach(o=>g.connect(o.detune));if(v.pmF)f.forEach(x=>g.connect(x.detune));src.start(t);all.push(src)}
    if(v.pmEnv&&v.pmA)a.forEach(o=>{o.detune.setTargetAtTime(d+v.pmEnv*240,t,.005+v.fa*v.fa*.01);o.detune.setTargetAtTime(d+v.pmEnv*24*v.fs,t+.02+v.fa*v.fa*.03,.03+v.fd*v.fd*.02)})}
  if(v.mN){const nb=A.createBuffer(1,A.sampleRate,A.sampleRate),x=nb.getChannelData(0);for(let j=0;j<x.length;j++)x[j]=Math.random()*2-1;const s=A.createBufferSource(),g=A.createGain();s.buffer=nb;s.loop=true;g.gain.value=v.mN/30;s.connect(g);g.connect(f[0]);s.start(t);all.push(s)}
  const cut=Math.min(16000,40*2**(v.cut*.85)*(v.kbd?2**((n-60)/24):1)),peak=Math.min(18000,cut*2**(v.amt*.5*(1+(v.pmF?v.pmEnv/10:0)))),fa=.003+v.fa*v.fa*.03,aa=.004+v.aa*v.aa*.03;
  f.forEach((x,i)=>{x.Q.value=i?v.res*1.4-3:v.res*.6-3;x.frequency.setValueAtTime(cut,t);x.frequency.linearRampToValueAtTime(peak,t+fa);x.frequency.setTargetAtTime(Math.max(30,cut+(peak-cut)*v.fs/10),t+fa,.02+v.fd*v.fd*.02);lfo(v.lF,x.detune,200)});
  amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(v.vol/10,t+aa);amp.gain.setTargetAtTime(v.vol*v.as/100,t+aa,.02+v.ad*v.ad*.02);
  this.last=n;this.notes.set(n,{all,amp,r:.02+v.ar*v.ar*.02})},
tune(){if(this.lfo){this.lfo.frequency.value=.1+this.v.lfoF**2*.15;this.depth.gain.value=1}},
off(n){const x=this.notes.get(n);if(!x)return;this.notes.delete(n);const t=A.currentTime;x.amp.gain.cancelScheduledValues(t);x.amp.gain.setTargetAtTime(0,t,x.r);x.all.forEach(o=>o.stop(t+x.r*6))}};
const p5=panel('poly5','wood','Façon Prophet-5 · 5 voix',true),preset=el('select',0,p5),draws=[];
for(const n of ['Initial',...Object.keys(PRESETS)])preset.add(new Option(n,n));
for(const[name,knobs,sw]of SECTIONS){const box=el('fieldset',0,p5);el('legend',0,box,name);
  for(const[id,label]of knobs){const l=el('label','knob',box),b=el('b',0,l);el('small',0,l,label);const show=()=>b.style.transform=`rotate(${P5.v[id]*27-135}deg)`,put=x=>{P5.v[id]=Math.max(0,Math.min(10,x));show();P5.tune()};draws.push(show);show();
    let y,s;b.onpointerdown=e=>{e.preventDefault();audio();y=e.clientY;s=P5.v[id];b.setPointerCapture(e.pointerId)};b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId))put(s+(y-e.clientY)/12)};b.onwheel=e=>{e.preventDefault();put(P5.v[id]-Math.sign(e.deltaY)*.5)}}
  for(const[id,label]of sw){const b=el('button','sw',box,label),show=()=>b.classList.toggle('on',!!P5.v[id]);draws.push(show);show();b.onclick=()=>{P5.v[id]=P5.v[id]?0:1;show()}}}
preset.onchange=()=>{Object.assign(P5.v,DEF,PRESETS[preset.value]);draws.forEach(f=>f());preset.blur()};
let target='2600';
function setTarget(t){releaseAll();target=t;if(t=='p5')$('poly5').hidden=false;say('Mon clavier joue : '+(t=='p5'?'Prophet':'2600'))}
// ---------- Boîte à rythmes façon Mini Pops 7 ----------
// 16 pas par instrument : grosse caisse, caisse claire, charleston, bloc
const R={Rock:['x.......x.x.....','....x.......x...','x.x.x.x.x.x.x.x.','................'],Disco:['x...x...x...x...','....x.......x...','..x...x...x...x.','................'],
Bossa:['x..xx..xx..xx..x','................','xxxxxxxxxxxxxxxx','x..x..x...x..x..'],Samba:['x..xx..xx..xx..x','..x..x.x..x..x.x','xxxxxxxxxxxxxxxx','x.x..x.x.x..x.x.'],
Valse:['x...........','....x...x...','....x...x...','............'],Swing:['x.....x.....x.....x.....','......x...........x.....','x.....x...x.x.....x...x.','........................'],
'Slow rock':['x...........x.x.........','......x...........x.....','x.x.x.x.x.x.x.x.x.x.x.x.','........................']};
const drum={name:'Rock',bpm:110,vol:6,on:false,step:0,next:0};let nz;
function hit(i,t){const g=A.createGain(),v=drum.vol/10*[1,.6,.25,.35][i],d=[.25,.15,.04,.06][i];g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);g.connect(M.in);let s;
  if(i==0||i==3){s=A.createOscillator();s.frequency.setValueAtTime(i?900:140,t);if(!i)s.frequency.exponentialRampToValueAtTime(45,t+d);s.connect(g)}
  else{if(!nz){nz=A.createBuffer(1,A.sampleRate,A.sampleRate);nz.getChannelData(0).forEach((_,j,a)=>a[j]=Math.random()*2-1)}s=A.createBufferSource();s.buffer=nz;const f=A.createBiquadFilter();f.type='highpass';f.frequency.value=i==1?1500:7000;s.connect(f);f.connect(g)}
  s.start(t);s.stop(t+d)}
setInterval(()=>{if(!drum.on||!A)return;const p=R[drum.name];while(drum.next<A.currentTime+.12){p.forEach((row,i)=>row[drum.step%row.length]=='x'&&hit(i,drum.next));drum.step++;drum.next+=60/drum.bpm/(p[0].length==24?6:4)}},25);
const dm=panel('drums','wood','Rythmes façon Mini Pops 7',true),tabs=el('div','tabs',dm);
for(const n in R)el('button',0,tabs,n).onclick=()=>{drum.name=n;drum.step=0;drumUI()};
const go=el('button','go',dm),slider=(txt,k,min,max)=>{const l=el('label',0,dm,txt),i=el('input',0,l);i.type='range';i.min=min;i.max=max;i.value=drum[k];i.oninput=()=>{drum[k]=+i.value};return i};
const tempo=slider('Tempo','bpm',60,200);slider('Volume','vol',0,10);
function drumUI(){for(const b of tabs.children)b.classList.toggle('on',b.textContent==drum.name);go.textContent=drum.on?'■ Stop':'▶ Départ';tempo.value=drum.bpm}
function drumRun(on){audio();if(on&&!drum.on){drum.step=0;drum.next=A.currentTime+.05}drum.on=on;drumUI()}
go.onclick=()=>{drumRun(!drum.on)};drumUI();
// ---------- Salon en ligne : chacun envoie le son réel de ses instruments aux autres (WebRTC) ----------
let peer=null,tx=null,calls=[],datas=[];
const room=panel('room','wood','Salon en ligne',false),code=el('input',0,room),join=el('button',0,room,'Rejoindre (privé)'),open_=el('button',0,room,'Salon ouvert'),pick26=el('button',0,room,'Je joue le 2600'),pickP=el('button',0,room,'Je joue le Prophet'),quit=el('button',0,room,'Quitter'),state=el('output',0,room,'Privé : même code que votre ami. Ouvert : tout le monde.');
code.placeholder='Code du salon';code.maxLength=20;pick26.onclick=()=>setTarget('2600');pickP.onclick=()=>setTarget('p5');
const status=()=>state.textContent=calls.length?'Connecté : '+(calls.length+1)+' musiciens':'En attente d’un autre musicien…';
function listen(call){const a=new Audio();a.autoplay=true;
  call.on('stream',s=>{if(!calls.includes(call)){calls.push(call);call.audio=a}a.srcObject=s;a.play().catch(()=>state.textContent='Touchez la page pour entendre les autres.');status()});
  call.on('close',()=>{calls=calls.filter(x=>x!=call);a.srcObject=null;status()})}
addEventListener('pointerdown',()=>calls.forEach(c=>c.audio.play().catch(()=>{})));
const lib=()=>window.Peer?Promise.resolve():new Promise((ok,ko)=>{const s=el('script',0,document.head);s.src=window.PEER_SRC||'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js';s.onload=ok;s.onerror=ko});
function leave(){peer&&peer.destroy();peer=null;calls.forEach(c=>c.audio.srcObject=null);calls=[];datas=[];state.textContent='Hors salon.'}
const answer=p=>p.on('call',c=>{c.answer(tx.stream);listen(c)});
async function enter(k){audio();leave();state.textContent='Connexion…';try{await lib()}catch(e){state.textContent='Pas de connexion au service en ligne.';return}
  if(!tx){tx=A.createMediaStreamDestination();M.an.connect(tx)}
  const id='xeal2600-'+k,opt=window.PEER_OPTS||{};peer=new Peer(id,opt);answer(peer);peer.on('open',status);
  // premier arrivé : il tient la liste des musiciens (4 au maximum)
  peer.on('connection',c=>{if(datas.length>=3){c.on('open',()=>c.close());return}c.on('open',()=>{c.send({ids:datas.map(d=>d.peer)});datas.push(c)});c.on('close',()=>datas=datas.filter(d=>d!=c))});
  peer.on('error',e=>{if(e.type!='unavailable-id'){state.textContent='Erreur réseau : '+e.type;return}
    peer.destroy();peer=new Peer(opt);answer(peer);peer.on('error',x=>state.textContent='Erreur réseau : '+x.type);
    peer.on('open',()=>{const c=peer.connect(id,{serialization:'json'});c.on('data',m=>{for(const other of[id,...m.ids])listen(peer.call(other,tx.stream))})})})}
join.onclick=()=>{const k=code.value.trim().toLowerCase().replace(/[^a-z0-9]/g,'');k.length<4?state.textContent='Code : au moins 4 lettres ou chiffres.':enter('p-'+k)};
open_.onclick=()=>enter('ouvert');quit.onclick=leave;
// ---------- aiguillage du clavier ----------
const local={on:noteOn,off:noteOff},mineNotes=new Map();
noteOn=n=>{mineNotes.set(n,target);target=='p5'?P5.on(n):local.on(n)};
noteOff=n=>{const i=mineNotes.get(n)||target;mineNotes.delete(n);i=='p5'?P5.off(n):local.off(n)};
const show=id=>[()=>toggle(id),()=>!$(id).hidden];
MENUS.Affichage.splice(2,0,['Prophet',...show('poly5')],['Boîte à rythmes',...show('drums')],['Salon en ligne',...show('room')]);
MENUS.Son.push(['Clavier joue le 2600',()=>setTarget('2600'),()=>target=='2600'],['Clavier joue le Prophet',()=>setTarget('p5'),()=>target=='p5']);
