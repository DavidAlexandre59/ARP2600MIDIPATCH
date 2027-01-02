// ---------- Menus rangés, menu burger (téléphone, tablette), transport, panique, ordre des instruments ----------
(()=>{
const mob=matchMedia('(max-width:900px),(pointer:coarse)');
// ===== PANIQUE : coupe tout =====
function panic(){if(!A)return;
  try{releaseAll()}catch(e){}stack=[];V.forEach(release);[...P5.notes.keys()].forEach(k=>P5.off(k));MS.held=[];if(MS.n)MS.env(false);
  for(const x of Object.values(EX)){try{[...x.held.keys()].forEach(k=>x.off&&x.off(k));x.held.clear()}catch(e){}if(x.playing)x.body.querySelector('.go').click()}
  if(drum.on)drumRun(false);if(LN.on)lnGo.click();
  const tb=$('tape').querySelectorAll('.trans button');if(TP.playing)tb[3].click();
  for(const t of loops){try{t.src&&t.src.stop()}catch(e){}t.src=null}
  // sons qui tiennent seuls : bourdons et auto-oscillation
  if(P.y2>0){P.y2=0;C.forEach(draw);update()}
  for(const k of['vcs','aks']){const x=EX[k];x.set({...x.v,off:10,on:Math.min(x.v.on,5),fres:Math.min(x.v.fres,6),nlev:0})}
  for(const p of pedals){try{p.fx&&p.fx.o.disconnect()}catch(e){}p.fx=null}chain();
  midiOut&&midiOut.send([0xB0,123,0]);
  const g=[M.comp,M.local];g.forEach(n=>n&&n.disconnect());setTimeout(()=>{M.comp.connect(M.an);if(typeof tx!='undefined'&&tx)M.comp.connect(tx);const l=A.createDynamicsCompressor();l.threshold.value=-4;l.ratio.value=20;M.local.connect(l);l.connect(M.an)},500);
  say('PANIQUE : tout est coupé')}
addEventListener('keydown',e=>{if(e.key=='Escape')panic()});
// ===== rangement des menus =====
const all=Object.values(tidy).flat(),find=l=>all.find(i=>i[0]==l),inst=tidy.Instruments;
const DR=/Mini Pops|LinnDrum|TR-909|EKO|CR-78/,ST=/Magnéto|Pistes|Looper/;
const SEC=[['📁','Fichier',tidy.Fichier],['✏️','Édition',tidy['Édition']],['🖥️','Affichage',tidy.Affichage.filter(i=>!/^Zoom/.test(i[0]))],
['🎹','Synthés',inst.filter(i=>!DR.test(i[0])&&!ST.test(i[0]))],['🥁','Rythmes',inst.filter(i=>DR.test(i[0]))],
['🎛️','Studio',[...inst.filter(i=>ST.test(i[0])),['Salon en ligne 🌐',()=>toggle('room'),()=>!$('room').hidden]]],
['🔊','Son',tidy.Son],['🎸','Pédales',tidy['Pédales']],['🔌','MIDI',tidy.MIDI]];
$('menus').textContent='';for(const[,title,items]of SEC){const b=el('button',0,$('menus'),title);b.onclick=()=>open&&open.dataset.for==title?closeMenu():openMenu(b,items)}
$('quick')?.remove();
// ===== transport relié au magnéto 16 pistes =====
const T=()=>$('tape').querySelectorAll('.trans button'),ACT=[['⏮','Début',()=>T()[0].click()],['⏪','Reculer',()=>T()[1].click()],['▶️','Lecture',()=>T()[4].click()],['⏸','Pause',()=>T()[3].click()],['⏹','Arrêt',()=>{T()[3].click();T()[0].click()}],['⏺','Enregistrer',()=>T()[5].click()],['⏩','Avancer',()=>T()[2].click()]];
const row=(cls,parent)=>{const d=el('span',cls,parent);for(const[i,t,f]of ACT){const b=el('button',0,d,i);b.title=t;b.setAttribute('aria-label',t);b.onclick=()=>{audio();f()}}return d};
const trans=row('deskonly transport',0);$('info').before(trans);
const pb=el('button','deskonly panic',0,'⛔ PANIQUE');pb.onclick=panic;trans.after(pb);
// ===== menu burger =====
const burger=el('button','mobonly burger',0,'☰');burger.setAttribute('aria-label','Menu');$('bar').prepend(burger);
const drawer=el('div',0,document.body);drawer.id='drawer';drawer.hidden=true;
function build(){drawer.textContent='';const close=el('button','close',drawer,'✕ Fermer');close.onclick=()=>drawer.hidden=true;
  const p=el('button','panic big',drawer,'⛔ PANIQUE : tout couper');p.onclick=()=>{panic();drawer.hidden=true};
  row('transport',drawer);
  const s=el('button','salonbig',drawer,'🌐 Salon en ligne : jouer à plusieurs');s.onclick=()=>{$('room').hidden=false;drawer.hidden=true;$('room').scrollIntoView()};
  for(const[icon,title,items]of SEC){const d=el('details',0,drawer);el('summary',0,d,icon+'  '+title);if(title=='Synthés'||title=='Rythmes')d.open=true;
    for(const[label,fn,on]of items){const b=el('button',0,d,(on&&on()?'✅ ':icon+' ')+label);b.onclick=()=>{audio();fn();build();if(/Synthés|Rythmes|Studio/.test(title)){drawer.hidden=true}}}}}
burger.onclick=()=>{build();drawer.hidden=false};
// ===== ordre des instruments (téléphone, tablette) =====
const save=()=>{try{localStorage.jamsynOrder=JSON.stringify([...desk.children].map(w=>w.id))}catch(e){}};
try{for(const id of JSON.parse(localStorage.jamsynOrder||'[]')){const w=$(id);w&&w.parentNode==desk&&desk.append(w)}}catch(e){}
for(const w of insts){const t=w.querySelector('.title');for(const[txt,dir]of[['▲',-1],['▼',1]]){const b=el('button','mobonly ord',0,txt);b.setAttribute('aria-label',dir<0?'Monter':'Descendre');t.append(b);
  b.onclick=()=>{const vis=[...desk.children].filter(e=>!e.hidden),i=vis.indexOf(w),o=vis[i+dir];if(!o)return;dir<0?desk.insertBefore(w,o):desk.insertBefore(o,w);save();w.scrollIntoView({block:'nearest'})}}}
// ===== MIDI : mis en route dès qu’un appareil est là =====
let ok=false;async function midiOn(){if(ok||!navigator.requestMIDIAccess)return;try{const m=await navigator.requestMIDIAccess();ok=true;
  const bind=()=>{const ins=[...m.inputs.values()].filter(p=>!/through/i.test(p.name)),outs=[...m.outputs.values()].filter(p=>!/through/i.test(p.name));ins.forEach(p=>p.onmidimessage=e=>{audio();onMidi(e)});midiOut=outs[0]||null;
    document.querySelectorAll('.mled').forEach((l,i)=>l.classList.toggle('on',!!(i?outs:ins).length));if(ins.length){audio();say('🎹 MIDI actif : '+ins[0].name)}};
  m.addEventListener('statechange',bind);bind()}catch(e){}}
midiOn();for(const t of['pointerdown','keydown'])addEventListener(t,()=>midiOn(),{once:true});
})();
