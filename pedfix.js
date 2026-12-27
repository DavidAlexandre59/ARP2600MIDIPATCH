for(const p of pedals){for(const k in BUS)if(![...p.sel.options].some(o=>o.value==k))p.sel.add(new Option('← '+BUS[k][1],k));p.sel.value=p.to}
// chaque pédale retrouve son instrument, y compris les instruments chargés après les premiers
if(window.savedFx)savedFx.forEach((p,i)=>{const q=pedals[i];if(q&&q.type==p.type&&BUS[p.to]){q.to=p.to;q.sel.value=p.to}});chain();
