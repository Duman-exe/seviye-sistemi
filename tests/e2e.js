// Uçtan uca test: derlenmiş tek dosyayı gerçek Chrome'da telefon boyutunda gezer.
// Çalıştır: npm run build && npm test   (ekran görüntüleri: tests/shots/)
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const DOSYA = 'file:///' + path.join(__dirname, '..', 'dist', 'Seviye Sistemi.html').replace(/\\/g, '/').replace(/ /g, '%20');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f => fs.existsSync(f));
let gecti = 0, kaldi = 0;
const kontrol = (ad, kosul, ek='') => { if (kosul) { gecti++; console.log('  ✓', ad); } else { kaldi++; console.log('  ✗', ad, ek); } };

(async () => {
  const b = await chromium.launch({ executablePath: CHROME });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, acceptDownloads: true });
  const p = await ctx.newPage();
  const hatalar = [];
  p.on('pageerror', e => hatalar.push(e.message));
  p.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  const shot = n => p.screenshot({ path: path.join(OUT, n + '.png') });
  const tikla = async sel => { await p.click(sel); await p.waitForTimeout(220); };
  const emoji = () => p.evaluate(() => (document.body.innerText.match(/\p{Extended_Pictographic}/gu) || []).filter(c => !'✓✕↺↻↗⇩⇧←▼▶◆—'.includes(c)).join(''));

  console.log('Açılış');
  await p.goto(DOSYA);
  await p.waitForTimeout(1000); await shot('01-intro-yuklenme');
  await p.waitForTimeout(2600); await shot('02-intro-pencere');
  kontrol('açılış sinematiği oynuyor', !!(await p.$('#intro')));
  kontrol('WebGL nebula aktif', await p.evaluate(() => document.getElementById('sahne').classList.contains('gl-aktif')));
  await p.waitForSelector('#intro', { state: 'detached', timeout: 9000 });
  await p.waitForTimeout(900); await shot('03-kurulum');
  kontrol('kurulumda ARIA portresi var', !!(await p.$('.ob-rehber .kr-aria')));
  kontrol('Chakra Petch yazı tipi yüklendi', await p.evaluate(() => document.fonts.check("700 16px 'Chakra Petch'")));

  console.log('Kurulum testi');
  await tikla('[data-act=obIleri]');
  await p.fill('#obAd', 'Duman'); await tikla('[data-act=obIleri]');
  await tikla('[data-act=obHedef]'); await tikla('[data-act=obIleri]');
  for (let i = 0; i < 4; i++) { await tikla('[data-act=obSec]'); await tikla('[data-act=obIleri]'); }
  await tikla('[data-act=obSec][data-id=hard]'); await tikla('[data-act=obIleri]');
  await p.waitForTimeout(500); await shot('04-degerlendirme');
  await tikla('[data-act=obIleri]'); await p.waitForTimeout(1300);
  kontrol('günlük görev bildirimi çıktı', !!(await p.$('#pop.show .gunluk-pop')));
  await shot('05-gunluk-gorev');
  await p.click('#pop [data-act=kapat]'); await p.waitForTimeout(2300);
  kontrol('ARIA açılış selamı verdi', await p.evaluate(() => document.getElementById('dy').classList.contains('acik')));
  kontrol('ana menüde rehber kartı var', !!(await p.$('.rehber .kr')));
  kontrol('ekranda emoji kalmadı', (await emoji()) === '', await emoji());
  await shot('06-bugun');

  console.log('Görevler ve ödüller');
  await p.click('#dy'); await p.click('#dy').catch(() => {}); await p.waitForTimeout(500);
  let popSay = 0, sandik = false;
  for (let k = 0; k < 40; k++) {
    if (await p.$('#pop.show')) {
      popSay++; await p.waitForTimeout(600);
      if (popSay === 1) await shot('07-ilk-popup');
      if (await p.$('#pop button[data-act=sandik]')) { sandik = true; await p.click('#pop button[data-act=sandik]'); await p.waitForTimeout(1600); await shot('08-ganimet'); }
      const kp = await p.$('#pop [data-act=kapat]'); if (kp) await kp.click(); await p.waitForTimeout(300); continue;
    }
    if (await p.$('.anime')) { await p.waitForTimeout(400); continue; }
    const t = await p.$('#app [data-act=tamam]'); if (!t) break;
    await p.evaluate(() => document.getElementById('dy').classList.remove('acik'));
    await t.evaluate(e => e.scrollIntoView({ block: 'center' })); await t.click(); await p.waitForTimeout(300);
  }
  kontrol('tüm görevler bitti ve sandık açıldı', sandik);
  kontrol('XP kazanıldı', await p.evaluate(() => S.toplamExp > 0));
  await p.waitForTimeout(800); await shot('09-bugun-bitti');

  console.log('Anime sahneleri');
  await p.evaluate(() => { kuyruk.push({ tip: 'lv', lv: 12 }); sira(); }); await p.waitForTimeout(450);
  kontrol('LEVEL UP sahnesi', !!(await p.$('.anime .an-yazi')));
  await shot('10-level-up');
  await p.waitForTimeout(1500); await p.evaluate(() => popKapat());

  console.log('Profil, kartlar, avcı kartı');
  await p.click('nav [data-tab=profil]'); await p.waitForTimeout(900); await shot('11-profil');
  await p.evaluate(() => { S.kartlar = [0, 3, 4, 9, 14, 19, 24]; S.lv = 30; kaydet(); render(); });
  await p.click('[data-act=avciKarti]'); await p.waitForTimeout(700);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#pop [data-act=kartIndir]')]);
  await dl.saveAs(path.join(OUT, 'avci-karti.png'));
  kontrol('avcı kartı PNG indirildi', fs.statSync(path.join(OUT, 'avci-karti.png')).size > 50000);
  await p.click('#pop [data-act=kapat]'); await p.waitForTimeout(300);
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(500); await shot('12-koleksiyon');

  console.log('Ayarlar ve sağlamlık');
  await p.click('nav [data-tab=ayar]'); await p.waitForTimeout(700); await shot('13-ayarlar');
  await p.click('[data-act=efekt][data-id=az]'); await p.waitForTimeout(300);
  kontrol('az efekt modu', await p.evaluate(() => document.body.classList.contains('az-efekt')));
  await p.click('[data-act=efekt][data-id=tam]');
  await p.evaluate(() => window.__yedekle());
  kontrol('günlük yedek alındı', await p.evaluate(() => Object.keys(localStorage).some(k => k.startsWith('seviye-sistemi-v2-yedek-'))));
  // bozuk kayıt → yedekten kurtarma
  await p.evaluate(() => localStorage.setItem('seviye-sistemi-v2', '{bozuk'));
  await p.reload(); await p.waitForTimeout(800);
  kontrol('bozuk kayıt yedekten kurtarıldı', await p.evaluate(() => !!(S && S.ad === 'Duman')));

  kontrol('sayfada hata yok', hatalar.length === 0, hatalar.join(' | '));
  await b.close();
  console.log(`\n${gecti} geçti, ${kaldi} kaldı`);
  process.exit(kaldi ? 1 : 0);
})().catch(e => { console.error('TEST ÇÖKTÜ', e); process.exit(1); });
