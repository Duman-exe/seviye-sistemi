'use strict';
/* =====================================================================
   KARAKTERLER — özgün 3 rehber (SVG portre) + görsel roman tarzı konuşma kutusu
   ARIA (Sistem Rehberi) · KAGE (Gölge Usta) · BORAN (Demir Komutan)
   ===================================================================== */
window.DY = (() => {
  const KAR = {
    aria: {ad:'ARIA',  unvan:'SİSTEM REHBERİ', renk:'#3fe0ff'},
    kage: {ad:'KAGE',  unvan:'GÖLGE USTA',     renk:'#b06bff'},
    boran:{ad:'BORAN', unvan:'DEMİR KOMUTAN',  renk:'#ff8a3d'}
  };
  let n = 0;

  /* ---------- portreler ---------- */
  function portre(id){
    const c = KAR[id].renk, k = ++n, g1 = `kg1-${k}`, g2 = `kg2-${k}`;
    const defs = `<defs><linearGradient id="${g1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2f5c"/><stop offset="1" stop-color="#050a18"/></linearGradient>
      <radialGradient id="${g2}"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
      <circle class="kr-aura" cx="100" cy="105" r="98" fill="url(#${g2})"/>`;
    let govde = '', bas = '';
    if (id==='aria') {
      govde = `<path d="M16 220C22 177 52 157 100 154C148 157 178 177 184 220Z" fill="url(#${g1})" stroke="${c}" stroke-width="2"/>
        <path d="M68 160 100 202 132 160" fill="none" stroke="${c}" stroke-width="1.5" opacity=".7"/>
        <path d="M40 200 64 186M160 200 136 186" stroke="${c}" stroke-width="1" opacity=".5"/>
        <polygon class="kr-cekirdek" points="100,184 109,189 109,199 100,204 91,199 91,189" fill="${c}"/>`;
      bas = `<path d="M38 120C32 56 66 16 100 16C134 16 168 56 162 120C158 152 134 170 100 172C66 170 42 152 38 120Z" fill="url(#${g1})" stroke="${c}" stroke-width="2"/>
        <path d="M52 122C48 72 72 34 100 34C128 34 152 72 148 122" fill="none" stroke="${c}" stroke-width="1" opacity=".45"/>
        <path d="M64 96C64 70 80 57 100 57C120 57 136 70 136 96C136 128 120 151 100 153C80 151 64 128 64 96Z" fill="#0a1330"/>
        <path d="M61 94 71 69C79 57 89 52 100 52C111 52 121 57 129 69L139 94 127 81 121 99 113 77 104 101 98 75 88 99 84 79 76 97Z" fill="#1d3f80" stroke="${c}" stroke-width="1"/>
        <path class="kr-goz" d="M66 105H134L129 119H71Z" fill="${c}"/>
        <path d="M76 112H124" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M66 122 74 130V142M134 122 126 130V142" fill="none" stroke="${c}" stroke-width=".8" opacity=".7"/>
        <rect class="kr-agiz" x="92" y="136" width="16" height="2.4" rx="1.2" fill="${c}"/>`;
    } else if (id==='kage') {
      govde = `<path class="kr-atki" d="M128 150C152 148 172 138 198 146C182 156 172 170 150 174C140 168 132 160 128 150Z" fill="${c}" opacity=".85"/>
        <path d="M12 220C20 176 56 160 100 158C144 160 180 176 188 220Z" fill="url(#${g1})" stroke="${c}" stroke-width="2"/>
        <path d="M100 172V220M78 176 70 220M122 176 130 220" stroke="${c}" stroke-width="1" opacity=".4"/>
        <path d="M60 146C80 160 120 160 140 146L144 168C120 182 80 182 56 168Z" fill="#2a1550" stroke="${c}" stroke-width="1.5"/>`;
      bas = `<path d="M62 92C62 66 80 52 100 52C120 52 138 66 138 92C138 124 120 148 100 150C80 148 62 124 62 92Z" fill="#0d0f22"/>
        <path d="M53 106 41 66 62 77 55 39 78 60 86 22 102 54 118 20 124 58 147 39 140 77 161 66 147 106 137 86C128 72 116 66 100 66C84 66 72 72 63 86Z" fill="#17113a" stroke="${c}" stroke-width="1.5"/>
        <path d="M66 84H134" stroke="${c}" stroke-width="5" opacity=".9"/><path d="M134 84 152 78 148 90Z" fill="${c}"/>
        <g class="kr-goz"><path d="M70 101 95 107 93 113 72 109Z" fill="#fff" stroke="${c}" stroke-width="2"/><path d="M130 101 105 107 107 113 128 109Z" fill="#fff" stroke="${c}" stroke-width="2"/></g>
        <path d="M64 118C78 124 122 124 136 118L134 136C122 152 78 152 66 136Z" fill="#1c0f3a" stroke="${c}" stroke-width="1.5"/>
        <path class="kr-agiz" d="M74 129H126" stroke="${c}" stroke-width="1.2" opacity=".8"/>
        <path d="M118 92 126 104" stroke="${c}" stroke-width="1.5"/>`;
    } else {
      govde = `<path d="M60 158H140L152 220H48Z" fill="#121826" stroke="${c}" stroke-width="1.5"/>
        <path d="M6 220C4 178 24 156 66 154L80 186 56 220Z" fill="url(#${g1})" stroke="${c}" stroke-width="2"/>
        <path d="M194 220C196 178 176 156 134 154L120 186 144 220Z" fill="url(#${g1})" stroke="${c}" stroke-width="2"/>
        <path d="M20 190 60 176M180 190 140 176" stroke="${c}" stroke-width="1" opacity=".6"/>
        <circle class="kr-cekirdek" cx="100" cy="192" r="10" fill="${c}"/><circle cx="100" cy="192" r="15" fill="none" stroke="${c}" stroke-width="1"/>`;
      bas = `<path d="M58 74 24 38 44 86Z" fill="#2b2f3d" stroke="${c}" stroke-width="1.5"/><path d="M142 74 176 38 156 86Z" fill="#2b2f3d" stroke="${c}" stroke-width="1.5"/>
        <path d="M100 6 111 36 100 30 89 36Z" fill="${c}"/>
        <path d="M55 108C51 58 74 32 100 32C126 32 149 58 145 108L140 138C126 158 74 158 60 138Z" fill="url(#${g1})" stroke="${c}" stroke-width="2"/>
        <path d="M100 34V92" stroke="${c}" stroke-width="1" opacity=".5"/>
        <path class="kr-goz" d="M65 95H135L127 108H73Z" fill="${c}"/>
        <path d="M95 108H105L103 140H97Z" fill="#0a0d16" stroke="${c}" stroke-width=".8"/>
        <path d="M62 116 86 121 90 142M138 116 114 121 110 142" fill="none" stroke="${c}" stroke-width="1" opacity=".7"/>
        <circle cx="72" cy="80" r="2" fill="${c}"/><circle cx="128" cy="80" r="2" fill="${c}"/>
        <rect class="kr-agiz" x="90" y="146" width="20" height="2" rx="1" fill="${c}" opacity=".7"/>`;
    }
    return `<svg class="kr kr-${id}" viewBox="0 0 200 220" style="--kc:${c}" aria-hidden="true">${defs}<g class="kr-govde">${govde}</g><g class="kr-bas">${bas}</g></svg>`;
  }

  /* ---------- replikler ---------- */
  const SOZ = {
    motivasyon: {
      aria: ['Küçük adımlar, büyük seviyeler. Bugün de bir adım at, {ad}.', 'Sistem kayıtlarına göre en güçlü olduğun an: pes etmediğin an.',
        'İpucu: Odak sayacını kullanırsan derin çalışma görevin kendiliğinden ilerler.', 'İpucu: Tüm görevleri bitirirsen ganimet sandığı açılır. İçinde kart olabilir.',
        'İpucu: 7 günlük seri sana bir seri dondurucu kazandırır.', 'Profil sekmesinden Avcı Kartını oluşturup arkadaşlarına gönderebilirsin.',
        '66 gün... Bir alışkanlığın otomatiğe bağlanma süresi. Sen bunun neresindesin, {ad}?'],
      kage: ['Disiplin, kimse izlemezken ne yaptığındır.', 'Bahane üretmek de enerji ister. Onu görevlerine harca.',
        'Gölge sessizce güçlenir. Sen de öyle güçlen.', 'Telefonu bırak. Odak, en keskin kılıcındır.',
        'Yorgun musun? Güzel. Demek ki gerçekten çalışıyorsun.', 'Dünkü sen bugün seni izliyor. Onu utandırma.'],
      boran: ['HAYDİ AVCI! Kaslar konfor alanında büyümez!', 'Bir tekrar daha! Her zaman bir tekrar daha!',
        'Ter, zayıflığın bedeni terk edişidir!', 'Bugün çektiğin şınav, yarınki kalkanındır!',
        'Güç bir gecede gelmez. Ama her gün biraz gelir!', 'Kalk, su iç, hareket et! Bedenin sana teşekkür edecek!']
    },
    gorev: {
      aria: ['Görev onaylandı. Sistem memnun.', 'Veri kaydedildi. Zihinsel kapasite artıyor.', 'Harika. Parametrelerin yükseliyor.'],
      kage: ['Sessiz bir zafer. Devam.', 'İrade kası da çalıştırılır. Aferin.', 'Gölgeler seni izliyor. Etkilendiler.'],
      boran: ['İŞTE BU! Bir görev daha düştü!', 'GÜÇ AKIYOR! Sıradaki!', 'Böyle devam et avcı, böyle!']
    }
  };
  const sec = a => a[Math.floor(Math.random()*a.length)];
  const doldur = s => s.replace(/\{ad\}/g, (typeof S!=='undefined' && S && S.ad) || 'Avcı');
  function selam(){
    const h = new Date().getHours(), g = gun(), ids = Object.keys(g.h), bitti = ids.filter(id=>yapildi(g,id)).length;
    const a = h<5 ? `Geç saat, {ad}. Uyku da bir antrenmandır.` : h<11 ? `Günaydın, {ad}. Sistem senin için yeni görevler hazırladı.`
      : h<17 ? `Günün yarısı geride, {ad}. İlerleme: ${bitti}/${ids.length}.` : h<22 ? `Akşam oldu, {ad}. Görevler gece yarısı sıfırlanacak.` : `Gece yarısı yaklaşıyor, {ad}. Kalan görevleri kapat.`;
    const b = bitti===ids.length ? 'Bugünkü tüm görevler tamam. Etkileyici.' : S.seri>=3 ? `${S.seri} günlük serin aktif. Zinciri kırma.` : 'Hazırsan başlayalım. Sistem seni izliyor.';
    return [a, b];
  }

  /* ---------- konuşma kutusu ---------- */
  const el = document.createElement('div'); el.id = 'dy';
  el.innerHTML = `<div class="dy-portre"></div><div class="dy-kutu"><div class="dy-ad"></div><div class="dy-metin"></div><div class="dy-ok">▼</div></div>`;
  document.body.appendChild(el);
  const metin = el.querySelector('.dy-metin');
  const sira2 = []; let aktif = null, yaziT = null, kapatT = null, tam = '', sonKonusma = Date.now();

  function goster(kim, satirlar, sure=5000){
    sira2.push({kim, satirlar:satirlar.map(doldur), sure});
    sonKonusma = Date.now();
    if (!aktif) sonraki();
  }
  function sonraki(){
    const d = sira2.shift();
    if (!d) { gizle(); return; }
    const ayni = el.classList.contains('acik') && el.dataset.kim===d.kim;
    aktif = d;
    const k = KAR[d.kim];
    el.style.setProperty('--kc', k.renk);
    const nav = document.getElementById('nav');
    el.classList.toggle('alt', !nav || nav.style.display==='none');
    if (!ayni) {
      el.querySelector('.dy-portre').innerHTML = portre(d.kim);
      el.classList.remove('acik'); void el.offsetWidth;
    }
    el.dataset.kim = d.kim;
    el.querySelector('.dy-ad').innerHTML = `${k.ad}<span>${k.unvan}</span>`;
    el.classList.add('acik');
    satir();
  }
  function satir(){
    clearTimeout(kapatT); clearInterval(yaziT); yaziT = null;
    if (!aktif) return;
    if (!aktif.satirlar.length) { aktif = null; sonraki(); return; }
    tam = aktif.satirlar.shift(); let i = 0;
    metin.textContent = ''; el.classList.add('konus');
    if (typeof ses==='function') ses('tik');
    yaziT = setInterval(() => {
      i += 1; metin.textContent = tam.slice(0, i); if (i % 3 === 0 && window.SFX) SFX.cal('blip');
      if (i >= tam.length) bitir();
    }, 26);
  }
  function bitir(){
    clearInterval(yaziT); yaziT = null; metin.textContent = tam; el.classList.remove('konus');
    clearTimeout(kapatT); kapatT = setTimeout(satir, aktif ? aktif.sure : 3000);
  }
  function gizle(){
    clearTimeout(kapatT); clearInterval(yaziT); yaziT = null; aktif = null;
    if (!el.classList.contains('acik')) return;
    el.classList.remove('acik', 'konus'); el.classList.add('kapan'); setTimeout(() => el.classList.remove('kapan'), 450);
  }
  el.addEventListener('click', e => { e.stopPropagation(); if (yaziT) bitir(); else satir(); });

  // ekranda başka bir şey (açılış, açılır pencere, anime sahnesi) varken bekle
  const mesgul = () => document.getElementById('intro') || document.getElementById('pop').classList.contains('show') || document.querySelector('.anime');
  function bekle(fn, ms=400, sinir=20000){
    const bas = Date.now();
    setTimeout(function dene(){ if (mesgul()) { if (Date.now()-bas < sinir) setTimeout(dene, 600); return; } fn(); }, ms);
  }

  /* ---------- olaylar ---------- */
  let acildi = false;
  function olay(tip, x={}){
    if (typeof S==='undefined' || !S) return;
    if (tip==='acilis') { if (acildi) return; acildi = true; bekle(() => goster('aria', selam(), 4500), 800); }
    else if (tip==='gorev') { if (Math.random() < .5) { const kim = {guc:'boran',odak:'kage',dis:'kage',bil:'aria',ozg:'aria'}[x] || 'aria';
      bekle(() => { if (!aktif) goster(kim, [sec(SOZ.gorev[kim])], 2500); }, 500, 3000); } }
    else if (tip==='lv') bekle(() => goster('aria', [`Seviye ${x.lv}'e ulaştın, {ad}. Yeni sınırlar açıldı.`], 4000), 500);
    else if (tip==='rank') bekle(() => goster('kage', [`${x.r} rütbesi... Artık seni küçümseyen kalmayacak.`, 'Ama gölgeler daha derin. Devam et.'], 4500), 500);
    else if (tip==='lig') bekle(() => goster('boran', [`${(x.l||{}).ad||''} LİGİ! Rakipler titresin, avcı!`], 4000), 500);
    else if (tip==='ganimet') bekle(() => goster('boran', ['QUEST CLEAR! Bugün tam bir savaşçıydın!', 'Yarın aynı ateşle geri gel!'], 4500), 500);
    else if (tip==='ceza') bekle(() => goster('kage', ['Dün kaçtın. Bugün kaçmak yok.', 'Ceza görevini bitir. Sonra konuşuruz.'], 5000), 500);
    else if (tip==='dondu') bekle(() => goster('aria', ['Seri dondurucu devreye girdi. Bu sefer serini ben kurtardım.', 'Bir dahakine sen kurtar, {ad}.'], 4500), 500);
    else if (tip==='boss') bekle(() => goster('boran', [`${(x.b||{}).ad||'Boss'} yere serildi! İşte benim avcım!`], 4500), 500);
    else if (tip==='sinif') bekle(() => goster('kage', [`Sınıfın değişti: ${(SINIF[x.s]||{}).ad||''}. Yolun şekilleniyor.`], 4500), 500);
  }
  function rastgele(kim){
    kim = KAR[kim] ? kim : sec(Object.keys(KAR));
    sira2.length = 0; aktif = null;
    goster(kim, [sec(SOZ.motivasyon[kim])], 5000);
  }
  // boşta beklerken arada bir karakter çıksın
  setInterval(() => {
    if (typeof S==='undefined' || !S || (typeof ob!=='undefined' && ob) || aktif || mesgul() || document.hidden) return;
    if (typeof sekme!=='undefined' && sekme!=='bugun') return;
    if (Date.now() - sonKonusma < 75000 + Math.random()*60000) return;
    const kim = sec(Object.keys(KAR)); goster(kim, [sec(SOZ.motivasyon[kim])], 5000);
  }, 15000);

  /* ---------- ana menü rehber kartı ---------- */
  function kart(){
    const ids = Object.keys(KAR), kim = ids[hash(dk()+'r') % ids.length], k = KAR[kim], liste = SOZ.motivasyon[kim];
    return `<div class="win rehber" style="--line:${k.renk};--kc:${k.renk}" data-act="rehber" data-id="${kim}">
      <div class="rh-portre">${portre(kim)}</div>
      <div class="rh-sag"><div class="rh-ad">${k.ad}<span>${k.unvan}</span></div>
        <div class="rh-balon">${esc(doldur(liste[hash(dk()) % liste.length]))}</div>
        <div class="rh-ipucu">Konuşmak için dokun</div></div></div>`;
  }

  // ilk açılış (kurulum): ARIA kendini tanıtır

  // çok karakterli sahne (hikâye bölümleri): ekran boşalınca sırayla konuşurlar
  function sahne(satirlar){ bekle(() => { sira2.length = 0; aktif = null; satirlar.forEach(([kim, m]) => goster(kim, [m], 4200)); }, 500, 60000); }
  return { portre, goster, olay, rastgele, kart, sahne, KAR };
})();

// karakter modülü yüklendi: ilk ekranı portrelerle yeniden çiz
if (typeof render==='function') render();
