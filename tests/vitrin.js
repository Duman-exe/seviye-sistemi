// Tasarım vitrini: 3 karakter yan yana + S rütbesi teması ekran görüntüsü. node tests/vitrin.js
const { chromium } = require('playwright-core'), path = require('path');
const DOSYA = 'file:///' + path.join(__dirname, '..', 'dist', 'Seviye Sistemi.html').split(path.sep).join('/').split(' ').join('%20');
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await p.goto(DOSYA); await p.evaluate(() => sessionStorage.setItem('intro-gecti', '1')); await p.reload(); await p.waitForTimeout(800);
  await p.evaluate(() => { S = programKur({ad:'Duman', hedefler:[HEDEFLER[0].id], kond:'orta', vakit:15, ekran:'orta', uyku:'normal', mod:'normal'}); ob = null; S.lv = 41; kaydet(); tazele(); while (kuyruk.length) kuyruk.pop(); popKapat(); });
  await p.evaluate(() => { const d = document.createElement('div'); d.id = 'vitrin';
    d.style.cssText = 'position:fixed;inset:0;z-index:200;background:#02040a;display:grid;grid-template-columns:1fr;align-content:center;gap:6px;padding:10px';
    d.innerHTML = ['aria','kage','boran'].map(k => `<div style="display:flex;align-items:center;gap:10px"><div style="width:170px;height:187px">${DY.portre(k)}</div><b style="font:700 22px Chakra Petch;color:${DY.KAR[k].renk}">${DY.KAR[k].ad}</b></div>`).join('');
    document.body.appendChild(d); });
  await p.waitForTimeout(900); await p.screenshot({ path: path.join(__dirname, 'shots', '19-karakterler.png') });
  await p.evaluate(() => { document.getElementById('vitrin').remove(); document.getElementById('dy').classList.remove('acik'); scrollTo(0, 0); });
  await p.waitForTimeout(1200); await p.screenshot({ path: path.join(__dirname, 'shots', '20-rank-S.png') });
  await b.close();
})();
