'use strict';
/* =====================================================================
   SEVİYE SİSTEMİ SUNUCUSU — bulut yedek + arkadaş ligi
   Bağımlılık yok (yalnızca Node). Depo: UPSTASH_REDIS_REST_URL/TOKEN varsa Upstash, yoksa veri.json.
   Çalıştır: node sunucu/sunucu.js   (PORT varsayılan 8787)
   ===================================================================== */
const http = require('http'), crypto = require('crypto'), fs = require('fs'), path = require('path');
const PORT = Number(process.env.PORT) || 8787;
const IZINLI = (process.env.IZINLI_KAYNAK || '*');

/* ---------- depo ---------- */
function upstashDepo(url, token){
  const cagir = async komut => {
    const r = await fetch(url, {method:'POST', headers:{Authorization:'Bearer '+token, 'Content-Type':'application/json'}, body:JSON.stringify(komut)});
    const j = await r.json(); if (j.error) throw new Error(j.error); return j.result;
  };
  return {
    tur: 'upstash',
    al: async k => { const v = await cagir(['GET', 'sv:'+k]); return v ? JSON.parse(v) : null; },
    koy: async (k, v, sureSn) => { await cagir(sureSn ? ['SET', 'sv:'+k, JSON.stringify(v), 'EX', String(sureSn)] : ['SET', 'sv:'+k, JSON.stringify(v)]); }
  };
}
function dosyaDepo(dosya){
  let veri = {}; try { veri = JSON.parse(fs.readFileSync(dosya, 'utf8')); } catch(e) {}
  let zam = null;
  const yaz = () => { clearTimeout(zam); zam = setTimeout(() => fs.writeFile(dosya, JSON.stringify(veri), () => {}), 300); };
  return { tur: 'dosya', al: async k => veri[k] ?? null, koy: async (k, v) => { veri[k] = v; yaz(); } };
}
const depo = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  ? upstashDepo(process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN)
  : dosyaDepo(process.env.VERI_DOSYASI || path.join(__dirname, 'veri.json'));

/* ---------- yardımcılar ---------- */
const ozet = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const rastgele = n => crypto.randomBytes(n).toString('hex');
const LIG_HARF = 'ABCDEFGHJKLMNPRSTUVYZ23456789';
const ligKodu = () => Array.from(crypto.randomBytes(6), b => LIG_HARF[b % LIG_HARF.length]).join('');
const temizAd = s => String(s || '').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 20);
const haftaGecerli = h => /^\d{4}-\d{2}-\d{2}$/.test(h);
class Hata extends Error { constructor(kod, mesaj){ super(mesaj); this.kod = kod; } }

// basit hız sınırı: IP başına dakikada 120 istek
const sayac = new Map();
setInterval(() => sayac.clear(), 60000).unref();
const hizAsimi = ip => { const n = (sayac.get(ip) || 0) + 1; sayac.set(ip, n); return n > 120; };

async function govde(req, sinir = 1024*1024){
  let boyut = 0; const parca = [];
  for await (const c of req) { boyut += c.length; if (boyut > sinir) throw new Hata(413, 'Veri çok büyük'); parca.push(c); }
  if (!boyut) return {};
  try { return JSON.parse(Buffer.concat(parca).toString('utf8')); } catch(e) { throw new Hata(400, 'Geçersiz JSON'); }
}
async function kimlik(req){
  const m = /^Bearer ([0-9a-f]{12})\.([0-9a-f]{48})$/.exec(req.headers.authorization || '');
  if (!m) throw new Hata(401, 'Giriş gerekli');
  const h = await depo.al('h:' + m[1]);
  if (!h || h.anahtar !== ozet(m[2])) throw new Hata(401, 'Kurtarma kodu geçersiz');
  return {id: m[1], h};
}

/* ---------- uç noktalar ---------- */
const rotalar = [
  ['GET', /^\/saglik$/, async () => ({ok:true, depo:depo.tur})],

  ['POST', /^\/api\/hesap$/, async (req) => {
    const b = await govde(req, 4096), ad = temizAd(b.ad); if (!ad) throw new Hata(400, 'Ad gerekli');
    const id = rastgele(6), anahtar = rastgele(24);
    await depo.koy('h:' + id, {ad, anahtar: ozet(anahtar), ligler: [], olusma: Date.now()});
    return {kod: id + '.' + anahtar};
  }],

  ['PUT', /^\/api\/yedek$/, async (req) => {
    const {id} = await kimlik(req), b = await govde(req);
    if (!b.veri || typeof b.veri !== 'object') throw new Hata(400, 'Yedek boş');
    const zaman = Date.now(); await depo.koy('y:' + id, {veri: b.veri, zaman}); return {zaman};
  }],
  ['GET', /^\/api\/yedek$/, async (req) => { const {id} = await kimlik(req); return (await depo.al('y:' + id)) || {veri: null, zaman: 0}; }],

  ['PUT', /^\/api\/skor$/, async (req) => {
    const {id, h} = await kimlik(req), b = await govde(req, 4096);
    if (!haftaGecerli(b.hafta)) throw new Hata(400, 'Hafta geçersiz');
    const ad = temizAd(b.ad) || h.ad;
    if (ad !== h.ad) { h.ad = ad; await depo.koy('h:' + id, h); }
    await depo.koy(`s:${b.hafta}:${id}`, {ad, exp: Math.max(0, Math.min(1e6, Number(b.exp) || 0)), lv: Number(b.lv) || 1,
      rank: String(b.rank || 'E').slice(0, 1), seri: Number(b.seri) || 0, zaman: Date.now()}, 60*60*24*70);
    return {ok: true};
  }],

  ['POST', /^\/api\/lig$/, async (req) => {
    const {id, h} = await kimlik(req), b = await govde(req, 4096), ad = temizAd(b.ad) || 'Lig';
    if (h.ligler.length >= 5) throw new Hata(400, 'En fazla 5 lige katılabilirsin');
    let kod; do { kod = ligKodu(); } while (await depo.al('l:' + kod));
    await depo.koy('l:' + kod, {ad, uyeler: [id], kurucu: id, olusma: Date.now()});
    h.ligler.push(kod); await depo.koy('h:' + id, h); return {kod, ad};
  }],
  ['POST', /^\/api\/lig\/([A-Z0-9]{6})\/katil$/, async (req, m) => {
    const {id, h} = await kimlik(req), kod = m[1], l = await depo.al('l:' + kod);
    if (!l) throw new Hata(404, 'Bu kodla bir lig yok');
    if (!l.uyeler.includes(id)) { if (l.uyeler.length >= 30) throw new Hata(400, 'Lig dolu (30 kişi)'); l.uyeler.push(id); await depo.koy('l:' + kod, l); }
    if (!h.ligler.includes(kod)) { if (h.ligler.length >= 5) throw new Hata(400, 'En fazla 5 lige katılabilirsin'); h.ligler.push(kod); await depo.koy('h:' + id, h); }
    return {kod, ad: l.ad};
  }],
  ['POST', /^\/api\/lig\/([A-Z0-9]{6})\/ayril$/, async (req, m) => {
    const {id, h} = await kimlik(req), kod = m[1], l = await depo.al('l:' + kod);
    if (l) { l.uyeler = l.uyeler.filter(x => x !== id); await depo.koy('l:' + kod, l); }
    h.ligler = h.ligler.filter(x => x !== kod); await depo.koy('h:' + id, h); return {ok: true};
  }],
  ['GET', /^\/api\/ligler$/, async (req) => {
    const {id, h} = await kimlik(req), u = new URL(req.url, 'http://x'), hafta = u.searchParams.get('hafta');
    if (!haftaGecerli(hafta)) throw new Hata(400, 'Hafta geçersiz');
    const ligler = [];
    for (const kod of h.ligler) {
      const l = await depo.al('l:' + kod); if (!l) continue;
      const uyeler = [];
      for (const uid of l.uyeler) {
        const s = await depo.al(`s:${hafta}:${uid}`), uh = s ? null : await depo.al('h:' + uid);
        uyeler.push({ad: s ? s.ad : (uh ? uh.ad : '?'), exp: s ? s.exp : 0, lv: s ? s.lv : 1, rank: s ? s.rank : 'E', seri: s ? s.seri : 0, ben: uid === id});
      }
      uyeler.sort((a, b) => b.exp - a.exp);
      ligler.push({kod, ad: l.ad, uyeler});
    }
    return {ligler};
  }]
];

const sunucu = http.createServer(async (req, res) => {
  const bas = {'Access-Control-Allow-Origin': IZINLI, 'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS', 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'};
  if (req.method === 'OPTIONS') { res.writeHead(204, bas); return res.end(); }
  const yol = new URL(req.url, 'http://x').pathname;
  try {
    if (hizAsimi(req.socket.remoteAddress)) throw new Hata(429, 'Çok fazla istek, biraz bekle');
    for (const [y, re, fn] of rotalar) {
      const m = re.exec(yol);
      if (m && y === req.method) { const sonuc = await fn(req, m); res.writeHead(200, bas); return res.end(JSON.stringify(sonuc)); }
    }
    throw new Hata(404, 'Bulunamadı');
  } catch(e) {
    const kod = e.kod || 500; if (kod === 500) console.error(e);
    res.writeHead(kod, bas); res.end(JSON.stringify({hata: kod === 500 ? 'Sunucu hatası' : e.message}));
  }
});
if (require.main === module) sunucu.listen(PORT, () => console.log(`Seviye sunucusu :${PORT} (depo: ${depo.tur})`));
module.exports = sunucu;
