// Google Fonts'tan yazı tiplerini indirip fonts/ klasörüne koyar (çevrimdışı çalışma için).
// Yalnızca latin + latin-ext (Türkçe karakterler) alt kümeleri alınır.
const fs = require('fs'), path = require('path');
const URL = 'https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Chakra+Petch:wght@600;700&display=swap';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
(async () => {
  const hedef = path.join(__dirname, '..', 'fonts'); fs.mkdirSync(hedef, { recursive: true });
  const css = await (await fetch(URL, { headers: { 'User-Agent': UA } })).text();
  const bloklar = css.split('/* ').slice(1).map(b => ({ alt: b.slice(0, b.indexOf(' */')), govde: b.slice(b.indexOf('*/') + 2) }))
    .filter(b => b.alt === 'latin' || b.alt === 'latin-ext');
  let cikti = '';
  for (const b of bloklar) {
    const aile = b.govde.match(/font-family: '([^']+)'/)[1].replace(/\s/g, ''), agirlik = b.govde.match(/font-weight: (\d+)/)[1];
    const url = b.govde.match(/url\(([^)]+)\)/)[1], ad = `${aile}-${agirlik}-${b.alt}.woff2`;
    fs.writeFileSync(path.join(hedef, ad), Buffer.from(await (await fetch(url)).arrayBuffer()));
    cikti += `/* ${b.alt} */` + b.govde.replace(url, ad).trim() + '\n';
  }
  fs.writeFileSync(path.join(hedef, 'fonts.css'), cikti);
  console.log(bloklar.length + ' yazı tipi dosyası indirildi');
})().catch(e => { console.error(e); process.exit(1); });
