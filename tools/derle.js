// Tek dosyalık, sıkıştırılmış sürüm: dist/Seviye Sistemi.html
// - CSS/JS esbuild ile küçültülür (üst düzey isimler korunur, dosyalar arası globaller bozulmaz)
// - yazı tipleri ve ikon base64 olarak gömülür → internetsiz çalışır
const fs = require('fs'), path = require('path'), esbuild = require('esbuild');
const kok = path.join(__dirname, '..'), oku = f => fs.readFileSync(path.join(kok, f), 'utf8');
const b64 = (f, tip) => `data:${tip};base64,` + fs.readFileSync(path.join(kok, f)).toString('base64');
const kucult = (kod, loader) => esbuild.transformSync(kod, { loader, minify: true, target: loader==='js' ? 'es2020' : 'chrome100', legalComments: 'none' }).code;
let h = oku('index.html');
h = h.replace(/<link rel="manifest"[^>]*>\n?/, '')
  .replace(/href="icon\.svg"/g, () => `href="${b64('icon.svg', 'image/svg+xml')}"`)
  .replace(/<link rel="stylesheet" href="([\w\/.-]+\.css)">/g, (_, f) => {
    let css = oku(f);
    if (f.startsWith('fonts/')) css = css.replace(/url\(([\w.-]+\.woff2)\)/g, (_, w) => `url(${b64('fonts/' + w, 'font/woff2')})`);
    return `<style>${kucult(css, 'css')}</style>`;
  })
  .replace(/<script src="([\w-]+\.js)"><\/script>/g, (_, f) => `<script>${kucult(oku(f), 'js').replace(/<\/script/gi, '<\/script')}</script>`);
fs.mkdirSync(path.join(kok, 'dist'), { recursive: true });
fs.writeFileSync(path.join(kok, 'dist', 'Seviye Sistemi.html'), h);
console.log('dist/Seviye Sistemi.html', (h.length / 1024).toFixed(0) + ' KB');
