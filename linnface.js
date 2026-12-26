// ---------- LinnDrum : façade fournie, commandes actives, voix « variables » 8 bits µ-law ----------
(()=>{
const X=1755,Y=950,RATE=28000,rnd=()=>Math.random()*2-1,cache=[];
// chaque son est calculé une fois à 28 kHz puis compressé en 8 bits µ-law ; l’accord change la vitesse de lecture
const mulaw=v=>{const s=Math.sign(v),c=Math.round(Math.log1p(255*Math.min(1,Math.abs(v)))/Math.log(256)*127)/127;return s*(256**c-1)/255};
const DUR=[.35,.28,.08,.5,.6,.12,.25,.4,.5,.6,.25,.3,.35,.3,1.4,1.9];
function sound(k){if(cache[k])return cache[k];const n=Math.floor(RATE*DUR[k]),b=A.createBuffer(1,n,RATE),d=b.getChannelData(0);let ph=0,hp=0,last=0;
  const sine=f=>{ph+=2*Math.PI*f/RATE;return Math.sin(ph)},noise=()=>{const x=rnd();hp=x-last;last=x;return x},metal=(t,f)=>[1,1.34,1.79,2.21,2.63,3.17].reduce((s,r)=>s+Math.sign(Math.sin(2*Math.PI*f*r*t)),0)/6,e=(t,tc)=>Math.exp(-t/tc);
  for(let i=0;i<n;i++){const t=i/RATE,x=noise();let v=0;
    if(k==0)v=sine(52+95*e(t,.018))*e(t,.11)*1.1+x*e(t,.003)*.4;
    else if(k==1)v=sine(185+80*e(t,.01))*e(t,.05)*.6+(x*.45+hp*.3)*e(t,.085);
    else if(k==2)v=(sine(1750)*.6+hp*.5)*e(t,.012);
    else if(k==3||k==4)v=(hp*.45+metal(t,3100)*.35)*e(t,k==3?.5:.19);
    else if(k==5)v=hp*.5*Math.min(1,t/.012)*e(t,.03);
    else if(k==6)v=(hp*.35+metal(t,4300)*.25)*e(t,.06)*(t<.012?.6:1);
    else if(k<10)v=sine([165,122,88][k-7]*(1+.45*e(t,.05)))*e(t,[.11,.14,.17][k-7])+x*e(t,.006)*.3;
    else if(k<12)v=sine((k==10?330:235)*(1+.12*e(t,.02)))*e(t,.085)+x*e(t,.004)*.25;
    else if(k==12)v=(Math.sign(Math.sin(2*Math.PI*562*t))+Math.sign(Math.sin(2*Math.PI*845*t)))*.22*e(t,.09);
    else if(k==13)v=x*.7*(t<.033?e(t%.011,.004):e(t-.033,.07));
    else v=(hp*.3+metal(t,k==14?3400:2300)*(k==14?.45:.3))*e(t,k==14?.45:.6);
    d[i]=mulaw(v*.9)}
  return cache[k]=b}
const LV={master:8,click:0,chain:null},voices={};
function out(){if(!LV.chain){LV.chain=A.createGain();LV.chain.connect(M.ln)}LV.chain.gain.value=LV.master/8;return LV.chain}
LN.hit=function(k,t=A.currentTime,level=1){const m=this.mix[k],s=A.createBufferSource(),g=A.createGain(),p=A.createStereoPanner();s.buffer=m.buf||sound(k);s.playbackRate.value=2**((m.tune-5)/10);
  const vol=m.vol/7*level*.8;g.gain.setValueAtTime(vol,t);p.pan.value=(m.pan-5)/5;let head=s;
  if(!m.buf&&(k==0||(k>=7&&k<=11))){const f=A.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(k?5200:3200,t);f.frequency.setTargetAtTime(k?900:600,t+.02,.09);s.connect(f);head=f}
  if(k==3){const decay=.012+this.mix[3].tune**2*.0022;g.gain.setTargetAtTime(0,t+.004,decay)}
  head.connect(g);g.connect(p);p.connect(out());
  // une seule voix pour le charleston, une pour les toms, une pour les congas
  const group=k==3||k==4?'hh':k>=7&&k<=9?'tom':k==10||k==11?'cga':k;if(voices[group]){try{voices[group].stop(t)}catch(e){}}voices[group]=s;s.start(t)};
// façade
const face=el('div','face',0);face.dataset.ratio=X/Y;lnBody.textContent='';lnBody.append(face);el('img',0,face).src='linn.jpg';
const at=(e,x,y)=>{e.style.left=(x-60)/X*100+'%';e.style.top=(y-35)/Y*100+'%';face.append(e);return e};
const drag=(e,get,set,px)=>{let y,s;e.onpointerdown=ev=>{ev.preventDefault();audio();y=ev.clientY;s=get();e.setPointerCapture(ev.pointerId)};e.onpointermove=ev=>{if(e.hasPointerCapture(ev.pointerId))set(Math.max(0,Math.min(10,s+(y-ev.clientY)/px())))};e.onwheel=ev=>{ev.preventDefault();set(Math.max(0,Math.min(10,get()-Math.sign(ev.deltaY)*.5)))}};
const draws=[],knob=(x,y,get,set,big,title)=>{const e=at(el('b',big?'lk big':'lk'),x,y);e.title=title;const show=()=>e.style.transform=`translate(-50%,-50%) rotate(${get()*27-135}deg)`;draws.push(show);drag(e,get,v=>{set(v);show()},()=>12)};
[[1028,1,'Accord caisse claire'],[1118,7,'Accord tom haut'],[1204,8,'Accord tom médium'],[1290,9,'Accord tom bas'],[1376,10,'Accord conga haute'],[1466,11,'Accord conga basse'],[1552,3,'Decay charleston']].forEach(([x,k,n])=>knob(x,418,()=>LN.mix[k].tune,v=>LN.mix[k].tune=v,false,n));
knob(1662,410,()=>LV.master,v=>{LV.master=v;A&&out()},true,'Volume');
knob(908,416,()=>(LN.bpm-60)/12,v=>{const i=$('bpm').querySelector('input');i.value=Math.round(60+v*12);i.dispatchEvent(new Event('change'))},true,'Tempo');
const chans=[0,1,2,3,7,8,9,14,15,5,6,10,11,12,13,-1];
[1019,1062,1106,1149,1193,1236,1279,1323,1366,1409,1452,1496,1541,1580,1622,1664].forEach((x,i)=>{const k=chans[i];
  const fader=(y0,y1,key,label)=>{const e=at(el('b','lf'),x,y1);const get=()=>k<0?(key=='vol'?LV.click:5):LN.mix[k][key],set=v=>{if(k<0){if(key=='vol')LV.click=v}else{LN.mix[k][key]=v;if(k==3)LN.mix[4][key]=v}show()};
    const show=()=>e.style.top=(y1-(y1-y0)*get()/10-35)/Y*100+'%';draws.push(show);e.title=label+' '+(k<0?'Click':LS[k][0]);drag(e,get,set,()=>(y1-y0)/10*face.clientWidth/X)};
  fader(553,612,'pan','Panoramique');fader(720,860,'vol','Volume')});
// écrans et voyants
const stepD=at(el('span','lcd',0,'01'),325,527),patD=at(el('span','lcd',0,'11'),322,621);
const led=(x,y)=>at(el('i','lled'),x,y),recLed=led(377,383),percLed=led(822,709),playLed=led(910,752),swL=[483,546,609,673,736,799].map(x=>led(x,517)),qL=[418,481,545,609,672,735,798].map(x=>led(x,548));
const SW=[50,54,58,63,67,71];let rec=false,erase=false,perc=false,quant=2,pattern=1;
const show=()=>{recLed.classList.toggle('on',rec);percLed.classList.toggle('on',perc);playLed.classList.toggle('on',LN.on);const s=SW.findIndex(v=>v>=LN.swing);swL.forEach((l,i)=>l.classList.toggle('on',i==s));qL.forEach((l,i)=>l.classList.toggle('on',i==quant));patD.textContent=pattern+'1'};
const btn=(x,y,title,fn,w=64)=>{const e=at(el('button','lb'),x,y);e.title=title;e.style.width=w/X*100+'%';e.style.height=w/Y*100+'%';e.onpointerdown=ev=>{ev.preventDefault();audio();e.classList.add('dn');setTimeout(()=>e.classList.remove('dn'),120);fn(e);show()};return e};
const press=(k,level)=>{if(erase){LN.steps[k].fill(0);erase=false;say('Effacé : '+LS[k][0]);return}LN.hit(k,A.currentTime,level);
  if(rec&&LN.on){const late=Math.max(0,(LN.next-A.currentTime)*LN.bpm/15),q=quant<2?2:1;let s=Math.round((LN.i-late)/q)*q;LN.steps[k][((s%16)+16)%16]=1}};
// rangée haute : deux jeux de sons, choisis par la touche PERCUSSION ; rangée basse : fûts et cymbale
[[203,[3,1],[5,1]],[283,[3,.55],[5,.55]],[362,[4,1],[6,1]],[443,[7,1],[6,.55]],[524,[8,1],[10,1]],[604,[9,1],[11,1]],[685,[14,1],[12,1]],[765,[14,.55],[13,1]]].forEach(([x,a,b])=>btn(x,757,LS[a[0]][0]+' / '+LS[b[0]][0],()=>press(...(perc?b:a))));
[[200,2,1],[280,1,1],[360,1,.7],[441,1,.4],[522,0,1],[603,0,.6],[684,15,1]].forEach(([x,k,l])=>btn(x,855,LS[k][0],()=>press(k,l)));
btn(764,855,'Percussion',()=>perc=!perc);
btn(913,850,'Play / Stop',()=>lnGo.click());
btn(800,420,'Record',()=>{rec=!rec;if(rec&&!LN.on)lnGo.click()});btn(743,420,'Erase : puis touchez un son',()=>{erase=!erase;say(erase?'Touchez le son à effacer':'')},56);
btn(420,420,'Error correct : précision',()=>quant=quant==2?0:2,56);
btn(483,420,'Timing : moins de swing',()=>setSwing(-1),56);btn(545,420,'Timing : plus de swing',()=>setSwing(1),56);
const setSwing=d=>{const i=Math.max(0,SW.findIndex(v=>v>=LN.swing));LN.swing=SW[Math.max(0,Math.min(5,i+d))]};
const names=Object.keys(LP);[415,480,544,607,671,735,799].forEach((x,i)=>btn(x,620,'Rythme '+(i+1)+' : '+names[i],()=>{pattern=i+1;lnSel.value=names[i];lnPattern(names[i]);say(names[i])}));
bars.ln.bar.insertBefore(lnLoad,bars.ln.who);
setInterval(()=>{if(bars.ln&&!$('linn').hidden){draws.forEach(f=>f());show();stepD.textContent=String(LN.on?(LN.i%16)+1:1).padStart(2,'0')}},120);
let seen=-1;setInterval(()=>{if(LN.on&&A&&LV.click&&LN.i!=seen){seen=LN.i;if(LN.i%4==0){const o=A.createOscillator(),g=A.createGain();o.frequency.value=1500;g.gain.setValueAtTime(LV.click/25,LN.next);g.gain.exponentialRampToValueAtTime(.001,LN.next+.04);o.connect(g);g.connect(out());o.start(LN.next);o.stop(LN.next+.05)}}},25);
draws.forEach(f=>f());show();fitBody($('linn'));
})();
