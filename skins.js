{ // habillage : boiseries, voyants, potards et claviers, dans l’esprit des instruments d’époque
const kb=(x,from,to,cls)=>{const k=el('div','ikb '+cls,x.body);let w=0;for(let n=from;n<=to;n++){const black=[1,3,6,8,10].includes(n%12),b=el('button',black?'bk':'',k);if(!black)w++;
  b.dataset.w=w;b.onpointerdown=e=>{e.preventDefault();audio();if(target!=x.key)setTarget(x.key);noteOn(n);const up=()=>{noteOff(n);b.classList.remove('dn');removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};b.classList.add('dn');addEventListener('pointerup',up);addEventListener('pointercancel',up)}}
  for(const b of k.querySelectorAll('.bk'))b.style.left=`calc(${b.dataset.w/w*100}% - ${30/w}%)`;for(const b of k.querySelectorAll('button:not(.bk)'))b.style.width=100/w+'%';return k};
const lamp=(parent,x,color,label)=>{const w=el('span','lampw',parent),i=el('i','jewel',w);i.style.setProperty('--l',color);el('small',0,w,label);setInterval(()=>i.classList.toggle('on',x?x.held.size>0:!!A),80);return i};
const plate=(x,title,sub)=>{const p=el('div','plate',0);el('b',0,p,title);el('small',0,p,sub);x.body.prepend(p);return p};
const paint=(x,colors)=>[...x.body.querySelectorAll('.knob')].forEach((l,i)=>l.style.setProperty('--cap',colors[i%colors.length]));
const skin=(k,c)=>{const x=EX[k];x.w.classList.add('pro',c);return x};

let x=skin('vcs','s-vcs');let p=plate(x,'EMS','voltage controlled studio · hommage VCS 3');lamp(p,null,'#ffb000','Power');lamp(p,x,'#ff2a1a','Signal');
const meter=el('div','meter',p),needle=el('i',0,meter);el('small',0,meter,'NIVEAU');setInterval(()=>needle.style.transform=`rotate(${-48+Math.min(96,level()*260)}deg)`,60);
paint(x,['#2e6fd1','#2e6fd1','#2e6fd1','#c62f2a','#c62f2a','#eee','#2f9a4b','#2f9a4b','#d9b51c','#eee','#eee']);
const low=el('div','deck',x.body);low.append(x.body.querySelector('.matrix'),x.body.querySelector('.joy'));

x=skin('mel','s-mel');p=plate(x,'Mellotron','M400 · tape replay · hommage');lamp(p,null,'#ff7a00','On');lamp(p,x,'#ff2a1a','Tape');
const s=x.body.querySelector(':scope>select'),sw=el('div','rot',x.body);[...s.options].forEach(o=>{const b=el('button',0,sw,o.value);b.onclick=()=>{s.value=o.value;mark()}});const mark=()=>[...sw.children].forEach(b=>b.classList.toggle('on',b.textContent==s.value));setInterval(mark,200);s.hidden=true;
paint(x,['#222']);

x=skin('em','s-em');p=plate(x,'Eminent','310 Unique · hommage');lamp(p,null,'#ff2a1a','Secteur');lamp(p,x,'#38d0ff','Ensemble');
paint(x,['#b8322a','#b8322a','#b8322a','#f4efe0','#f4efe0','#f4efe0','#f4efe0','#d8a63a']);
const tabs=el('div','stops',x.body);[['Cordes',{viola:8,violin:7}],['Violoncelle',{cello:8}],['Orgue 8′',{o8:8}],['Orgue 4′',{o4:7}],['Ensemble',{ens:9}],['Sustain',{sus:8}]].forEach(([name,set],i)=>{const b=el('button','c'+(i>>1),tabs,name);
  b.onclick=()=>{const on=b.classList.toggle('on');for(const id in set)x.v[id]=on?set[id]:0;x.set({...x.v})}});

x=skin('rmi','s-rmi');p=plate(x,'RMI','Harmonic Synthesizer · hommage');lamp(p,null,'#22ff66','Power');lamp(p,x,'#ff2a1a','Gate');
const lights=el('div','lights',x.body),leds=Array.from({length:16},()=>el('i','jewel',lights));setInterval(()=>leds.forEach((l,i)=>{l.style.setProperty('--l',i<8?'#ff3b20':'#ffc400');l.classList.toggle('on',rmi.h[i]>0&&x.held.size>0||rmi.h[i]>6)}),80);
x.body.querySelector('.harm').before(lights);paint(x,['#c9ccd1'])}
