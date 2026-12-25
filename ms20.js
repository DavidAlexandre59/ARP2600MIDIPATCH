// ---------- Inspiré du MS-20 : 2 VCO, filtres passe-haut et passe-bas, 2 enveloppes, MG, panneau de câblage ----------
const MS={v:{},w:[],n:null,note:48,held:[],
K:{ // id:[x,y,libellé,valeur]
w1:[50,70,'Onde 1',3],pw:[110,70,'PW',5],oct1:[170,70,'Octave 1',5],port:[50,160,'Portamento',0],tune:[110,160,'Accord',5],
w2:[250,70,'Onde 2',3],pit:[310,70,'Hauteur 2',5.2],oct2:[370,70,'Octave 2',5],fmg:[250,160,'FM MG',0],feg:[310,160,'FM EG1',0],
m1:[440,70,'VCO 1',7],m2:[440,160,'VCO 2',6],
hp:[520,70,'HPF coupure',1],hpq:[580,70,'HPF peak',2],hmg:[520,160,'MG',0],heg:[580,160,'EG2',0],
lp:[650,70,'LPF coupure',5],lpq:[710,70,'LPF peak',6],lmg:[650,160,'MG',0],leg:[710,160,'EG2',6],
rate:[50,270,'MG vitesse',4],d1:[130,270,'EG1 delay',0],a1:[190,270,'EG1 attack',1],r1:[250,270,'EG1 release',4],
a2:[340,270,'EG2 attack',0],d2:[400,270,'decay',5],s2:[460,270,'sustain',6],r2:[520,270,'release',3],vol:[640,270,'Volume',6]},
J:{mgt:[790,50,'o','MG ▲'],mgs:[850,50,'o','MG ▮'],nz:[910,50,'o','Bruit'],eg1:[790,120,'o','EG1'],eg1r:[850,120,'o','EG1 inv'],eg2:[910,120,'o','EG2'],kbd:[970,120,'o','KBD CV'],
pitch:[790,230,'i','VCO CV'],pwm:[850,230,'i','PWM'],hpin:[910,230,'i','HPF CV'],lpin:[790,310,'i','LPF CV'],vca:[850,310,'i','VCA IN'],ext:[910,310,'i','Audio IN']},
build(){if(this.n)return;const G=(v=0)=>{const g=A.createGain();g.gain.value=v;return g},O=t=>{const o=A.createOscillator();if(t)o.type=t;o.start();return o},C=()=>{const c=A.createConstantSource();c.offset.value=0;c.start();return c},B=t=>{const b=A.createBiquadFilter();b.type=t;return b};
  const nb=A.createBuffer(1,A.sampleRate,A.sampleRate),x=nb.getChannelData(0);for(let j=0;j<x.length;j++)x[j]=Math.random()*2-1;const nz=A.createBufferSource();nz.buffer=nb;nz.loop=true;nz.start();
  const n={o1:O('sawtooth'),o2:O('sawtooth'),m1:G(),m2:G(),hp:B('highpass'),lp:B('lowpass'),amp:G(),out:G(),mg:O('triangle'),mgs:O('square'),eg1:C(),eg2:C(),inv:G(-1),kbd:C(),nz,fm:G(),pitch:G(1200),pwm:G(.004),hpin:G(3600),lpin:G(4800),vca:G(.5),ext:G(.5),amt:{}};
  const dly=n.delay=A.createDelay(.05);dly.delayTime.value=.004;n.o1.connect(n.m1);n.o1.connect(dly);const neg=G();dly.connect(neg);neg.connect(n.m1);n.neg=neg;
  n.o2.connect(n.m2);n.m1.connect(n.hp);n.m2.connect(n.hp);n.ext.connect(n.hp);n.hp.connect(n.lp);n.lp.connect(n.amp);n.amp.connect(n.out);n.out.connect(M.ms);n.eg2.connect(n.amp.gain);n.eg1.connect(n.inv);
  const mod=(id,src,dests)=>{const g=n.amt[id]=G();src.connect(g);dests.forEach(d=>g.connect(d))};
  mod('fmg',n.mg,[n.o1.detune,n.o2.detune]);mod('feg',n.eg1,[n.o1.detune,n.o2.detune]);mod('hmg',n.mg,[n.hp.detune]);mod('heg',n.eg2,[n.hp.detune]);mod('lmg',n.mg,[n.lp.detune]);mod('leg',n.eg2,[n.lp.detune]);
  n.pitch.connect(n.o1.detune);n.pitch.connect(n.o2.detune);n.pwm.connect(dly.delayTime);n.hpin.connect(n.hp.detune);n.lpin.connect(n.lp.detune);n.vca.connect(n.amp.gain);
  this.n=n;this.links=[];this.wire();this.update()},
wire(){if(!this.n)return;const n=this.n,src={mgt:n.mg,mgs:n.mgs,nz:n.nz,eg1:n.eg1,eg1r:n.inv,eg2:n.eg2,kbd:n.kbd};for(const[s,d]of this.links)s.disconnect(d);
  this.links=this.w.map(([o,i])=>{const d=A.createDelay(.01);d.delayTime.value=0;src[o].connect(d);d.connect(n[i]);return[src[o],d]})},
update(){const n=this.n;if(!n)return;const v=this.v,s=(p,x)=>p.setTargetAtTime(x,A.currentTime,.01),wave=x=>x<3.3?'triangle':x<6.7?'sawtooth':'square';
  [['o1','w1','oct1',0],['o2','w2','oct2',(v.pit-5)*240]].forEach(([o,w,oc,c])=>{n[o].type=wave(v[w]);n[o].frequency.setTargetAtTime(440*2**((this.note-69)/12+Math.round((v[oc]-5)/2.5)),A.currentTime,.003+v.port*v.port*.004);s(n[o].detune,(v.tune-5)*20+c)});
  s(n.neg.gain,v.w1>=6.7?.6*(v.pw-5)/5:0);s(n.m1.gain,v.m1/25);s(n.m2.gain,v.m2/25);
  s(n.hp.frequency,20*2**(v.hp*.8));s(n.lp.frequency,40*2**(v.lp*.85));n.hp.Q.value=v.hpq*2.2-3;n.lp.Q.value=v.lpq*2.6-3;
  const k={fmg:60,feg:240,hmg:240,heg:360,lmg:360,leg:480};for(const id in k)s(n.amt[id].gain,v[id]*k[id]);s(n.mg.frequency,.1+v.rate*v.rate*.2);s(n.mgs.frequency,.1+v.rate*v.rate*.2);s(n.kbd.offset,(this.note-48)/12);s(n.out.gain,v.vol/10)},
env(on){const n=this.n,v=this.v,t=A.currentTime,T=x=>.005+x*x*.03;n.eg1.offset.cancelScheduledValues(t);n.eg2.offset.cancelScheduledValues(t);
  if(on){n.eg1.offset.setTargetAtTime(1,t+T(v.d1)-.005,T(v.a1)/3);n.eg2.offset.setTargetAtTime(1,t,T(v.a2)/3);n.eg2.offset.setTargetAtTime(v.s2/10,t+T(v.a2),T(v.d2)/3)}
  else{n.eg1.offset.setTargetAtTime(0,t,T(v.r1)/3);n.eg2.offset.setTargetAtTime(0,t,T(v.r2)/3)}},
on(k){audio();this.build();this.held=this.held.filter(x=>x!=k).concat(k);this.note=k;this.update();this.env(true)},
off(k){this.held=this.held.filter(x=>x!=k);if(!this.n)return;if(this.held.length){this.note=this.held.at(-1);this.update()}else this.env(false)}};
for(const k in MS.K)MS.v[k]=MS.K[k][3];
const MSP={'Initial':{},'Basse acide (câblée)':{w1:8,w2:8,lp:2.5,lpq:8.5,leg:0,d2:3,s2:1,port:3,oct1:2.5,oct2:2.5,w:[['eg2','lpin']]},'Lead hurlant':{lp:5,lpq:8.5,hp:2,hpq:6,port:4,pit:5.4,s2:9},
'Sirène (câblée)':{rate:3,s2:10,lp:8,leg:0,w:[['mgt','pitch']]},'Vent (câblé)':{m1:0,m2:0,lp:4,lpq:8,a2:6,r2:7,s2:9,rate:2,w:[['nz','ext'],['mgt','lpin']]},'Wobble (câblé)':{rate:4.5,lp:3,lpq:7,leg:0,s2:10,oct1:2.5,oct2:2.5,w:[['mgt','lpin']]}};
const msBody=panel('ms20','ms','Façon MS-20 · mono',true),msFace=el('div','face',msBody);msFace.dataset.ratio=1000/380;
const SV=(t,a,p)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e};
const ms=SV('svg',{viewBox:'0 0 1000 380'},msFace),txt=(x,y,t,sz=11)=>{SV('text',{x,y,'text-anchor':'middle','font-size':sz,fill:'#eee'},ms).textContent=t};
SV('rect',{width:1000,height:380,fill:'#17181a'},ms);
for(const[x,y,w,h,t]of[[10,10,200,200,'VCO 1'],[215,10,190,200,'VCO 2'],[410,10,60,200,'MIXER'],[485,10,125,200,'HIGH PASS'],[615,10,125,200,'LOW PASS'],[10,215,80,155,'MG'],[95,215,195,155,'EG 1'],[300,215,260,155,'EG 2'],[755,10,235,360,'PATCH PANEL']]){SV('rect',{x,y,width:w,height:h,rx:6,fill:'none',stroke:'#ddd'},ms);txt(x+w/2,y+19,t,12)}
const msKnobs={};
for(const[id,[x,y,label]]of Object.entries(MS.K)){const g=SV('g',{},ms);g.style.cssText='cursor:ns-resize;touch-action:none';SV('circle',{cx:x,cy:y,r:21,fill:'#0b0b0b',stroke:'#aaa','stroke-width':2},g);const line=SV('line',{x1:x,y1:y-4,x2:x,y2:y-19,stroke:'#fff','stroke-width':3},g);txt(x,y+38,label,10);
  const show=msKnobs[id]=()=>line.setAttribute('transform',`rotate(${MS.v[id]*27-135} ${x} ${y})`),put=v=>{MS.v[id]=Math.max(0,Math.min(10,v));show();MS.update()};show();
  let sy,sv;g.onpointerdown=e=>{e.preventDefault();audio();sy=e.clientY;sv=MS.v[id];g.setPointerCapture(e.pointerId)};g.onpointermove=e=>{if(g.hasPointerCapture(e.pointerId))put(sv+(sy-e.clientY)/12)};g.onwheel=e=>{e.preventDefault();put(MS.v[id]-Math.sign(e.deltaY)*.5)}}
// câbles : glisser d'une prise à l'autre ; toucher une entrée branchée la débranche
let msFrom=null,msEnd=null,msLayer;
function msDraw(){msLayer.innerHTML='';const sag=(a,b,c)=>SV('path',{d:`M${a[0]} ${a[1]}C${a[0]} ${a[1]+70},${b[0]} ${b[1]+70},${b[0]} ${b[1]}`,fill:'none',stroke:c,'stroke-width':6,'stroke-linecap':'round'},msLayer);
  MS.w.forEach(([o,i],k)=>{const c=['#ffd21f','#ff3b3b','#2a8cff','#2ee05a'][k%4];sag(MS.J[o],MS.J[i],c);for(const p of[MS.J[o],MS.J[i]])SV('circle',{cx:p[0],cy:p[1],r:10,fill:c,stroke:'#ddd','stroke-width':3},msLayer)});if(msFrom&&msEnd)sag(MS.J[msFrom],msEnd,'#fff')}
const msPos=e=>{const r=ms.getBoundingClientRect();return[(e.clientX-r.left)*1000/r.width,(e.clientY-r.top)*380/r.height]};
function msLink(a,b){const J=MS.J;if(J[a][2]==J[b][2])return false;const c=J[a][2]=='o'?[a,b]:[b,a];MS.w=MS.w.filter(w=>w[1]!=c[1]).concat([c]);audio();MS.build();MS.wire();return true}
for(const[id,[x,y,t,label]]of Object.entries(MS.J)){txt(x,y-20,label,10);SV('circle',{cx:x,cy:y,r:13,fill:'#000',stroke:t=='o'?'#e8a020':'#bbb','stroke-width':4},ms)}
msLayer=SV('g',{'pointer-events':'none'},ms);
for(const[id,[x,y]]of Object.entries(MS.J)){const h=SV('circle',{cx:x,cy:y,r:24,fill:'transparent','data-ms':id},ms);h.style.cssText='touch-action:none;cursor:crosshair';
  h.onpointerdown=e=>{e.preventDefault();if(msFrom&&msFrom!=id&&msLink(msFrom,id)){msFrom=null;msDraw();return}
    if(MS.w.some(w=>w[1]==id)){MS.w=MS.w.filter(w=>w[1]!=id);MS.wire();msFrom=null;msDraw();return}msFrom=id;msEnd=null;h.setPointerCapture(e.pointerId)};
  h.onpointermove=e=>{if(msFrom&&h.hasPointerCapture(e.pointerId)){msEnd=msPos(e);msDraw()}};
  h.onpointerup=e=>{if(!msFrom||!msEnd)return;const p=msPos(e),to=Object.keys(MS.J).find(k=>Math.hypot(MS.J[k][0]-p[0],MS.J[k][1]-p[1])<26);if(to&&to!=msFrom)msLink(msFrom,to);msFrom=msEnd=null;msDraw()}}
const msSel=el('select',0,msBody);for(const n in MSP)msSel.add(new Option(n,n));
msSel.onchange=()=>{const p=MSP[msSel.value];for(const k in MS.K)MS.v[k]=p[k]??MS.K[k][3];MS.w=(p.w||[]).map(w=>[...w]);for(const k in msKnobs)msKnobs[k]();MS.wire();MS.update();msDraw();msSel.blur();setTarget('ms')};
