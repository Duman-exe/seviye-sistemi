'use strict';
/* =====================================================================
   İÇERİK — haftalık boss, kendi görevini ekleme, karakter hikâyesi
   ===================================================================== */
window.IC = (() => {
  /* ---------- HAFTALIK BOSS ---------- */
  const BOSSLAR = [
    {id:'golem',   ad:'Tembellik Golemi',    renk:'#9aa7bd', tur:'gorev', acik:h => `Bu hafta toplam ${h} görev tamamla.`},
    {id:'hayalet', ad:'Erteleme Hayaleti',   renk:'#a77bff', tur:'tam',   acik:h => `Bu hafta ${h} günün bütün görevlerini bitir.`},
    {id:'hidra',   ad:'Dağınıklık Hidrası',  renk:'#38e8a0', tur:'odak',  acik:h => `Bu hafta odak ve nefes araçlarıyla toplam ${h} dakika çalış.`},
    {id:'ejder',   ad:'Konfor Ejderi',       renk:'#ff6b5a', tur:'guc',   acik:h => `Bu hafta ${h} güç görevi tamamla.`}
  ];
  const pazartesi = (k=dk()) => { const d = kd(k), g = (d.getDay()+6)%7; d.setDate(d.getDate()-g); return dk(d); };
  function hafta(){
    const k = pazartesi();
    S.boss ||= {};
    if (!S.boss[k]) {
      const n = Math.floor(fark('2026-01-05', k)/7);
      let b = BOSSLAR[((n % BOSSLAR.length) + BOSSLAR.length) % BOSSLAR.length];
      if (b.tur==='guc' && !S.gorevler.some(id => QL[id] && QL[id].kat==='guc')) b = BOSSLAR[0];
      const G = S.gorevler.length;
      const hedef = {gorev: Math.max(6, G*4), tam: 3, odak: 120, guc: Math.max(4, S.gorevler.filter(id => QL[id] && QL[id].kat==='guc').length*4)}[b.tur];
      S.boss[k] = {id:b.id, hedef, bas:{dk:(S.say.odakDk||0)+(S.say.medDk||0)}, yenildi:false};
      for (const eski of Object.keys(S.boss)) if (eski < gunEkle(k,-35)) delete S.boss[eski];
    }
    return {k, v:S.boss[k], b:BOSSLAR.find(x => x.id===S.boss[k].id)};
  }
  function ilerleme({k, v, b}){
    let t = 0;
    if (b.tur==='odak') return Math.max(0, (S.say.odakDk||0)+(S.say.medDk||0) - v.bas.dk);
    for (let i=0;i<7;i++) {
      const g = S.gunler[gunEkle(k,i)]; if (!g || !g.h) continue;
      const ids = Object.keys(g.h);
      if (b.tur==='gorev') t += ids.filter(id => yapildi(g,id)).length;
      else if (b.tur==='tam') t += ids.length && ids.every(id => yapildi(g,id)) ? 1 : 0;
      else if (b.tur==='guc') t += ids.filter(id => QL[id] && QL[id].kat==='guc' && yapildi(g,id)).length;
    }
    return t;
  }
  function bossSVG(renk){
    return `<svg viewBox="0 0 120 120" class="boss-svg" style="--bc:${renk}" aria-hidden="true">
      <path class="b-dis" d="M60 6 74 24 96 16 94 40 114 50 98 66 108 88 84 88 76 112 60 98 44 112 36 88 12 88 22 66 6 50 26 40 24 16 46 24Z"/>
      <circle class="b-ic" cx="60" cy="60" r="30"/>
      <path class="b-goz" d="M38 60C46 48 74 48 82 60 74 72 46 72 38 60Z"/>
      <ellipse class="b-bebek" cx="60" cy="60" rx="5" ry="11"/></svg>`;
  }
  function bossHTML(){
    const h = hafta(), t = ilerleme(h), hp = Math.max(0, h.v.hedef - t), oran = hp / h.v.hedef;
    const kalan = 7 - fark(h.k, dk());
    return `<section class="win boss ${h.v.yenildi?'yenildi':''}" style="--line:${h.b.renk};--bc:${h.b.renk}" aria-label="Haftalık boss">
      <div class="boss-ust">${bossSVG(h.b.renk)}<div class="boss-bilgi">
        <div class="boss-etiket">Haftalık boss</div><h2 class="boss-ad">${h.b.ad}</h2>
        <div class="boss-gorev">${h.b.acik(h.v.hedef)}</div></div></div>
      <div class="boss-hp"><div class="bar"><i style="width:${oran*100}%"></i></div>
        <div class="boss-hp-yazi"><span>${h.v.yenildi ? 'Yenildi' : `Can ${hp} / ${h.v.hedef}`}</span><span>${h.v.yenildi ? 'Yeni boss pazartesi' : `${kalan} gün kaldı`}</span></div></div>
    </section>`;
  }
  function bossKontrol(){
    const h = hafta(); if (h.v.yenildi) return;
    if (ilerleme(h) >= h.v.hedef) {
      h.v.yenildi = true; S.say.boss = (S.say.boss||0) + 1;
      const xp = 120 + S.lv*6; xpVer(xp, h.b.ad + ' yenildi');
      const eksik = KARTLAR.map((_,i)=>i).filter(i => !S.kartlar.includes(i));
      let kart; if (eksik.length) { kart = eksik[Math.floor(Math.random()*eksik.length)]; S.kartlar.push(kart); }
      kuyruk.push({tip:'boss', b:h.b, xp, kart});
    }
  }
  function bossPop(q){
    return `<div class="win center boss-pop" style="--line:${q.b.renk}"><div class="isin"></div>
      <div class="ttl" style="color:${q.b.renk}">Boss yenildi</div>${bossSVG(q.b.renk)}
      <div class="big" style="font-size:30px;margin:6px 0">${q.b.ad}</div><div class="big" style="font-size:34px">+${q.xp} EXP</div>
      ${q.kart!==undefined ? `<div class="yeni-kart" style="--c:${STAT[KARTLAR[q.kart][0]].renk}">Ödül kartı</div>${kartHTML(q.kart,false,'buyuk flip')}` : ''}
      <br><button class="btn gold full" data-act="kapat">Ödülü al</button></div>`;
  }

  /* ---------- KENDİ GÖREVİN ---------- */
  function ozelHTML(){
    return `<div class="win"><div class="ttl">Kendi görevini ekle</div>
      <div class="sub">Listede olmayan bir alışkanlık mı var? Kendin tanımla.</div>
      <label class="f" for="ozAd">Görev adı</label><input id="ozAd" maxlength="40" placeholder="Örnek: 20 dakika gitar çal">
      <div class="grid2">
        <div><label class="f" for="ozKat">Özellik</label><select id="ozKat">${Object.entries(STAT).map(([k,s]) => `<option value="${k}">${s.ad.charAt(0)+s.ad.slice(1).toLocaleLowerCase('tr')}</option>`).join('')}</select></div>
        <div><label class="f" for="ozZor">Zorluk</label><select id="ozZor"><option value="kolay">Kolay (+15)</option><option value="orta" selected>Orta (+25)</option><option value="zor">Zor (+40)</option></select></div>
      </div>
      <label class="f" for="ozTip">Nasıl ölçülsün?</label>
      <select id="ozTip"><option value="tik">Yaptım / yapmadım</option><option value="sayac">Sayı (tekrar, sayfa…)</option><option value="sure">Süre (dakika)</option></select>
      <div class="grid2" id="ozHedefAlan" hidden>
        <div><label class="f" for="ozHedef">Günlük hedef</label><input id="ozHedef" type="number" min="1" max="1000" value="10" inputmode="numeric"></div>
        <div><label class="f" for="ozBirim">Birim</label><input id="ozBirim" maxlength="12" value="tekrar"></div>
      </div>
      <button class="btn full" style="margin-top:12px" data-act="icOzelEkle">Görevi ekle</button></div>`;
  }
  function ozelEkle(){
    const ad = document.getElementById('ozAd').value.trim(); if (ad.length < 2) { toast('Görevin adını yaz'); return; }
    if (S.gorevler.length >= 12) { toast('En fazla 12 görev olabilir. Önce birini çıkar.'); return; }
    const tip = document.getElementById('ozTip').value, h = Math.max(1, Math.min(1000, Number(document.getElementById('ozHedef').value) || 1));
    const id = 'oz_' + Date.now().toString(36);
    const q = {ad, kat:document.getElementById('ozKat').value, tip, zor:document.getElementById('ozZor').value, ic:'◆', ozel:true, sabit:true};
    if (tip !== 'tik') { q.base = q.max = h; }
    if (tip === 'sayac') { q.birim = document.getElementById('ozBirim').value.trim() || 'adet'; q.adim = [1, Math.max(2, Math.round(h/5))].filter((v,i,a) => a.indexOf(v)===i); }
    (S.ozel ||= {})[id] = q; QL[id] = q;
    S.gorevler.push(id); const g = gun(); programEsitle(g); gunDegerlendir(g);
    kaydet(); render(); toast('Görev eklendi: ' + ad);
  }
  document.addEventListener('change', e => { if (e.target.id === 'ozTip') document.getElementById('ozHedefAlan').hidden = e.target.value === 'tik';
    if (e.target.id === 'ozTip' && e.target.value === 'sure') document.getElementById('ozBirim').value = 'dk'; });

  /* ---------- HİKÂYE ---------- */
  const HIKAYE = [
    {gun:1, ad:'Uyanış', s:[['aria','İlk gün kaydedildi. Sistem seni resmen tanıdı.'],['aria','Merak ediyorsundur: Bu Sistem\'i kim kurdu? Ben de bilmiyorum. Sadece bir imza var: "Mimar".'],['boran','Soru sormayı bırak, avcı. Önce terle, cevaplar sonra gelir!']]},
    {gun:3, ad:'Kapı Bekçisi', s:[['boran','Üç gün dayandın. Çoğu kişi ikinci günde bırakır.'],['boran','Ben bu Sistem\'in kapısını bekliyorum. İçeri yalnızca vazgeçmeyenler girer.'],['aria','Boran sert görünür ama seni ilk günden beri izliyor. Etkilendi.']]},
    {gun:7, ad:'Gölgedeki Yüz', s:[['kage','Bir hafta... İzledim seni.'],['kage','Ben de bir zamanlar senin yerindeydim. 41. günde bıraktım.'],['kage','O günden beri gölgeyim. Sana olmasın diye buradayım.']]},
    {gun:14, ad:'İlk Çatlak', s:[['aria','Kayıtlarda tuhaf bir şey buldum. Mimar\'ın notları senin adınla başlıyor.'],['aria','Belki bir hata... Belki değil. Araştırmaya devam edeceğim.'],['kage','Bazı gerçekler hazır olunca açılır. Sen sadece yürü.']]},
    {gun:21, ad:'Alışkanlık Eşiği', s:[['aria','21. gün. Beynindeki yollar kalınlaşıyor. Artık görevler daha az zorlayacak.'],['boran','Daha az zorlayacaksa yükü artıralım! Hahaha!'],['kage','Ya da aynı yükü daha temiz taşı. Ustalık budur.']]},
    {gun:28, ad:'Kage\'nin Sırrı', s:[['kage','Neden 41. günde bıraktığımı sormadın.'],['kage','Mükemmel olamadığım bir gün oldu. "Zaten bozuldu" dedim ve hepsini bıraktım.'],['kage','Bozulan bir gün, bozulan bir yol değildir. Bunu benden öğren.']]},
    {gun:35, ad:'Mimar\'ın Sesi', s:[['aria','Mimar\'ın kayıtlarından bir ses dosyası açıldı. Tek bir cümle var:'],['aria','"Eğer bunu duyuyorsan, otuz beş gündür kendine verdiğin sözü tutuyorsun demektir."'],['boran','Bu ses... sana çok benziyor, avcı.']]},
    {gun:42, ad:'Kage\'yi Geçmek', s:[['kage','Bugün 42. gün. Benim hiç göremediğim gün.'],['kage','Artık benden ileridesin. Gölgem sana kalkan olsun.'],['aria','Kage\'nin enerjisi seninle birleşti. Sistem bunu ilk kez görüyor.']]},
    {gun:49, ad:'Dönüşüm', s:[['boran','Yedi hafta! Bedenin, zihnin, sabahların... Hepsi değişti.'],['boran','İlk gün kapıda titreyen avcıyı hatırlıyor musun? O artık yok.'],['aria','Ölçümlerim aynı şeyi söylüyor. Sen başka birisin.']]},
    {gun:56, ad:'Son Kapı', s:[['aria','Mimar\'ın son kilidi 66. günde açılacak.'],['kage','On gün. En zor on gün, sona yakın olanlardır.'],['boran','Yorulduğunda bana bak. Kapıyı birlikte açacağız!']]},
    {gun:66, ad:'Mimar', s:[['aria','Son kilit açıldı. Mimar\'ın kimliği... senin adınla aynı.'],['aria','Bu Sistem\'i gelecekteki sen kurmuş. Bugünkü sana, bu günlere ulaşabilsin diye.'],['kage','Artık sen de bir Mimar\'sın.'],['boran','Ve Mimarlar asla durmaz! Yeni döngü seni bekliyor!']]}
  ];
  function hikayeKontrol(){
    S.hikaye ||= [];
    const yeni = HIKAYE.findIndex((h,i) => S.say.gun >= h.gun && !S.hikaye.includes(i));
    if (yeni < 0) return;
    S.hikaye.push(yeni); kaydet();
    if (window.DY) { toast(`Yeni hikâye bölümü: ${HIKAYE[yeni].ad}`); DY.sahne(HIKAYE[yeni].s); }
  }
  function hikayeHTML(){
    const acik = S.hikaye || [];
    return `<div class="win hikaye"><div class="ttl">Hikâye</div><div class="sub">Geçerli günler biriktikçe yeni bölümler açılır.</div>
      <ol class="hk-liste">${HIKAYE.map((h,i) => acik.includes(i)
        ? `<li class="acik"><button class="hk-btn" data-act="icHikaye" data-id="${i}"><span class="hk-no">${i+1}</span><span class="hk-ad">${h.ad}</span><span class="hk-oku">Oku</span></button></li>`
        : `<li class="kilit"><span class="hk-no">${i+1}</span><span class="hk-ad">${h.gun}. geçerli günde açılır</span></li>`).join('')}</ol></div>`;
  }

  /* ---------- ortak ---------- */
  function kontrol(){ if (typeof S==='undefined' || !S || !S.gorevler) return; try { bossKontrol(); hikayeKontrol(); } catch(e) { console.error(e); } }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-act^="ic"]'); if (!b || !S) return;
    if (b.dataset.act === 'icOzelEkle') ozelEkle();
    else if (b.dataset.act === 'icHikaye' && window.DY) DY.sahne(HIKAYE[Number(b.dataset.id)].s);
  });
  return { bossHTML, bossPop, ozelHTML, hikayeHTML, kontrol, BOSSLAR, HIKAYE };
})();
