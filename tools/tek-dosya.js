// Tek dosyalık sürüm üretir: dist/Seviye Sistemi.html (CSS/JS/ikon gömülü, çift tıkla açılır)
const fs = require('fs'), path = require('path');
const kok = path.join(__dirname, '..'), oku = f => fs.readFileSync(path.join(kok, f), 'utf8');
let h = oku('index.html');
const ikon = 'data:image/svg+xml;base64,' + Buffer.from(oku('icon.svg')).toString('base64');
h = h.replace(/<link rel="manifest"[^>]*>\n?/, '')
     .replace(/href="icon\.svg"/g, () => `href="${ikon}"`)
     .replace(/<link rel="stylesheet" href="(style|fx)\.css">/g, (_, f) => `<style>\n${oku(f + '.css')}\n</style>`)
     .replace(/<script src="(app|fx)\.js"><\/script>/g, (_, f) => `<script>\n${oku(f + '.js')}\n</script>`);
fs.mkdirSync(path.join(kok, 'dist'), { recursive: true });
fs.writeFileSync(path.join(kok, 'dist', 'Seviye Sistemi.html'), h);
console.log('dist/Seviye Sistemi.html', (h.length / 1024).toFixed(0) + ' KB');
