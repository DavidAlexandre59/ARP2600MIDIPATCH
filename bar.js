// ---------- Menus rangés par catégorie, mono/poly en boutons, barre par instrument ----------
const INST={'2600':['i2600','2600'],p5:['poly5','Prophet'],ms:['ms20','MS-20'],ln:['linn','LinnDrum'],dr:['drums','Mini Pops']};
const all=Object.values(MENUS).flat(),pick=labels=>labels.map(l=>all.find(x=>x[0]==l)).filter(Boolean);
const tidy={Fichier:MENUS.Fichier,'Édition':MENUS['Édition'],Affichage:pick(['Clavier','Oscilloscope','Ranger les instruments','Zoom +','Zoom −','Tout voir','Masquer le menu']),
Instruments:Object.values(INST).map(([id,n])=>[n,()=>{$(id).hidden=!$(id).hidden},()=>!$(id).hidden]),
Son:pick(['Activer / tester','Tenir les notes','Octave +','Octave −']),'Pédales':MENUS['Pédales'],MIDI:pick(['Activer le MIDI'])};
$('menus').textContent='';
for(const[title,items]of Object.entries(tidy)){const b=el('button',0,$('menus'),title);b.onclick=()=>open&&open.dataset.for==title?closeMenu():openMenu(b,items)}
// mono / poly (2600)
const vox=el('span',0,0);vox.id='vox';el('small',0,vox,'Voix 2600');
for(const[n,t]of[[1,'Mono'],[4,'Poly 4'],[6,'Poly 6']]){const b=el('button',0,vox,t);b.onclick=()=>{mode(n);voxShow()};b.dataset.n=n}
const voxShow=()=>vox.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.n==poly));$('menus').after(vox);voxShow();
// barre de chaque instrument : changer d’instrument, choisir un preset, voir qui le joue
const bars={};
for(const[key,[id]]of Object.entries(INST)){const w=$(id),bar=el('div','ibar'),sw=el('select',0,bar);
  for(const[k,[,n]]of Object.entries(INST))sw.add(new Option('Instrument : '+n,k));sw.value=key;
  sw.onchange=()=>{const to=sw.value,n=$(INST[to][0]);sw.value=key;sw.blur();w.hidden=true;n.hidden=false;if(to!='dr')setTarget(to)};
  w.querySelector('.title').after(bar);bars[key]={bar,who:el('span','who',bar)}}
const addPreset=(key,sel)=>{sel.setAttribute('aria-label','Preset');bars[key].bar.insertBefore(sel,bars[key].who)};
addPreset('2600',$('l'));addPreset('p5',preset);addPreset('ms',msSel);addPreset('ln',lnSel);
const drSel=el('select',0,0);for(const n of[...NA,...NB])drSel.add(new Option(n,n));drSel.value=drum.sel[0];drSel.onchange=()=>{drum.bank=NB.includes(drSel.value)?1:0;drum.sel=[drSel.value];drumUI();drSel.blur()};addPreset('dr',drSel);
// salon : bouton près de la signature, nom et instrument de chacun
const salon=el('button',0,0,'🌐 Salon en ligne'),who=el('span',0,0);salon.id='salon';who.id='players';$('sign').before(who,salon);salon.onclick=()=>toggle('room');
let myName='';try{myName=localStorage.pseudo||''}catch(e){}
const nameIn=el('input',0,0),instIn=el('select',0,0);nameIn.placeholder='Ton nom';nameIn.maxLength=16;nameIn.value=myName;
for(const[k,[,n]]of Object.entries(INST))instIn.add(new Option('Je joue : '+n,k));instIn.value=target;
$('room').querySelector('.body').prepend(nameIn,instIn);pick26.hidden=pickP.hidden=true;
const players=new Map(),links=new Set();
const hello=()=>({who:myName||'Invité',inst:target});
const tell=()=>links.forEach(c=>c.open&&c.send(hello()));
function render(){who.textContent=peer?[`${myName||'Moi'} · ${INST[target][1]}`,...[...players.values()].map(p=>`${p.name} · ${INST[p.inst][1]}`)].join('   |   '):'';
  for(const[k,b]of Object.entries(bars))b.who.textContent=[...players.values()].filter(p=>p.inst==k).map(p=>'🎧 '+p.name).join(' ')}
function hook(c){c.on('open',()=>{links.add(c);c.send(hello());render()});c.on('data',m=>{if(m&&m.who&&INST[m.inst]){players.set(c.peer,{name:String(m.who).slice(0,16),inst:m.inst});render()}});c.on('close',()=>{links.delete(c);players.delete(c.peer);render()})}
nameIn.oninput=()=>{myName=nameIn.value.trim();try{localStorage.pseudo=myName}catch(e){}tell();render()};
const baseTarget=setTarget;setTarget=t=>{baseTarget(t);instIn.value=t;tell();render()};
instIn.onchange=()=>{const t=instIn.value;if(t=='dr'){$('drums').hidden=false;target='dr';tell();render()}else setTarget(t);instIn.blur()};
quit.addEventListener('click',()=>{links.clear();players.clear();render()});
