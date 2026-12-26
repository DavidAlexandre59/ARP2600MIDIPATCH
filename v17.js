// ---------- tempo global, MIDI automatique, limiteur ----------
{const base=lnPattern;lnPattern=n=>{base(n);LN.bpm=drum.bpm;showBpm()};LN.bpm=drum.bpm;showBpm();
const inp=$('bpm').querySelector('input');inp.addEventListener('input',()=>{const v=+inp.value;if(v>=60&&v<=180){drum.bpm=LN.bpm=v;showBpm();drumUI()}});
setInterval(()=>{if(LN.bpm!=drum.bpm){LN.bpm=drum.bpm;showBpm()}},200);
const a0=audio;audio=()=>{const first=!A;a0();if(first){const c=M.comp;c.threshold.value=-4;c.knee.value=4;c.ratio.value=20;c.attack.value=.003;c.release.value=.2}};
if(navigator.requestMIDIAccess)navigator.requestMIDIAccess().then(m=>{const bind=()=>{const ins=[...m.inputs.values()].filter(p=>!/through/i.test(p.name)),outs=[...m.outputs.values()].filter(p=>!/through/i.test(p.name));
  ins.forEach(p=>p.onmidimessage=e=>{audio();onMidi(e)});midiOut=outs[0]||null;
  for(const[id,list,label]of[['in',ins,'Entrée'],['out',outs,'Sortie']]){const s=$(id);s.innerHTML='';s.add(new Option(label+' : aucune',''));list.forEach(p=>s.add(new Option(p.name,p.id)));s.value=list[0]?.id||''}
  const L=document.querySelectorAll('.mled');L[0]?.classList.toggle('on',!!ins.length);L[1]?.classList.toggle('on',!!outs.length);
  if(ins.length||outs.length){$('midibox').hidden=false;say('MIDI détecté : '+(ins[0]||outs[0]).name)}};m.onstatechange=bind;bind()}).catch(()=>{})}
// ---------- Pianos ----------
{const x=addInst('pno','piano','Pianos','#e8e8e8','pianow');x.midiSel&&0;
const TYPES=['Grand piano de concert','Piano droit','Bastringue désaccordé','Toy piano','Électrique Rhodes','Électrique Wurlitzer','Électrique CP-70','Clavinet'];
let type=0,np=null,held=false;const bufs={};
x.build=()=>{if(np)return;np={f:A.createBiquadFilter(),out:G(),send:G(0),rev:A.createConvolver()};const n=A.sampleRate*2.6,ir=A.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let j=0;j<n;j++)d[j]=(Math.random()*2-1)*Math.pow(1-j/n,3.2)*.35}np.rev.buffer=ir;
  x.input=np.f;np.f.connect(np.out);np.out.connect(M.pno);np.out.connect(np.send);np.send.connect(np.rev);np.rev.connect(M.pno);up()};
const load=()=>{audio();for(const[m,b64]of Object.entries(PIANO_SAMPLES))if(!bufs[m]){bufs[m]=1;const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);A.decodeAudioData(u.buffer).then(b=>bufs[m]=b)}};
function up(){if(!np)return;const v=x.v;glide(np.f.frequency,700*2**(v.bri*.5));glide(np.out.gain,v.vol/8);glide(np.send.gain,v.rev/10);for(const h of x.held.values())for(const o of h.o)o.det&&glide(o.detune,o.det*v.det)}
knobs(x,[['Réglages',[['vol','Volume'],['bri','Brillance'],['rel','Étouffoir'],['det','Désaccord'],['rev','Salle']]]],{vol:7,bri:8,rel:3,det:0,rev:3},up);
const stage=el('div','pstage',x.body),susB=el('button','sus',x.body,'Pédale forte');
function voice(n,g){const t=A.currentTime,list=[],env=G(0);env.connect(g);env.gain.setValueAtTime(1,t);
  const src=(o,det)=>{o.det=det;if(o.detune){o.detune.value=det*x.v.det;list.push(o)}return o};
  const sample=(det,level,dest=env)=>{const keys=Object.keys(bufs).filter(k=>bufs[k]!=1);if(!keys.length)return;const root=keys.reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a),s=A.createBufferSource(),l=G(level);s.buffer=bufs[root];s.playbackRate.value=2**((n-root)/12);s.connect(l);l.connect(dest);src(s,det);s.start(t)};
  const sine=(f,level,decay,det=1,type='sine')=>{const o=mko(type,f),l=G(0);o.connect(l);l.connect(env);l.gain.setValueAtTime(level,t);l.gain.setTargetAtTime(0,t+.003,decay);return src(o,det)};
  const fm=(ratio,index,itc,level,tc)=>{const c=sine(hz(n),level,tc,3),m=mko('sine',hz(n)*ratio),d=G(0);m.connect(d);d.connect(c.frequency);d.gain.setValueAtTime(hz(n)*index,t);d.gain.setTargetAtTime(hz(n)*index*.12,t,itc);list.push(m)};
  const low=2**((60-n)/36);
  if(type==0)sample(1.5,1.1);
  if(type==1){const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=3200;f.connect(env);sample(4,1,f)}
  if(type==2){sample(3,.7);sample(3,.6);const o=list.at(-1);if(o){o.det=-6;o.detune.value=o.base=-18-x.v.det*6}if(list[0])list[0].detune.value=16+x.v.det*3}
  if(type==3){sine(hz(n+12),.35,.35,8);sine(hz(n+12)*3.02,.14,.12,8);sine(hz(n+12)*6.3,.08,.04,8)}
  if(type==4){fm(1,1.6,.25,.4,1.2*low);sine(hz(n)*14,.04,.035)}
  if(type==5){fm(1,3.2,.35,.3,.8*low);const l=mko('sine',5.6),d=G(.25);l.connect(d);d.connect(env.gain);list.push(l)}
  if(type==6){const f=A.createBiquadFilter();f.type='highshelf';f.frequency.value=2200;f.gain.value=9;const h=A.createBiquadFilter();h.type='highpass';h.frequency.value=180;f.connect(h);h.connect(env);sample(7,.9,f)}
  if(type==7){const f=A.createBiquadFilter();f.type='bandpass';f.Q.value=1.3;f.frequency.setValueAtTime(Math.min(9000,hz(n)*9),t);f.frequency.setTargetAtTime(hz(n)*3,t,.12);f.connect(env);for(const[w,l]of[['square',.3],['sawtooth',.3]]){const o=mko(w,hz(n)),a=G(l);o.connect(a);a.connect(f);a.gain.setTargetAtTime(0,t+.01,.45*low);src(o,w=='square'?2:-2)}}
  return list}
poly_(x,voice,()=>held?6:.08+x.v.rel**2*.04,24);const on0=x.on,off0=x.off,pend=new Set();
x.on=n=>{load();pend.delete(n);on0(n)};x.off=n=>{if(held){pend.add(n);return}off0(n)};
susB.onclick=()=>{held=!held;susB.classList.toggle('on',held);if(!held){pend.forEach(off0);pend.clear()}};
addEventListener('keydown',e=>{if(e.code=='Space'&&target=='pno'&&!e.repeat&&!e.target.matches('input,select')){e.preventDefault();susB.click()}});addEventListener('keyup',e=>{if(e.code=='Space'&&target=='pno'&&held)susB.click()});
// visuels : un meuble différent par instrument, avec touches jouables
const R=(x,y,w,h,f,r=4,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`,T=(x,y,s,z,f)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" font-family="Georgia" font-style="italic" font-weight="bold" fill="${f}">${s}</text>`;
function pkeys(x0,y,w,h,from,count){let s='',black='',i=0;const ww=w/count;for(let n=from;i<count;n++){if([1,3,6,8,10].includes(n%12)){black+=R(x0+i*ww-ww*.32,y,ww*.64,h*.62,'#111',2,`data-n="${n}"`);continue}s+=R(x0+i*ww,y,ww-1,h,'url(#ivory)',2,`data-n="${n}"`);i++}return s+black}
const legs=(y,h,xs,f)=>xs.map(v=>`<path d="M${v} ${y}h26l-6 ${h}h-14z" fill="${f}"/>`).join('');
const CASE=[
()=>'<path d="M60 250V60C60 30 90 18 150 18C330 18 330 120 470 120C600 120 640 150 640 250Z" fill="url(#lac)"/><path d="M75 80C200 40 300 130 460 134" stroke="#fff4" stroke-width="5" fill="none"/>'+R(46,240,608,30,'url(#lac)')+pkeys(70,268,560,70,36,35)+R(46,268,24,80,'url(#lac)')+R(630,268,24,80,'url(#lac)')+R(46,338,608,18,'url(#lac)')+legs(356,60,[70,604],'#0c0c0c')+T(350,262,'Concert Grand',18,'#d9b561'),
()=>R(70,20,560,330,'url(#lac)',8)+R(100,48,500,130,'none',4,'stroke="#ffffff2a" stroke-width="3"')+R(110,58,230,110,'url(#pearl)',3,'opacity=".16"')+R(360,58,230,110,'url(#pearl)',3,'opacity=".16"')+R(50,212,600,26,'url(#lac)')+pkeys(80,238,540,70,36,35)+R(50,308,600,20,'url(#lac)')+legs(350,62,[80,594],'#111')+T(350,204,'Upright',20,'#d9b561')+R(250,385,16,8,'#d9b561')+R(342,385,16,8,'#d9b561')+R(434,385,16,8,'#d9b561'),
()=>R(70,20,560,330,'url(#oak)',8)+R(100,45,500,130,'#0003')+'<circle cx="160" cy="185" r="16" fill="#ffd98a"/><circle cx="540" cy="185" r="16" fill="#ffd98a"/>'+pkeys(80,238,540,70,36,35)+R(50,308,600,20,'url(#oak)')+legs(328,84,[80,594],'#4a2710')+T(350,120,'Saloon',44,'#f3d48a'),
()=>R(190,90,320,150,'#c8161d',14)+R(210,108,280,80,'#e8353c',8)+R(170,220,360,22,'#a50f15')+pkeys(190,242,320,52,60,20)+R(170,294,360,16,'#a50f15')+legs(310,100,[195,478],'#8a0d12')+T(350,160,'Toy Piano',32,'#fff'),
()=>'<path d="M70 150Q350 80 630 150V200H70Z" fill="url(#lac)"/>'+R(55,190,590,52,'url(#metal2)')+T(150,224,'Rhodes',28,'#111')+'<circle cx="520" cy="216" r="13" fill="#111"/><circle cx="570" cy="216" r="13" fill="#111"/>'+pkeys(75,242,550,70,28,37)+R(55,312,590,18,'#111')+legs(330,86,[90,584],'#bbb'),
()=>'<path d="M80 120Q350 95 620 120L650 240H50Z" fill="#d8ccb0"/>'+[0,1,2,3,4,5,6,7].map(i=>R(110+i*22,150,10,60,'#8a7c60')+R(420+i*22,150,10,60,'#8a7c60')).join('')+T(350,180,'Wurlitzer',26,'#5a3b1c')+R(40,232,620,14,'#5a3b1c')+pkeys(70,246,560,70,36,35)+R(40,316,620,18,'#d8ccb0')+legs(334,84,[80,594],'#999'),
()=>'<path d="M60 90H430Q520 90 640 200V240H60Z" fill="url(#lac)"/>'+[0,1,2,3,4].map(i=>`<circle cx="${110+i*46}" cy="140" r="14" fill="#ddd" stroke="#555" stroke-width="3"/>`).join('')+T(430,190,'CP-70 Electric Grand',22,'#ddd')+pkeys(75,240,550,70,28,37)+R(55,310,590,18,'#111')+legs(328,90,[90,584],'#aaa'),
()=>R(50,120,600,130,'url(#oak)',10)+R(70,138,560,55,'#111',5)+T(160,174,'Clavinet D6',24,'#eee')+[0,1,2,3,4,5,6].map(i=>R(360+i*36,148,26,34,i%3?'#eee':'#e33',3)).join('')+pkeys(75,240,550,70,40,35)+R(50,310,600,20,'url(#oak)')+legs(330,86,[80,594],'#222')];
const grad=(id,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2=".3" y2="1">${c.map((v,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${v}"/>`).join('')}</linearGradient>`;
function draw(){stage.innerHTML=`<svg viewBox="0 0 700 430"><defs>${grad('lac',['#4a4d55','#0a0a0c','#1c1d22','#000'])}${grad('oak',['#a76a36','#6b3a18','#8a5128'])}${grad('pearl',['#fff','#9bc','#fdf','#fff'])}${grad('metal2',['#fafafa','#9aa0a6','#e2e4e6'])}${grad('ivory',['#cfcabb','#fff','#f4f0e4'])}</defs>${CASE[type]()}</svg>`;
  stage.querySelectorAll('[data-n]').forEach(k=>k.onpointerdown=e=>{e.preventDefault();audio();load();if(target!='pno')setTarget('pno');const n=+k.dataset.n,was=k.getAttribute('fill'),up=()=>{noteOff(n);k.setAttribute('fill',was);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};k.setAttribute('fill','#e8a860');noteOn(n);addEventListener('pointerup',up);addEventListener('pointercancel',up)})}
presets(x,Object.fromEntries(TYPES.map((n,i)=>[n,i])),i=>{[...x.held.keys()].forEach(off0);type=i;draw();x.set({bri:[8,6,9,10,7,7,9,9][i],det:i==2?6:0,rev:i==0?3:i==3?2:1,rel:i==3?6:3});if(A)load()});
x.apply(TYPES[0]);x.preset.addEventListener('change',()=>setTarget('pno'));x.w.addEventListener('pointerdown',()=>A&&load(),true);x.apply(TYPES[0]);
try{const s=JSON.parse(localStorage.jamsynPiano||'null');if(s){x.w.hidden=s.h;x.apply(s.p);x.set(s.v)}}catch(e){}setInterval(()=>{try{localStorage.jamsynPiano=JSON.stringify({h:x.w.hidden,p:x.preset.value,v:x.v})}catch(e){}},2000)}
