// ---------- Mini Pops : vrais sons chargés par l'utilisateur, gardés dans le navigateur ----------
(()=>{
const NAMES={BD:'Grosse caisse',SD:'Caisse claire 1',S2:'Caisse claire 2',RS:'Rimshot',HH:'Charleston',CY:'Cymbale 1',C2:'Cymbale 2',CB:'Cowbell',CG:'Conga',LB:'Bongo grave',SB:'Bongo aigu',CL:'Claves',QJ:'Quijada',GU:'Guiro',TB:'Tambourin'};
// l'ordre compte : les noms les plus précis d'abord
const RULES=[['S2',/(snare|sd)[ _-]*0?2/],['C2',/(cym\w*|cy)[ _-]*0?2/],['CY',/cym|hho|open|(^|[ _-])cy/],['QJ',/quij|jaw/],['GU',/guiro|güiro/],['TB',/tamb|tmb/],['CB',/cow|(^|[ _-])cb/],['LB',/(large|low|big|lo)\w*[ _-]*bongo|bongo[ _-]*(l|low|1|large)/],['SB',/bongo/],['CL',/clav|(^|[ _-])cl\d/],['RS',/rim|side/],['HH',/hat|hh/],['CG',/con/],['BD',/bass|kick|(^|[ _-])bd/],['SD',/snare|(^|[ _-])sd/]];
const real={},turn={};let mine=false;
const db=new Promise(ok=>{try{const q=indexedDB.open('jamsyn-pops',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)}catch(e){ok(null)}});
// banque par défaut : les 15 sons de Iain McCurdy
const bank=async()=>{audio();for(const[k,b64]of Object.entries(POPSBANK)){if(real[k])continue;const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);try{real[k]=[await A.decodeAudioData(u.buffer)]}catch(e){}}show()};
const state=document.createElement('span');state.className='who';
const show=()=>{const n=Object.keys(real).length;state.textContent=mine?'Mes fichiers':n?'Sons McCurdy':''};
async function use(list){audio();let ok=0,unknown=[];
  for(const{name,data}of list){const n=name.toLowerCase().replace(/\.\w+$/,''),rule=RULES.find(r=>r[1].test(n));if(!rule){unknown.push(name);continue}
    try{const b=await A.decodeAudioData(data.slice(0));(real[rule[0]]=real[rule[0]]||[]).push(b);ok++}catch(e){unknown.push(name)}}
  show();return{ok,unknown}}
const synth=hit;
hit=function(k,t,level=1){const set=real[k];if(!set)return synth(k,t,level);turn[k]=((turn[k]||0)+1)%set.length;
  const s=A.createBufferSource(),g=A.createGain(),bal=k=='BD'?(10-drum.bal)/5:k=='SD'||k=='S2'?drum.bal/5:1;s.buffer=set[turn[k]];g.gain.value=level*bal*drum.vol/8;s.connect(g);g.connect(M.dr);s.start(t)};
const input=document.createElement('input');input.type='file';input.multiple=true;input.accept='audio/*,.wav,.aif,.aiff,.mp3';input.hidden=true;input.id='popsfiles';document.body.append(input);
input.onchange=async()=>{const files=await Promise.all([...input.files].map(async f=>({name:f.name,data:await f.arrayBuffer()})));if(!files.length)return;
  for(const k in real)delete real[k];const r=await use(files),d=await db;mine=r.ok>0;await bank();
  if(d){const s=d.transaction('s','readwrite').objectStore('s');s.clear();files.forEach((f,i)=>s.put(f,i))}
  say(r.ok+' son(s) placé(s)'+(r.unknown.length?' · non reconnus : '+r.unknown.slice(0,3).join(', '):'')+' · manquent : '+(Object.keys(NAMES).filter(k=>!real[k]).map(k=>NAMES[k]).join(', ')||'aucun'));input.value=''};
const load=el('button',0,0,'Charger les vrais sons'),reset=el('button',0,0,'Sons d’origine');load.onclick=()=>input.click();
reset.onclick=async()=>{for(const k in real)delete real[k];const d=await db;d&&d.transaction('s','readwrite').objectStore('s').clear();mine=false;await bank()};
for(const e of[load,reset,state])bars.dr.bar.insertBefore(e,bars.dr.who);
// rechargement automatique à l'ouverture, dès le premier geste
addEventListener('pointerdown',async()=>{const d=await db;if(!d)return bank();const q=d.transaction('s').objectStore('s').getAll();q.onsuccess=async()=>{if(q.result.length){await use(q.result);mine=true}await bank()}},{once:true,capture:true});
show();
})();
