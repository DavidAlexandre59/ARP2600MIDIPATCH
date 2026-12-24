// Instruments en fenêtres : parts égales, ⛶ (ou double clic sur le titre) pour mettre en avant
const desk=el('main',0);desk.id='desk';$('bar').after($('show'),desk);
const i2600=el('section',0,desk);i2600.id='i2600';i2600.append($('w'));makeWin(i2600,'2600',()=>i2600.hidden=true,true);
const insts=[i2600,$('poly5'),$('drums')];
function layout(){const n=insts.filter(w=>!w.hidden&&w.parentNode==desk).length||1,wide=desk.clientWidth>desk.clientHeight*1.2,cols=n==1?1:wide?2:1;
  desk.style.gridTemplateColumns=`repeat(${cols},minmax(0,1fr))`;desk.style.gridTemplateRows=`repeat(${Math.ceil(n/cols)},minmax(0,1fr))`}
// le contenu de chaque instrument est mis à l’échelle de sa fenêtre
function fitBody(w){if(w.id=='poly5'){const f=w.querySelector('.face'),h=w.clientHeight-w.querySelector('.title').offsetHeight-36;f.style.width=Math.max(0,Math.min(w.clientWidth-8,h*1960/408))+'px';return}const b=w.querySelector('.body');if(!b||!w.clientWidth)return;b.style.transform='none';const s=Math.min(1.8,(w.clientWidth-8)/b.offsetWidth,(w.clientHeight-w.querySelector('.title').offsetHeight-8)/b.offsetHeight);b.style.transform=`scale(${s})`}
const watch=new ResizeObserver(()=>{layout();insts.forEach(fitBody)});
for(const w of insts){w.home=desk;desk.append(w);w.classList.add('inst');
  const t=w.querySelector('.title'),m=el('button','mx',0,'⛶');m.setAttribute('aria-label','Mettre en avant');t.lastChild.before(m);
  const big=()=>{const on=!w.classList.contains('max');insts.forEach(x=>x.classList.remove('max'));w.classList.toggle('max',on);w.style.zIndex=++top_};m.onclick=big;t.ondblclick=e=>{if(e.target.tagName!='BUTTON')big()};
  // toucher un synthé le met au premier plan et lui donne le clavier
  w.addEventListener('pointerdown',()=>{if(w.classList.contains('float'))w.style.zIndex=++top_;const t=w==i2600?'2600':w.id=='poly5'?'p5':null;if(t&&t!=target)setTarget(t)},true);
  watch.observe(w)}
watch.observe(desk);
new MutationObserver(layout).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden','class']});
MENUS.Affichage.unshift(['2600',()=>{i2600.hidden=!i2600.hidden},()=>!i2600.hidden]);
MENUS.Affichage.push(['Ranger les instruments',()=>insts.forEach(w=>{w.classList.remove('max','float');w.style.cssText='';desk.append(w)})]);
layout();
Object.keys(insId).forEach(jack);
