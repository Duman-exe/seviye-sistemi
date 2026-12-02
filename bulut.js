'use strict';
/* =====================================================================
   BULUT — otomatik yedek (cihazlar arası) + arkadaş ligi (haftalık EXP sıralaması)
   Hesap = kurtarma kodu (id.anahtar). Şifre, e-posta yok.
   ===================================================================== */
window.BL = (() => {
  const VARSAYILAN = ''; // sunucu yayına alınınca adresi buraya yazılır
  const adres = () => { try { return (localStorage.getItem('seviye-sunucu') || VARSAYILAN).replace(/\/$/, ''); } catch(e) { return VARSAYILAN; } };
  const hesap = () => (typeof S!=='undefined' && S && S.bulut && S.bulut.kod) ? S.bulut : null;
  let sonGonderilen = '', mesgul = false, durumYazi = '', ligOnbellek = null, ligZaman = 0;

  async function istek(yontem, yol, govde, kod){
    const k = kod || (hesap() && hesap().kod);
    const r = await fetch(adres() + yol, {method: yontem, headers: {'Content-Type': 'application/json', ...(k ? {Authorization: 'Bearer ' + k} : {})},
      body: govde ? JSON.stringify(govde) : undefined});
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.hata || ('Sunucuya ulaşılamadı (' + r.status + ')'));
    return j;
  }
  const paket = () => { const k = JSON.parse(JSON.stringify(S)); delete k.bulut; return k; };
  function durum(t){ durumYazi = t; const el = document.getElementById('blDurum'); if (el) el.textContent = t; }

  async function gonder(zorla){
    if (!hesap() || !adres() || mesgul) return;
    const p = paket(), imza = JSON.stringify(p); if (!zorla && imza === sonGonderilen) return;
    mesgul = true;
    try {
      const r = await istek('PUT', '/api/yedek', {veri: p}); sonGonderilen = imza; S.bulut.son = r.zaman; kaydet();
      await istek('PUT', '/api/skor', {hafta: haftaKey(), exp: (S.hexp||{})[haftaKey()] || 0, lv: S.lv, rank: rank(S.lv), seri: S.seri, ad: S.ad});
      durum('Son eşitleme: ' + new Date(r.zaman).toLocaleTimeString('tr-TR', {hour:'2-digit', minute:'2-digit'}));
    } catch(e) { durum('Eşitlenemedi: ' + e.message); }
    finally { mesgul = false; }
  }
  function yukle(veri, kod, zaman){
    try { if (S) localStorage.setItem('seviye-yerel-onceki', JSON.stringify(S)); } catch(e) {}
    S = veri; S.bulut = {kod, son: zaman}; if (S.ozel) Object.assign(QL, S.ozel);
    ob = null; sekme = 'bugun'; kaydet(); sonGonderilen = JSON.stringify(paket()); tazele();
  }
  async function cek(){
    if (!hesap() || !adres()) return;
    try { const r = await istek('GET', '/api/yedek');
      if (r.veri && r.zaman > (S.bulut.son || 0) + 1000) { yukle(r.veri, S.bulut.kod, r.zaman); toast('Başka cihazdaki ilerlemen yüklendi'); }
      else sonGonderilen = '';
    } catch(e) { durum('Eşitlenemedi: ' + e.message); }
  }
  async function baglan(){
    try { const r = await istek('POST', '/api/hesap', {ad: S.ad}); S.bulut = {kod: r.kod, son: 0}; kaydet(); await gonder(true); render();
      toast('Buluta bağlandın. Kurtarma kodunu bir yere kaydet.'); }
    catch(e) { toast(e.message); }
  }
  async function kodlaDevam(kod){
    kod = String(kod || '').trim(); if (!/^[0-9a-f]{12}\.[0-9a-f]{48}$/.test(kod)) { toast('Kurtarma kodu hatalı görünüyor'); return; }
    try { const r = await istek('GET', '/api/yedek', null, kod);
      if (!r.veri) { toast('Bu kodla kayıtlı bir ilerleme yok'); return; }
      yukle(r.veri, kod, r.zaman); toast('Hoş geldin geri, ' + S.ad + '!'); }
    catch(e) { toast(e.message); }
  }

  /* ---------- arayüz: Ayarlar ---------- */
  function ayarHTML(){
    if (!adres()) return `<div class="win"><div class="ttl">Bulut ve lig</div>
      <div class="sub">Sunucu henüz bağlanmadı. Adres girilince yedek ve arkadaş ligi açılır.</div>
      <label class="f" for="blAdres">Sunucu adresi</label><input id="blAdres" placeholder="https://…" inputmode="url">
      <button class="btn full" style="margin-top:10px" data-act="blAdresKaydet">Kaydet</button></div>`;
    const h = hesap();
    if (!h) return `<div class="win"><div class="ttl">Bulut ve lig</div>
      <div class="sub">İlerlemen her cihazda aynı olsun ve arkadaşlarınla haftalık ligde yarış.</div>
      <button class="btn gold full" data-act="blBaglan">Buluta bağlan</button>
      <button class="btn ghost full" style="margin-top:8px" data-act="blKodGir">Kurtarma kodum var</button></div>`;
    return `<div class="win"><div class="ttl">Bulut ve lig</div>
      <div class="sub" id="blDurum">${durumYazi || 'Bağlı. İlerlemen otomatik yedekleniyor.'}</div>
      <label class="f" for="blKod">Kurtarma kodun</label>
      <div class="bl-kod"><input id="blKod" readonly value="${h.kod}"><button class="mini" data-act="blKopyala">Kopyala</button></div>
      <div class="dim small" style="margin-top:6px">Bu kodla başka bir telefonda kaldığın yerden devam edersin. Kimseyle paylaşma.</div>
      <button class="btn full" style="margin-top:12px" data-act="blEsitle">Şimdi eşitle</button></div>`;
  }
  /* ---------- arayüz: Profil → arkadaş ligi ---------- */
  function ligHTML(){
    if (!adres() || !hesap()) return `<div class="win"><div class="ttl">Arkadaş ligi</div>
      <div class="sub">Arkadaşlarınla her hafta kim daha çok EXP toplayacak, yarışın.</div>
      <button class="btn full" data-act="blAyaraGit">Ayarlar'dan buluta bağlan</button></div>`;
    setTimeout(ligDoldur, 0);
    return `<div class="win"><div class="ttl">Arkadaş ligi</div>
      <div class="sub">Bu haftanın EXP sıralaması. Her pazartesi sıfırlanır.</div>
      <div id="ligAlan">${ligOnbellek ? ligTablo(ligOnbellek) : '<div class="dim center small">Yükleniyor…</div>'}</div>
      <div class="bl-kod" style="margin-top:12px"><input id="ligKodGir" maxlength="6" placeholder="Lig kodu" autocapitalize="characters"><button class="mini ok" data-act="blKatil">Katıl</button></div>
      <button class="btn full" style="margin-top:8px" data-act="blLigKur">Yeni lig kur</button></div>`;
  }
  function ligTablo(ligler){
    if (!ligler.length) return '<div class="dim small center">Henüz bir ligde değilsin. Lig kur, kodunu arkadaşlarına gönder.</div>';
    return ligler.map(l => `<div class="lig">
      <div class="lig-ust"><b>${esc(l.ad)}</b><span class="lig-kod">${l.kod}</span>
        <button class="mini" data-act="blPaylas" data-id="${l.kod}" data-ad="${esc(l.ad)}">Davet et</button><button class="mini" data-act="blAyril" data-id="${l.kod}">Ayrıl</button></div>
      <ol class="lig-sira">${l.uyeler.map((u,i) => {
        const tembel = l.uyeler.length >= 3 && i === l.uyeler.length-1;
        return `<li class="${u.ben?'ben':''} ${tembel?'tembel':''}"><span class="ls-no">${i+1}</span><span class="rank-mini r-${u.rank}">${u.rank}</span>
          <span class="ls-ad">${esc(u.ad)}${tembel ? '<small>En tembel</small>' : ''}</span><span class="ls-lv">Sv ${u.lv}</span><b class="ls-exp">${u.exp.toLocaleString('tr-TR')}</b></li>`; }).join('')}</ol></div>`).join('');
  }
  async function ligDoldur(zorla){
    const alan = document.getElementById('ligAlan'); if (!alan) return;
    if (!zorla && ligOnbellek && Date.now() - ligZaman < 5000) return; // önce eskisi görünür, sonra tazelenir
    try { await gonder(); const r = await istek('GET', '/api/ligler?hafta=' + haftaKey()); ligOnbellek = r.ligler; ligZaman = Date.now();
      const a = document.getElementById('ligAlan'); if (a) a.innerHTML = ligTablo(r.ligler); }
    catch(e) { const a = document.getElementById('ligAlan'); if (a) a.innerHTML = `<div class="dim small center">${esc(e.message)}</div>`; }
  }

  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-act^="bl"]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'blAdresKaydet') { const v = document.getElementById('blAdres').value.trim(); if (!/^https?:\/\//.test(v)) return toast('Adres http ile başlamalı');
      try { localStorage.setItem('seviye-sunucu', v); } catch(_) {} render(); }
    else if (a === 'blBaglan') baglan();
    else if (a === 'blKodGir') { const k = prompt('Kurtarma kodunu yapıştır:'); if (k) kodlaDevam(k); }
    else if (a === 'blKopyala') { try { await navigator.clipboard.writeText(hesap().kod); toast('Kopyalandı'); } catch(_) { document.getElementById('blKod').select(); } }
    else if (a === 'blEsitle') { await gonder(true); toast('Eşitlendi'); }
    else if (a === 'blAyaraGit') { sekme = 'ayar'; render(); scrollTo(0, 0); }
    else if (a === 'blLigKur') { const ad = prompt('Ligin adı:', S.ad + "'in ligi"); if (!ad) return;
      try { const r = await istek('POST', '/api/lig', {ad}); toast(`Lig kuruldu. Kod: ${r.kod}`); ligDoldur(true); } catch(er) { toast(er.message); } }
    else if (a === 'blKatil') { const k = document.getElementById('ligKodGir').value.trim().toUpperCase(); if (!/^[A-Z0-9]{6}$/.test(k)) return toast('Lig kodu 6 karakter olmalı');
      try { const r = await istek('POST', `/api/lig/${k}/katil`); toast(`${r.ad} ligine katıldın`); ligDoldur(true); } catch(er) { toast(er.message); } }
    else if (a === 'blAyril') { if (!confirm('Bu ligden ayrılmak istiyor musun?')) return;
      try { await istek('POST', `/api/lig/${b.dataset.id}/ayril`); ligDoldur(true); } catch(er) { toast(er.message); } }
    else if (a === 'blPaylas') { const m = `Seviye Sistemi'nde "${b.dataset.ad}" ligine katıl! Kod: ${b.dataset.id}\n${location.origin + location.pathname}`;
      if (navigator.share) navigator.share({text: m}).catch(() => {}); else { try { await navigator.clipboard.writeText(m); toast('Davet metni kopyalandı'); } catch(_) {} } }
  });
  setInterval(() => gonder(), 30000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) gonder(); else cek(); });
  if (hesap()) cek();
  return { ayarHTML, ligHTML, gonder, cek, kodlaDevam, adres };
})();

// bulut modülü yüklendi: ilk ekranı (kurtarma kodu butonu dahil) yeniden çiz
if (typeof render==='function') render();
