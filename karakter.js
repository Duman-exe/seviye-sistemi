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
    const c = KAR[id].renk, k = ++n, I = s => `${s}-${k}`;
    // ortak tanımlar: gölgeli kumaş, kenar ışığı, parıltı, arka amblem
    const defs = `<defs>
      <linearGradient id="${I('kumas')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22365f"/><stop offset=".55" stop-color="#0d1730"/><stop offset="1" stop-color="#050912"/></linearGradient>
      <linearGradient id="${I('kenar')}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${c}"/><stop offset=".35" stop-color="${c}" stop-opacity=".25"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>
      <linearGradient id="${I('cel')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6478"/><stop offset=".45" stop-color="#2a3142"/><stop offset="1" stop-color="#11151f"/></linearGradient>
      <linearGradient id="${I('sac')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset=".5" stop-color="#1c2f66"/><stop offset="1" stop-color="#0b1330"/></linearGradient>
      <linearGradient id="${I('vizor')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".55"/></linearGradient>
      <radialGradient id="${I('aura')}"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset=".6" stop-color="${c}" stop-opacity=".12"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${I('cekirdek')}"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
    </defs>`;
    const arka = `<circle class="kr-aura" cx="100" cy="100" r="98" fill="url(#${I('aura')})"/>
      <g class="kr-arka" fill="none" stroke="${c}" opacity=".35"><circle cx="100" cy="92" r="78" stroke-dasharray="2 5"/><circle cx="100" cy="92" r="66"/>
        <polygon points="100,30 154,61 154,123 100,154 46,123 46,61" stroke-width=".8"/></g>
      <g class="kr-toz" fill="${c}"><rect x="28" y="60" width="3" height="3"/><rect x="170" y="44" width="2" height="2"/><rect x="160" y="120" width="3" height="3"/><rect x="36" y="130" width="2" height="2"/><rect x="150" y="80" width="2" height="2"/></g>`;
    let govde = '', bas = '';
    if (id==='aria') {
      govde = `<path d="M14 220C20 176 52 156 100 152C148 156 180 176 186 220Z" fill="url(#${I('kumas')})"/>
        <path d="M14 220C20 176 52 156 100 152C148 156 180 176 186 220Z" fill="url(#${I('kenar')})" opacity=".55"/>
        <path d="M14 220C20 176 52 156 100 152C148 156 180 176 186 220" fill="none" stroke="${c}" stroke-width="1.6"/>
        <path d="M44 220 56 186M156 220 144 186M78 220 84 196M122 220 116 196" stroke="#04070f" stroke-width="3" opacity=".6"/>
        <path d="M66 158 100 204 134 158" fill="none" stroke="${c}" stroke-width="2"/><path d="M72 160 100 198 128 160" fill="none" stroke="#fff" stroke-width=".6" opacity=".6"/>
        <circle cx="100" cy="196" r="16" fill="url(#${I('cekirdek')})" class="kr-cekirdek"/>
        <polygon class="kr-cekirdek" points="100,187 108,191.5 108,200.5 100,205 92,200.5 92,191.5" fill="#fff" opacity=".9"/>`;
      bas = `<path d="M36 122C30 54 64 12 100 12C136 12 170 54 164 122C160 154 136 172 100 174C64 172 40 154 36 122Z" fill="url(#${I('kumas')})"/>
        <path d="M36 122C30 54 64 12 100 12C136 12 170 54 164 122C160 154 136 172 100 174C64 172 40 154 36 122Z" fill="url(#${I('kenar')})" opacity=".7"/>
        <path d="M36 122C30 54 64 12 100 12C136 12 170 54 164 122" fill="none" stroke="${c}" stroke-width="1.8"/>
        <path d="M100 14C82 30 76 50 78 60M100 14C118 30 124 50 122 60" fill="none" stroke="${c}" stroke-width=".7" opacity=".5"/>
        <path d="M60 98C60 66 78 52 100 52C122 52 140 66 140 98C140 132 122 154 100 156C78 154 60 132 60 98Z" fill="#050913"/>
        <path d="M66 100C66 72 81 60 100 60C119 60 134 72 134 100C134 128 119 147 100 149C81 147 66 128 66 100Z" fill="#0d1838"/>
        <path d="M66 112C70 134 84 148 100 149C116 148 130 134 134 112C126 126 114 134 100 134C86 134 74 126 66 112Z" fill="#16264d"/>
        <path d="M60 94 68 70C76 56 88 48 100 48C112 48 124 56 132 70L140 94 130 84 126 100 118 76 110 102 103 74 95 102 88 78 82 100 74 82 68 98Z" fill="url(#${I('sac')})" stroke="${c}" stroke-width=".8"/>
        <path d="M88 78 92 96M103 76 104 98M117 78 114 96" stroke="#fff" stroke-width="1" opacity=".55" stroke-linecap="round"/>
        <path class="kr-goz" d="M64 103H136L130 119H70Z" fill="url(#${I('vizor')})"/>
        <path d="M70 108H130" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".95"/>
        <path class="kr-tara" d="M68 112H132" stroke="#fff" stroke-width=".8" opacity=".6"/>
        <path d="M118 106 126 106" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M66 124 74 132V144M134 124 126 132V144" fill="none" stroke="${c}" stroke-width="1" opacity=".8"/>
        <circle cx="74" cy="144" r="1.6" fill="${c}"/><circle cx="126" cy="144" r="1.6" fill="${c}"/>
        <rect class="kr-agiz" x="92" y="137" width="16" height="2.4" rx="1.2" fill="${c}"/>
        <path d="M148 96 160 88V112L148 106Z" fill="url(#${I('cel')})" stroke="${c}" stroke-width="1"/><circle class="kr-cekirdek" cx="154" cy="99" r="2.4" fill="${c}"/>`;
    } else if (id==='kage') {
      govde = `<path class="kr-atki" d="M126 146C152 142 174 130 199 138C184 150 176 164 154 172C142 166 132 158 126 146Z" fill="${c}"/>
        <path class="kr-atki" d="M126 146C152 142 174 130 199 138" fill="none" stroke="#fff" stroke-width=".8" opacity=".5"/>
        <path d="M10 220C18 176 54 160 100 158C146 160 182 176 190 220Z" fill="url(#${I('kumas')})"/>
        <path d="M10 220C18 176 54 160 100 158C146 160 182 176 190 220Z" fill="url(#${I('kenar')})" opacity=".5"/>
        <path d="M10 220C18 176 54 160 100 158C146 160 182 176 190 220" fill="none" stroke="${c}" stroke-width="1.6"/>
        <path d="M22 196 56 176 66 204 34 214Z" fill="url(#${I('cel')})" stroke="${c}" stroke-width="1"/><path d="M28 200 54 186" stroke="#fff" stroke-width=".7" opacity=".4"/>
        <path d="M150 172 176 132" stroke="#3b3f52" stroke-width="7" stroke-linecap="round"/><path d="M146 178 156 168" stroke="${c}" stroke-width="4"/><circle cx="176" cy="132" r="4" fill="${c}"/>
        <path d="M100 172V220M80 176 74 220M120 176 126 220" stroke="#04070f" stroke-width="2.5" opacity=".7"/>
        <path d="M58 146C78 162 122 162 142 146L146 170C122 186 78 186 54 170Z" fill="#2a1550"/>
        <path d="M58 146C78 162 122 162 142 146L146 170C122 186 78 186 54 170Z" fill="url(#${I('kenar')})" opacity=".6"/>
        <path d="M66 160C86 170 114 170 134 160" fill="none" stroke="${c}" stroke-width=".8" opacity=".6"/>`;
      bas = `<path d="M62 92C62 66 80 52 100 52C120 52 138 66 138 92C138 124 120 148 100 150C80 148 62 124 62 92Z" fill="#0c0e20"/>
        <path d="M70 94C70 72 84 62 100 62C116 62 130 72 130 94C130 120 116 140 100 142C84 140 70 120 70 94Z" fill="#14173a"/>
        <path d="M52 106 38 64 61 76 52 36 77 58 84 18 102 52 120 14 125 56 150 36 141 76 164 64 148 106 137 86C128 72 116 66 100 66C84 66 72 72 63 86Z" fill="url(#${I('sac')})" stroke="${c}" stroke-width="1.4"/>
        <path d="M61 76 70 88M84 18 90 52M120 14 116 50M141 76 132 86M77 58 80 70M125 56 122 68" stroke="#fff" stroke-width="1.1" opacity=".5" stroke-linecap="round"/>
        <path d="M64 82H136L134 92H66Z" fill="url(#${I('cel')})" stroke="${c}" stroke-width="1"/><rect x="92" y="80" width="16" height="13" rx="1" fill="url(#${I('cel')})" stroke="${c}" stroke-width="1"/>
        <path d="M96 86H104M100 82V91" stroke="${c}" stroke-width="1.4"/>
        <path class="kr-bant" d="M136 84 158 76 154 88 170 90 150 96Z" fill="${c}" opacity=".85"/>
        <g class="kr-goz"><path d="M70 102 96 108 94 115 72 110Z" fill="#fff" stroke="${c}" stroke-width="2"/><path d="M130 102 104 108 106 115 128 110Z" fill="#fff" stroke="${c}" stroke-width="2"/>
          <circle cx="88" cy="109" r="1.4" fill="${c}"/><circle cx="112" cy="109" r="1.4" fill="${c}"/></g>
        <path d="M68 98 92 103M132 98 108 103" stroke="#06060f" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M64 118C78 124 122 124 136 118L134 136C122 152 78 152 66 136Z" fill="#1a0d38"/>
        <path d="M64 118C78 124 122 124 136 118L134 136C122 152 78 152 66 136Z" fill="url(#${I('kenar')})" opacity=".5"/>
        <path d="M64 118C78 124 122 124 136 118" fill="none" stroke="${c}" stroke-width="1.5"/>
        <path class="kr-agiz" d="M76 130H124" stroke="${c}" stroke-width="1.2" opacity=".8"/><path d="M100 122V146" stroke="#06060f" stroke-width="1.5" opacity=".7"/>
        <path d="M118 90 128 106" stroke="${c}" stroke-width="1.6"/>`;
    } else {
      govde = `<path d="M40 150C20 170 14 200 12 220H188C186 200 180 170 160 150Z" fill="#5b1a1a" opacity=".85"/>
        <path d="M58 158H142L154 220H46Z" fill="url(#${I('cel')})"/><path d="M58 158H142L154 220H46Z" fill="url(#${I('kenar')})" opacity=".4"/>
        <path d="M72 172H128M68 190H132M64 208H136" stroke="#0a0d16" stroke-width="2" opacity=".7"/>
        <path d="M4 220C2 176 22 152 66 150L82 186 58 220Z" fill="url(#${I('cel')})" stroke="${c}" stroke-width="2"/>
        <path d="M12 196C14 176 28 164 60 162" fill="none" stroke="${c}" stroke-width="1" opacity=".7"/><path d="M8 208C10 190 26 178 58 176" fill="none" stroke="#fff" stroke-width=".7" opacity=".35"/>
        <path d="M196 220C198 176 178 152 134 150L118 186 142 220Z" fill="url(#${I('cel')})" stroke="${c}" stroke-width="2"/>
        <path d="M188 196C186 176 172 164 140 162" fill="none" stroke="${c}" stroke-width="1" opacity=".7"/>
        <circle cx="30" cy="186" r="2.2" fill="#c9cfdb"/><circle cx="46" cy="172" r="2.2" fill="#c9cfdb"/><circle cx="170" cy="186" r="2.2" fill="#c9cfdb"/><circle cx="154" cy="172" r="2.2" fill="#c9cfdb"/>
        <circle cx="100" cy="192" r="22" fill="url(#${I('cekirdek')})" class="kr-cekirdek"/><circle cx="100" cy="192" r="9" fill="#fff" class="kr-cekirdek"/>
        <circle cx="100" cy="192" r="15" fill="none" stroke="${c}" stroke-width="1.5"/><circle cx="100" cy="192" r="19" fill="none" stroke="${c}" stroke-width=".7" stroke-dasharray="3 3" class="kr-halka2"/>`;
      bas = `<path d="M58 76 22 34 46 88Z" fill="url(#${I('cel')})" stroke="${c}" stroke-width="1.5"/><path d="M142 76 178 34 154 88Z" fill="url(#${I('cel')})" stroke="${c}" stroke-width="1.5"/>
        <path d="M30 44 50 80M170 44 150 80" stroke="#fff" stroke-width=".8" opacity=".45"/>
        <path d="M100 2 112 36 100 30 88 36Z" fill="${c}"/><path d="M100 2 104 26" stroke="#fff" stroke-width="1" opacity=".7"/>
        <path d="M54 108C50 56 74 30 100 30C126 30 150 56 146 108L140 140C126 160 74 160 60 140Z" fill="url(#${I('cel')})"/>
        <path d="M54 108C50 56 74 30 100 30C126 30 150 56 146 108L140 140C126 160 74 160 60 140Z" fill="url(#${I('kenar')})" opacity=".55"/>
        <path d="M54 108C50 56 74 30 100 30C126 30 150 56 146 108L140 140C126 160 74 160 60 140Z" fill="none" stroke="${c}" stroke-width="2"/>
        <path d="M100 32V90" stroke="#0a0d16" stroke-width="3"/><path d="M98 34V88" stroke="#fff" stroke-width=".8" opacity=".35"/>
        <path d="M70 52C80 40 90 36 98 35" fill="none" stroke="#fff" stroke-width="1.4" opacity=".4" stroke-linecap="round"/>
        <path d="M62 92H138L130 110H70Z" fill="#05070c"/>
        <path class="kr-goz" d="M66 95H134L127 107H73Z" fill="url(#${I('vizor')})"/><path d="M74 100H126" stroke="#fff" stroke-width="1.6" opacity=".9"/>
        <path d="M94 110H106L104 142H96Z" fill="#0a0d16" stroke="${c}" stroke-width=".8"/>
        <path d="M62 116 86 121 90 144M138 116 114 121 110 144" fill="none" stroke="${c}" stroke-width="1.2" opacity=".8"/>
        <circle cx="70" cy="82" r="2.2" fill="#c9cfdb"/><circle cx="130" cy="82" r="2.2" fill="#c9cfdb"/><circle cx="78" cy="132" r="2" fill="#c9cfdb"/><circle cx="122" cy="132" r="2" fill="#c9cfdb"/>
        <rect class="kr-agiz" x="88" y="148" width="24" height="2.4" rx="1.2" fill="${c}" opacity=".8"/>`;
    }
    return `<svg class="kr kr-${id}" viewBox="0 0 200 220" style="--kc:${c}" aria-hidden="true">${defs}${arka}<g class="kr-govde">${govde}</g><g class="kr-bas">${bas}</g></svg>`;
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
