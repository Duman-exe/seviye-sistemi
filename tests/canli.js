// Canlı site kontrolü: node tests/canli.js [adres]
const { chromium } = require('playwright-core');
const ADRES = process.argv[2] || 'https://duman-exe.github.io/seviye-sistemi/';
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const hatalar = []; p.on('pageerror', e => hatalar.push(e.message));
  await p.goto(ADRES); await p.waitForTimeout(4000);
  const sw = await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && (r.active || r.installing || r.waiting)); });
  const font = await p.evaluate(() => document.fonts.check("700 16px 'Chakra Petch'"));
  const manifest = await p.evaluate(async () => (await fetch('manifest.json')).ok);
  console.log('service worker:', sw, '| yazı tipi:', font, '| manifest:', manifest, '| hata:', hatalar.length ? hatalar : 'yok');
  await b.close(); process.exit(sw && font && manifest && !hatalar.length ? 0 : 1);
})();
