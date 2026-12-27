// installation importée : appliquée avant tout le reste, puis l'application démarre normalement
try{const d=JSON.parse(localStorage.jamsynImport||'null');if(d){for(const k of['jamsyn','jamsyn2','jamsyn3','patchs2','pseudo'])d[k]!=null?localStorage[k]=d[k]:localStorage.removeItem(k);localStorage.removeItem('jamsynImport')}}catch(e){}
try{window.savedFx=JSON.parse(localStorage.jamsyn||'null')?.fx}catch(e){}
