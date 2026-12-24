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
$('zm').onclick=()=>size(W*.8);$('zp').onclick=()=>size(W*1.25);$('fit').onclick=()=>size(0);
new ResizeObserver(()=>size(fitted?0:W)).observe($('w'));
$('w').addEventListener('touchmove',ev=>{const t=ev.touches;if(t.length!=2)return;ev.preventDefault();const d=Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);if(D){const w=$('w'),r=w.getBoundingClientRect(),x=(t[0].clientX+t[1].clientX)/2-r.left,y=(t[0].clientY+t[1].clientY)/2-r.top,o=W;size(W*d/D);w.scrollLeft=(w.scrollLeft+x)*W/o-x;w.scrollTop=(w.scrollTop+y)*W/o-y}D=d},{passive:false});
$('w').addEventListener('touchend',()=>D=0);
// patchs
let mine={};try{mine=JSON.parse(localStorage.patchs2||'{}')}catch(e){}
const store=()=>{try{localStorage.patchs2=JSON.stringify(mine)}catch(e){$('info').value='Enregistrement impossible'}};
function list(sel){$('l').innerHTML='';for(const n of Object.keys({...PATCHES,...mine}))$('l').add(new Option(n,n));if(sel)$('l').value=sel}
function load(n){const v={...base,...(mine[n]||PATCHES[n])};for(const c of C){P[c[0]]=v[c[0]];draw(c)}setCables((mine[n]||PATCHES[n]).w||[])}
$('l').onchange=()=>load($('l').value);list();
$('s').onclick=()=>{let i=1;while(mine['Mon patch '+i])i++;const n='Mon patch '+i;mine[n]={...P,w:cables.map(w=>[...w])};store();list(n)};
$('del').onclick=()=>{if(!mine[$('l').value]){$('info').value='Patch de base : non supprimable';return}delete mine[$('l').value];store();list();load($('l').value)};
// jouer
let oct=0,hold=false,midiOut=null;const held=[];
function play(n){const i=held.indexOf(n);if(i>=0)held.splice(i,1);held.push(n);noteOn(n);midiOut&&midiOut.send([0x90,n,100]);paint()}
function stop(n){const i=held.indexOf(n);if(i<0||hold)return;held.splice(i,1);midiOut&&midiOut.send([0x80,n,0]);if(held.length){note=held[held.length-1];update()}else noteOff();paint()}
function paint(){for(const b of $('k').children)b.classList.toggle('on',held.includes(+b.dataset.n+oct*12))}
const names=['Do','Do#','Ré','Ré#','Mi','Fa','Fa#','Sol','Sol#','La','La#','Si'];
for(let n=36;n<=60;n++){const b=document.createElement('button');b.dataset.n=n;b.textContent=names[n%12].includes('#')?'':names[n%12];if(names[n%12].includes('#'))b.className='n';let cur;
  b.onpointerdown=e=>{e.preventDefault();cur=n+oct*12;play(cur)};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>stop(cur);$('k').append(b)}
const keys='KeyA KeyW KeyS KeyE KeyD KeyF KeyT KeyG KeyY KeyH KeyU KeyJ KeyK'.split(' '),down={};
addEventListener('keydown',e=>{const i=keys.indexOf(e.code);if(i<0||e.repeat||e.ctrlKey||e.metaKey)return;e.preventDefault();play(down[e.code]=48+i+oct*12)});
addEventListener('keyup',e=>{if(e.code in down){stop(down[e.code]);delete down[e.code]}});
function release(){hold=false;$('h').classList.remove('on');[...held].forEach(stop)}
$('h').onclick=()=>{if(hold)release();else{hold=true;$('h').classList.add('on');audio();if(!held.length)play(48+oct*12)}};
$('kt').onclick=()=>{$('k').hidden=!$('k').hidden;$('kt').classList.toggle('on',!$('k').hidden)};
$('nc').onclick=()=>setCables([]);
$('od').onclick=()=>{release();oct=Math.max(-2,oct-1)};$('ou').onclick=()=>{release();oct=Math.min(2,oct+1)};
$('snd').onclick=()=>{audio();noteOn(60);setTimeout(noteOff,600);$('snd').textContent='Test son'};
['pointerup','touchend','keydown'].forEach(t=>addEventListener(t,()=>{if(A&&A.state!='running')A.resume()}));
// MIDI
function onMidi({data:[s,n,v]}){const t=s&0xf0;if(t==0x90&&v){noteOn(n);held.includes(n)||held.push(n);paint()}else if(t==0x80||t==0x90){const h=hold;hold=false;const o=midiOut;midiOut=null;stop(n);midiOut=o;hold=h}else if(t==0xb0&&n==1){change(C.find(c=>c[0]=='vd'),clamp(v/12.7))}}
$('midi').onclick=async()=>{audio();if(!navigator.requestMIDIAccess){$('info').value='MIDI non pris en charge par ce navigateur (utiliser Chrome, Edge ou Firefox sur ordinateur)';return}
  let m;try{m=await navigator.requestMIDIAccess()}catch(e){$('info').value='Accès MIDI refusé';return}
  let cur=null;const fill=()=>{for(const[id,map,label]of[['in',m.inputs,'Entrée MIDI'],['out',m.outputs,'Sortie MIDI']]){const s=$(id),old=s.value;s.hidden=false;s.innerHTML='';s.add(new Option(label+' : aucune',''));map.forEach(p=>s.add(new Option(p.name,p.id)));s.value=map.has(old)?old:''}pick()};
  const pick=()=>{if(cur)cur.onmidimessage=null;cur=m.inputs.get($('in').value)||null;if(cur)cur.onmidimessage=onMidi;release();midiOut=m.outputs.get($('out').value)||null};
  $('in').onchange=$('out').onchange=pick;m.onstatechange=fill;fill();$('info').value='MIDI activé'};
