// ---------- VCS 3 : représentation dessinée (meuble en L, panneau haut, matrice, joystick) ----------
(()=>{
const x=EX.vcs,w=x.w;w.classList.remove('wood','vcs','pro','s-vcs');
{const st=document.createElement('style');st.textContent=`#vcs3{max-width:min(720px,96vw)!important;background:#241409!important;border:0}
#vcs3>.body{position:static!important;transform:none!important;translate:none!important;width:100%!important;max-width:100%!important;margin:0;padding:0;display:block}
#vcs3 .body svg{display:block;width:100%;height:auto;max-height:calc(84vh - 56px);margin:auto;user-select:none}#vcs3 [data-h]{cursor:pointer;touch-action:none}`;document.head.append(st)}
const S=(t,a,p)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e};
x.body.textContent='';const svg=S('svg',{viewBox:'0 0 1000 900',width:'100%'},x.body),defs=S('defs',{},svg);
const grad=(id,c,x2=0,y2=1)=>{const g=S('linearGradient',{id,x1:0,y1:0,x2,y2},defs);c.forEach((v,i)=>S('stop',{offset:i/(c.length-1),'stop-color':v},g));return`url(#${id})`};
const wood=grad('vw',['#a4612f','#66321a','#955229','#4f240d','#84461f'],1,.15),alu=grad('va',['#d9dbd4','#c3c6be','#d2d4cc']),skirt=grad('vs',['#fbfbfb','#8c9093','#e4e6e8'],1,1);
const R=(X,Y,W,H,f,r=4,a={},p=svg)=>S('rect',{x:X,y:Y,width:W,height:H,rx:r,fill:f,...a},p),T=(X,Y,t,z=13,f='#1a2530',a={})=>{const e=S('text',{x:X,y:Y,'font-size':z,fill:f,'text-anchor':'middle','font-family':'Arial','font-weight':700,'pointer-events':'none',...a},svg);e.textContent=t;return e};
// meuble : dosseret droit et pupitre incliné
R(40,8,920,410,wood,10);R(72,26,856,380,alu,3,{stroke:'#555'});S('path',{d:'M40 418H960L996 892H4Z',fill:wood},svg);S('path',{d:'M76 432H924L952 868H48Z',fill:alu,stroke:'#555'},svg);R(40,414,920,8,'#2a1206',0);
T(180,62,'EMS',34,'#14222c',{'font-family':'Georgia'});T(330,60,'VCS 3',24);T(500,58,'SYNTHESISER',14,'#43525e',{'letter-spacing':4});
// vumètre et voyant
R(760,36,140,70,'#111',6);R(768,43,124,56,'#f4ecc9',3);for(let i=0;i<=8;i++){const a=(-48+i*12)*Math.PI/180;S('line',{x1:830+38*Math.sin(a),y1:96-38*Math.cos(a),x2:830+46*Math.sin(a),y2:96-46*Math.cos(a),stroke:i>5?'#b00':'#222','stroke-width':2},svg)}
const needle=S('line',{x1:830,y1:96,x2:830,y2:52,stroke:'#900','stroke-width':2.5},svg),lamp=S('circle',{cx:720,cy:70,r:11,fill:'#4a0b08',stroke:'#ddd','stroke-width':3},svg);
// potards gradués
const mod=(X,Y,W,H,name)=>{R(X,Y,W,H,'none',3,{stroke:'#2a5a7a','stroke-width':2});T(X+W/2,Y+17,name,12,'#2a5a7a')},marks={};
const knob=(id,cx,cy,cap,label)=>{for(let i=0;i<=10;i++){const a=(i*27-135)*Math.PI/180;T(cx+43*Math.sin(a),cy-43*Math.cos(a)+3,i,8)}
  const g=S('g',{'data-h':id},svg);S('circle',{cx,cy,r:33,fill:skirt,stroke:'#555'},g);S('circle',{cx,cy,r:23,fill:'#111'},g);S('circle',{cx,cy,r:13,fill:cap},g);
  const m=R(cx-2,cy-31,4,18,'#111',2,{},g);m.setAttribute('stroke','#fff');T(cx,cy+58,label,11);marks[id]=()=>m.setAttribute('transform',`rotate(${x.v[id]*27-135} ${cx} ${cy})`)};
mod(90,120,230,130,'OSCILLATORS 1 · 2');knob('f1',150,183,'#2e6fd1','FREQUENCY 1');knob('f2',260,183,'#2e6fd1','FREQUENCY 2');
mod(330,120,120,130,'OSCILLATOR 3');knob('f3',390,183,'#e3b51e','FREQUENCY 3');
mod(460,120,120,130,'NOISE');knob('noise',520,183,'#eee','LEVEL');
mod(590,120,320,130,'FILTER / OSCILLATOR');knob('cut',665,183,'#c62f2a','FREQUENCY');knob('res',815,183,'#c62f2a','RESPONSE');
mod(90,262,440,132,'ENVELOPE SHAPER');knob('att',170,325,'#2f9a4b','ATTACK');knob('dec',310,325,'#2f9a4b','DECAY');knob('trap',450,325,'#2f9a4b','TRAPEZOID');
mod(540,262,120,132,'REVERB');knob('rev',600,325,'#eee','MIX');mod(670,262,240,132,'OUTPUT');knob('vol',790,325,'#2e6fd1','LEVEL');
// matrice à fiches 16 × 16 : cinq sources et cinq destinations actives
const ROWS=[1,4,7,10,13],COLS=[1,4,7,10,13],MX=180,MY=480,D=22,pinEls={};
R(MX-92,MY-42,16*D+108,16*D+58,'#1d1f22',6,{stroke:'#999','stroke-width':3});
DST.forEach((d,j)=>T(MX+COLS[j]*D+11,MY-16,d.toUpperCase(),10,'#eee'));SRC.forEach((s,i)=>T(MX-42,MY+ROWS[i]*D+15,s.toUpperCase(),11,'#eee'));
for(let r=0;r<16;r++)for(let c=0;c<16;c++){const i=ROWS.indexOf(r),j=COLS.indexOf(c),on=i>=0&&j>=0,cx=MX+c*D+11,cy=MY+r*D+11;S('circle',{cx,cy,r:on?6:3.5,fill:'#000',stroke:on?'#c9cdd0':'#55585c','stroke-width':on?2:1},svg);
  if(on){const g=S('g',{'data-h':'pin'+i+':'+j},svg);S('circle',{cx,cy,r:11,fill:'transparent'},g);const p=S('circle',{cx,cy,r:8,fill:i<3?'#f2f2f2':'#d33',stroke:'#333','stroke-width':2},g);pinEls[i+':'+j]=p}}
// joystick
const JX=750,JY=650;R(JX-110,JY-140,220,290,'none',4,{stroke:'#2a5a7a','stroke-width':2});T(JX,JY-116,'JOY STICK CONTROL',12,'#2a5a7a');
S('circle',{cx:JX,cy:JY,r:88,fill:skirt,stroke:'#444'},svg);const pad=S('circle',{cx:JX,cy:JY,r:74,fill:'#141416','data-h':'joy'},svg),stick=S('line',{x1:JX,y1:JY,x2:JX,y2:JY,stroke:'#c9cdd0','stroke-width':11,'stroke-linecap':'round','pointer-events':'none'},svg),ball=S('circle',{r:23,fill:'#1c1c1e',stroke:'#888','stroke-width':3,'pointer-events':'none'},svg);
T(JX,JY+125,'↕ coupure     ↔ hauteur osc. 1',11);
// commandes
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let drag=null;
function draw(){for(const k in marks)marks[k]();for(const k in pinEls)pinEls[k].setAttribute('display',x.pins.has(k)?'':'none');
  const bx=JX+(x.jx-.5)*130,by=JY+(x.jy-.5)*130;ball.setAttribute('cx',bx);ball.setAttribute('cy',by);stick.setAttribute('x2',bx);stick.setAttribute('y2',by)}
const change=(k,v)=>{x.v[k]=clamp(v,0,10);up3();draw()},joy=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());x.jx=clamp((p.x-JX)/130+.5,0,1);x.jy=clamp((p.y-JY)/130+.5,0,1);up3();draw()};
svg.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-h]')?.dataset.h;if(!h)return;e.preventDefault();audio();if(target!='vcs')setTarget('vcs');
  if(h.startsWith('pin')){const k=h.slice(3);x.pins.has(k)?x.pins.delete(k):x.pins.add(k);pins3();draw();return}drag={h,y:e.clientY,v:x.v[h]};svg.setPointerCapture(e.pointerId);if(h=='joy')joy(e)});
svg.addEventListener('pointermove',e=>{if(!drag)return;drag.h=='joy'?joy(e):change(drag.h,drag.v+(drag.y-e.clientY)/12)});
for(const t of['pointerup','pointercancel'])svg.addEventListener(t,()=>drag=null);
svg.addEventListener('wheel',e=>{const h=e.target.closest('[data-h]')?.dataset.h;if(h&&marks[h]){e.preventDefault();change(h,x.v[h]-Math.sign(e.deltaY)*.5)}},{passive:false});
x.draws.length=0;x.draws.push(draw);
setInterval(()=>{if(w.hidden)return;draw();needle.setAttribute('transform',`rotate(${-48+Math.min(96,level()*260)} 830 96)`);lamp.setAttribute('fill',x.held.size?'#ff2a1a':'#4a0b08')},80);
draw();fitBody(w);
})();
