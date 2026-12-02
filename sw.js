// Service worker: çevrimdışı önbellek + hatırlatıcı (periyodik arka plan kontrolü, bildirime tıklama)
const C = 'seviye-v11', DURUM = 'seviye-durum';
const F = ['./','index.html','style.css','fx.css','saglam.js','app.js','sfx.js','ikon.js','fx.js','karakter.js','sahne-gl.js','hatirlatici.js',
  'icerik.js','bulut.js','fonts/fonts.css','manifest.json','icon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => Promise.all(F.map(f => c.add(f).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C && x !== DURUM).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});

// --- hatırlatıcı ---
const bugun = () => { const d = new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
async function kontrol(){
  const c = await caches.open(DURUM), r = await c.match('durum.json'); if (!r) return;
  const d = await r.json(); if (!d.acik) return;
  const [s, dk] = (d.saat || '21:00').split(':').map(Number), simdi = new Date();
  if (simdi.getHours()*60 + simdi.getMinutes() < s*60 + dk) return;
  if (d.sonBildirim === bugun()) return;
  const acilmadi = d.tarih !== bugun(), kalan = acilmadi ? d.toplam : d.toplam - d.bitti;
  if (kalan <= 0) return;
  await self.registration.showNotification('Sistem bildirimi', {
    body: acilmadi ? `Bugün sisteme hiç girmedin, ${d.ad}. Görevlerin seni bekliyor.` : `${kalan} görevin bekliyor, ${d.ad}. Gece yarısından önce bitir.`,
    icon: 'icon.svg', badge: 'icon.svg', tag: 'gunluk', renotify: true });
  d.sonBildirim = bugun(); await c.put('durum.json', new Response(JSON.stringify(d), {headers:{'Content-Type':'application/json'}}));
}
self.addEventListener('periodicsync', e => { if (e.tag === 'hatirlat') e.waitUntil(kontrol()); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window', includeUncontrolled:true}).then(l => {
    const a = l.find(c => 'focus' in c); return a ? a.focus() : self.clients.openWindow('./');
  }));
});
