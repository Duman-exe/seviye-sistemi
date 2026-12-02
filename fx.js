'use strict';
/* =====================================================================
   SEVİYE SİSTEMİ — GÖRSEL EFEKTLER v4
   Sahne (aurora + büyü dairesi + zemin + parçacıklar), anime sahneleri,
   açılış sinematiği, dokunma dalgası, kartlarda 3D eğim.
   app.js'ten sonra yüklenir; app.js'teki global değişkenleri (S, app, sekme…) okur.
   ===================================================================== */
window.FX = (() => {
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const azMi = () => az || (typeof S!=='undefined' && S && S.efekt==='az');
  const RANK_RENK = {E:'#4aa8ff', D:'#38e8a0', C:'#4aa8ff', B:'#a77bff', A:'#ffb340', S:'#ff3d5a'};
  const RUN = '◆ UYANIŞ ◆ SİSTEM ◆ AVCI ◆ SEVİYE ◆ GÜÇ ◆ DİSİPLİN ◆ ODAK ◆ BİLGELİK ◆ ÖZGÜVEN ◆ 66 GÜN ';
  let px = innerWidth/2, py = innerHeight/2;
  const temaRenk = () => {
    if (typeof S==='undefined' || !S) return '#4aa8ff';
    if (S.mod==='hard') return '#ff4d6a';
    return RANK_RENK[rank(S.lv)] || '#4aa8ff';
  };

  /* ---------- büyü dairesi SVG (arka plan + açılış) ---------- */
  function daireSVG(id){
    const tik = Array.from({length:48}, (_,i) => { const a = i*7.5*Math.PI/180, r1 = i%4 ? 88 : 84;
      return `<line x1="${(Math.cos(a)*r1).toFixed(1)}" y1="${(Math.sin(a)*r1).toFixed(1)}" x2="${(Math.cos(a)*91).toFixed(1)}" y2="${(Math.sin(a)*91).toFixed(1)}"/>`; }).join('');
    const hex = r => Array.from({length:6},(_,i)=>{const a=Math.PI/3*i-Math.PI/2;return (Math.cos(a)*r).toFixed(1)+','+(Math.sin(a)*r).toFixed(1)}).join(' ');
    return `<svg class="mc" viewBox="-100 -100 200 200" aria-hidden="true"><defs><path id="${id}" d="M0,-77 a77,77 0 1,1 0,154 a77,77 0 1,1 0,-154"/></defs>
      <g class="mc-dis"><circle r="97" class="k1"/><circle r="93" class="k2"/><g class="tik">${tik}</g></g>
      <g class="mc-yazi"><text><textPath href="#${id}">${RUN}</textPath></text></g>
      <g class="mc-ic"><circle r="70" class="k3"/><polygon class="u1" points="0,-70 60.6,35 -60.6,35"/><polygon class="u2" points="0,70 60.6,-35 -60.6,-35"/>
        <polygon class="u3" points="${hex(42)}"/><circle r="34" class="k4"/></g>
      <g class="mc-merkez"><polygon points="${hex(16)}" class="u4"/><circle r="5" class="k5"/></g></svg>`;
  }

  /* ---------- sahne katmanları ---------- */
  const sahne = document.createElement('div'); sahne.id = 'sahne';
  sahne.innerHTML = `<div class="aurora a1"></div><div class="aurora a2"></div><div class="aurora a3"></div>
    <div class="bg-daire">${daireSVG('rh-bg')}</div><div class="zemin"></div><div class="ufuk"></div><div class="isik-huzme"></div>`;
  const bg = document.createElement('canvas'); bg.id = 'bg'; sahne.appendChild(bg);
  document.body.prepend(sahne);
  const fx = document.createElement('canvas'); fx.id = 'fx'; document.body.appendChild(fx);
  const bx = bg.getContext('2d'), fxx = fx.getContext('2d');
  let W = 0, H = 0, DPR = 1;
  function boyut(){
    DPR = Math.min(2, devicePixelRatio||1); W = innerWidth; H = innerHeight;
    for (const [c,x] of [[bg,bx],[fx,fxx]]) { c.width = W*DPR; c.height = H*DPR; x.setTransform(DPR,0,0,DPR,0,0); }
  }
  boyut(); addEventListener('resize', boyut);

  // parlayan nokta sprite'ı (shadowBlur yerine — telefonda hızlı)
  let sprite = null, spriteRenk = '';
  function spriteYap(renk){
    if (renk===spriteRenk) return; spriteRenk = renk;
    sprite = document.createElement('canvas'); sprite.width = sprite.height = 64;
    const s = sprite.getContext('2d'), g = s.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#fff'); g.addColorStop(.18,renk); g.addColorStop(.5,renk+'44'); g.addColorStop(1,'transparent');
    s.fillStyle = g; s.fillRect(0,0,64,64);
  }

  /* ---------- arka plan nesneleri ---------- */
  const toz = [], altigen = [], meteor = [], nabiz = [];
  const TOZ_N = Math.min(120, Math.round(innerWidth*innerHeight/5000));
  const tozYap = alt => ({x:Math.random()*W, y:alt ? H+10 : Math.random()*H, r:1.5+Math.random()*Math.random()*12,
    vy:.2+Math.random()*.7, vx:(Math.random()-.5)*.25, a:.2+Math.random()*.6, f:Math.random()*6.28, yildiz:Math.random()<.12});
  for (let i=0;i<TOZ_N;i++) toz.push(tozYap(false));
  for (let i=0;i<7;i++) altigen.push({x:Math.random()*W, y:Math.random()*H, r:14+Math.random()*40, a:Math.random()*6, va:(Math.random()-.5)*.004, vy:-.08-Math.random()*.15, o:.05+Math.random()*.1});
  let sonMeteor = 0, sonNabiz = 0;

  /* ---------- efekt parçacıkları ---------- */
  const fp = [];
  let hedefVurus = null;
  function patlama(x, y, renkler, n=70, hiz=7){
    if (azMi()) return;
    for (let i=0;i<n;i++) {
      const a = Math.random()*6.283, v = hiz*(.25+Math.random()*.9);
      fp.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, l:0, m:30+Math.random()*35, c:renkler[i%renkler.length], b:.8+Math.random()*1.8, g:.05});
    }
  }
  function ucus(x, y, tx, ty, renk, n=16){
    if (azMi()) return;
    for (let i=0;i<n;i++) {
      const a = Math.random()*6.283, v = 3+Math.random()*4;
      fp.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, l:-i*1.5, m:140, c:renk, b:1.5+Math.random()*1.2, tx, ty});
    }
  }
  // anime konsantrasyon çizgileri
  function hizCiz(x, w, h, cx, cy, n, renk, ic){
    const R = Math.hypot(w,h);
    x.fillStyle = renk;
    for (let i=0;i<n;i++) {
      const a = Math.random()*6.283, gen = .003+Math.random()*.011, r0 = ic*(.75+Math.random()*.7);
      x.globalAlpha = .2+Math.random()*.7;
      x.beginPath(); x.moveTo(cx+Math.cos(a)*r0, cy+Math.sin(a)*r0);
      x.lineTo(cx+Math.cos(a-gen)*R, cy+Math.sin(a-gen)*R); x.lineTo(cx+Math.cos(a+gen)*R, cy+Math.sin(a+gen)*R); x.fill();
    }
    x.globalAlpha = 1;
  }

  // FPS bekçisi: ilk dakikada cihaz zorlanırsa efektleri kendiliğinden azalt (kullanıcı seçmediyse)
  const fpsBas = performance.now(); let fpsT = 0, fpsN = 0, fpsDusuk = 0, fpsBitti = false;
  function fpsOlc(ms){
    if (fpsBitti || !ms || ms > 500) return;
    if (performance.now() - fpsBas > 60000 || typeof S==='undefined' || !S || S.efekt) { fpsBitti = !!(S && S.efekt) || performance.now() - fpsBas > 60000; return; }
    fpsT += ms; fpsN++;
    if (fpsT >= 1000) { const fps = fpsN*1000/fpsT; fpsT = 0; fpsN = 0; fpsDusuk = fps < 30 ? fpsDusuk+1 : 0;
      if (fpsDusuk >= 4) { fpsBitti = true; S.efekt = 'az'; S.efektOto = true; kaydet(); sonra();
        if (typeof toast==='function') toast('Cihaz zorlandı, efektler otomatik azaltıldı (Ayarlar → Efektler)'); } }
  }

  let t0 = 0;
  function dongu(t){
    requestAnimationFrame(dongu);
    if (document.hidden) return;
    const dt = Math.min(3, (t-t0)/16.7 || 1); fpsOlc(t - t0); t0 = t;
    const renk = temaRenk();
    bx.clearRect(0,0,W,H);
    if (!azMi()) {
      spriteYap(renk);
      // yüzen altıgenler
      bx.strokeStyle = renk; bx.lineWidth = 1;
      for (const h of altigen) {
        h.y += h.vy*dt; h.a += h.va*dt; if (h.y < -60) { h.y = H+60; h.x = Math.random()*W; }
        bx.globalAlpha = h.o; bx.beginPath();
        for (let i=0;i<6;i++) { const a = h.a+Math.PI/3*i; bx[i?'lineTo':'moveTo'](h.x+Math.cos(a)*h.r, h.y+Math.sin(a)*h.r); }
        bx.closePath(); bx.stroke();
      }
      // enerji nabzı (üstten yayılan halka)
      if (t - sonNabiz > 6500) { sonNabiz = t; nabiz.push({r:20, a:.5}); }
      for (let i=nabiz.length-1;i>=0;i--) { const n = nabiz[i]; n.r += 4*dt; n.a -= .004*dt;
        if (n.a <= 0) { nabiz.splice(i,1); continue; }
        bx.globalAlpha = n.a; bx.lineWidth = 2; bx.beginPath(); bx.arc(W/2, 150, n.r, 0, 6.283); bx.stroke(); }
      bx.lineWidth = 1;
      // kayan yıldızlar
      if (t - sonMeteor > 1800 + Math.random()*2500) { sonMeteor = t;
        meteor.push({x:W*(.3+Math.random()*.9), y:-20, vx:-(6+Math.random()*5), vy:4+Math.random()*3, l:0}); }
      for (let i=meteor.length-1;i>=0;i--) { const m = meteor[i]; m.x += m.vx*dt; m.y += m.vy*dt; m.l += dt;
        if (m.y > H*.75 || m.x < -100) { meteor.splice(i,1); continue; }
        const g = bx.createLinearGradient(m.x, m.y, m.x-m.vx*14, m.y-m.vy*14); g.addColorStop(0,'#fff'); g.addColorStop(.2,renk); g.addColorStop(1,'transparent');
        bx.globalAlpha = .9; bx.strokeStyle = g; bx.lineWidth = 2; bx.beginPath(); bx.moveTo(m.x,m.y); bx.lineTo(m.x-m.vx*14, m.y-m.vy*14); bx.stroke(); }
      // kıvılcım / mana tozu
      bx.globalCompositeOperation = 'lighter';
      for (let i=0;i<toz.length;i++) {
        const p = toz[i];
        p.y -= p.vy*dt; p.x += (p.vx + Math.sin(p.f + t/2400)*.2)*dt;
        if (p.y < -20) toz[i] = tozYap(true);
        const par = .55+.45*Math.sin(p.f + t/600);
        bx.globalAlpha = p.a*par;
        bx.drawImage(sprite, p.x-p.r, p.y-p.r, p.r*2, p.r*2);
        if (p.yildiz) { const k = p.r*1.8*par; bx.strokeStyle = '#fff'; bx.globalAlpha = .6*par; bx.lineWidth = .8;
          bx.beginPath(); bx.moveTo(p.x-k,p.y); bx.lineTo(p.x+k,p.y); bx.moveTo(p.x,p.y-k); bx.lineTo(p.x,p.y+k); bx.stroke(); }
      }
      bx.globalAlpha = 1; bx.globalCompositeOperation = 'source-over';
    }
    // efekt parçacıkları
    fxx.clearRect(0,0,W,H);
    if (!fp.length) return;
    fxx.globalCompositeOperation = 'lighter'; fxx.lineCap = 'round';
    for (let i=fp.length-1;i>=0;i--) {
      const p = fp[i];
      p.l += dt;
      if (p.l < 0) continue;
      if (p.tx!=null) {
        const dx = p.tx-p.x, dy = p.ty-p.y, d = Math.hypot(dx,dy)||1, k = Math.min(1, p.l/18);
        p.vx = p.vx*(1-.08*k) + dx/d*1.5*k; p.vy = p.vy*(1-.08*k) + dy/d*1.5*k;
        if (d < 14 || p.l > p.m) { fp.splice(i,1); if (hedefVurus) { hedefVurus(); hedefVurus = null; } continue; }
      } else {
        p.vx *= .965; p.vy = p.vy*.965 + p.g*dt;
        if (p.l > p.m) { fp.splice(i,1); continue; }
      }
      p.x += p.vx*dt; p.y += p.vy*dt;
      const a = p.tx!=null ? 1 : Math.pow(1 - p.l/p.m, 1.4);
      fxx.globalAlpha = a; fxx.strokeStyle = p.c; fxx.lineWidth = p.b;
      fxx.beginPath(); fxx.moveTo(p.x, p.y); fxx.lineTo(p.x - p.vx*2.2, p.y - p.vy*2.2); fxx.stroke();
    }
    fxx.globalAlpha = 1; fxx.globalCompositeOperation = 'source-over';
  }
  requestAnimationFrame(dongu);

  /* ---------- tek seferlik DOM efektleri ---------- */
  const katmanUst = () => (typeof pop!=='undefined' && pop.open) ? pop : document.body;
  function gecici(cls, sure, ust=katmanUst(), html=''){
    const d = document.createElement('div'); d.className = cls; d.innerHTML = html;
    ust.appendChild(d); setTimeout(() => d.remove(), sure); return d;
  }
  function flas(renk='#fff', guc=.85){
    if (azMi()) return;
    const d = gecici('flas', 700); d.style.background = renk; d.style.setProperty('--g', guc);
  }
  function halkalar(renk, x=W/2, y=H/2, n=3){
    if (azMi()) return;
    for (let i=0;i<n;i++) setTimeout(() => {
      const d = gecici('sok', 1000); d.style.left = x+'px'; d.style.top = y+'px'; d.style.borderColor = renk; d.style.boxShadow = `0 0 24px ${renk}, inset 0 0 24px ${renk}`;
    }, i*140);
  }
  function sars(guc='sars'){
    if (azMi()) return;
    for (const el of [app, document.getElementById('pop')]) { el.classList.remove(guc); void el.offsetWidth; el.classList.add(guc); setTimeout(()=>el.classList.remove(guc), 600); }
  }

  /* ---------- ANİME SAHNESİ: konsantrasyon çizgileri + kesik + dev yazı ---------- */
  function anime(baslik, alt, renk, sure=1500){
    if (azMi()) return;
    const el = document.createElement('div'); el.className = 'anime'; el.style.setProperty('--ac', renk); el.style.setProperty('--n', [...baslik].length);
    el.innerHTML = `<canvas></canvas><div class="an-serit"></div><div class="an-kesik"></div>
      <div class="an-yazi" data-t="${baslik}">${baslik}</div><div class="an-alt">${alt}</div>`;
    katmanUst().appendChild(el);
    if (window.SFX) { SFX.cal('kesik'); setTimeout(() => SFX.cal('darbe'), 110); }
    const c = el.querySelector('canvas'), x = c.getContext('2d');
    c.width = W*DPR; c.height = H*DPR; x.setTransform(DPR,0,0,DPR,0,0);
    const bas = performance.now(); let son = 0;
    (function ciz(t){
      if (!el.isConnected) return;
      if (t - son > 45) { son = t; x.clearRect(0,0,W,H); const k = Math.max(0, 1-(t-bas)/sure);
        hizCiz(x, W, H, W/2, H*.42, Math.round(110*k)+25, '#ffffff', Math.min(W,H)*.3); }
      requestAnimationFrame(ciz);
    })(bas);
    setTimeout(() => el.classList.add('bitis'), sure-380); setTimeout(() => el.remove(), sure);
  }
  function gecis(){
    if (azMi()) return;
    gecici('gecis', 600); if (window.SFX) SFX.cal('whoosh');
  }
  function dokunma(e){
    if (azMi() || document.getElementById('intro')) return;
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    const d = gecici('dalga', 650); d.style.left = e.clientX+'px'; d.style.top = e.clientY+'px';
    patlama(e.clientX, e.clientY, [temaRenk(),'#ffffff'], 7, 2.6);
  }
  addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; dokunma(e); }, true);

  /* ---------- EXP kazanınca ---------- */
  function exp(n){
    if (n <= 0) return;
    const x = px, y = py;
    const d = gecici('ucan', 1300); d.textContent = `+${n} EXP`; d.style.left = x+'px'; d.style.top = y+'px';
    patlama(x, y, ['#4aa8ff','#9fdcff'], 16, 3.5);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const b = document.getElementById('xpBar'); if (!b) return;
      const r = b.getBoundingClientRect(), dolu = b.firstElementChild ? b.firstElementChild.getBoundingClientRect().width : 0;
      hedefVurus = () => { const bb = document.getElementById('xpBar'); if (bb) { bb.classList.remove('vur'); void bb.offsetWidth; bb.classList.add('vur'); } };
      ucus(x, y, r.left + Math.max(6, dolu), r.top + r.height/2, '#7fd0ff', 20);
    }));
  }

  /* ---------- büyük anlar ---------- */
  function kutla(tip, q={}){
    const oy = H*.42;
    if (tip==='lv') { anime('LEVEL UP!', `SEVİYE ${q.lv||S.lv}`, '#4aa8ff', 1500); sars(); flas('#9fdcff',.5);
      setTimeout(() => { halkalar('#4aa8ff', W/2, oy); patlama(W/2, oy, ['#4aa8ff','#9fdcff','#ffffff'], 90, 9); }, 150);
      setTimeout(() => patlama(W/2, oy, ['#ffd25a','#9fdcff'], 60, 6), 1300); }
    else if (tip==='rank') { const c = RANK_RENK[q.r||rank(S.lv)]; anime('RANK UP!', `${q.r||rank(S.lv)} RÜTBESİ`, c, 1900); sars('sars2'); flas(c,.75);
      setTimeout(() => { halkalar(c, W/2, oy, 4); patlama(W/2, oy, [c,'#ffd25a','#fff'], 120, 11); }, 200);
      setTimeout(() => patlama(W/2, oy, [c,'#fff'], 80, 8), 1700); }
    else if (tip==='lig') { const l = q.l||{ad:'',renk:'#ffd25a'}; anime('PROMOSYON!', `${l.ad.toUpperCase()} LİGİ`, l.renk, 1600); flas(l.renk,.5);
      setTimeout(() => { halkalar(l.renk, W/2, oy); patlama(W/2, oy, [l.renk,'#fff3c4'], 100, 8); }, 1400); }
    else if (tip==='sinif') { anime('CLASS CHANGE', (SINIF[q.s]||{ad:''}).ad.toUpperCase(), '#a77bff', 1600);
      setTimeout(() => patlama(W/2, oy, ['#a77bff','#ff8bd0','#fff'], 90, 7), 1400); }
    else if (tip==='basarim') { flas('#a77bff',.35); halkalar('#a77bff', W/2, oy, 2); patlama(W/2, oy, ['#a77bff','#ff8bd0','#fff'], 70, 7); }
    else if (tip==='dondu') { flas('#6fd3ff',.4); patlama(W/2, oy, ['#6fd3ff','#ffffff'], 70, 6); }
    else if (tip==='ceza') { anime('UYARI!', 'CEZA BÖLGESİ', '#ff1f45', 1500); sars('sars2'); flas('#ff1f45',.55);
      document.body.classList.add('glitch'); setTimeout(()=>document.body.classList.remove('glitch'), 1400); }
    else if (tip==='ganimet') { anime('QUEST CLEAR!', 'TÜM GÖREVLER TAMAMLANDI', '#ffd25a', 1700);
      setTimeout(() => { halkalar('#ffd25a', W/2, oy, 2); patlama(W/2, oy, ['#ffd25a','#fff3c4'], 70, 7); }, 1500); }
    else if (tip==='gunluk') { flas(temaRenk(), .25); }
    else if (tip==='boss') { const c = (q.b||{}).renk || '#ff3d5a'; anime('BOSS DEFEATED!', ((q.b||{}).ad||'').toLocaleUpperCase('tr'), c, 1900); sars('sars2'); flas(c,.6);
      setTimeout(() => { halkalar(c, W/2, oy, 4); patlama(W/2, oy, [c,'#ffd25a','#fff'], 120, 11); }, 1700); }
  }

  /* ---------- sandık açılışı ---------- */
  let sandikMesgul = false;
  function sandikAc(sonuc){
    if (sandikMesgul) return; sandikMesgul = true;
    const w = document.querySelector('#pop .win'), s = document.querySelector('#pop .sandik');
    if (w) w.classList.add('aciliyor');
    if (typeof ses==='function') ses('tik');
    const r = s ? s.getBoundingClientRect() : {left:W/2, top:H/2, width:0, height:0};
    const x = r.left + r.width/2, y = r.top + r.height/2;
    const sure = azMi() ? 0 : 1000;
    if (!azMi()) { patlama(x, y, ['#ffd25a'], 30, 2); setTimeout(()=>patlama(x, y, ['#ffd25a','#fff'], 40, 4), 500); }
    setTimeout(() => {
      if (window.SFX) { SFX.cal('darbe'); SFX.cal('parilti'); }
      flas('#fff3c4', .95); patlama(W/2, H*.4, ['#ffd25a','#fff','#9fdcff'], 100, 10); halkalar('#ffd25a', W/2, H*.4, 3);
      sandikMesgul = false; sonuc();
    }, sure);
  }

  /* ---------- üst durum çubuğu ---------- */
  const hud = document.getElementById('hud');
  function hudGuncelle(){
    if (!hud) return;
    const goster = typeof S!=='undefined' && S && !(typeof ob!=='undefined' && ob);
    hud.style.display = goster ? '' : 'none';
    if (!goster) return;
    const r = rank(S.lv), n = Math.min(gunNo(), S.uzunluk), s = new Date();
    hud.querySelector('.hud-sag').innerHTML = `<span class="hud-chip r-${r}"><b>${r}</b>LV.${S.lv}</span><span class="hud-chip">🔥${S.seri}</span>`;
    hud.querySelector('.hud-orta').textContent = `Gün ${n} / ${S.uzunluk}`;
  }
  setInterval(hudGuncelle, 15000);

  /* ---------- her render sonrası ---------- */
  let sonAnahtar = '';
  function sonra(){
    document.body.classList.toggle('az-efekt', azMi());
    const rk = (typeof S!=='undefined' && S) ? rank(S.lv) : ''; document.body.classList.toggle('rank-A', rk==='A'); document.body.classList.toggle('rank-S', rk==='S');
    document.documentElement.style.setProperty('--tema', temaRenk());
    hudGuncelle();
    const k = (typeof ob!=='undefined' && ob) ? 'ob'+ob.adim : sekme+'/'+(arac||'');
    if (k !== sonAnahtar && !document.getElementById('intro')) {
      const vt = !!document.documentElement.dataset.vt;
      if (sonAnahtar && !vt) gecis();
      sonAnahtar = k;
      if (!vt) {
        [...app.children].forEach((c,i) => { c.style.setProperty('--i', i); c.classList.add('in'); });
        app.querySelectorAll('.opt,.q').forEach((c,i) => { c.style.setProperty('--j', i); c.classList.add('in2'); });
      }
    }
    for (const el of document.querySelectorAll('#app [data-act]:not(button), #pop [data-act]:not(button)')) { if (!el.hasAttribute('tabindex')) { el.tabIndex = 0; el.setAttribute('role','button'); } }
    if (FX.yeniQ) {
      const dilim = app.querySelector(`.hs[data-q="${FX.yeniQ}"]`); if (dilim) dilim.classList.add('yeni');
      const r = app.querySelector(`.q[data-q="${FX.yeniQ}"]`); FX.yeniQ = null;
      if (r && !azMi()) { r.classList.add('parla'); gecici('damga', 1100, r, 'CLEAR!');
        const ic = r.querySelector('.ic').getBoundingClientRect(), c = renkCoz(getComputedStyle(r).getPropertyValue('--c').trim());
        patlama(ic.left+ic.width/2, ic.top+ic.height/2, [c,'#fff'], 30, 5); }
    }
  }
  function renkCoz(c){ const m = c.match(/var\((--[\w-]+)\)/); return m ? getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim() : c; }

  /* ---------- kartlarda 3D eğim + folyo ---------- */
  function egim(e){
    const k = e.target.closest && e.target.closest('.k3d'); if (!k) return;
    const r = k.getBoundingClientRect(), x = (e.clientX-r.left)/r.width, y = (e.clientY-r.top)/r.height;
    k.classList.add('tut');
    k.style.setProperty('--ry', ((x-.5)*22)+'deg'); k.style.setProperty('--rx', ((.5-y)*22)+'deg');
    k.style.setProperty('--mx', (x*100)+'%'); k.style.setProperty('--my', (y*100)+'%');
  }
  function egimBitir(e){
    const k = e.target.closest && e.target.closest('.k3d'); if (!k) return;
    k.classList.remove('tut'); k.style.removeProperty('--rx'); k.style.removeProperty('--ry'); k.style.removeProperty('--mx'); k.style.removeProperty('--my');
  }
  if (!az) {
    document.addEventListener('pointermove', egim, {passive:true});
    document.addEventListener('pointerout', egimBitir, {passive:true});
    document.addEventListener('pointerup', e => { if (e.pointerType!=='mouse') egimBitir(e); }, {passive:true});
  }

  // şimşek: ekran kenarından merkeze kırık ışık çizgisi
  // şimşek: yol bir kez üretilir, kısa süre ekranda kalır (saniyede en fazla ~3 çakma — ışığa duyarlılık sınırı)
  function simsekYap(cx, cy){
    const a = Math.random()*6.283, R = Math.hypot(W,H)/2, sx = cx+Math.cos(a)*R, sy = cy+Math.sin(a)*R, nx = -(cy-sy)/R, ny = (cx-sx)/R, p = [[sx,sy]];
    for (let i=1;i<=12;i++) { const t = i/12, j = (1-t)*45*(Math.random()-.5)*2; p.push([sx+(cx-sx)*t+nx*j, sy+(cy-sy)*t+ny*j]); }
    return p;
  }
  function simsekCiz(x, p, renk){
    x.save(); x.strokeStyle = '#fff'; x.shadowColor = renk; x.shadowBlur = 16; x.lineWidth = 2.2; x.globalAlpha = .85; x.lineJoin = 'round';
    x.beginPath(); p.forEach(([a,b],i) => i ? x.lineTo(a,b) : x.moveTo(a,b)); x.stroke(); x.restore();
  }

  /* ---------- AÇILIŞ SİNEMATİĞİ ---------- */
  function intro(){
    if (azMi() || sessionStorage.getItem('intro-gecti')) { sonra(); return; }
    try { sessionStorage.setItem('intro-gecti','1'); } catch(e) {}
    const yeni = !S, tc = temaRenk();
    const satir = yeni
      ? ['> Yeni sinyal algılandı...', '> Uyumluluk taraması: GEÇTİ', '> Oyuncu kaydı açılıyor']
      : ['> Sisteme bağlanılıyor...', `> Avcı: ${S.ad} · OK`, `> Gün ${Math.min(gunNo(),S.uzunluk)}/${S.uzunluk} · Seri ${S.seri}`];
    const el = document.createElement('div'); el.id = 'intro';
    el.style.setProperty('--tc', tc);
    el.innerHTML = `<canvas class="i-cv"></canvas><div class="i-izgara"></div><div class="i-cekirdek"></div>
      <div class="i-daire2">${daireSVG('rh-in2')}</div><div class="i-daire">${daireSVG('rh-in')}</div><div class="i-flas"></div>
      <div class="i-merkez">
        <div class="i-ust">◆ BİLDİRİM ◆</div>
        <div class="i-logo" data-t="SİSTEM">SİSTEM</div><div class="i-kesik"></div>
        <div class="i-pencere"><div class="i-pb">[ SİSTEM MESAJI ]</div>
          <div class="i-satirlar">${satir.map((s,i)=>`<div style="--d:${i};--n:${[...s].length}">${esc(s)}</div>`).join('')}</div></div>
        ${yeni ? '' : `<div class="i-avci">${rankHTML(rank(S.lv))}<div style="text-align:left"><div class="i-ad">${esc(S.ad)}</div>
          <div class="i-lv">LV. ${S.lv} · ${SINIF[sinif()].ad.toUpperCase()}</div></div></div>`}
        <div class="i-slogan">— UYANIŞ BAŞLIYOR —</div>
      </div>
      <div class="i-gec">ekrana dokun · geç</div>`;
    document.body.appendChild(el);
    // tuval: enerji merkezde toplanır → patlar → konsantrasyon çizgileri → yükselen kıvılcımlar
    const c = el.querySelector('.i-cv'), x = c.getContext('2d');
    c.width = W*DPR; c.height = H*DPR; x.setTransform(DPR,0,0,DPR,0,0);
    const cx = W/2, cy = H/2, P = [], bas = performance.now(); let patladi = false, halka = 0, simsekT = -1e9, simsekP = null;
    spriteYap(tc);
    (function ciz(t){
      if (!el.isConnected) return;
      requestAnimationFrame(ciz);
      const e = t - bas;
      x.clearRect(0,0,W,H);
      if (e < 1300) {
        for (let i=0;i<7;i++) { const a = Math.random()*6.283, R = Math.hypot(W,H)/2;
          P.push({x:cx+Math.cos(a)*R, y:cy+Math.sin(a)*R, ic:true}); }
        if (e > 250) hizCiz(x, W, H, cx, cy, 30, tc, Math.min(W,H)*.22*(1-e/1300)+20);
        if (e - simsekT > 340) { simsekT = e; simsekP = simsekYap(cx, cy); }
        if (simsekP && e - simsekT < 110) simsekCiz(x, simsekP, tc);
      } else if (!patladi) {
        patladi = true; el.classList.add('patla'); halka = 1; if (window.SFX) SFX.cal('darbe');
        for (let i=0;i<160;i++) { const a = Math.random()*6.283, v = 4+Math.random()*14; P.push({x:cx, y:cy, vx:Math.cos(a)*v, vy:Math.sin(a)*v, l:0}); }
      }
      if (patladi && e < 2300) hizCiz(x, W, H, cx, cy, Math.round(90*(1-(e-1300)/1000))+10, '#ffffff', Math.min(W,H)*.34);
      if (halka) { halka += 18; x.globalAlpha = Math.max(0, 1-halka/Math.max(W,H)); x.strokeStyle = '#fff'; x.lineWidth = 6;
        x.beginPath(); x.arc(cx, cy, halka, 0, 6.283); x.stroke(); x.lineWidth = 2; x.strokeStyle = tc; x.beginPath(); x.arc(cx, cy, halka*.7, 0, 6.283); x.stroke(); x.globalAlpha = 1; }
      if (e > 2000 && Math.random() < .5) P.push({x:Math.random()*W, y:H+10, vx:(Math.random()-.5)*.5, vy:-(1+Math.random()*2.5), l:0, toz:true});
      x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
      for (let i=P.length-1;i>=0;i--) { const p = P[i];
        if (p.ic) { const dx = cx-p.x, dy = cy-p.y, d = Math.hypot(dx,dy);
          if (d < 12) { P.splice(i,1); continue; }
          const v = 10+ (1-d/600)*14; p.vx = dx/d*v; p.vy = dy/d*v; }
        else { p.l++; p.vx *= p.toz?1:.96; p.vy *= p.toz?1:.96; if (p.l > (p.toz?400:70) || p.y < -20) { P.splice(i,1); continue; } }
        p.x += p.vx; p.y += p.vy;
        x.globalAlpha = p.toz ? .7 : p.ic ? .9 : Math.max(0, 1-p.l/70);
        if (p.toz) x.drawImage(sprite, p.x-6, p.y-6, 12, 12);
        else { x.strokeStyle = p.ic ? tc : '#fff'; x.lineWidth = p.ic ? 1.5 : 2; x.beginPath(); x.moveTo(p.x,p.y); x.lineTo(p.x-p.vx*2.5, p.y-p.vy*2.5); x.stroke(); }
      }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    })(bas);
    let bitti = false;
    const kapat = () => {
      if (bitti) return; bitti = true;
      el.classList.add('kapan'); flas('#ffffff', .7);
      patlama(W/2, H/2, [tc,'#ffffff'], 90, 10);
      setTimeout(() => { el.remove(); sonAnahtar = ''; sonra(); if (typeof sira==='function') sira(); }, 650);
    };
    el.addEventListener('pointerdown', kapat);
    setTimeout(kapat, yeni ? 4900 : 4700);
  }

  return { exp, kutla, sandikAc, sonra, intro, patlama, flas, anime, yeniQ:null };
})();
FX.intro();
