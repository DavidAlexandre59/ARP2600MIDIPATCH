{ // ---------- un même canal = toutes les machines jouent ensemble ----------
const chanSel=k=>[...(bars[k]?.bar.querySelectorAll('select')||[])].find(s=>s.options[0]?.text=='MIDI auto');
// Mini Pops : elle reçoit aussi un canal
const pm=el('select',0,0);pm.add(new Option('MIDI auto',0));for(let i=1;i<17;i++)pm.add(new Option('Canal '+i,i));bars.dr.bar.insertBefore(pm,bars.dr.who);
const popKeys=Object.keys(SND);
const engine=k=>EX[k]?(EX[k].on?[n=>EX[k].on(n),n=>EX[k].off(n)]:null):{'2600':[local.on,local.off],p5:[n=>P5.on(n),n=>P5.off(n)],ms:[n=>MS.on(n),n=>MS.off(n)],ln:[n=>{audio();LN.hit((n+60)%16)},()=>{}],dr:[n=>{audio();hit(popKeys[(n+popKeys.length*8-36)%popKeys.length],A.currentTime)},()=>{}]}[k];
const on=c=>Object.keys(INST).filter(k=>+chanSel(k)?.value==c&&engine(k));
const blinkIn=()=>{const l=document.querySelector('.mled');if(l){l.classList.add('hit');setTimeout(()=>l.classList.remove('hit'),90)}};
const held=new Map();
onMidi=({data:[s,n,v]})=>{const t=s&0xf0,c=(s&15)+1;if(t!=0x90&&t!=0x80)return;blinkIn();const id=c+':'+n;
  if(t==0x90&&v){let to=on(c);if(!to.length&&!+(chanSel(target)?.value||0)&&engine(target))to=[target];held.set(id,to);to.forEach(k=>engine(k)[0](n))}
  else{(held.get(id)||[]).forEach(k=>engine(k)[1](n));held.delete(id)}};
// clavier à l’écran ou d’ordinateur : joue aussi les machines réglées sur le même canal
const before=noteOn,beforeOff=noteOff,extra=new Map();
noteOn=n=>{const c=+(chanSel(target)?.value||0),to=c?on(c).filter(k=>k!=target):[];before(n);extra.set(n,to);to.forEach(k=>engine(k)[0](n))};
noteOff=n=>{beforeOff(n);(extra.get(n)||[]).forEach(k=>engine(k)[1](n));extra.delete(n)};
// ---------- disposition de toutes les fenêtres et canaux, sauvegardée ----------
const saveAll=()=>{try{localStorage.jamsyn3=JSON.stringify({win:shared().map(w=>[w.id,snap(w)]),ch:Object.keys(INST).map(k=>[k,chanSel(k)?.value])})}catch(e){}};
try{const d=JSON.parse(localStorage.jamsyn3||'null');if(d){for(const[id,s]of d.win){applyWin(id,s);delete seen[id]}for(const[k,v]of d.ch){const s=chanSel(k);if(s&&v!=null)s.value=v}}}catch(e){}
setInterval(saveAll,1500);addEventListener('pagehide',saveAll);
// ---------- emporter son installation sur un autre ordinateur ----------
const pickFile=el('input',0,document.body);pickFile.type='file';pickFile.accept='.json';pickFile.hidden=true;pickFile.id='setupfile';
window.setupData=()=>{dispatchEvent(new Event('pagehide'));const d={app:'JamSyn'};for(const k of['jamsyn','jamsyn2','jamsyn3','patchs2','pseudo'])d[k]=localStorage[k]??null;return JSON.stringify(d)};
pickFile.onchange=async()=>{try{const t=await pickFile.files[0].text();if(JSON.parse(t).app!='JamSyn')throw 0;localStorage.jamsynImport=t;location.reload()}catch(e){say('Ce fichier n’est pas une installation JamSyn')}pickFile.value=''};
MENUS.Fichier.push(['Exporter mon installation',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([setupData()],{type:'application/json'}));a.download='mon-installation-jamsyn.json';a.click()}],['Importer une installation',()=>pickFile.click()]);
}
