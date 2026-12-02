'use strict';
/* =====================================================================
   SAĞLAMLIK KATMANI — app.js'ten ÖNCE yüklenir.
   1) Kayıt bozulmuşsa son sağlam yedekten geri yükler.
   2) Her gün kaydın bir kopyasını tutar (son 3 gün).
   3) Beklenmedik hataları yakalar, kullanıcıya sakin bir uyarı gösterir.
   ===================================================================== */
(() => {
  const ANA = 'seviye-sistemi-v2', ON = ANA + '-yedek-';
  const oku = k => { try { return localStorage.getItem(k); } catch(e) { return null; } };
  const yaz = (k, v) => { try { localStorage.setItem(k, v); return true; } catch(e) { return false; } };
  const gecerli = ham => { try { const d = JSON.parse(ham); return !!(d && d.v===2 && d.gunler && typeof d.lv==='number' && d.statP); } catch(e) { return false; } };
  const yedekler = () => { const l = []; try { for (let i=0;i<localStorage.length;i++) { const k = localStorage.key(i); if (k && k.startsWith(ON)) l.push(k); } } catch(e) {} return l.sort(); };

  // 1) bozuk kayıt → en yeni sağlam yedek
  const ham = oku(ANA);
  if (ham && !gecerli(ham)) {
    const iyi = yedekler().reverse().find(k => gecerli(oku(k)));
    if (iyi) { yaz(ANA + '-bozuk', ham); yaz(ANA, oku(iyi)); window.__kurtarildi = iyi.slice(ON.length); }
  }
  // 2) günlük yedek (son 3 gün)
  function yedekle(){
    const h = oku(ANA); if (!h || !gecerli(h)) return;
    const d = new Date(), gun = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    yaz(ON + gun, h);
    const l = yedekler(); while (l.length > 3) { try { localStorage.removeItem(l.shift()); } catch(e) { break; } }
  }
  yedekle();
  document.addEventListener('visibilitychange', () => { if (document.hidden) yedekle(); });
  setTimeout(yedekle, 5000); setInterval(yedekle, 60*1000);
  window.__yedekle = yedekle;

  // 3) hata yakalayıcı
  let son = 0;
  function uyar(e){
    console.error('[Sistem hatası]', e);
    if (Date.now() - son < 60000) return; son = Date.now();
    setTimeout(() => { if (typeof toast==='function') toast('Sistemde küçük bir aksaklık oldu. İlerlemen güvende.'); }, 50);
  }
  addEventListener('error', e => uyar(e.error || e.message));
  addEventListener('unhandledrejection', e => uyar(e.reason));
  addEventListener('load', () => { if (window.__kurtarildi && typeof toast==='function') toast('Kayıt hasarlıydı, ' + window.__kurtarildi + ' yedeğinden geri yüklendi.'); });
})();
