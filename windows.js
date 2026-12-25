// Fenêtres : déplaçables par la barre de titre, rond rouge pour fermer, ▼ pour ranger sous le 2600
let top_=20;
function makeWin(el,title,onClose,docked){
  el.classList.add('win');const bar=document.createElement('div');bar.className='title';
  bar.innerHTML='<button class="x" aria-label="Fermer">×</button><span></span><button class="dk" aria-label="Ranger ou détacher">▼</button>';bar.children[1].textContent=title;el.prepend(bar);
  bar.children[0].onclick=onClose;
  const dock=()=>{el.classList.remove('float');el.style.left=el.style.top='';(el.home||document.getElementById('dock')).append(el)};
  const float=(x,y)=>{if(!el.classList.contains('float')){el.classList.add('float');document.body.append(el)}el.style.left=Math.max(0,Math.min(innerWidth-80,x))+'px';el.style.top=Math.max(0,Math.min(innerHeight-30,y))+'px';el.style.zIndex=++top_};
  bar.children[2].onclick=()=>{if(el.classList.contains('float'))dock();else{const r=el.getBoundingClientRect();float(r.left,r.top-r.height-10)}};
  bar.onpointerdown=e=>{if(e.target.tagName=='BUTTON')return;e.preventDefault();const r=el.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;bar.setPointerCapture(e.pointerId);bar.onpointermove=m=>float(m.clientX-dx,m.clientY-dy)};
  bar.onpointerup=bar.onpointercancel=()=>bar.onpointermove=null;
  if(docked)dock();else float(innerWidth-340,60);
}
function toggle(id){const el=document.getElementById(id);el.hidden=!el.hidden;if(!el.hidden&&el.classList.contains('float'))el.style.zIndex=++top_}
const sc=document.getElementById('scope');makeWin(sc,'Oscilloscope',()=>sc.hidden=true);
const kb=document.getElementById('kbd');makeWin(kb,'Clavier',()=>kb.hidden=true,true);
const cv=sc.querySelector('canvas'),cx=cv.getContext('2d'),wave=new Float32Array(2048),far=new Float32Array(2048);
(function scope(){requestAnimationFrame(scope);if(sc.hidden)return;const{width:w,height:h}=cv;cx.fillStyle='#04140a';cx.fillRect(0,0,w,h);
  cx.strokeStyle='#17472a';cx.lineWidth=1;cx.beginPath();for(let i=1;i<8;i++){cx.moveTo(i*w/8,0);cx.lineTo(i*w/8,h)}for(let i=1;i<4;i++){cx.moveTo(0,i*h/4);cx.lineTo(w,i*h/4)}cx.stroke();
  wave.fill(0);far.fill(0);if(M)M.an.getFloatTimeDomainData(wave);if(window.RA)RA.getFloatTimeDomainData(far);
  const trace=(data,color,width)=>{let s=1;while(s<1000&&!(data[s-1]<0&&data[s]>=0))s++;cx.strokeStyle=color;cx.lineWidth=width;cx.beginPath();for(let i=0;i<w;i++){const y=h/2-data[(s+i*2)%2048]*h*.6;i?cx.lineTo(i,y):cx.moveTo(i,y)}cx.stroke()};
  if(window.RA){trace(wave.map((v,i)=>v+far[i]),'#ffffff',2.5);trace(far,'#ff9a1f',1.2);cx.fillStyle='#ff9a1f';cx.fillText('Amis',40,12);cx.fillStyle='#fff';cx.fillText('Ensemble',75,12)}
  trace(wave,'#4dff88',window.RA?1.2:2);cx.fillStyle='#4dff88';cx.fillText('Moi',8,12)})();
