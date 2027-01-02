// ---------- Studio commun : tous les réglages et tous les Play sont partagés dans le salon ----------
(()=>{
const host=()=>!!peer?.id?.startsWith('xeal2600-'),SYN=['drums','ln','tr','eko','cr'];
TP.hears=k=>!links.size||host()||!SYN.includes(k);
const J=JSON.stringify,copy=o=>JSON.parse(J(o)),chan={},seen={},got={};let n=0;
const add=(key,get,set)=>{chan[key]={get,set};seen[key]=J(get())};
const send=(m,only)=>(only?[only]:[...links]).forEach(c=>c.open&&c.send(m));
add('2600',()=>P,v=>{Object.assign(P,v);C.forEach(draw);update()});
add('cables',()=>cables,v=>setCables(v));
add('patch',()=>$('l').value,v=>{$('l').value=v;current=v});
add('poly',()=>poly,v=>{mode(v);document.querySelectorAll('#vox button').forEach(b=>b.classList.toggle('on',+b.dataset.n==v))});
add('p5name',()=>preset.value,v=>preset.value=v);
add('p5',()=>P5.v,v=>{Object.assign(P5.v,v);draws.forEach(f=>f());P5.tune()});
add('ms',()=>[MS.v,MS.w],([v,w])=>{Object.assign(MS.v,v);MS.w=w;for(const k in msKnobs)msKnobs[k]();MS.wire();MS.update();msDraw()});
add('bpm',()=>drum.bpm,v=>{const i=$('bpm').querySelector('input');i.value=v;i.dispatchEvent(new Event('change'))});
const POP=['sel','bank','vol','bal','qj','gu','tb'];
add('pops',()=>POP.map(k=>drum[k]),v=>{POP.forEach((k,i)=>drum[k]=v[i]);[...$('drums').querySelectorAll('input[type=range]')].forEach((e,i)=>e.value=drum[['bpm','vol','bal','qj','gu','tb'][i]]);drumUI()});
add('popsOn',()=>drum.on,v=>{if(drum.on!=v)drumRun(v)});
add('ln',()=>[LN.mix.map(m=>[m.vol,m.pan,m.tune]),LN.steps,LN.swing,lnSel.value],([mix,steps,swing,name])=>{mix.forEach(([vol,pan,tune],i)=>Object.assign(LN.mix[i],{vol,pan,tune}));LN.steps=steps;LN.swing=swing;lnSel.value=name;lnShow()});
add('lnOn',()=>LN.on,v=>{if(LN.on!=v)lnGo.click()});
for(const[k,x]of Object.entries(EX)){if(k=='loop')continue;
  if(k=='pno')add('pnoType',()=>x.preset.value,v=>x.apply(v));
  else if(x.preset)add(k+'Name',()=>x.preset.value,v=>x.preset.value=v);
  if(x.v)add(k,()=>x.v,v=>x.set(copy(v)));
  if(x.playing!==undefined&&!x.steps)add(k+'On',()=>x.playing,v=>{if(x.playing!=v)x.body.querySelector('.go').click()});
  if(x.steps){add(k+'Grid',()=>[x.steps,x.lv,x.sh],([s,l,h])=>{x.steps=s;x.lv=l;x.sh=h;x.show();[...x.body.querySelectorAll('.grid input')].forEach((e,i)=>e.value=l[i])});
    add(k+'On',()=>x.playing,v=>{if(x.playing!=v)x.body.querySelector('.go').click()})}}
add('aksPins',()=>[...EX.aks.pins],v=>{EX.aks.pins=new Set(v);EX.aks.repin()});
add('pins',()=>[...EX.vcs.pins],v=>{EX.vcs.pins=new Set(v);pins3()});
add('harm',()=>EX.rmi.h,v=>{EX.rmi.h=v.slice();EX.rmi.body.querySelectorAll('.harm input').forEach((e,i)=>e.value=v[i]);upRmi()});
const mel=EX.mel.body.querySelector(':scope>select');if(mel)add('melSound',()=>mel.value,v=>mel.value=v);
add('fx',()=>fxState(),list=>{const same=list.length==pedals.length&&list.every((p,i)=>p.type==pedals[i].type);
  if(!same)return fxLoad(list);list.forEach((p,i)=>{const q=pedals[i];q.on=p.on;q.to=p.to;q.sel.value=p.to;q.v=[...p.v];q.fx&&q.fx.set(q.v);q.el.classList.toggle('lit',q.on);[...q.el.querySelectorAll('.knobs b')].forEach((b,j)=>b.style.transform=`rotate(${q.v[j]*27-135}deg)`)});chain()});
// envoi des seuls réglages modifiés ; ce qui vient d'un autre n'est jamais renvoyé
const mine={};let pressed=false;addEventListener('pointerdown',()=>pressed=true,true);addEventListener('pointerup',()=>pressed=false,true);addEventListener('pointercancel',()=>pressed=false,true);
function tick(){for(const k in chan){try{const s=J(chan[k].get());if(s!==seen[k]){seen[k]=s;if(links.size){mine[k]=Date.now();send({st:k,v:s,n:++n})}}}catch(e){}}}
setInterval(tick,120);
const resnap=()=>{for(const k in chan)try{seen[k]=J(chan[k].get())}catch(e){}};
function receive(m,c){if(m.st&&chan[m.st]){const id=c.peer+m.st;if(m.n<=(got[id]||0))return;got[id]=m.n;tick();if(pressed&&Date.now()-(mine[m.st]||0)<600)return;audio();try{if(J(chan[m.st].get())!==m.v)chan[m.st].set(JSON.parse(m.v))}catch(e){console.warn(m.st,e)}resnap()}
  if(m.pad){audio();if(m.pad=='ln')remoteLn(m.k,A.currentTime,m.l);else EX[m.pad]?.hit0(m.k)}}
// frappes à la main sur les boîtes à rythmes : rejouées chez les autres
const remoteLn=LN.hit.bind(LN);
LN.hit=function(k,t,level){remoteLn(k,t,level);if(links.size&&!(LN.on&&t===LN.next))send({pad:'ln',k,l:level})};
for(const key of['tr','eko']){const x=EX[key],on=x.on,names=[...x.body.querySelectorAll('.grid .nm')];x.hit0=on;x.on=k=>{on(k);send({pad:key,k})};names.forEach((b,i)=>b.addEventListener('pointerdown',()=>send({pad:key,k:i})))}
const before=hook;hook=c=>{before(c);c.on('data',m=>m&&receive(m,c));
  c.on('open',()=>{if(host())for(const k in chan)send({st:k,v:J(chan[k].get()),n:++n},c)})};
// ce que MOI je joue (l’hôte, lui, enregistre aussi les rythmes et les sons qui tournent seuls)
const last={},down=new Map();
const playOn=noteOn,playOff=noteOff;noteOn=k=>{down.set(k,target=='drums'?'drums':target);playOn(k)};noteOff=k=>{const t=down.get(k);if(t){last[t]=Date.now();down.delete(k)}playOff(k)};
TP.played=src=>{if(!links.size||host())return true;const now=Date.now(),on=k=>[...down.values()].includes(k)||now-(last[k]||0)<6000;return src=='*'?down.size>0||Object.keys(last).some(on):on(src)};
})();
