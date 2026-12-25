const $=i=>document.getElementById(i),E={};
const colors={b:'o1 f1 pw1 o3 f3 x0 v1 v3 m5',g:'o2 f2 pw v2 no x3 x4 x8 y3 rv y7 y8 y9 z0 m6 m7 m9',r:'a d su r x2 fe x5 x6 x9 vca y6 m1 m4 m8 m10',y:'m0 m2 m3 y4 vd z1',a:'ls z2'},hex={b:'#2a8cff',g:'#2ee05a',r:'#ff3030',y:'#ffd21f',a:'#ff9a1f'};
const silent=/^(x2|y[3-69]|z0|z[3-6])$|^s(?!270_|510_863|774_|265_)/;
function draw([i,x,y,t,,top,bot]){const v=P[i];let X=x,Y=y;if(t=='h')X=x+(v-base[i])*21;if(t=='l')X=1255+v*19.5;if(t=='v')Y=bot-(bot-top)*v/10;if(t=='s')Y=y+(v-base[i])*24;E[i].style.left=(X-100)/19.84+'%';E[i].style.top=(Y-90)/14.55+'%'}
function change(c,v){P[c[0]]=v;draw(c);update();$('info').value=c[0]+(silent.test(c[0])?' (sans effet sonore)':' : '+(+v).toFixed(1))}
const clamp=v=>Math.round(Math.max(0,Math.min(10,v))*10)/10,three=['s1437_551','s1437_990','s377_1270'];
for(const c of C){const[i,,,t,,top,bot]=c,e=E[i]=document.createElement('i');e.className=t;$('p').append(e);
  const k=Object.keys(colors).find(k=>colors[k].split(' ').includes(i));e.style.setProperty('--c',hex[k]||'#fff');
  let sx,sy,sv;e.onpointerdown=ev=>{ev.preventDefault();audio();e.setPointerCapture(ev.pointerId);sx=ev.clientX;sy=ev.clientY;sv=P[i];if(t=='s')change(c,three.includes(i)?(sv+.5)%1.5:1-sv)};
  e.onpointermove=ev=>{if(t=='s'||!e.hasPointerCapture(ev.pointerId))return;const s=1984/$('p').clientWidth,d=t=='v'?(sy-ev.clientY)*s/(bot-top)*10:(ev.clientX-sx)*s/(t=='l'?19.5:21);change(c,clamp(sv+d))};
  e.onwheel=ev=>{if(t=='s')return;ev.preventDefault();change(c,clamp(P[i]-Math.sign(ev.deltaY)*.2))};
  e.ondblclick=()=>change(c,base[i]);draw(c)}
// zoom
let W=0,fitted=true,D=0;const full=()=>Math.min($('w').clientWidth,$('w').clientHeight*1984/1455);
function size(w){W=Math.max(full(),Math.min(3200,w));$('p').style.width=W+'px';fitted=W<=full()+1}
new ResizeObserver(()=>size(fitted?0:W)).observe($('w'));
$('w').addEventListener('touchmove',ev=>{const t=ev.touches;if(t.length!=2)return;ev.preventDefault();const d=Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);if(D){const w=$('w'),r=w.getBoundingClientRect(),x=(t[0].clientX+t[1].clientX)/2-r.left,y=(t[0].clientY+t[1].clientY)/2-r.top,o=W;size(W*d/D);w.scrollLeft=(w.scrollLeft+x)*W/o-x;w.scrollTop=(w.scrollTop+y)*W/o-y}D=d},{passive:false});
$('w').addEventListener('touchend',()=>D=0);
// patchs
let mine={},current='Relevé Antonus';try{mine=JSON.parse(localStorage.patchs2||'{}')}catch(e){}
const say=t=>$('info').value=t;
const store=()=>{try{localStorage.patchs2=JSON.stringify(mine)}catch(e){say('Enregistrement impossible')}};
const snapshot=()=>({...P,w:cables.map(w=>[...w]),fx:fxState()});
function list(){$('l').innerHTML='';for(const n of Object.keys({...PATCHES,...mine}))$('l').add(new Option(n,n));$('l').value=current}
function apply(p){const v={...base,...p};for(const c of C){P[c[0]]=v[c[0]];draw(c)}setCables(p.w||[]);if(p.fx)fxLoad(p.fx)}
function load(n){current=n;apply(mine[n]||PATCHES[n]);list()}
function save(n){mine[n]=snapshot();current=n;store();list();say('Enregistré : '+n)}
function saveAs(){$('dlg').hidden=false;let i=1;while(mine['Mon patch '+i])i++;$('name').value='Mon patch '+i;$('name').select()}
$('ok').onclick=()=>{const n=$('name').value.trim();if(n){save(n);$('dlg').hidden=true}};$('no').onclick=()=>$('dlg').hidden=true;
$('name').onkeydown=e=>{if(e.key=='Enter')$('ok').onclick()};
function exportPatch(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));a.download=current+'.json';a.click()}
$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const p=JSON.parse(await f.text()),n=f.name.replace(/\.json$/,'');apply(p);save(n)}catch(x){say('Fichier illisible')}e.target.value=''};
$('l').onchange=()=>{load($('l').value);$('l').blur()};
// jouer
let oct=0,hold=false,midiOut=null;const held=new Set();
function play(n){held.add(n);noteOn(n);midiOut&&midiOut.send([0x90,n,100]);paint()}
function stop(n){if(!held.has(n)||hold)return;held.delete(n);noteOff(n);midiOut&&midiOut.send([0x80,n,0]);paint()}
function paint(){for(const b of $('k').querySelectorAll('[data-n]'))b.classList.toggle('on',held.has(+b.dataset.n+oct*12))}
function releaseAll(){hold=false;[...held].forEach(stop)}
const names=['Do','Do#','Ré','Ré#','Mi','Fa','Fa#','Sol','Sol#','La','La#','Si'];
for(let n=36;n<=60;n++){const b=document.createElement('button');b.dataset.n=n;b.textContent=names[n%12].includes('#')?'':names[n%12];if(names[n%12].includes('#'))b.className='n';let cur;
  b.onpointerdown=e=>{e.preventDefault();cur=n+oct*12;play(cur)};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>stop(cur);$('k').append(b)}
const keys='KeyA KeyW KeyS KeyE KeyD KeyF KeyT KeyG KeyY KeyH KeyU KeyJ KeyK'.split(' '),down={};
addEventListener('keydown',e=>{if(e.target.matches('input:not([type=range]),textarea'))return;const i=keys.indexOf(e.code);if(i<0||e.repeat||e.ctrlKey||e.metaKey)return;e.preventDefault();play(down[e.code]=48+i+oct*12)});
addEventListener('keyup',e=>{if(e.code in down){stop(down[e.code]);delete down[e.code]}});
['pointerup','touchend','keydown'].forEach(t=>addEventListener(t,()=>{if(A&&A.state!='running')A.resume()}));
// MIDI
function onMidi({data:[s,n,v]}){const t=s&0xf0;if(t==0x90&&v){held.add(n);noteOn(n);paint()}else if(t==0x80||t==0x90){held.delete(n);noteOff(n);paint()}else if(t==0xb0&&n==1)change(C.find(c=>c[0]=='vd'),clamp(v/12.7))}
let midiAccess=null,cur=null;
async function midi(){audio();if(!navigator.requestMIDIAccess){say('MIDI non pris en charge ici (Chrome, Edge ou Firefox sur ordinateur)');return}
  try{midiAccess=await navigator.requestMIDIAccess()}catch(e){say('Accès MIDI refusé');return}
  const fill=()=>{for(const[id,map,label]of[['in',midiAccess.inputs,'Entrée'],['out',midiAccess.outputs,'Sortie']]){const s=$(id),old=s.value;s.innerHTML='';s.add(new Option(label+' : aucune',''));map.forEach(p=>s.add(new Option(p.name,p.id)));s.value=map.has(old)?old:''}pick()};
  const pick=()=>{if(cur)cur.onmidimessage=null;cur=midiAccess.inputs.get($('in').value)||null;if(cur)cur.onmidimessage=onMidi;releaseAll();midiOut=midiAccess.outputs.get($('out').value)||null};
  $('in').onchange=$('out').onchange=pick;midiAccess.onstatechange=fill;fill();$('midibox').hidden=false;say('MIDI activé')}
// menus
function mode(n){releaseAll();setPoly(n);say(n>1?'Polyphonie '+n+' voix':'Monophonie')}
const octave=d=>{releaseAll();oct=Math.max(-2,Math.min(2,oct+d));say('Octave '+oct)};
const MENUS={
Fichier:[['Nouveau patch',()=>{current='Relevé Antonus';apply({w:[],fx:[]});list()}],['Enregistrer',()=>mine[current]?save(current):saveAs()],['Enregistrer sous…',saveAs],['Importer…',()=>$('file').click()],['Exporter…',exportPatch],['Supprimer',()=>{if(!mine[current])return say('Patch de base : non supprimable');delete mine[current];store();load('Relevé Antonus')}]],
'Édition':[['Retirer les câbles',()=>setCables([])],['Curseurs du relevé',()=>apply({w:cables})]],
Affichage:[['Clavier',()=>toggle('kbd'),()=>!$('kbd').hidden],['Oscilloscope',()=>toggle('scope'),()=>!$('scope').hidden],['Tout voir',()=>size(0)],['Zoom +',()=>size(W*1.25)],['Zoom −',()=>size(W*.8)],['Masquer le menu',()=>{$('bar').hidden=true;$('show').hidden=false}]],
Son:[['Activer / tester',()=>{audio();noteOn(60);setTimeout(()=>noteOff(60),600)}],['Mono',()=>mode(1),()=>poly==1],['Poly 4 voix',()=>mode(4),()=>poly==4],['Poly 6 voix',()=>mode(6),()=>poly==6],['Tenir les notes',()=>{if(hold)releaseAll();else{audio();if(!held.size)play(48+oct*12);hold=true}},()=>hold],['Octave +',()=>octave(1)],['Octave −',()=>octave(-1)],['Activer le MIDI',midi]],
'Pédales':Object.entries(FX_TYPES).map(([k,t])=>['+ '+t.name,()=>addPedal(k)]).concat([['Retirer toutes les pédales',()=>fxLoad([])]])};
let open=null;const closeMenu=()=>{open&&open.remove();open=null};
function openMenu(btn,items){closeMenu();const m=open=document.createElement('div');m.className='menu';for(const[label,fn,on]of items){const b=document.createElement('button');b.textContent=(on&&on()?'✓ ':'')+label;b.onclick=()=>{closeMenu();fn()};m.append(b)}document.body.append(m);const r=btn.getBoundingClientRect();m.style.left=Math.min(r.left,innerWidth-m.offsetWidth-4)+'px';m.style.top=r.bottom+'px';m.style.maxHeight=innerHeight-r.bottom-8+'px';m.dataset.for=btn.textContent}
for(const[title,items]of Object.entries(MENUS)){const b=document.createElement('button');b.textContent=title;b.onclick=()=>open&&open.dataset.for==title?closeMenu():openMenu(b,items);$('menus').append(b)}
addEventListener('pointerdown',e=>{if(open&&!e.target.closest('.menu,#menus'))closeMenu()});
$('show').onclick=()=>{$('bar').hidden=false;$('show').hidden=true};
list();
