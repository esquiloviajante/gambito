// Service worker do Gambito. Para forçar atualização nos aparelhos, aumente a versão.
const V='gambito-v43';
const SHELL=['./','index.html','app.js','cloud.js','supabase-config.js','styles.css','manifest.json','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png','icons/parrot.svg','sounds/lichess-move.mp3'];
const SHELL_URLS=new Set(SHELL.map(path=>new URL(path,self.registration.scope).pathname));
const SHELL_FETCH_TIMEOUT=4000;
// Só estes hosts são guardados (bibliotecas, fontes e Stockfish). APIs do Lichess e chess.com nunca passam pelo cache.
const CDN=['cdnjs.cloudflare.com','cdn.jsdelivr.net','unpkg.com','fonts.googleapis.com','fonts.gstatic.com'];
async function fetchShell(request){
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),SHELL_FETCH_TIMEOUT);
  try{return await fetch(request,{cache:'no-cache',signal:controller.signal})}
  finally{clearTimeout(timeout)}
}
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('gambito-v')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),mine=u.origin===location.origin;
  if(!mine&&!CDN.includes(u.hostname))return;
  if(mine&&(r.mode==='navigate'||SHELL_URLS.has(u.pathname))){
    e.respondWith(caches.open(V).then(async c=>{
      let response;
      try{response=await fetchShell(r)}
      catch(error){
        const hit=await c.match(r,{ignoreSearch:true});
        if(hit)return hit;
        if(r.mode==='navigate'){
          const index=await c.match(new URL('index.html',self.registration.scope).href);
          if(index)return index;
        }
        throw error;
      }
      if(response.ok)e.waitUntil(c.put(r,response.clone()).catch(error=>console.error('Gambito shell cache update failed.',error)));
      return response;
    }));
    return;
  }
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:mine});
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit} // abre na hora e atualiza em segundo plano
    return (await net)||(r.mode==='navigate'?c.match('index.html'):Response.error());
  }));
});
