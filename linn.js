// ---------- Façon LinnDrum (1982) : mixeur volume + panoramique, accords, swing, pas à pas, pads ----------
// [nom, type, fréquence, durée, niveau, accordable]  s = peau, n = bruit, m = métal
const LS=[['Bass','s',55,.32,1],['Snare','S',190,.2,.7,1],['Sidestick','s',900,.04,.5],['Hi-hat','n',9000,.08,.5],['Open hat','n',8000,.35,.3],['Cabasa','n',6500,.09,.3],['Tambourin','m',5200,.18,.14],
['Tom haut','s',210,.3,.7,1],['Tom médium','s',150,.35,.7,1],['Tom bas','s',100,.4,.8,1],['Conga haute','s',340,.18,.55,1],['Conga basse','s',240,.22,.55,1],['Cowbell','m',560,.22,.18],['Clap','c',1400,.18,.6],['Ride','m',3400,.8,.1],['Crash','n',5500,1.3,.25]];
const LN={mix:LS.map(()=>({vol:7,pan:5,tune:5,buf:null})),steps:LS.map(()=>Array(16).fill(0)),sel:0,bpm:100,swing:50,on:false,i:0,next:0,noise:null,
hit(k,t=A.currentTime){const[,type,f0,dur,lvl]=LS[k],m=this.mix[k],g=A.createGain(),pn=A.createStereoPanner(),tune=2**((m.tune-5)/8),f=f0*tune,v=Math.max(.0002,lvl*m.vol/10);pn.pan.value=(m.pan-5)/5;g.connect(pn);pn.connect(M.ln);
  if(m.buf){const s=A.createBufferSource();s.buffer=m.buf;s.playbackRate.value=tune;g.gain.value=m.vol/10;s.connect(g);s.start(t);return}
  if(!this.noise){this.noise=A.createBuffer(1,A.sampleRate*2,A.sampleRate);this.noise.getChannelData(0).forEach((_,j,a)=>a[j]=Math.random()*2-1)}
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  const tone=(wave,fr,drop)=>{const o=A.createOscillator();o.type=wave;o.frequency.setValueAtTime(fr*drop,t);o.frequency.exponentialRampToValueAtTime(fr,t+.04);o.connect(g);o.start(t);o.stop(t+dur)};
  const noise=(type,fr,at=0)=>{const s=A.createBufferSource(),q=A.createBiquadFilter();s.buffer=this.noise;q.type=type;q.frequency.value=fr;s.connect(q);q.connect(g);s.start(t+at);s.stop(t+(type=='bandpass'&&at<.03?at+.012:dur))};
  if(type=='s')tone('sine',f,1.8);if(type=='S'){tone('triangle',f,1.4);noise('highpass',1800*tune)}if(type=='n')noise('highpass',f);if(type=='m')[1,1.48,2.21].forEach(r=>tone('square',f*r,1));
  if(type=='c'){[0,.012,.024].forEach(a=>noise('bandpass',f,a));noise('bandpass',f,.036)}}};
const all8='0 2 4 6 8 10 12 14',all16='0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15';
// rythmes « façon » (créations dans le style, pas des relevés de morceaux) : [tempo, swing, motif] ; numéros = LS
const LP={'Funk minimal, façon Minneapolis':[100,50,{0:'0 7 10',2:'4 12',3:all8,13:'4 12'}],'Pop 80, façon Thriller':[116,54,{0:'0 8',1:'4 12',3:all8,5:all16}],
'Ballade, façon Phil Collins':[86,54,{0:'0 6 8',1:'4 12',3:all8,7:'13',8:'14',9:'15'}],'Synth-pop':[124,50,{0:'0 4 8 12',1:'4 12',3:'2 6 10 14',13:'4 12',6:all8}],
'Italo disco':[120,50,{0:'0 4 8 12',13:'4 12',4:'2 6 10 14',12:'3 7 11'}],'Latin 80':[104,58,{0:'0 8 11',2:'3 6 10 13',10:'2 7 14',11:'4 12 15',12:'0 4 8 12',5:all8}],
'Électro funk':[108,50,{0:'0 3 8 10 11',1:'4 12',3:all16,13:'12'}],'Vide':[100,50,{}]};
const lnBody=panel('linn','linn','Façon LinnDrum',true),lnMix=el('div','lmix',lnBody),lnTune=[];
LS.forEach(([name,,,,,tunable],k)=>{const c=el('div','ch',lnMix),m=LN.mix[k];
  const rng=(key,cls,title)=>{const i=el('input',cls,c);i.type='range';i.min=0;i.max=10;i.step=.5;i.value=m[key];i.title=title+' '+name;i.oninput=()=>m[key]=+i.value};
  if(tunable)rng('tune','tn','Accord');else el('span','tn',c);rng('pan','pn','Panoramique');rng('vol','vl','Volume');el('small',0,c,name)});
const lnCtl=el('div','lctl',lnBody),lnSel=el('select',0,lnCtl);for(const n in LP)lnSel.add(new Option(n,n));
const lnNum=(txt,key,min,max)=>{const l=el('label',0,lnCtl,txt),o=el('output',0,l),i=el('input',0,l);i.type='range';i.min=min;i.max=max;i.value=LN[key];const show=()=>o.textContent=' '+LN[key]+(key=='swing'?' %':'');i.oninput=()=>{LN[key]=+i.value;show()};show();return()=>{i.value=LN[key];show()}};
const showBpm=lnNum('Tempo','bpm',60,180),showSw=lnNum('Swing','swing',50,70),lnGo=el('button','go',lnCtl,'▶ Play'),lnFile=el('input',0,lnCtl),lnLoad=el('button',0,lnCtl,'Charger un son');lnFile.type='file';lnFile.accept='audio/*';lnFile.hidden=true;
const lnName=el('output','lname',lnBody),lnSteps=el('div','lsteps',lnBody),lnPads=el('div','lpads',lnBody);
function lnShow(){lnName.textContent='Pas à pas : '+LS[LN.sel][0];[...lnSteps.children].forEach((b,i)=>b.classList.toggle('on',!!LN.steps[LN.sel][i]))}
for(let i=0;i<16;i++)el('button',0,lnSteps,String(i+1)).onclick=()=>{LN.steps[LN.sel][i]^=1;lnShow()};
LS.forEach(([name],k)=>{el('button',0,lnPads,name).onpointerdown=e=>{e.preventDefault();audio();LN.sel=k;LN.hit(k);lnShow()}});
function lnPattern(n){const[bpm,sw,p]=LP[n];LN.bpm=bpm;LN.swing=sw;LN.steps=LS.map((_,k)=>{const x=(p[k]||'').split(' ');return Array.from({length:16},(_,i)=>+x.includes(''+i))});showBpm();showSw();lnShow()}
lnSel.onchange=()=>{lnPattern(lnSel.value);lnSel.blur()};lnPattern(lnSel.value);
lnGo.onclick=()=>{audio();LN.on=!LN.on;LN.i=0;LN.next=A.currentTime+.05;lnGo.textContent=LN.on?'■ Stop':'▶ Play'};
lnLoad.onclick=()=>lnFile.click();lnFile.onchange=async()=>{const f=lnFile.files[0];if(!f)return;audio();try{LN.mix[LN.sel].buf=await A.decodeAudioData(await f.arrayBuffer());say('Son chargé sur '+LS[LN.sel][0])}catch(e){say('Fichier audio illisible')}lnFile.value=''};
setInterval(()=>{if(!LN.on||!A)return;while(LN.next<A.currentTime+.12){const i=LN.i%16;LN.steps.forEach((s,k)=>s[i]&&LN.hit(k,LN.next));[...lnSteps.children].forEach((b,j)=>b.classList.toggle('now',j==i));
  LN.next+=30/LN.bpm*(i%2?1-LN.swing/100:LN.swing/100);LN.i++}},25);
MENUS.Affichage.splice(4,0,['LinnDrum',...show('linn')]);MENUS.Son.push(['Clavier joue la LinnDrum',()=>setTarget('ln'),()=>target=='ln']);
assign.add(new Option('Clavier → LinnDrum','ln'));
