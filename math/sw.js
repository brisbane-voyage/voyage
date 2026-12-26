const CACHE="math-quest-v23";
const FILES=["./","./index.html","./css/math.css","./js/cloud.js","./js/gen.js","./js/curriculum.js","./js/avatar.js","./js/mons-art.js","./js/mons.js","./js/app.js","./js/games.js","./manifest.json","./icon.svg","./icon-180.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("math-quest-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* 有網路時一律先抓最新版（網頁、程式、樣式），抓不到才用離線快取；圖示等其他檔案用快取 */
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET")return;
  const put=res=>{if(res.ok&&q.url.startsWith(self.registration.scope)){const c=res.clone();caches.open(CACHE).then(x=>x.put(q,c))}return res};
  const path=new URL(q.url).pathname;
  if(q.mode==="navigate"||/\.(html|js|css|json)$|\/$/.test(path)){e.respondWith(fetch(q,{cache:"no-cache"}).then(put).catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match("./index.html"))));return}
  e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>r||fetch(q).then(put).catch(()=>caches.match("./index.html"))))});
