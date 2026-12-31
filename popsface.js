// ---------- Mini Pops : dessin vectoriel d'après la disposition de la machine, taille bornée ----------
(()=>{
NA[7]='Rock 3';NB[6]='Rock 2';
{const st=document.createElement('style');st.textContent=`#drums{max-width:min(720px,96vw)!important;background:#1b1512!important;border:0}
#drums>.body{position:static!important;transform:none!important;translate:none!important;width:100%!important;max-width:100%!important;margin:0;padding:0;display:block}
#drums svg{display:block;width:100%;height:auto;max-height:calc(80vh - 56px);margin:auto;user-select:none}#drums [data-hit]{cursor:pointer;touch-action:none}#drums.inst.float{max-height:92vh}`;document.head.append(st)}
const S=(t,a,p)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e};
dm.textContent='';const svg=S('svg',{viewBox:'0 0 1000 600',width:'100%',preserveAspectRatio:'xMidYMid meet'},dm);
const R=(x,y,w,h,f,rx=4,a={},p=svg)=>S('rect',{x,y,width:w,height:h,rx,fill:f,...a},p);
const T=(x,y,t,z=13,f='#222',a={},p=svg)=>{const e=S('text',{x,y,'font-size':z,fill:f,'text-anchor':'middle','font-family':'Arial','font-weight':700,'pointer-events':'none',...a},p);e.textContent=t;return e};
const grad=(id,c,x2=0,y2=1)=>{const g=S('linearGradient',{id,x1:0,y1:0,x2,y2},S('defs',{},svg));c.forEach((v,i)=>S('stop',{offset:i/(c.length-1),'stop-color':v},g));return`url(#${id})`};
const wood=grad('pwood',['#9a5a2e','#5a2d12','#8a4c24','#4a220c'],1,.3),gold=grad('pgold',['#e6dfc3','#cfc6a2','#ddd5b4']),cream=grad('pcream',['#fffdf3','#e9e3cf']),metal=grad('pmetal',['#fff','#8d9093','#e8eaec'],1,0),black=grad('pblk',['#3a3a3c','#0b0b0c','#2a2a2c'],1,0);
// meuble
R(0,0,1000,600,'#1b1512',0);S('path',{d:'M150 14H850L985 590H15Z',fill:'#26272a'},svg);
S('path',{d:'M150 14L190 14L75 590H15Z',fill:wood},svg);S('path',{d:'M810 14H850L985 590H925Z',fill:wood},svg);
S('path',{d:'M106 238H894L934 508H66Z',fill:gold},svg);R(60,508,880,70,'#2f5a2c',3);R(56,578,888,12,'#c9c1a0',3);
R(130,262,150,48,'#fbfaf4',5,{stroke:'#777'});T(205,294,'MINI POPS',22,'#111');
// curseurs
const SL=[['qj','QUIJADA',340,'#1d87a8'],['gu','GUIRO',412,'#1d87a8'],['tb','TAMBOURINE',484,'#2077c4'],['vol','VOLUME',576,'#f2c81e'],['bal','BALANCE',648,'#f2c81e']];
const Y0=382,Y1=272,sliders=SL.map(([k,label,x,col])=>{for(let i=0;i<=10;i++)R(x-30,Y1+i*11,60,1,'#4446',0);R(x-5,Y1-6,10,Y0-Y1+14,'#14140f',5);T(x,412,label,11);
  const g=S('g',{'data-hit':k},svg);R(x-27,-17,54,34,metal,7,{stroke:'#555'},g);R(x-19,-13,38,16,col,7,{},g);T(x,12,label.slice(0,6),8,'#333',{},g);return{k,g,x}});
// tempo, leviers, voyants
for(let i=0;i<=10;i++){const a=(i*27-135)*Math.PI/180;S('circle',{cx:752+62*Math.sin(a),cy:322-62*Math.cos(a),r:2.5,fill:'#222'},svg)}
const knob=S('g',{'data-hit':'tempo'},svg);S('circle',{cx:752,cy:322,r:47,fill:metal,stroke:'#666'},knob);S('circle',{cx:752,cy:316,r:33,fill:black},knob);const mark=R(749,285,6,24,'#fff',3,{},knob);
T(705,388,'SLOW',9);T(800,388,'FAST',9);T(752,412,'TEMPO',11);
const lever=(x,y,hit)=>{const g=S('g',{'data-hit':hit},svg);S('ellipse',{cx:x,cy:y,rx:19,ry:28,fill:'#17130c'},g);const s=R(x-9,y-34,18,36,metal,7,{stroke:'#666'},g);return{g,s,y}};
const pw=lever(848,286,'power'),bank=lever(866,394,'bank');T(848,246,'ON',9);T(848,332,'POWER',11);
const lamp=(y,f)=>{S('circle',{cx:812,cy:y,r:17,fill:'#151515'},svg);return S('circle',{cx:812,cy:y,r:11,fill:f},svg)},green=lamp(442,'#0b4a2a'),red=lamp(482,'#5a0d0d');
// noms des rythmes et touches
const keys=Array.from({length:10},(_,i)=>{const x=144+i*69;T(x,450,NA[i].toUpperCase(),NA[i].length>9?9:10.5,'#111');T(x,486,NB[i].toUpperCase(),NB[i].length>9?9:10.5,'#c2410c');S('path',{d:`M${x-3} 505L${x} 492L${x+3} 505Z`,fill:'#222'},svg);
  const g=S('g',{'data-hit':'key'+i},svg);R(x-32,516,64,56,cream,6,{stroke:'#8a836c'},g);R(x-32,566,64,7,'#b9b29a',3,{},g);S('title',{},g);return g});
T(872,502,'START',11);const start=S('g',{'data-hit':'start'},svg);R(840,514,64,56,'#111',4,{},start);const cap=R(849,520,46,44,'#77797c',5,{stroke:'#aaa'},start);
// commandes
let power=true,drag=null;const clamp=v=>Math.max(0,Math.min(10,v)),tempo=()=>(drum.bpm-60)/12,setTempo=v=>{const i=$('bpm').querySelector('input');i.value=Math.round(60+v*12);i.dispatchEvent(new Event('change'))};
const scale=()=>svg.getScreenCTM().a||1,val=k=>k=='tempo'?tempo():drum[k],set=(k,v)=>{k=='tempo'?setTempo(clamp(v)):drum[k]=clamp(v);show()};
svg.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-hit]')?.dataset.hit;if(!h)return;e.preventDefault();audio();
  if(h=='start'){if(power)go.click()}else if(h=='power'){power=!power;if(!power&&drum.on)go.click()}else if(h=='bank'){drum.bank^=1;drum.sel=drum.sel.map(n=>(drum.bank?NB:NA)[Math.max(NA.indexOf(n),NB.indexOf(n))])}
  else if(h.startsWith('key')){const n=(drum.bank?NB:NA)[+h.slice(3)];drum.sel=drum.sel.includes(n)?drum.sel.filter(x=>x!=n):[...drum.sel,n]}else{drag={h,y:e.clientY,v:val(h)};svg.setPointerCapture(e.pointerId)}show()});
svg.addEventListener('pointermove',e=>drag&&set(drag.h,drag.v+(drag.y-e.clientY)/(11*scale())));
for(const t of['pointerup','pointercancel'])svg.addEventListener(t,()=>drag=null);
svg.addEventListener('wheel',e=>{const h=e.target.closest('[data-hit]')?.dataset.hit;if(h&&(h=='tempo'||SL.some(s=>s[0]==h))){e.preventDefault();set(h,val(h)-Math.sign(e.deltaY)*.5)}},{passive:false});
function show(){for(const s of sliders)s.g.setAttribute('transform',`translate(0 ${Y0-drum[s.k]/10*(Y0-Y1)})`);mark.setAttribute('transform',`rotate(${tempo()*27-135} 752 316)`);
  keys.forEach((g,i)=>{const n=(drum.bank?NB:NA)[i],on=drum.sel.includes(n);g.setAttribute('transform',on?'translate(0 6)':'');g.firstChild.setAttribute('fill',on?'#e8b968':cream);g.querySelector('title').textContent=n});
  const beat=!drum.on||drum.step%4<2;green.setAttribute('fill',power&&!drum.bank&&beat?'#3dff8a':'#0b4a2a');red.setAttribute('fill',power&&drum.bank&&beat?'#ff3a2a':'#5a0d0d');
  pw.s.setAttribute('y',power?pw.y-34:pw.y-2);bank.s.setAttribute('y',drum.bank?bank.y-2:bank.y-34);cap.setAttribute('fill',drum.on?'#4a4c4f':'#77797c')}
setInterval(()=>{if(!$('drums').hidden)show()},90);show();fitBody($('drums'));
})();
