// ---------- EKO ComputeRhythm et CR-78 : façades dessinées d'après photos ----------
(()=>{
const S=(t,a,p)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e};
const kit=(svg)=>({R:(x,y,w,h,f,rx=3,a={},p=svg)=>S('rect',{x,y,width:w,height:h,rx,fill:f,...a},p),C:(x,y,r,f,a={},p=svg)=>S('circle',{cx:x,cy:y,r,fill:f,...a},p),
  T:(x,y,t,z=11,f='#ddd',a={},p=svg)=>{const e=S('text',{x,y,'font-size':z,fill:f,'text-anchor':'middle','font-family':'Arial','font-weight':700,'pointer-events':'none',...a},p);e.textContent=t;return e}});
{const st=document.createElement('style');st.textContent=['#eko','#cr78'].map(i=>`${i}{max-width:min(820px,96vw)!important;border:0}${i}>.body{position:static!important;transform:none!important;translate:none!important;width:100%!important;max-width:100%!important;margin:0;padding:0;display:block}${i} .body svg{display:block;width:100%;height:auto;max-height:calc(84vh - 56px);margin:auto;user-select:none}${i} [data-h]{cursor:pointer;touch-action:none}`).join('');document.head.append(st)}
const clamp=v=>Math.max(0,Math.min(10,v)),rot=(e,v,x,y)=>e.setAttribute('transform',`rotate(${v*27-135} ${x} ${y})`);
// gestes communs : clic sur data-h, glissement vertical pour les réglages
function gestures(svg,key,click,get,set){let d=null;svg.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-h]')?.dataset.h;if(!h)return;e.preventDefault();audio();
  if(get(h)!=null){d={h,y:e.clientY,v:get(h)};svg.setPointerCapture(e.pointerId)}else click(h)});
  svg.addEventListener('pointermove',e=>d&&set(d.h,clamp(d.v+(d.y-e.clientY)/(12*svg.getScreenCTM().a))));for(const t of['pointerup','pointercancel'])svg.addEventListener(t,()=>d=null);
  svg.addEventListener('wheel',e=>{const h=e.target.closest('[data-h]')?.dataset.h;if(h&&get(h)!=null){e.preventDefault();set(h,clamp(get(h)-Math.sign(e.deltaY)*.5))}},{passive:false})}
const setBpm=v=>{const i=$('bpm').querySelector('input');i.value=Math.round(v);i.dispatchEvent(new Event('change'))};

// ===== EKO ComputeRhythm =====
{const x=EX.eko,w=x.w;w.classList.remove('ekobox');const go=x.body.querySelector('.go');go.hidden=true;x.body.textContent='';x.body.append(go);
const PAIRS=[[['BASS DRUM',['k',55,.3,1]],['BLOCK 1',['t',900,.06,.4]]],[['SNARE',['s',200,.16,.7]],['CYMBAL 2',['n',5000,.9,.25]]],[['CHARLESTON',['n',8500,.05,.35]],['TIMBAL 2',['t',220,.2,.6]]],
  [['CYMBAL 1',['n',6500,.35,.25]],['ROLLING DRUM',['s',160,.4,.45]]],[['TIMBAL 1',['t',320,.18,.6]],['BLOCK 2',['t',1300,.05,.35]]],[['CLAVE',['t',2500,.05,.4]],['MARACAS',['n',9500,.07,.25]]]];
const DEF=0b010101010101,ORDER=[3,1,2,5,4,0],LEN=[3,4,6,8,10,12,16];
const fix=()=>{const l=x.lv;for(let i=0;i<6;i++)l[i]??=7;l[6]??=DEF;l[7]??=16;l[8]??=7};
try{const s=JSON.parse(localStorage.jamsynEko||'null');if(s)x.lv=s}catch(e){}fix();
window.ekoHit=(x_,k,t)=>{fix();for(let j=0;j<2;j++)if(x.lv[6]>>(k*2+j)&1)drumHit(M.eko,t,PAIRS[k][j][1],x.lv[k]*x.lv[8]/7)};
const svg=S('svg',{viewBox:'0 0 1000 720'},x.body),{R,C,T}=kit(svg);
// valise : poignée, coque ivoire, panneaux noirs, logo rond
R(30,48,940,660,'#17181a',22);S('path',{d:'M410 48c0-40 180-40 180 0',fill:'none',stroke:'#0c0c0d','stroke-width':22},svg);R(392,36,40,22,'#aaa');R(568,36,40,22,'#aaa');
R(52,86,896,560,'#efe6d2',10);R(66,112,728,400,'#121214',4);R(100,536,800,96,'#121214',4);R(808,300,120,200,'#d9cbab',6);
C(872,196,66,'#f7f1e2',{stroke:'#111','stroke-width':3});const circ=S('path',{id:'ekoc',d:'M872 246a50 50 0 1 1 .1 0',fill:'none'},svg);const tp=S('textPath',{href:'#ekoc'},T(0,0,'',15,'#111'));tp.textContent='· COMPUTERHYTHM · COMPUTER';tp.setAttribute('textLength','300');T(872,203,'EKO',22,'#111');
const col=i=>292+i*28.5,row=r=>172+r*56,cells=[],cols=[];
for(let i=0;i<16;i++){T(col(i)+11,138,i+1,10);R(col(i)+10,146,2,346,'#8b8d90',0)}
const faders=[],sel=[];ORDER.forEach((k,r)=>{const y=row(r);T(268,y+15,'ABCDEF'[r],12);
  cells[k]=Array.from({length:16},(_,i)=>{const g=S('g',{'data-h':`s${k}:${i}`},svg);const b=R(col(i),y,24,24,'#8a4a12',3,{},g);R(col(i),y,24,4,'#f3e3c0',1,{},g);return b});
  // curseur de volume de la rangée
  S('path',{d:`M84 ${y+17}L190 ${y+4}V${y+20}Z`,fill:'#77797c','data-h':'f'+k},svg);R(84,y+10,110,7,'transparent',0,{'data-h':'f'+k});faders[k]=R(120,y,14,26,'#222',3,{stroke:'#ccc','data-h':'f'+k});
  // deux sons par rangée, chacun activable
  sel[k]=PAIRS[k].map(([n],j)=>{const bx=j?256:194;T(bx,y-3,n,7.5);const g=S('g',{'data-h':`p${k*2+j}`},svg);C(bx,y+13,9,'#c9cdd0',{stroke:'#555'},g);return C(bx,y+13,4,'#444',{},g)})});
T(772,128,'GENERAL CANCEL',7.5);const can=(y,h)=>{const g=S('g',{'data-h':h},svg);C(772,y,10,'#2c2d30',{stroke:'#aaa','stroke-width':2},g)};can(144,'clear');ORDER.forEach((k,r)=>can(row(r)+12,'c'+k));
T(150,582,'EKO',30,'#eee',{'font-style':'italic'});T(150,600,'Made in Recanati · Italy',8);
R(212,558,26,44,'#b81d18',4,{'data-h':'power'});T(225,618,'ON / OFF',8);
const knob=(cx,h,label)=>{const g=S('g',{'data-h':h},svg);C(cx,580,27,'#2a2b2e',{},g);C(cx,580,19,'#e8e8e6',{},g);const m=R(cx-2,560,4,16,'#111',2,{},g);T(cx,624,label,9);return m},mv=knob(286,'vol','VOLUME'),ms=knob(362,'speed','SPEED');
const run=C(424,576,9,'#4a0b08',{stroke:'#ccc','stroke-width':2});const push=(cx,h,label)=>{const g=S('g',{'data-h':h},svg),c=C(cx,578,13,'#c9cdd0',{stroke:'#555','stroke-width':3},g);T(cx,618,label,9);return c};
push(478,'go','START · STOP');const hold=push(540,'hold','HOLD'),lens=LEN.map((n,i)=>push(618+i*40,'l'+n,'× '+n));
x.hold=false;
gestures(svg,'eko',h=>{if(h=='go'||h=='power'){if(h=='go'||x.playing)go.click();return}if(h=='hold')x.hold=!x.hold;else if(h=='clear')x.steps.forEach(s=>s.fill(0));else if(h[0]=='c')x.steps[+h[1]].fill(0);
  else if(h[0]=='s'){const[k,i]=h.slice(1).split(':').map(Number);x.steps[k][i]^=1;if(x.steps[k][i])ekoHit(x,k,A.currentTime)}else if(h[0]=='p')x.lv[6]^=1<<+h.slice(1);else if(h[0]=='l')x.lv[7]=+h.slice(1);show()},
  h=>h=='vol'?x.lv[8]:h=='speed'?(drum.bpm-60)/12:h[0]=='f'?x.lv[+h[1]]:null,(h,v)=>{if(h=='speed')setBpm(60+v*12);else x.lv[h=='vol'?8:+h[1]]=+v.toFixed(1);show()});
function show(){fix();const step=x.playing?(x.i-1+1600)%x.lv[7]:-1;
  cells.forEach((r,k)=>r.forEach((c,i)=>{const on=x.steps[k][i];c.setAttribute('fill',on?(i==step?'#fff3a0':'#ff9416'):(i==step?'#c56a14':'#7a3f10'));c.style.filter=on?'drop-shadow(0 0 5px #ff9a1f)':''}));
  faders.forEach((f,k)=>f.setAttribute('x',84+x.lv[k]*9.6));sel.forEach((p,k)=>p.forEach((c,j)=>c.setAttribute('fill',x.lv[6]>>(k*2+j)&1?'#ff3b20':'#444')));
  rot(mv,x.lv[8],286,580);rot(ms,(drum.bpm-60)/12,362,580);run.setAttribute('fill',x.playing?'#ff2a1a':'#4a0b08');hold.setAttribute('fill',x.hold?'#ff9416':'#c9cdd0');lens.forEach((c,i)=>c.setAttribute('fill',x.lv[7]==LEN[i]?'#ff9416':'#c9cdd0'))}
x.show=show;setInterval(()=>{if(!w.hidden)show();try{localStorage.jamsynEko=JSON.stringify(x.lv)}catch(e){}},70);show();fitBody(w)}

// ===== CR-78 =====
{const x=addInst('cr','cr78','CR-78 (façon)','#ff9a3c','cr');x.preset.hidden=true;
const V={BD:['k',58,.32,1],SD:['s',210,.17,.65],RS:['t',1700,.03,.35],HH:['n',8800,.045,.3],CY:['n',6000,.5,.22],COW:['t',820,.14,.3],CL:['t',2500,.05,.35],HB:['t',560,.09,.4],LB:['t',400,.11,.45],LC:['t',230,.2,.5],MC:['n',9500,.05,.25],TAMB:['n',7000,.11,.28],GU:['n',3800,.14,.25]};
const k4='0 4 8 12',e8='0 2 4 6 8 10 12 14',bk='4 12',t12='0 2 3 5 6 8 9 11';
const PAT={'ROCK-1':[16,{BD:'0 8 10',SD:bk,HH:e8}],'ROCK-2':[16,{BD:'0 3 8 11',SD:bk,HH:e8}],'ROCK-3':[16,{BD:'0 7 8 10',SD:'4 12 15',HH:e8}],'ROCK-4':[16,{BD:'0 6 8 14',SD:bk,HH:e8,CY:'0'}],'DISCO-1':[16,{BD:k4,SD:bk,HH:'2 6 10 14'}],'DISCO-2':[16,{BD:k4,SD:bk,HH:e8,COW:'3 7 11 15'}],
'WALTZ':[12,{BD:'0',SD:'4 8',HH:'4 8'}],'SHUFFLE':[12,{BD:'0 6',SD:'3 9',HH:t12}],'SLOW ROCK':[12,{BD:'0 6',SD:'3 9',HH:'0 1 2 3 4 5 6 7 8 9 10 11'}],'SWING':[12,{BD:'0 6',HH:'3 9',CY:'0 3 5 6 9 11'}],'FOXTROT':[16,{BD:'0 8',SD:bk,HH:e8}],'TANGO':[16,{BD:k4,SD:'0 4 8 12 14 15'}],
'BOOGIE':[12,{BD:'0 3 6 9',SD:'3 9',HH:t12}],'ENKA':[16,{BD:'0 8 10',SD:'12',RS:'4',HH:e8}],'BOSSA NOVA':[16,{BD:'0 3 4 7 8 11 12 15',RS:'0 3 6 10 13',HH:e8}],'SAMBA':[16,{BD:'0 3 4 7 8 11 12 15',HB:'2 5 9 12',LB:'6 14',MC:e8}],
'MAMBO':[16,{BD:'0 6 8 14',COW:'0 4 6 10 12',LC:'3 7 11 15'}],'CHACHA':[16,{BD:'0 8',COW:k4,LC:'6 14 15',MC:e8}],'BEGUINE':[16,{BD:'0 6 8 12',RS:'2 4 7 10 12',HH:e8}],'RHUMBA':[16,{BD:'0 3 8 11',CL:'0 3 6 10 12',LC:'6 7 14 15',MC:e8}]};
const TOP=['ROCK-1','ROCK-2','ROCK-3','ROCK-4','DISCO-1','DISCO-2'],LOW=['WALTZ','SHUFFLE','SLOW ROCK','SWING',['FOXTROT','TANGO'],'BOOGIE','ENKA','BOSSA NOVA','SAMBA',['MAMBO','CHACHA'],['BEGUINE','RHUMBA']];
const VOICES=['BD','SD','LC','HB','COW','RS','MC','HH','CY','TAMB','GU'],CANCEL=[['HH','CY'],['BD'],['SD'],['COW','CL']];
const DEF={sel:['ROCK-1'],prog:-1,pat:[{},{},{},{}],varb:0,vol:8,bal:5,met:0,tamb:0,gui:0,accent:0,shuffle:0,cancel:[0,0,0,0],fill:0,measure:5,inst:0,alt:0};
x.v=JSON.parse(JSON.stringify(DEF));x.steps=null;x.lv=[];x.sh=0;x.playing=false;x.draws=[];
const go=el('button','go',x.body);go.hidden=true;const M_=()=>[2,4,8,12,16,16,16,16,16,16,16][Math.round(x.v.measure)]||16;
go.onclick=()=>{audio();x.playing=!x.playing;if(x.playing){const busy=drum.on||LN.on||EX.tr.playing||EX.eko.playing||loops.some(l=>l.src)||TP.playing;if(!busy)T0=A.currentTime+.05;x.t=busy?nextBar():T0;x.i=0}};
const play=(n,t,l=1)=>{const v=x.v,i=CANCEL.findIndex(c=>c.includes(n));if(i>=0&&v.cancel[i])return;const bal=n=='BD'?(10-v.bal)/5:['SD','RS','HH','CY'].includes(n)?v.bal/5:1;drumHit(M.cr,t,V[n],7*l*bal*v.vol/8)};
setInterval(()=>{if(!x.playing||!A)return;while(x.t<A.currentTime+.12){const v=x.v,names=v.prog<0?v.sel:[],len=names.length?PAT[names[0]][0]:16,i=x.i%len,d=15/drum.bpm*(len==12?4/3:1),t=x.t+(i%2?d*v.shuffle/30:0),acc=i%4==0?1+v.accent/10:1,now=new Set();
  for(const n of names)for(const[k,s]of Object.entries(PAT[n][1]))if(s.split(' ').includes(''+i%PAT[n][0]))now.add(k);
  if(v.prog>=0)for(const[k,s]of Object.entries(v.pat[v.prog]))if(s.includes(i))now.add(k);
  if(v.fill>0&&Math.floor(x.i/len)%M_()==M_()-1&&i>=len-4){now.add(i%2?'LC':'SD');v.fill>5&&now.add('HB')}
  now.forEach(k=>play(k,t,acc));if(i%2==0){v.tamb&&play('TAMB',t,v.tamb/8);v.met&&drumHit(M.cr,t,['n',11000,.03,.25],v.met)}if(i%4==2&&v.gui)play('GU',t,v.gui/8);x.step=i;x.t+=d;x.i++}},25);
const svg=S('svg',{viewBox:'0 0 1140 780'},x.body),{R,C,T}=kit(svg),O='#f08a2e';
const wg=S('linearGradient',{id:'crw',x1:0,y1:0,x2:.2,y2:1},S('defs',{},svg));['#a9714a','#6b3f26','#96603c','#5a331d'].forEach((c,i)=>S('stop',{offset:i/3,'stop-color':c},wg));
const frame=R(0,0,1140,780,'url(#crw)',8);R(62,62,1016,656,'#141416',4);const line=(a,b,c,d)=>S('line',{x1:a,y1:b,x2:c,y2:d,stroke:'#e8e4d8','stroke-width':3},svg);line(240,74,240,706);line(575,74,575,450);line(925,74,925,520);line(590,200,912,200);line(590,400,912,400);
T(838,148,'CompuRhythm',30,O);T(848,180,'CR-78',30,O);
const marks={},knob=(cx,cy,r,h,label,n=10)=>{for(let i=0;i<=n;i++){const a=(i*270/n-135)*Math.PI/180;S('line',{x1:cx+(r+4)*Math.sin(a),y1:cy-(r+4)*Math.cos(a),x2:cx+(r+11)*Math.sin(a),y2:cy-(r+11)*Math.cos(a),stroke:'#ddd','stroke-width':2},svg)}
  const g=S('g',{'data-h':h},svg);C(cx,cy,r,'#2b2b2e',{stroke:'#000','stroke-width':3},g);marks[h]=[R(cx-3,cy-r+4,6,r*.55,O,3,{},g),cx,cy];T(cx,cy+r+30,label,12)};
knob(155,185,36,'fill','FILL IN',7);knob(155,345,34,'measure','MEASURE',5);knob(670,310,36,'accent','ACCENT');knob(830,300,48,'shuffle','SHUFFLE');
const sliders={},slider=(sx,h,label,c='#ddd')=>{T(sx,98,label,10,c);for(let i=0;i<=10;i++)R(sx-15,120+i*11,30,1,'#777',0);R(sx-5,112,10,126,'#050505',5);sliders[h]=R(sx-11,0,22,28,'#e8e2cc',9,{'data-h':h})};
slider(285,'vol','VOLUME');slider(345,'bal','BALANCE',O);slider(430,'met','METAL',O);slider(480,'tamb','TAMB.');slider(530,'gui','GUIRO');
R(258,252,302,215,'#0f0f11',10,{stroke:'#d9d5c4','stroke-width':7});const beats=[0,1,2,3].map(i=>{T(352+i*40,305,i+1,10);return C(352+i*40,285,7,'#4a0b08')});
knob(345,375,32,'inst','INSTRUMENT',10);const iname=T(345,330,'BD',13,O);
const lever=(cx,cy,h,label)=>{const g=S('g',{'data-h':h},svg);R(cx-12,cy-32,24,64,'#050505',12,{},g);const b=C(cx,cy,11,'#d8d8d8',{},g);T(cx,cy+50,label,10);return b},alt=lever(445,375,'alt','WRITE'),varl=lever(1010,610,'var','VARIATION A / B'),panel=lever(1002,260,'panel','PANEL');
const round=(cx,cy,h,label)=>{const c=C(cx,cy,21,'#e6e0c8',{stroke:'#555','stroke-width':4,'data-h':h});T(cx,cy-30,label,9);return c};
round(520,400,'prev','PREVIEW');const canc=['CY HH','BASS','SNARE','COW CL'].map((n,i)=>round(622+i*83,460,'k'+i,n));
const start=R(975,430,66,66,'#e9e2c6',6,{stroke:'#000','stroke-width':4,'data-h':'go'});T(1008,418,'START / STOP',12);
const btns={},btn=(bx,by,w,label,color,h)=>{const g=S('g',{'data-h':h},svg),r=R(bx,by,w,44,color,4,{stroke:'#000','stroke-width':2},g);const parts=label.split('/');parts.forEach((p,n)=>T(bx+w/2,by-7-(parts.length-1-n)*10,p,parts.length>1?8:9,'#ddd',{},g));return r};
T(400,500,'PROGRAM PATTERN',10);const progs=['I','II','III','IV'].map((n,i)=>btn(262+i*70,522,64,n,'#e0a428','g'+i));
TOP.forEach((n,i)=>btns[n]=btn(570+i*56,522,52,n,i<4?'#2f6ea8':'#e0a428','r'+i));btn(906,522,52,'CANCEL','#c8383c','x');
LOW.forEach((n,i)=>{const pair=Array.isArray(n),r=btn(258+i*61,622,57,pair?n.join('/'):n.replace('BOSSA NOVA','BOSSA/NOVA').replace('SLOW ROCK','SLOW/ROCK'),i==0?'#7b7d76':i<7?'#e8e6da':'#3f9a70','w'+i);for(const k of pair?n:[n])btns[k]=r});btn(929,622,57,'CANCEL','#c8383c','x');
const toggle=n=>{const v=x.v;v.prog=-1;const same=v.sel.length&&PAT[v.sel[0]][0]==PAT[n][0];v.sel=v.sel.includes(n)?v.sel.filter(k=>k!=n):same?[...v.sel,n]:[n]};
gestures(svg,'cr',h=>{const v=x.v;if(h=='go')go.click();else if(h=='x'){v.sel=[];v.prog=-1}else if(h[0]=='r')toggle(TOP[+h.slice(1)]);else if(h[0]=='w'){const n=LOW[+h.slice(1)];toggle(Array.isArray(n)?n[v.varb]:n)}
  else if(h[0]=='g'){v.prog=v.prog==+h[1]?-1:+h[1]}else if(h[0]=='k')v.cancel[+h[1]]^=1;else if(h=='var'){v.varb^=1;v.sel=v.sel.map(n=>{const p=LOW.find(p=>Array.isArray(p)&&p.includes(n));return p?p[v.varb]:n})}else if(h=='alt')v.alt^=1;
  else if(h=='panel')frame.setAttribute('fill',frame.getAttribute('fill')=='#161616'?'url(#crw)':'#161616');
  else if(h=='prev'){const n=VOICES[Math.round(v.inst)];play(n,A.currentTime);if(v.alt&&v.prog>=0){const i=x.playing?x.step:0,a=v.pat[v.prog][n]||[];v.pat[v.prog][n]=a.includes(i)?a.filter(s=>s!=i):[...a,i]}}show()},
  h=>h in marks||h in sliders?x.v[h]:null,(h,val)=>{x.v[h]=h=='fill'||h=='measure'||h=='inst'?Math.round(val):+val.toFixed(1);show()});
function show(){const v=x.v;for(const[h,[m,cx,cy]]of Object.entries(marks))rot(m,v[h],cx,cy);for(const h in sliders)sliders[h].setAttribute('y',218-v[h]*11);iname.textContent=VOICES[Math.round(v.inst)];
  const lit=(e,on)=>e.style.filter=on?'brightness(1.5) drop-shadow(0 0 8px #ffd27a)':'';for(const n in btns)lit(btns[n],false);for(const n of v.prog<0?v.sel:[])lit(btns[n],true);progs.forEach((p,i)=>lit(p,v.prog==i));
  canc.forEach((c,i)=>c.setAttribute('fill',v.cancel[i]?'#e85a2a':'#e6e0c8'));beats.forEach((b,i)=>b.setAttribute('fill',x.playing&&Math.floor((x.step||0)/4)==i?'#ff3020':'#4a0b08'));
  alt.setAttribute('cy',v.alt?355:395);varl.setAttribute('cy',v.varb?630:590);start.setAttribute('fill',x.playing?'#ffb347':'#e9e2c6')}
x.set=p=>{Object.assign(x.v,JSON.parse(JSON.stringify(DEF)),p);show()};x.draws.push(show);x.on=n=>{audio();play(VOICES[n%VOICES.length],A.currentTime)};x.off=()=>{};
try{const s=JSON.parse(localStorage.jamsynCr||'null');if(s){x.set(s.v);x.w.hidden=s.h}}catch(e){}setInterval(()=>{if(!x.w.hidden)show();try{localStorage.jamsynCr=JSON.stringify({v:x.v,h:x.w.hidden})}catch(e){}},90);show();fitBody(x.w)}
})();
