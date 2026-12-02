'use strict';
/* =====================================================================
   HATIRLATICI — üç katman:
   1) uygulama açık/arka plandayken: saat gelince bildirim (service worker ile)
   2) ana ekrana kurulu PWA + destekleyen tarayıcı: periyodik arka plan kontrolü
   3) her yerde çalışan yol: telefonun takvimine günlük tekrar eden hatırlatma (.ics)
   Durum, service worker'ın okuyabilmesi için Cache Storage'a yazılır.
   ===================================================================== */
window.HT = (() => {
  const DESTEK = 'Notification' in window && 'serviceWorker' in navigator;
  const ayar = () => (S && S.hatirlat) || {acik:false, saat:'21:00'};
  const izin = () => DESTEK ? Notification.permission : 'denied';
  let zamanlayici = null;

  function durum(){
    if (!S || !S.gunler) return null;
    const g = S.gunler[dk()], ids = g ? Object.keys(g.h) : [], bitti = g ? ids.filter(id => yapildi(g,id)).length : 0;
    return {tarih: dk(), bitti, toplam: ids.length || (S.gorevler||[]).length, saat: ayar().saat, acik: ayar().acik, ad: S.ad};
  }
  async function durumYaz(){
    try { const d = durum(); if (!d || !('caches' in window)) return;
      const c = await caches.open('seviye-durum'); await c.put('durum.json', new Response(JSON.stringify(d), {headers:{'Content-Type':'application/json'}})); } catch(e) {}
  }
  function mesaj(d){
    const kalan = d.toplam - d.bitti;
    return {baslik:'Sistem bildirimi', govde: kalan > 0 ? `${kalan} görevin bekliyor, ${d.ad}. Gece yarısından önce bitir.` : 'Bugünkü görevlerin tamam. Serin güvende.'};
  }
  async function bildir(zorla){
    const d = durum(); if (!d || (!zorla && d.bitti >= d.toplam)) return;
    if (izin() !== 'granted') return;
    const m = mesaj(d);
    try { const r = await navigator.serviceWorker.ready; await r.showNotification(m.baslik, {body:m.govde, icon:'icon.svg', badge:'icon.svg', tag:'gunluk', renotify:true, data:{url:location.href}}); }
    catch(e) { try { new Notification(m.baslik, {body:m.govde, tag:'gunluk'}); } catch(_) {} }
  }
  function kur(){
    clearTimeout(zamanlayici); durumYaz();
    const a = ayar(); if (!a.acik || izin() !== 'granted') return;
    const [s, d] = a.saat.split(':').map(Number), simdi = new Date(), hedef = new Date();
    hedef.setHours(s, d, 0, 0);
    if (hedef <= simdi) { if (S.sonHatirlatma !== dk()) { S.sonHatirlatma = dk(); kaydet(); bildir(); } return; }
    zamanlayici = setTimeout(() => { S.sonHatirlatma = dk(); kaydet(); bildir(); }, Math.min(hedef - simdi, 2**31-1));
  }
  async function periyodik(){
    try { const r = await navigator.serviceWorker.ready;
      if (!('periodicSync' in r)) return false;
      const st = await navigator.permissions.query({name:'periodic-background-sync'});
      if (st.state !== 'granted') return false;
      await r.periodicSync.register('hatirlat', {minInterval: 60*60*1000}); return true;
    } catch(e) { return false; }
  }
  async function ac(){
    if (!DESTEK) { toast('Bu tarayıcı bildirimleri desteklemiyor. Takvim hatırlatmasını kullan.'); return; }
    const p = await Notification.requestPermission();
    if (p !== 'granted') { toast('Bildirim izni verilmedi. Takvim hatırlatmasını kullanabilirsin.'); render(); return; }
    S.hatirlat = {...ayar(), acik:true}; kaydet(); kur(); const pr = await periyodik();
    toast(pr ? 'Hatırlatıcı açık (arka planda da kontrol edilir)' : 'Hatırlatıcı açık'); render();
  }
  function takvim(){
    const [s, d] = ayar().saat.split(':'), t = dk().replace(/-/g,''), bas = `${t}T${s}${d}00`;
    const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Seviye Sistemi//TR','BEGIN:VEVENT',`UID:seviye-${Date.now()}@seviye`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').slice(0,15)}Z`,`DTSTART:${bas}`,'DURATION:PT10M','RRULE:FREQ=DAILY',
      'SUMMARY:Seviye Sistemi — günlük görevler','DESCRIPTION:Görevlerini tamamla, serini koru.',
      'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Günlük görevler','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
    const u = URL.createObjectURL(new Blob([ics], {type:'text/calendar'})), l = document.createElement('a');
    l.href = u; l.download = 'seviye-hatirlatici.ics'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 2000);
    toast('Takvim dosyası indi. Açıp "Ekle" de, her gün hatırlatır.');
  }
  function ayarHTML(){
    const a = ayar(), p = izin();
    return `<div class="win"><div class="ttl">Hatırlatıcı</div>
      <div class="sub">Görevlerin bitmediyse seçtiğin saatte haber verir.</div>
      <label class="f" for="htSaat">Saat</label><input type="time" id="htSaat" value="${a.saat}">
      <div class="seg" style="margin-top:10px"><button class="${a.acik&&p==='granted'?'on':''}" data-act="htAc">Açık</button><button class="${a.acik&&p==='granted'?'':'on'}" data-act="htKapat">Kapalı</button></div>
      ${p==='denied'?'<div class="dim small" style="margin-top:6px">Bildirim izni kapalı. Tarayıcı ayarlarından açabilirsin.</div>':''}
      <button class="btn full" style="margin-top:12px" data-act="htTakvim">📅 Telefon takvimine ekle</button>
      <div class="dim small" style="margin-top:6px">En garantili yol: telefonun takvimi her gün bu saatte hatırlatır, uygulama kapalı olsa bile.</div>
      ${a.acik&&p==='granted'?'<button class="btn ghost full" style="margin-top:8px" data-act="htDene">Şimdi bir deneme bildirimi gönder</button>':''}</div>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-act^="ht"]'); if (!b || !S) return;
    const a = b.dataset.act;
    if (a==='htAc') ac();
    else if (a==='htKapat') { S.hatirlat = {...ayar(), acik:false}; kaydet(); kur(); render(); toast('Hatırlatıcı kapalı'); }
    else if (a==='htTakvim') takvim();
    else if (a==='htDene') bildir(true);
  });
  document.addEventListener('change', e => {
    if (e.target.id !== 'htSaat' || !S) return;
    S.hatirlat = {...ayar(), saat: e.target.value || '21:00'}; kaydet(); kur(); toast('Hatırlatma saati: ' + S.hatirlat.saat);
  });
  document.addEventListener('visibilitychange', () => { if (S) { durumYaz(); kur(); } });
  setInterval(durumYaz, 60000);
  if (typeof S !== 'undefined' && S) kur();
  return { ayarHTML, kur, durumYaz };
})();
