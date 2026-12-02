// Yalnızca arka planın ekran görüntüsü (tasarım ayarı için): node tests/nebula.js
const { chromium } = require('playwright-core'), path = require('path');
const DOSYA = 'file:///' + path.join(__dirname, '..', 'dist', 'Seviye Sistemi.html').split(path.sep).join('/').split(' ').join('%20');
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(DOSYA);
  await p.evaluate(() => sessionStorage.setItem('intro-gecti', '1'));
  await p.reload(); await p.waitForTimeout(2500);
  await p.addStyleTag({ content: '#app,#nav,#hud,#dy{visibility:hidden!important}' });
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(__dirname, 'shots', 'nebula.png') });
  await b.close();
})();
