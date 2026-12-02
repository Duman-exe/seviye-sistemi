'use strict';
/* =====================================================================
   SEVİYE SİSTEMİ — GÖRSEL EFEKTLER (açılış, arka plan, patlamalar, kartlar)
   app.js'ten sonra yüklenir; app.js'teki global değişkenleri (S, app, sekme…) okur.
   ===================================================================== */
window.FX = (() => {
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const azMi = () => az || (typeof S!=='undefined' && S && S.efekt==='az');
  const RANK_RENK = {E:'#9aa7bd', D:'#38e8a0', C:'#4aa8ff', B:'#a77bff', A:'#ffb340', S:'#ff3d5a'};
  let px = innerWidth/2, py = innerHeight/2;
  addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; }, true);

  /* ---------- tuvaller ---------- */
  const bg = document.createElement('canvas'); bg.id = 'bg';
  const fx = document.createElement('canvas'); fx.id = 'fx';
  document.body.prepend(bg); document.body.appendChild(fx);
  const bx = bg.getContext('2d'), fxx = fx.getContext('2d');
  let W = 0, H = 0;
  function boyut(){
    const d = Math.min(2, devicePixelRatio||1); W = innerWidth; H = innerHeight;
    for (const [c,x] of [[bg,bx],[fx,fxx]]) { c.width = W*d; c.height = H*d; x.setTransform(d,0,0,d,0,0); }
  }
  boyut(); addEventListener('resize', boyut);

  // parlayan nokta sprite'ı (shadowBlur yerine — telefonda hızlı)
  let sprite = null, spriteRenk = '';
  function spriteYap(renk){
    if (renk===spriteRenk) return; spriteRenk = renk;
    sprite = document.createElement('canvas'); sprite.width = sprite.height = 32;
    const s = sprite.getContext('2d'), g = s.createRadialGradient(16,16,0,16,16,16);
    g.addColorStop(0,'#fff'); g.addColorStop(.25,renk); g.addColorStop(1,'transparent');
    s.fillStyle = g; s.fillRect(0,0,32,32);
  }
  function temaRenk(){
    if (typeof S==='undefined' || !S) return '#4aa8ff';
    if (S.mod==='hard') return '#ff4d6a';
    const r = rank(S.lv); return (r==='E' ? '#4aa8ff' : RANK_RENK[r]) || '#4aa8ff';
  }

  /* ---------- arka plan: yükselen mana tozu ---------- */
  const toz = [];
  const TOZ_N = az ? 0 : Math.min(70, Math.round(innerWidth*innerHeight/9000));
  const tozYap = (alt) => ({x:Math.random()*W, y:alt ? H+10 : Math.random()*H, r:2+Math.random()*7,
    vy:.15+Math.random()*.5, vx:(Math.random()-.5)*.2, a:.15+Math.random()*.5, f:Math.random()*6.28});
  for (let i=0;i<TOZ_N;i++) toz.push(tozYap(false));

  /* ---------- efekt parçacıkları ---------- */
  const fp = [];
  let hedefVurus = null;
  function patlama(x, y, renkler, n=70, hiz=7){
    if (azMi()) return;
    for (let i=0;i<n;i++) {
      const a = Math.random()*6.283, v = hiz*(.25+Math.random()*.9);
      fp.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, l:0, m:30+Math.random()*35, c:renkler[i%renkler.length], b:.8+Math.random()*1.6, g:.05});
    }
  }
  function ucus(x, y, tx, ty, renk, n=16){
    if (azMi()) return;
    for (let i=0;i<n;i++) {
      const a = Math.random()*6.283, v = 3+Math.random()*4;
      fp.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, l:-i*1.5, m:140, c:renk, b:1.5+Math.random()*1.2, tx, ty});
    }
  }

  let t0 = 0;
  function dongu(t){
    requestAnimationFrame(dongu);
    if (document.hidden) return;
    const dt = Math.min(3, (t-t0)/16.7 || 1); t0 = t;
    // arka plan
    bx.clearRect(0,0,W,H);
    if (TOZ_N && !azMi()) {
      spriteYap(temaRenk());
      bx.globalCompositeOperation = 'lighter';
      for (let i=0;i<toz.length;i++) {
        const p = toz[i];
        p.y -= p.vy*dt; p.x += (p.vx + Math.sin(p.f + t/2400)*.15)*dt;
        if (p.y < -20) toz[i] = tozYap(true);
        bx.globalAlpha = p.a*(.6+.4*Math.sin(p.f + t/700));
        bx.drawImage(sprite, p.x-p.r, p.y-p.r, p.r*2, p.r*2);
      }
      bx.globalAlpha = 1; bx.globalCompositeOperation = 'source-over';
    }
    // efektler
    fxx.clearRect(0,0,W,H);
    if (!fp.length) return;
    fxx.globalCompositeOperation = 'lighter';
    for (let i=fp.length-1;i>=0;i--) {
      const p = fp[i];
      p.l += dt;
      if (p.l < 0) continue;
      if (p.tx!=null) {
        const dx = p.tx-p.x, dy = p.ty-p.y, d = Math.hypot(dx,dy)||1;
        const k = Math.min(1, p.l/18);
        p.vx = p.vx*(1-.08*k) + dx/d*1.5*k; p.vy = p.vy*(1-.08*k) + dy/d*1.5*k;
        if (d < 14 || p.l > p.m) { fp.splice(i,1); if (hedefVurus) { hedefVurus(); hedefVurus = null; } continue; }
      } else {
        p.vx *= .965; p.vy = p.vy*.965 + p.g*dt;
        if (p.l > p.m) { fp.splice(i,1); continue; }
      }
      p.x += p.vx*dt; p.y += p.vy*dt;
      // kıvılcım: hız yönünde kısa ışık çizgisi
      const a = p.tx!=null ? 1 : Math.pow(1 - p.l/p.m, 1.4);
      fxx.globalAlpha = a; fxx.strokeStyle = p.c; fxx.lineWidth = p.b; fxx.lineCap = 'round';
      fxx.beginPath(); fxx.moveTo(p.x, p.y); fxx.lineTo(p.x - p.vx*2.2, p.y - p.vy*2.2); fxx.stroke();
    }
    fxx.globalAlpha = 1; fxx.globalCompositeOperation = 'source-over';
  }
  requestAnimationFrame(dongu);

  /* ---------- tek seferlik DOM efektleri ---------- */
  function gecici(cls, sure, ust=document.body, html=''){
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

  /* ---------- EXP kazanınca ---------- */
  function exp(n){
    if (n <= 0) return;
    const x = px, y = py;
    const d = gecici('ucan', 1300); d.textContent = `+${n} EXP`; d.style.left = x+'px'; d.style.top = y+'px';
    patlama(x, y, ['#4aa8ff','#9fdcff'], 14, 3);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const b = document.getElementById('xpBar'); if (!b) return;
      const r = b.getBoundingClientRect(), dolu = b.firstElementChild ? b.firstElementChild.getBoundingClientRect().width : 0;
      hedefVurus = () => { const bb = document.getElementById('xpBar'); if (bb) { bb.classList.remove('vur'); void bb.offsetWidth; bb.classList.add('vur'); } };
      ucus(x, y, r.left + Math.max(6, dolu), r.top + r.height/2, '#7fd0ff', 18);
    }));
  }

  /* ---------- büyük anlar ---------- */
  function kutla(tip){
    const ortaY = H*.42;
    if (tip==='lv') { sars(); flas('#9fdcff',.5); halkalar('#4aa8ff', W/2, ortaY);
      patlama(W/2, ortaY, ['#4aa8ff','#9fdcff','#ffffff'], 80, 9); setTimeout(()=>patlama(W/2, ortaY, ['#ffd25a','#9fdcff'], 60, 6), 350); }
    else if (tip==='rank') { const c = RANK_RENK[rank(S.lv)]; sars('sars2'); flas(c,.75); halkalar(c, W/2, ortaY, 4);
      patlama(W/2, ortaY, [c,'#ffd25a','#fff'], 110, 11); setTimeout(()=>patlama(W/2, ortaY, [c,'#fff'], 60, 7), 450); }
    else if (tip==='lig') { flas('#ffd25a',.5); halkalar('#ffd25a', W/2, ortaY); patlama(W/2, ortaY, ['#ffd25a','#fff3c4'], 110, 8); }
    else if (tip==='sinif' || tip==='basarim') { flas('#a77bff',.4); halkalar('#a77bff', W/2, ortaY, 2); patlama(W/2, ortaY, ['#a77bff','#ff8bd0','#fff'], 90, 7); }
    else if (tip==='dondu') { flas('#6fd3ff',.4); patlama(W/2, ortaY, ['#6fd3ff','#ffffff'], 70, 6); }
    else if (tip==='ceza') { sars('sars2'); flas('#ff1f45',.55); document.body.classList.add('glitch'); setTimeout(()=>document.body.classList.remove('glitch'), 900); }
    else if (tip==='ganimet') { halkalar('#ffd25a', W/2, ortaY, 2); patlama(W/2, ortaY, ['#ffd25a','#fff3c4'], 50, 5); }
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
      flas('#fff3c4', .95); patlama(W/2, H*.4, ['#ffd25a','#fff','#9fdcff'], 100, 10); halkalar('#ffd25a', W/2, H*.4, 3);
      sandikMesgul = false; sonuc();
    }, sure);
  }

  /* ---------- her render sonrası ---------- */
  let sonAnahtar = '';
  function sonra(){
    document.body.classList.toggle('az-efekt', azMi());
    const k = (typeof ob!=='undefined' && ob) ? 'ob'+ob.adim : sekme+'/'+(arac||'');
    if (k !== sonAnahtar && !document.getElementById('intro')) {
      sonAnahtar = k;
      [...app.children].forEach((c,i) => { c.style.setProperty('--i', i); c.classList.add('in'); });
      app.querySelectorAll('.opt').forEach((c,i) => { c.style.setProperty('--i', i); c.classList.add('in'); });
    }
    if (FX.yeniQ) {
      const r = app.querySelector(`.q[data-q="${FX.yeniQ}"]`); FX.yeniQ = null;
      if (r) { r.classList.add('parla'); const ic = r.querySelector('.ic').getBoundingClientRect(), c = getComputedStyle(r).getPropertyValue('--c').trim();
        patlama(ic.left+ic.width/2, ic.top+ic.height/2, [renkCoz(c),'#fff'], 26, 4); }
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

  /* ---------- açılış sinematiği ---------- */
  function intro(){
    if (azMi() || sessionStorage.getItem('intro-gecti')) { sonra(); return; }
    try { sessionStorage.setItem('intro-gecti','1'); } catch(e) {}
    const yeni = !S;
    const satir = yeni
      ? ['> Yeni sinyal algılandı...', '> Uyumluluk taraması: GEÇTİ', '> Oyuncu kaydı açılıyor']
      : ['> Sisteme bağlanılıyor...', `> Avcı: ${S.ad} · OK`, `> Gün ${Math.min(gunNo(),S.uzunluk)}/${S.uzunluk} · Seri ${S.seri}`];
    const tik = Array.from({length:36}, (_,i) => { const a = i*10*Math.PI/180, r1 = i%3 ? 86 : 82;
      return `<line x1="${(Math.cos(a)*r1).toFixed(1)}" y1="${(Math.sin(a)*r1).toFixed(1)}" x2="${(Math.cos(a)*90).toFixed(1)}" y2="${(Math.sin(a)*90).toFixed(1)}"/>`; }).join('');
    const el = document.createElement('div'); el.id = 'intro';
    el.style.setProperty('--tc', temaRenk());
    el.innerHTML = `<div class="i-izgara"></div><div class="i-tarama"></div>
      <svg class="i-daire" viewBox="-100 -100 200 200" aria-hidden="true">
        <circle r="94" pathLength="1" class="c1"/><g class="c2">${tik}</g>
        <polygon pathLength="1" class="c3" points="0,-70 60.6,35 -60.6,35"/><polygon pathLength="1" class="c3 b" points="0,70 60.6,-35 -60.6,-35"/>
        <circle r="44" pathLength="1" class="c4"/><circle r="70" pathLength="1" class="c5"/>
      </svg>
      <div class="i-merkez">
        <div class="i-logo" data-t="SİSTEM">SİSTEM</div>
        <div class="i-satirlar">${satir.map((s,i)=>`<div style="--d:${i};--n:${[...s].length}">${esc(s)}</div>`).join('')}</div>
        ${yeni ? '' : `<div class="i-avci">${rankHTML(rank(S.lv))}<div style="text-align:left"><div class="i-ad">${esc(S.ad)}</div>
          <div class="i-lv">LV. ${S.lv} · ${SINIF[sinif()].ad.toUpperCase()}</div></div></div>`}
      </div>
      <div class="i-gec">ekrana dokun · geç</div>`;
    document.body.appendChild(el);
    let bitti = false;
    const kapat = () => {
      if (bitti) return; bitti = true;
      el.classList.add('kapan'); flas('#ffffff', .6);
      patlama(W/2, H/2, [temaRenk(),'#ffffff'], 80, 9);
      setTimeout(() => { el.remove(); sonAnahtar = ''; sonra(); }, 650);
    };
    el.addEventListener('pointerdown', kapat);
    setTimeout(kapat, yeni ? 4300 : 3700);
  }

  return { exp, kutla, sandikAc, sonra, intro, patlama, flas, yeniQ:null };
})();
FX.intro();
