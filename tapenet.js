// ---------- Magnétophone partagé dans le salon ----------
// Commandes et pistes sont communes. Chacun enregistre chez lui les pistes qu’il a armées (qualité intacte),
// puis les envoie aux autres à l’arrêt.
(()=>{
const me=()=>peer?.id||'moi',host=()=>!!peer?.id?.startsWith('xeal2600-'),seen=[],incoming=new Map();
const snap=t=>JSON.stringify([t.src,t.owner||'',t.arm,t.vol,t.pan,t.m,t.s]);
const send=(m,only)=>(only?[only]:[...links]).forEach(c=>c.open&&c.send(m));
TP.send=send;TP.mine=t=>!links.size||(t.owner?t.owner==me():host());
TP.label=t=>!links.size||!t.owner?'':t.owner==me()?'Moi':(players.get(t.owner)?.name||'Ami');
TP.tr.forEach((t,i)=>seen[i]=snap(t));
// celui qui choisit l’instrument ou arme la piste en devient le propriétaire
setInterval(()=>TP.tr.forEach((t,i)=>{if(snap(t)==seen[i])return;const old=JSON.parse(seen[i]);if(links.size&&(old[0]!=t.src||(t.arm&&!old[2])))t.owner=me();seen[i]=snap(t);TP.api.refresh();send({tp:'trk',i,s:seen[i]})}),150);
const CHUNK=4096,b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
async function sendTrack(i,first,last,only){const t=TP.tr[i],n=Math.ceil((last-first)/CHUNK),id=me()+':'+i+':'+Date.now();
  for(const c of only?[only]:[...links]){for(let k=0;k<n;k++){const a=first+k*CHUNK,len=Math.min(CHUNK,last-a);if(len<=0||!t.data)break;const pcm=new Int16Array(len*2);
      for(let j=0;j<len;j++)for(let ch=0;ch<2;ch++)pcm[j*2+ch]=Math.max(-1,Math.min(1,t.data[ch][a+j]/2))*32767;
      while(c.dataChannel?.bufferedAmount>1e6)await new Promise(r=>setTimeout(r,20));if(!c.open)break;
      // deux messages au plus par bloc, chacun sous la limite du canal
      const u=new Uint8Array(pcm.buffer),half=8192;for(let h=0;h*half<u.length;h++)c.send({tp:'pcm',id,i,n:n,at:a+h*half/4,total:Math.ceil((last-first)*4/half),d:b64(u.subarray(h*half,(h+1)*half))})}
    if(only)break}}
TP.done=(i,first,last)=>{if(links.size){say('Envoi de la piste '+(i+1)+' aux autres…');sendTrack(i,first,last).then(()=>say('Piste '+(i+1)+' partagée'))}};
function receive(m){if(m.tp=='cmd'){TP.api.cmd(m.c,m.v,true)}
  else if(m.tp=='trk'&&TP.tr[m.i]){const t=TP.tr[m.i],[src,owner,arm,vol,pan,mu,so]=JSON.parse(m.s);Object.assign(t,{src,owner,arm:TP.rec&&t.proc?t.arm:arm,vol,pan,m:mu,s:so});seen[m.i]=snap(t);TP.api.refresh();TP.api.mix()}
  else if(m.tp=='erase'&&TP.tr[m.i])TP.api.erase(m.i);
  else if(m.tp=='pcm'&&TP.tr[m.i]&&A){const s=atob(m.d),u=new Uint8Array(s.length);for(let j=0;j<s.length;j++)u[j]=s.charCodeAt(j);const p=new Int16Array(u.buffer),n=p.length/2,l=new Float32Array(n),r=new Float32Array(n);
    for(let j=0;j<n;j++){l[j]=p[j*2]/32767*2;r[j]=p[j*2+1]/32767*2}TP.api.write(m.i,m.at,l,r);
    const got=(incoming.get(m.id)||0)+1;incoming.set(m.id,got);if(got>=m.total){incoming.delete(m.id);TP.api.saved(m.i);say('Piste '+(m.i+1)+' reçue')}}}
const before=hook;hook=c=>{before(c);c.on('data',m=>m&&m.tp&&receive(m));
  // l’hôte envoie la bande existante au nouvel arrivant
  c.on('open',async()=>{if(!host())return;audio();for(let i=0;i<16;i++){const t=TP.tr[i];if(t.src)c.send({tp:'trk',i,s:snap(t)});if(t.len)await sendTrack(i,0,t.len,c)}})};
})();
