{ // JamSyn v10
P5.live=function(n,x){const v=this.v,t=A.currentTime,go=(p,y)=>{p.cancelScheduledValues(t);p.setTargetAtTime(y,t,.02)},hz=k=>440*2**((k-69)/12);
  for(const l of x.live){const semi=Math.round(((l.isA?v.aF:v.bF)-5)*4.8)-(!l.isA&&v.lowF?60:0);go(l.o.frequency,hz(n+semi));go(l.o.detune,l.d+(l.isA?0:v.bFine*4+v.det)+((v.tune??5)-5)*20);go(l.g.gain,v[l.sw]*(l.isA?v.mA:v.mB)*x.k*(l.sw=='bTri'?1.5:1)/25);
    const w=l.isA?v.aPW:v.bPW;if(l.pulse&&l.w!==w){l.w=w;l.o.setPeriodicWave(pulse(.5+(w-5)*.08))}}
  const cut=Math.min(16000,40*2**(v.cut*.85)*(v.kbd?2**((n-60)/24):1)),peak=Math.min(18000,cut*2**(v.amt*.5));
  x.f.forEach((f,i)=>{go(f.Q,i?v.res*1.4-3:v.res*.6-3);go(f.frequency,Math.max(30,cut+(peak-cut)*v.fs/10))});
  go(x.amp.gain,v.vol*v.as/100);go(x.ng.gain,v.mN/30);if(x.pm)go(x.pm.gain,v.pmOsc*(v.pmA?400:250));for(const[g,id,s]of x.lfos)go(g.gain,v[id]*v.lfoA*s)};
// le clavier ne décroche plus après un réglage
addEventListener('change',e=>e.target.matches('select,input[type=range]')&&e.target.blur());addEventListener('pointerup',e=>e.target.matches?.('input[type=range]')&&e.target.blur());
// rangement : voix dans la barre du 2600, ajout de pédale en haut sur l’instrument touché en dernier
bars['2600'].bar.insertBefore(vox,bars['2600'].who);vox.querySelector('small').textContent='Voix';instIn.hidden=true;
FX_TYPES.stone={name:'Small Stone (façon)',color:'#d95f12',knobs:FX_TYPES.phaser.knobs,make:FX_TYPES.phaser.make};
FX_TYPES.mistress={name:'Electric Mistress (façon)',color:'#3a5f7d',knobs:FX_TYPES.flanger.knobs,make:()=>modDelay(.003,.0028,.75)};
for(const k of['stone','mistress'])MENUS['Pédales'].unshift(['+ '+FX_TYPES[k].name,()=>addPedal(k)]);
const KEY={i2600:'2600',poly5:'p5',ms20:'ms',linn:'ln',drums:'drums'};let last='2600';
for(const w of insts)w.addEventListener('pointerdown',()=>last=KEY[w.id],true);
const quick=el('select',0,0);quick.id='quick';quick.add(new Option('+ Pédale…',''));for(const k in FX_TYPES)quick.add(new Option(FX_TYPES[k].name,k));$('vox')?.remove();$('menus').after(quick);bars['2600'].bar.insertBefore(vox,bars['2600'].who);
quick.onchange=()=>{audio();addPedal(quick.value,null,true,last);say('Pédale sur '+BUS[last][1]);quick.value=''};
// tempo commun
const bpm=el('input',0,0),lab=el('label',0,0,'BPM ');lab.id='bpm';lab.append(bpm);bpm.type='number';bpm.min=60;bpm.max=180;bpm.value=LN.bpm;quick.after(lab);
const setBpm=v=>{v=Math.max(60,Math.min(180,+v||100));drum.bpm=LN.bpm=v;bpm.value=v;showBpm();drumUI()};bpm.onchange=()=>setBpm(bpm.value);setBpm(bpm.value);
for(const w of[$('drums'),$('linn')])w.addEventListener('input',e=>{if(e.target.max>=180)setBpm(e.target.value)});
// une machine lancée pendant que l’autre tourne démarre sur sa prochaine mesure
const popGo=$('drums').querySelector('.go'),sync=(btn,me,other,pos)=>{const f=btn.onclick;btn.onclick=()=>{f();if(me.on&&other.on){me.next=other.next+((16-pos()%16)%16)*15/other.bpm;me[me===drum?'step':'i']=0}}};
sync(popGo,drum,LN,()=>LN.i);sync(lnGo,LN,drum,()=>drum.step);
// MIDI : canal par instrument (Auto = suit le clavier) et voyants
const chan={};for(const k of['2600','p5','ms','ln']){const s=el('select',0,0);s.add(new Option('MIDI auto',0));for(let i=1;i<17;i++)s.add(new Option('Canal '+i,i));bars[k].bar.insertBefore(s,bars[k].who);chan[k]=s}
const led=(t,c)=>{const e=el('b','mled',0,t);e.style.color=c;return e},li=led('IN','#0a0'),lo=led('OUT','#d00');lab.after(li,lo);
const blink=e=>{e.classList.add('hit');setTimeout(()=>e.classList.remove('hit'),90)};
const eng={'2600':[local.on,local.off],p5:[n=>P5.on(n),n=>P5.off(n)],ms:[n=>MS.on(n),n=>MS.off(n)],ln:[n=>{audio();LN.hit((n+60)%16)},()=>{}]};
onMidi=({data:[s,n,v]})=>{blink(li);const t=s&0xf0,c=(s&15)+1;if(t!=0x90&&t!=0x80)return;let to=Object.keys(chan).filter(k=>+chan[k].value==c);if(!to.length&&!+chan[target]?.value)to=[target];for(const k of to)eng[k][t==0x90&&v?0:1](n)};
addEventListener('change',e=>{if(e.target.id=='in')li.classList.toggle('on',!!e.target.value);if(e.target.id=='out')lo.classList.toggle('on',!!e.target.value)});
const sendOn=play;play=n=>{sendOn(n);midiOut&&blink(lo)};
// installation sauvegardée et retrouvée à la réouverture
const wins=[...insts,$('kbd'),$('scope')];
const save=()=>{try{localStorage.jamsyn=JSON.stringify({P,w:cables,fx:fxState(),p5:P5.v,ms:[MS.v,MS.w],ln:LN.steps,bpm:drum.bpm,ch:Object.fromEntries(Object.entries(chan).map(([k,s])=>[k,s.value])),poly,win:wins.map(w=>[w.hidden,w.classList.contains('float'),w.style.left,w.style.top,w.style.width])})}catch(e){}};
try{const s=JSON.parse(localStorage.jamsyn||'null');if(s){apply({...s.P,w:s.w,fx:s.fx});Object.assign(P5.v,s.p5);draws.forEach(f=>f());Object.assign(MS.v,s.ms[0]);MS.w=s.ms[1];for(const k in msKnobs)msKnobs[k]();msDraw();LN.steps=s.ln;lnShow();setBpm(s.bpm);for(const k in s.ch)chan[k].value=s.ch[k];poly=s.poly;voxShow();
  s.win.forEach(([h,fl,x,y,wd],i)=>{const w=wins[i];w.hidden=h;if(fl){w.classList.add('float');document.body.append(w);Object.assign(w.style,{left:x,top:y,width:wd,zIndex:++top_})}})}}catch(e){}
setInterval(save,2000);addEventListener('pagehide',save);
// fenêtres toujours cadrées : la hauteur suit la largeur, sans bandes noires
fitBody=w=>{const b=w.querySelector('.body');if(w.hidden||!w.clientWidth)return;if(w.id=='drums'||w.id=='vcs3'||w.id=='synthi'||w.id=='eko'||w.id=='cr78'){w.style.height='auto';return}const head=w.querySelector('.title').offsetHeight+w.querySelector('.ibar').offsetHeight,face=b?.querySelector('.face');
  const ratio=w.id=='i2600'?1984/1455:face?+face.dataset.ratio||1960/408:b.offsetWidth/b.offsetHeight;
  if(w.classList.contains('max')){const wd=Math.min(desk.clientWidth,(desk.clientHeight-head)*ratio);w.style.width=wd+'px';w.style.left=(desk.clientWidth-wd)/2+'px';w.dataset.max=1}else if(w.dataset.max){delete w.dataset.max;w.style.width=w.style.left=''}
  const h=Math.round(head+w.clientWidth/ratio)+'px';if(w.style.height!=h)w.style.height=h;
  if(face)face.style.width=w.clientWidth+'px';else if(b){b.style.top=(head+w.clientWidth/ratio/2)+'px';b.style.transform=`scale(${w.clientWidth/b.offsetWidth})`}};
new MutationObserver(()=>insts.forEach(fitBody)).observe(desk,{subtree:true,attributes:true,attributeFilter:['class','hidden']});insts.forEach(fitBody);
join.textContent='Créer / rejoindre ce code';code.placeholder='Invente ton code (4 lettres min.)';
$('sign').textContent='JamSyn · '+$('sign').textContent;document.title='JamSyn';
}
