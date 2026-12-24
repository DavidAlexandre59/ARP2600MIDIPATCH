// Prises : id : [x, y, 'o' sortie | 'i' entrée]
const J={};
const add=(t,list)=>{for(const[id,x,y]of list)J[id]=[x,y,t]};
add('o',[['o1saw',423,516],['o1pul',423,585],['o2tri',662,516],['o2saw',713,516],['o2sin',662,585],['o2pul',713,585],['o3tri',927,516],['o3saw',978,516],['o3sin',927,585],['o3pul',978,585],['vcfo',1386,550],['env',1590,550],['ar',1539,727],['vcao',1641,550],['mixo',1911,457],['lfot',433,1124],['lfos',433,1190],['noise',1141,1190],['ring',943,1190],['sh',1631,1368],['invo',1572,1226],['lago',1572,1440]]);
add('i',[['k1',270,990],['m0',321,990],['m1',372,990],['m2',423,990],['k2',509,990],['m3',560,990],['m4',611,990],['m5',662,990],['m6',713,990],['k3',774,990],['m7',825,990],['m8',876,990],['m9',927,990],['m10',978,990],['x3',1030,990],['v1',1081,990],['v2',1132,990],['v3',1183,990],['no',1234,990],['kb',1285,990],['fe',1336,990],['x4',1387,990],['x7',1641,990],['x8',1692,990],['x9',1743,990],['vca',1795,990],['y0',1886,990],['y1',1937,990],['y7',841,1440],['y8',943,1440],['shin',1631,1190],['inv',1506,1190],['lag',1200,1440]]);
const svg=document.getElementById('c'),NS='http://www.w3.org/2000/svg',COL=['#ff3b3b','#2a8cff','#ffd21f','#2ee05a','#ff9a1f','#c56bff'];
const mk=(tag,a,parent=svg)=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);parent.append(e);return e};
const layer=mk('g',{'pointer-events':'none'}),holes={};
let drag=null,colorN=0;const views=new Map();
function pos(ev){const r=svg.getBoundingClientRect();return[100+(ev.clientX-r.left)*1984/r.width,90+(ev.clientY-r.top)*1455/r.height]}
function near(p){let best=null,d=36;for(const id in J){const h=Math.hypot(J[id][0]-p[0],J[id][1]-p[1]);if(h<d){d=h;best=id}}return best}
function view(color){const g=mk('g',{},layer),path=()=>mk('path',{fill:'none','stroke-linecap':'round'},g);
  const v={g,color,shadow:path(),line:path(),plugs:[0,1].map(()=>{const p=mk('g',{},g);mk('circle',{r:19,fill:'#ddd'},p);mk('circle',{r:13,fill:color},p);return p}),m:null,vel:[0,0]};
  v.shadow.setAttribute('stroke','#0008');v.shadow.setAttribute('stroke-width',14);v.line.setAttribute('stroke',color);v.line.setAttribute('stroke-width',9);return v}
function frame(){
  const all=cables.map(w=>[views.get(w),J[w[0]],J[w[1]]]);if(drag&&drag.end)all.push([drag.v,J[drag.from],drag.end]);
  for(const[v,a,b]of all){if(!v)continue;const tx=(a[0]+b[0])/2,ty=(a[1]+b[1])/2+40+Math.hypot(b[0]-a[0],b[1]-a[1])*.28;
    v.m=v.m||[tx,(a[1]+b[1])/2];for(const k of[0,1]){v.vel[k]=(v.vel[k]+((k?ty:tx)-v.m[k])*.09)*.86;v.m[k]+=v.vel[k]}
    const d=`M${a[0]} ${a[1]}Q${v.m[0]} ${v.m[1]} ${b[0]} ${b[1]}`;v.line.setAttribute('d',d);v.shadow.setAttribute('d',d);
    [a,b].forEach((p,i)=>v.plugs[i].setAttribute('transform',`translate(${p[0]},${p[1]})`))}
  requestAnimationFrame(frame)}
function hint(from){for(const id in holes)holes[id].setAttribute('stroke',from&&J[id][2]!=J[from][2]?'#fff':'transparent')}
function syncCables(){for(const[w,v]of views)if(!cables.includes(w)){v.g.remove();views.delete(w)}for(const w of cables)if(!views.has(w))views.set(w,view(COL[colorN++%6]))}
function connect(a,b){const w=J[a][2]=='o'?[a,b]:[b,a];cables=cables.filter(c=>c[1]!=w[1]);cables.push(w);syncCables();if(drag){views.get(w).g.remove();views.set(w,drag.v)}rewire()}
function cancel(){if(drag){drag.v.g.remove();drag=null}hint()}
for(const id in J){const[x,y,t]=J[id],c=holes[id]=mk('circle',{cx:x,cy:y,r:24,fill:'transparent',stroke:'transparent','stroke-width':4,'data-j':id});c.style.cssText='pointer-events:all;touch-action:none;cursor:crosshair';
  c.onpointerdown=ev=>{ev.preventDefault();audio();
    if(drag){if(J[drag.from][2]!=t){connect(drag.from,id);drag=null;hint();return}cancel()}
    let from=id;const i=cables.map(w=>w.indexOf(id)>=0).lastIndexOf(true);
    if(i>=0){const w=cables[i];from=w[0]==id?w[1]:w[0];const v=views.get(w);cables.splice(i,1);views.delete(w);rewire();drag={from,v,end:[x,y]}}
    else drag={from,v:view(COL[colorN++%6]),end:[x,y+1]};
    drag.start=id;drag.moved=false;c.setPointerCapture(ev.pointerId);hint(from)};
  c.onpointermove=ev=>{if(drag){drag.end=pos(ev);if(Math.hypot(drag.end[0]-x,drag.end[1]-y)>30)drag.moved=true}};
  c.onpointerup=ev=>{if(!drag)return;const to=near(pos(ev));
    if(to&&to!=drag.from&&J[to][2]!=J[drag.from][2]){connect(drag.from,to);drag=null;hint()}
    else if(drag.moved||drag.start!=drag.from)cancel()};
}
svg.onpointermove=ev=>{if(drag)drag.end=pos(ev)};
function setCables(list){cancel();cables=list.map(w=>[...w]);syncCables();rewire()}
addEventListener('keydown',e=>{if(e.key=='Escape')cancel()});
frame();
