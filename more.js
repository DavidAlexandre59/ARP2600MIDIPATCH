// ---------- Nouvelles machines, looper et bureau partagé ----------
const EX={},tap={};let lastInst='2600';
const noiseBuf=()=>{const b=A.createBuffer(1,A.sampleRate*2,A.sampleRate);b.getChannelData(0).forEach((_,j,a)=>a[j]=Math.random()*2-1);return b};
function addInst(key,id,name,color,cls){const body=panel(id,cls,name,true),w=$(id),bar=el('div','ibar');w.querySelector('.title').after(bar);
  INST[key]=[id,name];BUS[key]=[key,name,color];insId[key]=id;w.home=desk;desk.append(w);w.classList.add('inst');w.hidden=true;
  const m=el('button','mx',0,'⛶');w.querySelector('.title').lastChild.before(m);m.onclick=()=>{const on=!w.classList.contains('max');insts.forEach(x=>x.classList.remove('max'));w.classList.toggle('max',on);w.style.zIndex=++top_;fitBody(w)};
  const sw=el('select',0,bar);for(const s of document.querySelectorAll('.ibar select:first-child'))s!=sw&&s.add(new Option('Instrument : '+name,key));
  for(const[k,[,n]]of Object.entries(INST))sw.add(new Option('Instrument : '+n,k));sw.value=key;sw.onchange=()=>{const to=sw.value,n=$(INST[to][0]);sw.value=key;sw.blur();w.hidden=true;n.hidden=false;if(to!='dr')setTarget(to)};
  const preset=el('select',0,bar),midiSel=el('select',0,bar);midiSel.add(new Option('MIDI auto',0));for(let i=1;i<17;i++)midiSel.add(new Option('Canal '+i,i));
  bars[key]={bar,who:el('span','who',bar)};insts.push(w);watch.observe(w);jack(key);
  w.addEventListener('pointerdown',()=>{lastInst=key;if(EX[key].on&&target!=key)setTarget(key)},true);
  tidy.Instruments.push([name,()=>{w.hidden=!w.hidden},()=>!w.hidden]);assign.add(new Option('Clavier → '+name,key));instIn.add(new Option(name,key));
  return EX[key]={key,body,w,preset,midiSel,held:new Map()}}
function presets(x,list,apply){for(const n in list)x.preset.add(new Option(n,n));x.apply=n=>{x.preset.value=n;apply(list[n])};x.preset.onchange=()=>{x.apply(x.preset.value);x.preset.blur()}}
// potards : toute valeur est appliquée en direct
function knobs(x,groups,def,change){x.v={};x.draws=[];for(const[title,list]of groups){const box=el('fieldset',0,x.body);el('legend',0,box,title);
  for(const[id,label]of list){const l=el('label','knob',box),b=el('b',0,l);el('small',0,l,label);x.v[id]=def[id]??0;
    const show=()=>b.style.transform=`rotate(${x.v[id]*27-135}deg)`,put=y=>{x.v[id]=Math.max(0,Math.min(10,y));show();change&&change()};x.draws.push(show);show();
    let sy,sv;b.onpointerdown=e=>{e.preventDefault();audio();sy=e.clientY;sv=x.v[id];b.setPointerCapture(e.pointerId)};b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId))put(sv+(sy-e.clientY)/12)};b.onwheel=e=>{e.preventDefault();put(x.v[id]-Math.sign(e.deltaY)*.5)}}}
  x.set=p=>{Object.assign(x.v,def,p);x.draws.forEach(f=>f());change&&change()}}
const hz=n=>440*2**((n-69)/12),glide=(p,v)=>p.setTargetAtTime(v,A.currentTime,.015),G=(v=1)=>{const g=A.createGain();g.gain.value=v;return g},mko=(type,f)=>{const o=A.createOscillator();o.type=type;o.frequency.value=f;o.start();return o};

// EMS VCS 3 (inspiré) : 3 oscillateurs, bruit, modulation en anneau, filtre, matrice à fiches, joystick
const vcs=addInst('vcs','vcs3','VCS 3 (façon)','#4dd0a0','wood vcs'),SRC=['Osc 1','Osc 2','Osc 3','Bruit','Env'],DST=['Sortie','Filtre','Anneau','Hauteur','Coupure'];
let n3=null,note3=48;vcs.pins=new Set(['0:1','1:1']);vcs.jx=.5;vcs.jy=.5;
knobs(vcs,[['Oscillateurs',[['f1','Freq 1'],['f2','Freq 2'],['f3','Freq 3']]],['Filtre',[['cut','Coupure'],['res','Réponse'],['noise','Bruit']]],['Enveloppe',[['att','Attack'],['dec','Decay'],['trap','Trapèze']]],['Sortie',[['vol','Niveau'],['rev','Réverb']]]],{f1:5,f2:5.1,f3:2,cut:5,res:4,noise:5,att:2,dec:4,trap:0,vol:6,rev:3},()=>up3());
const mat=el('div','matrix',vcs.body);el('span',0,mat);DST.forEach(d=>el('small',0,mat,d));SRC.forEach((s,i)=>{el('small',0,mat,s);DST.forEach((d,j)=>{const b=el('button',0,mat);b.dataset.p=i+':'+j;b.onclick=()=>{const p=b.dataset.p;vcs.pins.has(p)?vcs.pins.delete(p):vcs.pins.add(p);pins3()}})});
const joy=el('div','joy',vcs.body),dot=el('i',0,joy);joy.onpointerdown=joy.onpointermove=e=>{if(e.type=='pointerdown')joy.setPointerCapture(e.pointerId);if(!joy.hasPointerCapture(e.pointerId))return;const r=joy.getBoundingClientRect(),k=v=>Math.max(0,Math.min(1,v));vcs.jx=k((e.clientX-r.left)/r.width);vcs.jy=k((e.clientY-r.top)/r.height);dot.style.cssText=`left:${vcs.jx*100}%;top:${vcs.jy*100}%`;up3()};
function build3(){if(n3)return;const nz=A.createBufferSource();nz.buffer=noiseBuf();nz.loop=true;nz.start();
  const n={o:[mko('sine',200),mko('sawtooth',200),mko('triangle',5)],nz:G(),env:A.createConstantSource(),f:A.createBiquadFilter(),ring:G(0),vca:G(0),vol:G(),rev:G(0),dst:[G(),null,G(),G(600),G(2400)],links:[]};n.env.offset.value=0;n.env.start();nz.connect(n.nz);
  n.dst[1]=n.f;n.src=[...n.o,n.nz,n.env];n.o[0].connect(n.ring.gain);n.dst[2].connect(n.ring);n.ring.connect(n.f);n.f.connect(n.vca);n.dst[0].connect(n.vca);n.env.connect(n.vca.gain);n.vca.connect(n.vol);n.vol.connect(M.vcs);n.vol.connect(n.rev);n.rev.connect(M.rev);
  n.o.forEach(o=>n.dst[3].connect(o.detune));n.dst[4].connect(n.f.detune);n3=n;pins3();up3()}
function pins3(){for(const b of mat.querySelectorAll('button'))b.classList.toggle('on',vcs.pins.has(b.dataset.p));if(!n3)return;for(const[s,d]of n3.links)s.disconnect(d);
  n3.links=[...vcs.pins].map(p=>{const[i,j]=p.split(':').map(Number),d=A.createDelay(.01);d.delayTime.value=0;n3.src[i].connect(d);d.connect(n3.dst[j]);return[n3.src[i],d]})}
function up3(){if(!n3)return;const v=vcs.v,k=2**((note3-48)/12);glide(n3.o[0].frequency,30*2**(v.f1*.6)*k);glide(n3.o[1].frequency,30*2**(v.f2*.6)*k);glide(n3.o[2].frequency,.1*2**(v.f3*1.1));
  glide(n3.f.frequency,40*2**(v.cut*.85)*2**((.5-vcs.jy)*4));n3.f.Q.value=v.res*2.5;glide(n3.o[0].detune,(vcs.jx-.5)*2400);glide(n3.nz.gain,v.noise/20);glide(n3.vol.gain,v.vol/14);glide(n3.rev.gain,v.rev/15)}
vcs.on=n=>{audio();build3();note3=n;vcs.held.set(n,1);up3();const t=A.currentTime,p=n3.env.offset,a=.005+vcs.v.att**2*.04;p.cancelScheduledValues(t);p.setTargetAtTime(1,t,a/3)};
vcs.off=n=>{vcs.held.delete(n);if(n3&&!vcs.held.size&&vcs.v.trap<5){n3.env.offset.cancelScheduledValues(A.currentTime);n3.env.offset.setTargetAtTime(0,A.currentTime,.02+vcs.v.dec**2*.03)}};
presets(vcs,{'Initial':{},'Style Jarre · vents':{noise:9,cut:4,res:8,att:6,dec:8,rev:8,pins:['3:1','2:4']},'Style Pink Floyd · On the Run':{f3:8,cut:5,res:8,pins:['0:1','1:1','2:3','2:4']},'Style Doctor Who · soucoupe':{f3:6.5,rev:7,pins:['0:2','1:2','2:3']},'Bourdon (tient seul)':{trap:10,f1:3,f2:3.05,cut:4,rev:6},'Cloche en anneau':{att:0,dec:7,f2:7.3,cut:9,res:1,pins:['1:2']}},p=>{vcs.pins=new Set(p.pins||['0:1','1:1']);vcs.set(p);pins3()});

// Instruments polyphoniques : un traitement commun (réglages en direct), une source par touche
function poly_(x,makeVoice,release,max){x.on=n=>{audio();x.build();x.off(n);if(x.held.size>=max)x.off(x.held.keys().next().value);const g=G(0);g.connect(x.input);const o=makeVoice(n,g);x.held.set(n,{g,o,n});glide(g.gain,1)};
  x.off=n=>{const h=x.held.get(n);if(!h)return;x.held.delete(n);const t=A.currentTime,r=release();h.g.gain.cancelScheduledValues(t);h.g.gain.setTargetAtTime(0,t,r/4);h.o.forEach(o=>{try{o.stop(t+r*1.5)}catch(e){}})}}
const chorus=(from,to,depth)=>[[.6,.011],[.77,.014],[6.1,.009]].forEach(([rate,base],i)=>{const d=A.createDelay(.05),l=mko('sine',rate),a=G(i==2?.0003:.0025);d.delayTime.value=base;l.connect(a);a.connect(d.delayTime);from.connect(d);const g=G(.4);d.connect(g);g.connect(to);depth&&depth.push(a)});

// Eminent 310 (inspiré) : cordes « ensemble » et orgue
const em=addInst('em','eminent','Eminent 310 (façon)','#d8b060','wood eminent');
knobs(em,[['Cordes',[['cello','Violoncelle'],['viola','Alto'],['violin','Violon']]],['Orgue',[['o16','16′'],['o8','8′'],['o4','4′'],['o2','2′']]],['Ensemble',[['ens','Chorus'],['att','Attack'],['sus','Sustain'],['tone','Timbre'],['vol','Volume']]]],{viola:7,violin:6,cello:4,ens:7,att:3,sus:5,tone:6,vol:6},()=>upEm());
let ne=null;em.build=()=>{if(ne)return;ne={f:A.createBiquadFilter(),out:G(),dry:G(),wet:G(),ph:[]};em.input=ne.f;ne.f.connect(ne.dry);ne.dry.connect(ne.out);chorus(ne.f,ne.wet);ne.wet.connect(ne.out);ne.out.connect(M.em);upEm()};
function upEm(){if(!ne)return;const v=em.v;glide(ne.f.frequency,300*2**(v.tone*.55));glide(ne.wet.gain,v.ens/8);glide(ne.dry.gain,1-v.ens/14);glide(ne.out.gain,v.vol/12);for(const h of em.held.values())for(const o of h.o)glide(o.lv.gain,v[o.k]/o.d)}
poly_(em,(n,g)=>[['cello','sawtooth',.5,40],['viola','sawtooth',1,45],['violin','sawtooth',2,55],['o16','sine',.5,60],['o8','sine',1,60],['o4','sine',2,70],['o2','sine',4,90]].map(([k,t,m,d])=>{const o=mko(t,hz(n)*m),lv=G(em.v[k]/d);o.connect(lv);lv.connect(g);o.k=k;o.d=d;o.lv=lv;return o}),()=>.05+em.v.sus**2*.04,16);
presets(em,{'Initial':{},'Style Jarre · cordes Oxygène':{ens:10,att:6,sus:7,tone:5},'Style Jarre · nappe Équinoxe':{cello:8,violin:8,sus:8,ens:9},'Solina · cordes seules':{cello:0,viola:8,violin:8},'Violoncelles':{cello:10,viola:0,violin:0,tone:4},'Orgue d’église':{cello:0,viola:0,violin:0,o16:7,o8:8,o4:6,o2:4,ens:2,att:0,sus:2}},p=>em.set(p));

// Mellotron M400 (inspiré) : 3 sons synthétisés, bande limitée à 8 secondes, léger pleurage
const mel=addInst('mel','mello','Mellotron M400 (façon)','#f0f0e0','mellotron');
knobs(mel,[['Réglages',[['vol','Volume'],['tone','Tone'],['pitch','Pitch'],['wow','Pleurage']]]],{vol:6,tone:6,pitch:5,wow:3},()=>upMel());
const sel=el('select',0,mel.body);for(const s of['Flûte','3 violons','Chœur'])sel.add(new Option(s,s));let nm=null;
mel.build=()=>{if(nm)return;nm={f:A.createBiquadFilter(),out:G(),lfo:mko('sine',5.5),wow:G()};mel.input=nm.f;nm.f.connect(nm.out);nm.out.connect(M.mel);nm.lfo.connect(nm.wow);upMel()};
function upMel(){if(!nm)return;const v=mel.v;glide(nm.f.frequency,500*2**(v.tone*.45));glide(nm.out.gain,v.vol/10);glide(nm.wow.gain,v.wow*3);for(const h of mel.held.values())for(const o of h.o)if(o.detune)glide(o.detune,o.base+(v.pitch-5)*40)}
poly_(mel,(n,g)=>{const t=sel.value,list=t=='Flûte'?[['triangle',1,0,.16],['sine',2,3,.04]]:t=='Chœur'?[['sawtooth',1,-9,.05],['sawtooth',1,8,.05]]:[['sawtooth',1,-11,.05],['sawtooth',1,0,.05],['sawtooth',1,12,.05]];let out=g;
  if(t=='Chœur'){out=G();[[700,5],[1100,7],[2600,9]].forEach(([f,q])=>{const b=A.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;out.connect(b);const k=G(3);b.connect(k);k.connect(g)})}
  return list.map(([w,m,c,l])=>{const o=mko(w,hz(n)*m),a=G(0);o.base=c;o.detune.value=c+(mel.v.pitch-5)*40;nm.wow.connect(o.detune);o.connect(a);a.connect(out);const s=A.currentTime;a.gain.setTargetAtTime(l,s,.05);a.gain.setTargetAtTime(0,s+7.7,.1);o.stop(s+8.2);return o})},()=>.12,35);
presets(mel,{'Flûte · style Strawberry Fields':['Flûte',{tone:5,wow:4}],'Violons · style Nights in White Satin':['3 violons',{}],'Violons · style King Crimson':['3 violons',{tone:8,vol:7}],'Chœur · style Genesis':['Chœur',{tone:8}],'Flûte douce':['Flûte',{tone:3,wow:1}]},([s,p])=>{sel.value=s;mel.set(p)});

// RMI Harmonic Synthesizer (inspiré) : synthèse additive, 16 harmoniques en direct
const rmi=addInst('rmi','rmiw','RMI Harmonic (façon)','#ff70b0','rmi');
const harm=el('div','harm',rmi.body);rmi.h=Array(16).fill(0);const sl=rmi.h.map((_,i)=>{const l=el('label',0,harm),s=el('input',0,l);el('small',0,l,String(i+1));s.type='range';s.min=0;s.max=10;s.oninput=()=>{rmi.h[i]=+s.value;upRmi()};return s});
knobs(rmi,[['Forme',[['att','Attack'],['dec','Decay'],['sus','Sustain'],['det','Chorus'],['vol','Volume']]]],{att:1,dec:5,sus:6,det:2,vol:6},()=>upRmi());
let nr=null,rwave=null;rmi.build=()=>{if(nr)return;nr={out:G()};rmi.input=nr.out;nr.out.connect(M.rmi);upRmi()};
function mkWave(){const re=new Float32Array(17),im=new Float32Array(17);rmi.h.forEach((a,i)=>im[i+1]=a/10);if(!rmi.h.some(Boolean))im[1]=1;rwave=A.createPeriodicWave(re,im)}
function upRmi(){if(!nr)return;mkWave();glide(nr.out.gain,rmi.v.vol/22);for(const h of rmi.held.values())h.o.forEach((o,i)=>{o.setPeriodicWave(rwave);glide(o.detune,(i?1:-1)*rmi.v.det*2.5)})}
poly_(rmi,(n,g)=>{const e=G(0),t=A.currentTime,a=.004+rmi.v.att**2*.02;e.connect(g);e.gain.setTargetAtTime(1,t,a/3);e.gain.setTargetAtTime(rmi.v.sus/10,t+a,.03+rmi.v.dec**2*.03);
  return[-1,1].map(s=>{const o=mko('sine',hz(n));o.setPeriodicWave(rwave);o.detune.value=s*rmi.v.det*2.5;o.connect(e);return o})},()=>.1+rmi.v.sus*.05,12);
presets(rmi,{'Orgue':[[10,8,6,5,0,3,0,4],{att:0,sus:10}],'Cloches':[[10,0,0,6,0,0,7,0,0,0,5,0,0,4],{dec:7,sus:0}],'Clarinette':[[10,0,7,0,5,0,3,0,2],{att:3}],'Cuivres':[[10,9,8,7,6,5,4,3,2,1],{att:4}],'Clavecin':[[8,9,10,8,7,7,6,5,5,4,3,3],{att:0,dec:4,sus:0}],'Sinus pur':[[10],{}]},([h,p])=>{rmi.h=Array.from({length:16},(_,i)=>h[i]||0);sl.forEach((s,i)=>s.value=rmi.h[i]);rmi.set(p)});

// Boîtes à rythmes sur l’horloge commune
let T0=0;const bpmNow=()=>drum.bpm,barLen=()=>240/bpmNow();
const origin=()=>drum.on?drum.next-drum.step*15/drum.bpm:LN.on?LN.next-LN.i*15/LN.bpm:T0;
const nextBar=()=>{const o=origin(),b=barLen();return o+Math.ceil((A.currentTime+.05-o)/b)*b};
function machine(key,id,name,color,cls,rows,hit,patterns){const x=addInst(key,id,name,color,cls);x.steps=rows.map(()=>Array(16).fill(0));x.lv=rows.map(()=>7);x.sh=0;x.playing=false;
  const grid=el('div','grid',x.body),cells=rows.map((r,k)=>{const nb=el('button','nm',grid,r);nb.onpointerdown=()=>{audio();hit(x,k,A.currentTime)};const v=el('input',0,grid);v.type='range';v.min=0;v.max=10;v.value=7;v.oninput=()=>x.lv[k]=+v.value;
    return Array.from({length:16},(_,i)=>{const b=el('button','c'+(i>>2),grid);b.onclick=()=>{x.steps[k][i]^=1;show()};return b})});
  const show=()=>cells.forEach((row,k)=>row.forEach((b,i)=>b.classList.toggle('on',!!x.steps[k][i]))),go=el('button','go',x.body,'▶ Start'),l=el('label',0,x.body,'Shuffle'),sh=el('input',0,l);sh.type='range';sh.min=0;sh.max=10;sh.value=0;sh.oninput=()=>x.sh=+sh.value;
  go.onclick=()=>{audio();x.playing=!x.playing;if(x.playing){const running=drum.on||LN.on||Object.values(EX).some(y=>y!=x&&y.playing)||loops.some(t=>t.src);if(!running)T0=A.currentTime+.05;x.t=running?nextBar():T0;x.i=0}go.textContent=x.playing?'■ Stop':'▶ Start'};
  setInterval(()=>{if(!x.playing||!A)return;while(x.t<A.currentTime+.12){const i=x.i%16,d=15/bpmNow(),t=x.t+(i%2?d*x.sh/30:0);x.steps.forEach((s,k)=>s[i]&&hit(x,k,t));cells.forEach(row=>row.forEach((b,j)=>b.classList.toggle('now',j==i)));x.t+=d;x.i++}},25);
  presets(x,patterns,p=>{x.steps=rows.map((_,k)=>{const s=(p[1][k]||'').split(' ');return Array.from({length:16},(_,i)=>+s.includes(''+i))});show()});x.apply(x.preset.options[0].value);x.show=show;
  x.on=n=>{audio();hit(x,n%rows.length,A.currentTime)};x.off=()=>{};return x}
const setTempo=v=>{const i=$('bpm').querySelector('input');i.value=v;i.dispatchEvent(new Event('change'))};
let nz9=null;function drumHit(dest,t,[type,f,dur,lv],level){const g=G(0);g.gain.setValueAtTime(Math.max(.001,lv*level/10),t);g.gain.exponentialRampToValueAtTime(.001,t+dur);g.connect(dest);
  if(type=='n'||type=='s'){nz9=nz9||noiseBuf();const s=A.createBufferSource(),h=A.createBiquadFilter();s.buffer=nz9;h.type='highpass';h.frequency.value=type=='s'?1500:f;s.connect(h);h.connect(g);s.start(t);s.stop(t+dur)}
  if(type!='n'){const o=A.createOscillator();o.type=type=='k'?'sine':'triangle';o.frequency.setValueAtTime(type=='k'?f*3.5:f*1.5,t);o.frequency.exponentialRampToValueAtTime(f,t+.06);o.connect(g);o.start(t);o.stop(t+dur)}}
const k4='0 4 8 12',off='2 6 10 14',bk='4 12',e8='0 2 4 6 8 10 12 14',e16='0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15';
const S9=[['k',50,.45,1],['s',190,.18,.8],['t',90,.3,.8],['t',130,.26,.8],['t',180,.22,.8],['t',850,.04,.4],['n',1300,.14,.6],['n',8500,.05,.35],['n',8000,.3,.3],['n',5000,1.2,.3],['n',6500,.5,.2]];
machine('tr','tr909','TR-909 (façon)','#ff8a30','tr',['Bass','Snare','Tom L','Tom M','Tom H','Rim','Clap','C.Hat','O.Hat','Crash','Ride'],(x,k,t)=>drumHit(M.tr,t,S9[k],x.lv[k]),
  {'Style Daft Punk · Around the World':[121,{0:k4,6:bk,8:off}],'Style Daft Punk · Da Funk':[111,{0:'0 4 8 10 12',1:bk,7:e8}],'Style Daft Punk · One More Time':[123,{0:k4,6:bk,8:off,7:e16}],'Style Daft Punk · Revolution 909':[126,{0:k4,1:bk,7:e16,8:off}],'House Chicago':[124,{0:k4,6:bk,8:off}],'Techno Détroit':[130,{0:k4,7:e16,8:off,10:e8}],'Style Robin S · Show Me Love':[122,{0:k4,1:bk,8:off}],'Vide':[120,{}]});
machine('eko','eko','EKO ComputeRhythm (façon)','#e04040','ekobox',['Grosse caisse','Caisse claire','Charleston','Cymbale','Conga','Claves'],(x,k,t)=>drumHit(M.eko,t,[['k',60,.3,1],['s',200,.14,.6],['n',8000,.05,.3],['n',6000,.6,.2],['t',260,.18,.6],['t',2400,.05,.4]][k],x.lv[k]),
  {'Style Jarre · pulsation':[108,{0:'0 8',1:bk,2:e16,5:'3 6 10'}],'Rock':[112,{0:'0 8 10',1:bk,2:e8}],'Disco':[118,{0:k4,1:bk,2:off}],'Bossa':[100,{0:'0 3 4 7 8 11 12 15',2:e16,5:'0 3 6 10 13'}],'Afro':[105,{0:'0 6 10',4:'3 7 11 14 15',5:'0 3 6 10 12',2:e8}],'Vide':[100,{}]});

// ---------- Looper 5 pistes (façon RC-505) ----------
const lp=addInst('loop','looper','Looper 5 pistes (façon RC-505)','#ffffff','looper'),loops=[];delete BUS.loop;lp.on=null;lp.off=()=>{};lp.preset.hidden=lp.midiSel.hidden=true;
for(let i=0;i<5;i++){const c=el('div','track',lp.body),t={i};loops.push(t);el('small',0,c,'Piste '+(i+1));const src=el('select',0,c);for(const k in BUS)src.add(new Option(BUS[k][1],k));
  const lvl=el('input',0,c);lvl.type='range';lvl.min=0;lvl.max=10;lvl.value=8;const rec=el('button','rec',c,'● Rec'),play=el('button',0,c,'▶ / ■'),clr=el('button',0,c,'Effacer'),st=el('output',0,c,'vide');
  const start=()=>{t.gain=t.gain||G();t.gain.gain.value=lvl.value/10;t.gain.connect(M.comp);t.src=A.createBufferSource();t.src.buffer=t.buf;t.src.loop=true;t.src.connect(t.gain);t.src.start(nextBar());st.textContent='lecture'},stop=()=>{t.src&&t.src.stop();t.src=null;st.textContent=t.buf?'arrêt':'vide'};
  lvl.oninput=()=>t.gain&&(t.gain.gain.value=lvl.value/10);
  rec.onclick=()=>{audio();if(t.rec){const bl=Math.round(barLen()*A.sampleRate),len=Math.max(1,Math.round((A.currentTime-t.from)/barLen()))*bl;t.stopAt=len;st.textContent='fin de mesure…';return}
    stop();const busy=drum.on||LN.on||Object.values(EX).some(y=>y.playing)||loops.some(y=>y.src);if(!busy)T0=A.currentTime+.08;t.from=busy?nextBar():T0;t.data=[];t.n=0;t.stopAt=0;
    const p=A.createScriptProcessor(2048,1,1),mute=G(0),key=src.value;tap[key].connect(p);p.connect(mute);mute.connect(A.destination);t.rec=p;rec.classList.add('on');st.textContent='enregistre';
    p.onaudioprocess=e=>{if(!t.rec||e.playbackTime<t.from)return;t.data.push(new Float32Array(e.inputBuffer.getChannelData(0)));t.n+=2048;
      if((t.stopAt&&t.n>=t.stopAt)||t.n>A.sampleRate*120){const len=t.stopAt||t.n;t.buf=A.createBuffer(1,len,A.sampleRate);const d=t.buf.getChannelData(0);let o=0;for(const b of t.data){d.set(b.subarray(0,Math.min(b.length,len-o)),o);o+=b.length;if(o>=len)break}
        tap[key].disconnect(p);p.disconnect();t.rec=null;rec.classList.remove('on');start()}}};
  play.onclick=()=>{audio();if(t.src)stop();else if(t.buf)start()};clr.onclick=()=>{if(t.rec){tap[src.value].disconnect(t.rec);t.rec.disconnect();t.rec=null;rec.classList.remove('on')}t.buf=null;stop()}}

// ---------- aiguillage clavier / MIDI, pédales, sauvegarde ----------
const prevOn=noteOn,prevOff=noteOff,exNotes=new Map();
noteOn=n=>{const x=EX[target];if(x&&x.on){exNotes.set(n,x);x.on(n)}else prevOn(n)};noteOff=n=>{const x=exNotes.get(n);if(x){exNotes.delete(n);x.off(n)}else prevOff(n)};
const prevMidi=onMidi;onMidi=e=>{const[s,n,v]=e.data,t=s&0xf0,c=(s&15)+1;if(t==0x90||t==0x80){let to=Object.values(EX).filter(x=>x.on&&+x.midiSel.value==c);if(!to.length&&EX[target])to=[EX[target]];if(to.length){to.forEach(x=>t==0x90&&v?x.on(n):x.off(n));return}}prevMidi(e)};
for(const w of insts)w.addEventListener('pointerdown',()=>{const k=Object.keys(INST).find(k=>INST[k][0]==w.id);lastInst=k=='dr'?'drums':k},true);
$('quick').onchange=()=>{const q=$('quick');if(!q.value)return;audio();const to=BUS[lastInst]?lastInst:'2600';addPedal(q.value,null,true,to);say('Pédale sur '+BUS[to][1]);q.value='';q.blur()};
const saveMore=()=>{try{localStorage.jamsyn2=JSON.stringify(Object.values(EX).map(x=>[x.key,x.w.hidden,x.v,x.steps,x.h,x.pins&&[...x.pins]]))}catch(e){}};
try{for(const[k,h,v,steps,harm_,pins]of JSON.parse(localStorage.jamsyn2||'[]')){const x=EX[k];x.w.hidden=h;if(v){Object.assign(x.v,v);x.draws.forEach(f=>f())}if(steps&&x.show){x.steps=steps;x.show()}if(harm_){rmi.h=harm_;sl.forEach((s,i)=>s.value=harm_[i])}if(pins){vcs.pins=new Set(pins);pins3()}}}catch(e){}
pins3();setInterval(saveMore,2000);addEventListener('pagehide',saveMore);

// ---------- Salon : même bureau pour tous, curseurs colorés ----------
const COLORS=['#ff3b6b','#2a8cff','#2ee05a','#ffb21f'],colorOf=id=>COLORS[[...String(id)].reduce((s,c)=>s+c.charCodeAt(0),0)%4],seen={},cursors=new Map();
const shared=()=>[...insts,$('kbd'),$('scope')];
const snap=w=>{const max=w.classList.contains('max'),fl=w.classList.contains('float'),g=(v,d)=>max||!fl?0:Math.round((parseFloat(v)||0)/d*1000);return JSON.stringify([w.hidden,fl,max,g(w.style.left,innerWidth),g(w.style.top,innerHeight),g(w.style.width,innerWidth)])};
function applyWin(id,s){const w=$(id);if(!w||!shared().includes(w))return;const[h,fl,max,x,y,wd]=JSON.parse(s);w.hidden=h;if(fl){if(!w.classList.contains('float')){w.classList.add('float');document.body.append(w)}w.style.left=x*innerWidth/1000+'px';w.style.top=y*innerHeight/1000+'px';if(wd)w.style.width=wd*innerWidth/1000+'px';w.style.zIndex=++top_}else if(w.classList.contains('float')){w.classList.remove('float');w.style.left=w.style.top=w.style.width='';(w.home||$('dock')).append(w)}w.classList.toggle('max',max);fitBody(w);seen[id]=snap(w)}
const cast=m=>links.forEach(c=>c.open&&c.send(m));
setInterval(()=>{for(const w of shared()){const s=snap(w);if(seen[w.id]!=s){seen[w.id]=s;links.size&&cast({win:[w.id,s]})}}},200);
function cursor(c,[id,fx,fy],click){let e=cursors.get(c.peer);if(!e){e=el('div','cursor',document.body);el('span',0,e);cursors.set(c.peer,e)}
  const col=colorOf(c.peer),w=id&&$(id),r=w&&!w.hidden?w.getBoundingClientRect():{left:0,top:0,width:innerWidth,height:innerHeight};
  e.style.setProperty('--u',col);e.style.left=r.left+fx*r.width+'px';e.style.top=r.top+fy*r.height+'px';e.firstChild.textContent=players.get(c.peer)?.name||'Invité';
  if(click){const hit=document.elementFromPoint(parseFloat(e.style.left),parseFloat(e.style.top)),t=hit?.closest?.('button,select,input,i,b,[data-n]');if(t){t.style.outline='3px solid '+col;setTimeout(()=>t.style.outline='',800)}e.classList.remove('tap');void e.offsetWidth;e.classList.add('tap');insts.forEach(i=>{if(i.dataset.u==c.peer){delete i.dataset.u;i.style.outline=''}});if(w&&insts.includes(w)){w.dataset.u=c.peer;w.style.outline='3px solid '+col}}}
const prevHook=hook;hook=c=>{prevHook(c);
  c.on('open',()=>{if(peer&&peer.id&&peer.id.startsWith('xeal2600-'))shared().forEach(w=>c.send({win:[w.id,snap(w)]}))});
  c.on('data',m=>{if(!m)return;if(Array.isArray(m.win))applyWin(...m.win);if(Array.isArray(m.cur))cursor(c,m.cur,m.click)});
  c.on('close',()=>{cursors.get(c.peer)?.remove();cursors.delete(c.peer)})};
let lastMove=0;const point=(e,click)=>{if(!links.size||(!click&&Date.now()-lastMove<60))return;lastMove=Date.now();const w=e.target.closest?.('.win'),r=w?w.getBoundingClientRect():{left:0,top:0,width:innerWidth,height:innerHeight};cast({cur:[w?w.id:'',(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height],click})};
addEventListener('pointermove',e=>point(e,false),true);addEventListener('pointerdown',e=>point(e,true),true);
Object.assign(P5.v,{});Object.assign(PRESETS,{'Style Daft Punk · cuivres disco':{aa:1,cut:4,amt:7,fd:3,fs:3,res:3,det:4},'Style Depeche Mode · basse':{aF:3,bF:3,aSq:1,cut:3.5,amt:5,fd:2.5,fs:1,ar:1},'Style A-ha · synthé clair':{cut:7,amt:3,ad:4,as:4,ar:3,aSq:1},'Style Tangerine Dream · séquence':{cut:3,amt:6,res:6,fd:2,fs:0,ad:2,as:0,ar:2}});
for(const n in PRESETS)if(![...preset.options].some(o=>o.value==n))preset.add(new Option(n,n));
Object.assign(MSP,{'Style Daft Punk · basse sale':{w1:8,w2:4,lp:3,lpq:7.5,leg:7,d2:2.5,s2:2,oct1:2.5,oct2:2.5},'Style Kraftwerk · percussion':{lp:6,lpq:9,leg:5,d2:1.5,s2:0,r2:1},'Style Goldfrapp · lead':{w1:5,w2:8,lp:6,lpq:5,port:2,s2:9}});
for(const n in MSP)if(![...msSel.options].some(o=>o.value==n))msSel.add(new Option(n,n));
