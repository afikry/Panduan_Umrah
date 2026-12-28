// Menyimpan halaman agar tetap bisa dibuka tanpa internet.
const C='tawaf-v7';
const open=()=>caches.open(C);
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(open().then(c=>c.addAll(['./','index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png'].map(u=>new Request(u,{cache:'reload'})))))});
// Hanya menghapus cache lama milik aplikasi ini, bukan milik halaman lain di alamat yang sama.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tawaf-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Jaringan dulu, tetapi bila sinyal lambat (lebih dari 3 detik) atau gagal, pakai salinan tersimpan.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith((async()=>{
    const c=await open(),hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const cp=r.clone();e.waitUntil(c.put(e.request,cp).catch(()=>{}))}return r});
    if(!hit)return net.catch(async()=>(e.request.mode==='navigate'&&await c.match('index.html'))||Response.error());
    e.waitUntil(net.catch(()=>{}));
    return Promise.race([net.then(r=>r.ok||r.type==='opaque'?r:hit),new Promise(res=>setTimeout(()=>res(hit),3000))]).catch(()=>hit);
  })());
});
