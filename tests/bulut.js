// Bulut + arkadaş ligi testi: yerel sunucuyu başlatır, 4 ayrı "telefon" (tarayıcı bağlamı) ile oynar.
// Çalıştır: npm run build && node tests/bulut.js
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path'), os = require('os');
process.env.VERI_DOSYASI = path.join(os.tmpdir(), 'seviye-test-' + Date.now() + '.json');
const sunucu = require('../sunucu/sunucu.js');
const DOSYA = 'file:///' + path.join(__dirname, '..', 'dist', 'Seviye Sistemi.html').split(path.sep).join('/').split(' ').join('%20');
const OUT = path.join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
let gecti = 0, kaldi = 0;
const kontrol = (ad, k, ek='') => { if (k) { gecti++; console.log('  ✓', ad); } else { kaldi++; console.log('  ✗', ad, ek); } };

(async () => {
  await new Promise(r => sunucu.listen(0, r));
  const ADRES = 'http://127.0.0.1:' + sunucu.address().port;
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const hatalar = [];
  async function telefon(ad, kur = true){
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    p.on('pageerror', e => hatalar.push(ad + ': ' + e.message));
    p.on('dialog', d => d.accept(p.cevap || ''));
    await p.goto(DOSYA);
    await p.evaluate(a => { localStorage.setItem('seviye-sunucu', a); sessionStorage.setItem('intro-gecti', '1'); }, ADRES);
    await p.reload(); await p.waitForTimeout(600);
    if (kur) await p.evaluate(isim => { S = programKur({ad: isim, hedefler: [HEDEFLER[0].id], kond: 'orta', vakit: 15, ekran: 'orta', uyku: 'normal', mod: 'normal'}); ob = null; kaydet(); tazele(); while (kuyruk.length) kuyruk.pop(); popKapat(); }, ad);
    return p;
  }
  const ayaraGit = async p => { await p.evaluate(() => { sekme = 'ayar'; render(); }); await p.waitForTimeout(200); };
  const profileGit = async p => { await p.evaluate(() => { sekme = 'profil'; render(); }); await p.waitForTimeout(1500); };

  console.log('Hesap ve yedek');
  const A = await telefon('Duman');
  await ayaraGit(A); await A.click('[data-act=blBaglan]'); await A.waitForTimeout(800);
  const kodA = await A.evaluate(() => S.bulut && S.bulut.kod);
  kontrol('Duman buluta bağlandı', /^[0-9a-f]{12}\.[0-9a-f]{48}$/.test(kodA || ''));
  await A.evaluate(async () => { xpVer(300, 'test'); while (kuyruk.length) kuyruk.pop(); popKapat(); await BL.gonder(true); });
  const yedek = await (await fetch(ADRES + '/api/yedek', { headers: { Authorization: 'Bearer ' + kodA } })).json();
  kontrol('yedek sunucuya gitti, kurtarma kodu içinde yok', yedek.veri && yedek.veri.ad === 'Duman' && !yedek.veri.bulut);

  console.log('Lig');
  A.cevap = 'Demir Yumruklar';
  await profileGit(A); await A.click('[data-act=blLigKur]'); await A.waitForTimeout(1200);
  const ligler = await (await fetch(ADRES + '/api/ligler?hafta=' + await A.evaluate(() => haftaKey()), { headers: { Authorization: 'Bearer ' + kodA } })).json();
  const ligKod = ligler.ligler[0] && ligler.ligler[0].kod;
  kontrol('lig kuruldu', /^[A-Z0-9]{6}$/.test(ligKod || ''));
  for (const [isim, xp] of [['Mert', 120], ['Ece', 0]]) {
    const P = await telefon(isim);
    await ayaraGit(P); await P.click('[data-act=blBaglan]'); await P.waitForTimeout(700);
    if (xp) await P.evaluate(async x => { xpVer(x, 'test'); while (kuyruk.length) kuyruk.pop(); popKapat(); await BL.gonder(true); }, xp);
    await profileGit(P); await P.fill('#ligKodGir', ligKod); await P.click('[data-act=blKatil]'); await P.waitForTimeout(900);
  }
  await profileGit(A); await A.evaluate(() => scrollTo(0, document.querySelector('.lig').getBoundingClientRect().top + scrollY - 120)); await A.waitForTimeout(400);
  await A.screenshot({ path: path.join(OUT, '17-lig.png') });
  const tablo = await A.evaluate(() => [...document.querySelectorAll('.lig-sira li')].map(li => ({ ad: li.querySelector('.ls-ad').firstChild.textContent, ben: li.classList.contains('ben'), tembel: li.classList.contains('tembel') })));
  kontrol('ligde 3 kişi var', tablo.length === 3, JSON.stringify(tablo));
  kontrol('sıralama EXP\'ye göre (Duman birinci)', tablo[0] && tablo[0].ad === 'Duman' && tablo[0].ben);
  kontrol('sonuncu "en tembel" olarak işaretli', tablo[2] && tablo[2].ad === 'Ece' && tablo[2].tembel);

  console.log('Başka cihazda kurtarma kodu ile devam');
  const D = await telefon('-', false);
  D.cevap = kodA;
  await D.click('[data-act=blKodGir]'); await D.waitForTimeout(1500);
  kontrol('yeni telefonda Duman\'ın ilerlemesi geldi', await D.evaluate(() => !!(S && S.ad === 'Duman' && S.toplamExp >= 300 && !ob)));
  await D.screenshot({ path: path.join(OUT, '18-kurtarma.png') });

  console.log('Güvenlik');
  const sahte = await fetch(ADRES + '/api/yedek', { headers: { Authorization: 'Bearer ' + kodA.slice(0, 13) + '0'.repeat(48) } });
  kontrol('yanlış anahtar reddedildi', sahte.status === 401);
  const buyuk = await fetch(ADRES + '/api/yedek', { method: 'PUT', headers: { Authorization: 'Bearer ' + kodA, 'Content-Type': 'application/json' }, body: JSON.stringify({ veri: { x: 'a'.repeat(1.2e6) } }) });
  kontrol('çok büyük veri reddedildi', buyuk.status === 413);

  kontrol('sayfalarda hata yok', hatalar.length === 0, hatalar.join(' | '));
  await b.close(); sunucu.close(); try { fs.unlinkSync(process.env.VERI_DOSYASI); } catch(e) {}
  console.log(`\n${gecti} geçti, ${kaldi} kaldı`); process.exit(kaldi ? 1 : 0);
})().catch(e => { console.error('TEST ÇÖKTÜ', e); process.exit(1); });
