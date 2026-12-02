'use strict';
/* =====================================================================
   SEVİYE SİSTEMİ v2 — 66 günlük kişisel gelişim programı (RPG)
   ===================================================================== */
const KEY = 'seviye-sistemi-v2';

/* ---------- SABİT VERİLER ---------- */
const STAT = {
  guc:  {ad:'GÜÇ',      ic:'💪', renk:'var(--guc)'},
  bil:  {ad:'BİLGELİK', ic:'📖', renk:'var(--bil)'},
  odak: {ad:'ODAK',     ic:'🎯', renk:'var(--odak)'},
  dis:  {ad:'DİSİPLİN', ic:'⛓', renk:'var(--dis)'},
  ozg:  {ad:'ÖZGÜVEN',  ic:'🔥', renk:'var(--ozg)'}
};
const SINIF = {
  guc: {ad:'Savaşçı', ic:'⚔', acik:'Bedenini silaha çeviren. Fiziksel görevlerde parlıyorsun.'},
  bil: {ad:'Bilge',   ic:'📜', acik:'Bilgiyle güçlenen. Öğrenmek senin doğan.'},
  odak:{ad:'Gölge',   ic:'🗡', acik:'Sessiz ve keskin. Dikkat dağıtıcılar sana dokunamaz.'},
  dis: {ad:'Keşiş',   ic:'🛡', acik:'Sarsılmaz düzen. Rutinin senin zırhın.'},
  ozg: {ad:'Lider',   ic:'👑', acik:'İnsanları etkileyen. Cesaretin bulaşıcı.'}
};
const ZOR_XP = {kolay:15, orta:25, zor:40};
const ZOR_AD = {kolay:'KOLAY', orta:'ORTA', zor:'ZOR'};
const KOND = {baslangic:{ad:'Başlangıç',k:1,acik:'Uzun süredir spor yapmıyorum'},orta:{ad:'Orta',k:1.6,acik:'Ara sıra hareket ediyorum'},ileri:{ad:'İleri',k:2.4,acik:'Düzenli antrenman yapıyorum'}};

// Görev kütüphanesi. tip: sayac (adet), sure (dakika), tik (yaptım/yapmadım)
const QL = {
  sinav:{ad:'Şınav',kat:'guc',tip:'sayac',base:10,max:100,birim:'tekrar',adim:[1,5,10],zor:'orta',ic:'💪',fit:1},
  squat:{ad:'Squat',kat:'guc',tip:'sayac',base:20,max:150,birim:'tekrar',adim:[5,10],zor:'kolay',ic:'🦵',fit:1},
  mekik:{ad:'Mekik',kat:'guc',tip:'sayac',base:15,max:100,birim:'tekrar',adim:[5,10],zor:'kolay',ic:'🌀',fit:1},
  plank:{ad:'Plank',kat:'guc',tip:'sayac',base:30,max:300,birim:'sn',adim:[10,30],zor:'orta',ic:'🧱',fit:1,kron:1},
  kosu:{ad:'Koşu',kat:'guc',tip:'sayac',base:1,max:10,birim:'km',adim:[.5,1],zor:'zor',ic:'🏃',fit:1,ondalik:1},
  adim:{ad:n=>`${n.toLocaleString('tr-TR')} adım yürü`,kat:'guc',tip:'tik',param:5000,pmax:12000,zor:'kolay',ic:'👣'},
  antrenman:{ad:'Antrenman yap',kat:'guc',tip:'tik',zor:'zor',ic:'🏋',arac:'antrenman'},
  esneme:{ad:'Esneme / mobilite',kat:'dis',tip:'sure',base:10,max:20,zor:'kolay',ic:'🤸'},
  kitap:{ad:'Kitap oku',kat:'bil',tip:'sayac',base:10,max:50,birim:'sayfa',adim:[1,5],zor:'orta',ic:'📖'},
  ogren:{ad:'Yeni bir şey öğren',kat:'bil',tip:'sure',base:15,max:45,zor:'kolay',ic:'💡'},
  dil:{ad:'Yabancı dil çalış',kat:'bil',tip:'sure',base:15,max:45,zor:'orta',ic:'🌍'},
  derin:{ad:'Derin çalışma (telefonsuz)',kat:'odak',tip:'sure',base:25,max:120,zor:'zor',ic:'🎯',arac:'odak'},
  meditasyon:{ad:'Meditasyon / nefes',kat:'odak',tip:'sure',base:5,max:20,zor:'kolay',ic:'🧘',arac:'nefes'},
  ekran:{ad:n=>`Ekran süresi ${n} saatin altında`,kat:'odak',tip:'tik',zor:'orta',ic:'📵',ekranP:1},
  sabahtel:{ad:'Uyandıktan sonra 1 saat telefon yok',kat:'odak',tip:'tik',zor:'orta',ic:'🌅'},
  uyku:{ad:"23:30'dan önce yat",kat:'dis',tip:'tik',zor:'orta',ic:'🌙'},
  erken:{ad:"07:00'den önce kalk",kat:'dis',tip:'tik',zor:'zor',ic:'⏰'},
  su:{ad:'Su iç',kat:'dis',tip:'sayac',base:8,max:8,birim:'bardak',adim:[1],zor:'kolay',ic:'💧',sabit:1},
  soguk:{ad:'Soğuk duş al',kat:'dis',tip:'tik',zor:'zor',ic:'🧊'},
  seker:{ad:'Şeker ve fast food yok',kat:'dis',tip:'tik',zor:'orta',ic:'🚫'},
  gunluk:{ad:'Günlük yaz',kat:'ozg',tip:'tik',zor:'kolay',ic:'✍',arac:'gunluk'},
  konfor:{ad:'Konfor alanının dışında 1 şey yap',kat:'ozg',tip:'tik',zor:'zor',ic:'🚀'},
  dik:{ad:'Gün boyu dik duruş ve göz teması',kat:'ozg',tip:'tik',zor:'kolay',ic:'🧍'},
  sohbet:{ad:'Biriyle gerçek bir sohbet et',kat:'ozg',tip:'tik',zor:'orta',ic:'🗣'},
  iltifat:{ad:'Birine içten bir iltifat et',kat:'ozg',tip:'tik',zor:'kolay',ic:'🤝'}
};
const HEDEFLER = [
  {id:'fit',  ad:'Fit olmak / kilo vermek',     ic:'🏃', q:['kosu','adim','squat','mekik'], s:'guc'},
  {id:'guc',  ad:'Güçlenmek / kas yapmak',      ic:'💪', q:['sinav','antrenman','squat','plank'], s:'guc'},
  {id:'odak', ad:'Odaklanmak / üretken olmak',  ic:'🎯', q:['derin','sabahtel','meditasyon'], s:'odak'},
  {id:'ekran',ad:'Telefon bağımlılığını kırmak',ic:'📵', q:['ekran','sabahtel','kitap'], s:'odak'},
  {id:'zihin',ad:'Stresi azaltmak / huzur',     ic:'🧘', q:['meditasyon','esneme','gunluk'], s:'odak'},
  {id:'ozg',  ad:'Özgüven kazanmak',            ic:'🔥', q:['konfor','dik','sohbet','gunluk'], s:'ozg'},
  {id:'bil',  ad:'Daha çok okumak / öğrenmek',  ic:'📖', q:['kitap','ogren','dil'], s:'bil'},
  {id:'dis',  ad:'Disiplinli bir düzen kurmak', ic:'⛓', q:['erken','uyku','soguk','su'], s:'dis'}
];
const LIGLER = [['Bronz',0,'#c98b5a'],['Gümüş',1500,'#c9d6e8'],['Altın',4000,'#ffd25a'],['Platin',7500,'#6fe3d0'],['Elmas',12000,'#7fb8ff'],['Usta',18000,'#ff6bd5']];
const RANKLAR = [[1,'E'],[5,'D'],[10,'C'],[18,'B'],[28,'A'],[40,'S']];
const KARTLAR = [
  ['guc','Ağırlık değişmez. Sen değişirsin.'],['guc','Yorulduğun an, büyümenin başladığı andır.'],['guc','Vücudun, tekrar ettiğin şeylerin özetidir.'],
  ['guc','Bugünkü terin, yarınki kalkanın.'],['guc','Kimse senin yerine şınav çekemez.'],
  ['bil','Her sayfa, eski seninle arana konan bir mesafe.'],['bil','Bilmediğini kabul etmek, öğrenmenin kapısıdır.'],['bil','Günde 10 sayfa, yılda 15 kitap eder.'],
  ['bil','Merak, en ucuz yakıttır.'],['bil','Ne okursan, ona dönüşürsün.'],
  ['odak','Dikkatin, en değerli para birimin.'],['odak','Bildirimi sustur, zihnini duy.'],['odak','Tek bir işe tam gir; dünya bekleyebilir.'],
  ['odak','Derin çalışma, dağınık bir dünyada süper güçtür.'],['odak','Sıkılmaya izin ver; fikirler orada doğar.'],
  ['dis','Motivasyon gelir gider, disiplin kalır.'],['dis','Canın istemediğinde yaptığın şey seni tanımlar.'],['dis','Kendine küçük sözler ver ve tut.'],
  ['dis','Zinciri kırma.'],['dis','Sabahı kazanan, günü kazanır.'],
  ['ozg','Cesaret korkusuzluk değil, korkuya rağmen atılan adımdır.'],['ozg','Rahatsızlık, büyüyen benliğin sesidir.'],['ozg','Sözünü tuttukça kendine inanırsın.'],
  ['ozg','Hayır diyebilmek de bir güçtür.'],['ozg','Bugün bir şeyi ilk kez dene.']
];
const BASARIM = [
  {id:'ilk',ic:'🌱',ad:'İlk Adım',acik:'İlk günü geçerli say',k:s=>s.say.gun>=1},
  {id:'seri3',ic:'🔥',ad:'Kıvılcım',acik:'3 günlük seri',k:s=>s.enIyiSeri>=3},
  {id:'seri7',ic:'⚡',ad:'Bir Hafta',acik:'7 günlük seri',k:s=>s.enIyiSeri>=7},
  {id:'seri21',ic:'🧬',ad:'Alışkanlık',acik:'21 günlük seri',k:s=>s.enIyiSeri>=21},
  {id:'seri66',ic:'👑',ad:'Yeniden Doğuş',acik:'66 günlük seri',k:s=>s.enIyiSeri>=66},
  {id:'gun66',ic:'🏁',ad:'Bitiş Çizgisi',acik:'66 geçerli gün',k:s=>s.say.gun>=66},
  {id:'tam7',ic:'💯',ad:'Kusursuz',acik:'7 gün tüm görevler',k:s=>s.say.tam>=7},
  {id:'gorev100',ic:'✅',ad:'Yüz Görev',acik:'100 görev tamamla',k:s=>s.say.gorev>=100},
  {id:'lv5',ic:'⭐',ad:'Seviye 5',acik:'LV 5\'e ulaş',k:s=>s.lv>=5},
  {id:'lv10',ic:'🌟',ad:'Seviye 10',acik:'LV 10\'a ulaş',k:s=>s.lv>=10},
  {id:'lv25',ic:'💫',ad:'Seviye 25',acik:'LV 25\'e ulaş',k:s=>s.lv>=25},
  {id:'rankB',ic:'🎖',ad:'B Rütbe',acik:'B rütbesine yüksel',k:s=>s.lv>=18},
  {id:'altin',ic:'🥇',ad:'Altın Lig',acik:'Bir sezonda Altın lige çık',k:s=>s.enIyiLig>=2},
  {id:'elmas',ic:'💎',ad:'Elmas Lig',acik:'Bir sezonda Elmas lige çık',k:s=>s.enIyiLig>=4},
  {id:'odak10',ic:'🎯',ad:'Keskin Zihin',acik:'Toplam 10 saat odak',k:s=>s.say.odakDk>=600},
  {id:'med100',ic:'🧘',ad:'Zen',acik:'100 dk meditasyon',k:s=>s.say.medDk>=100},
  {id:'ant10',ic:'🏋',ad:'Demir İrade',acik:'10 antrenman bitir',k:s=>s.say.antrenman>=10},
  {id:'yaz10',ic:'✍',ad:'Yazar',acik:'10 günlük yazısı',k:s=>s.say.yazi>=10},
  {id:'kart10',ic:'🃏',ad:'Koleksiyoncu',acik:'10 kart topla',k:s=>s.kartlar.length>=10},
  {id:'kartAll',ic:'🗃',ad:'Tam Deste',acik:'Tüm kartları topla',k:s=>s.kartlar.length>=KARTLAR.length},
  {id:'frz',ic:'❄',ad:'Buz Kalkanı',acik:'Seri dondurucu kullan',k:s=>s.say.frz>=1},
  {id:'hard7',ic:'💀',ad:'Hardcore',acik:'Hard Mode\'da 7 gün seri',k:s=>s.mod==='hard'&&s.seri>=7}
];
const ANTRENMAN = {
  itis:{ad:'İtiş Günü',ic:'💪',h:[['Şınav',10],['Sandalyede dips',8],['Pike şınav',6],['Plank (sn)',30]]},
  bacak:{ad:'Bacak Günü',ic:'🦵',h:[['Squat',15],['Lunge (her bacak)',8],['Glute bridge',12],['Calf raise',15]]},
  tum:{ad:'Tüm Vücut',ic:'🔥',h:[['Burpee',6],['Squat',15],['Şınav',8],['Mekik',12]]},
  hiit:{ad:'Kardiyo HIIT',ic:'⚡',h:[['Jumping jack',30],['High knees (sn)',30],['Mountain climber',20],['Squat jump',10]]}
};
const GUNLUK_SORU = ['Bugün neye minnettarsın?','Bugün seni ne zorladı, nasıl başa çıktın?','Yarın kendin için yapacağın tek şey ne?',
  'Bugün kendinle gurur duyduğun bir an?','Seni bugün en çok ne enerjilendirdi?','Hangi alışkanlığın seni geri tutuyor?','6 ay sonraki sen, bugünkü sana ne derdi?'];

/* ---------- TARİH ---------- */
const dk = (d=new Date()) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const kd = k => { const [y,m,d]=k.split('-').map(Number); return new Date(y,m-1,d); };
const gunEkle = (k,n) => { const d=kd(k); d.setDate(d.getDate()+n); return dk(d); };
const fark = (a,b) => Math.round((kd(b)-kd(a))/864e5);
const ayKey = (k=dk()) => k.slice(0,7);
const haftaKey = (k=dk()) => { const d=kd(k); d.setDate(d.getDate()-(d.getDay()+6)%7); return dk(d); }; // haftanın pazartesisi
const hash = s => { let h=2166136261; for(const c of s) h=Math.imul(h^c.charCodeAt(0),16777619); return h>>>0; };

/* ---------- DURUM ---------- */
let S = null;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch(e) {}
if (S && S.v!==2) S = null;
if (S && S.ozel) Object.assign(QL, S.ozel); // kullanıcının kendi görevleri
const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e) {} };

function yeniOyuncu(cevap){
  return {v:2, ad:cevap.ad, lv:1, exp:0, toplamExp:0, sezon:{}, enIyiLig:0,
    statB:{guc:5,bil:5,odak:5,dis:5,ozg:5}, statP:{guc:0,bil:0,odak:0,dis:0,ozg:0},
    seri:0, enIyiSeri:0, dondurucu:1, gunler:{}, ceza:null, kartlar:[], basarim:[], yazilar:{},
    say:{gun:0,tam:0,gorev:0,odakDk:0,medDk:0,antrenman:0,yazi:0,frz:0,ceza:0}, ses:true};
}
function programKur(cevap, eski){
  const s = eski || yeniOyuncu(cevap);
  s.ad = cevap.ad || s.ad; s.hedefler = cevap.hedefler; s.kond = cevap.kond; s.vakit = cevap.vakit;
  s.ekranSaat = cevap.ekran; s.uykuCevap = cevap.uyku; s.mod = cevap.mod;
  s.baslangic = dk(); s.sonKontrol = dk(); s.uzunluk = 66;
  if (!eski) s.statB = degerlendir(cevap).stat;
  s.gorevler = programOlustur(cevap);
  delete s.gunler[dk()];
  return s;
}
function degerlendir(c){
  const st = {guc:5,bil:5,odak:5,dis:5,ozg:5};
  st.guc += {baslangic:0,orta:3,ileri:6}[c.kond];
  st.odak += {az:4,orta:2,cok:0,asiri:-2}[c.ekran];
  st.dis += {erken:4,normal:1,gec:-1}[c.uyku] + (c.vakit>=60?2:c.vakit>=30?1:0);
  for (const h of c.hedefler) st[HEDEFLER.find(x=>x.id===h).s] += 1;
  for (const k in st) st[k] = Math.max(1, st[k]);
  const sirali = Object.keys(st).sort((a,b)=>st[b]-st[a]);
  return {stat:st, guclu:sirali.slice(0,2), zayif:sirali.slice(-2).reverse(), sinif:sirali[0]};
}
function programOlustur(c){
  const adet = {15:4,30:6,60:8}[c.vakit] || 6;
  const listeler = c.hedefler.map(h=>HEDEFLER.find(x=>x.id===h).q.slice());
  const out = [];
  if (c.uyku==='gec') out.push('uyku');
  let i=0;
  while (out.length<adet && listeler.some(l=>l.length)) {
    const l = listeler[i%listeler.length]; i++;
    while (l.length) { const q=l.shift(); if(!out.includes(q)){ out.push(q); break; } }
  }
  for (const q of ['su','uyku','sinav','kitap','meditasyon','dik']) if (out.length<adet && !out.includes(q)) out.push(q);
  return out.slice(0,adet);
}

/* ---------- KURALLAR ---------- */
const gerekli = lv => Math.round(60*Math.pow(lv,1.25));
const rank = lv => { let r='E'; for(const [l,n] of RANKLAR) if(lv>=l) r=n; return r; };
const statDeger = k => S.statB[k] + Math.floor(S.statP[k]/3);
const sinif = () => Object.keys(STAT).sort((a,b)=>statDeger(b)-statDeger(a))[0];
const gunNo = (k=dk()) => fark(S.baslangic,k)+1;
const evre = n => n<=14?'Uyanış':n<=35?'İnşa':n<=56?'Dönüşüm':'Ustalık';
function lig(xp){
  let i=0; for (let j=0;j<LIGLER.length;j++) if (xp>=LIGLER[j][1]) i=j;
  const [ad,alt,renk] = LIGLER[i], ust = LIGLER[i+1]?.[1];
  if (ust===undefined) return {i,ad,renk,etiket:ad,yuzde:100,sonraki:null};
  const parca=(ust-alt)/3, k=Math.min(2,Math.floor((xp-alt)/parca));
  return {i,ad,renk,etiket:ad+' '+['III','II','I'][k],yuzde:(xp-alt)/(ust-alt)*100,sonraki:ust};
}
function hedefHesap(id, n){
  const q = QL[id], ilerleme = 1 + .8*Math.min(65,Math.max(0,n-1))/65;
  if (q.tip==='tik') return 1;
  if (q.sabit) return q.base;
  let v = q.base * ilerleme * (q.fit ? KOND[S.kond].k : 1);
  if (q.ondalik) v = Math.round(v*2)/2;
  else if (q.tip==='sure' || q.birim==='sn') v = Math.round(v/5)*5;
  else v = v>=20 ? Math.round(v/5)*5 : Math.round(v);
  return Math.min(q.max, Math.max(q.base, v));
}
function paramHesap(id, n){
  const q = QL[id];
  if (q.param) return Math.min(q.pmax, Math.round(q.param*(1+.8*Math.min(65,n-1)/65)/500)*500);
  if (q.ekranP) { const bas={az:2,orta:3,cok:4,asiri:5}[S.ekranSaat]||4; return Math.max(1.5, bas-Math.floor((n-1)/14)*.5); }
  return null;
}
const qAd = (id,g) => { const q=QL[id]; return typeof q.ad==='function' ? q.ad(g.n[id]) : q.ad; };

function gun(k=dk()){
  let g = S.gunler[k];
  if (!g) { g = S.gunler[k] = {h:{},n:{},y:{},gecerli:false,ganimet:false}; programEsitle(g,k); }
  return g;
}
function programEsitle(g, k=dk()){
  const n = gunNo(k);
  for (const id of S.gorevler) if (!(id in g.h)) { g.h[id]=hedefHesap(id,n); const p=paramHesap(id,n); if(p!==null) g.n[id]=p; }
  for (const id of Object.keys(g.h)) if (!S.gorevler.includes(id)) delete g.h[id];
}
const yapildi = (g,id) => (g.y[id]||0) >= g.h[id];
const oran = g => { const ids=Object.keys(g.h); return ids.length ? ids.filter(id=>yapildi(g,id)).length/ids.length : 0; };
const esik = () => S.mod==='hard' ? 1 : .5;

/* ---------- EXP / LEVEL ---------- */
const kuyruk = [];
function xpVer(n, sebep){
  n = Math.round(n); if (!n) return;
  const eskiR = rank(S.lv), ay = ayKey(), eskiL = lig(S.sezon[ay]||0).i;
  S.exp = Math.max(0, S.exp+n);
  if (n>0) S.toplamExp += n;
  S.sezon[ay] = Math.max(0,(S.sezon[ay]||0)+n);
  const hk = haftaKey(); S.hexp ||= {}; S.hexp[hk] = Math.max(0,(S.hexp[hk]||0)+n);
  for (const k of Object.keys(S.hexp)) if (k < gunEkle(hk,-70)) delete S.hexp[k];
  if (sebep) toast((n>0?'+':'')+n+' EXP · '+sebep);
  if (window.FX) FX.exp(n);
  while (S.exp >= gerekli(S.lv)) { S.exp -= gerekli(S.lv); S.lv++; kuyruk.push({tip:'lv',lv:S.lv}); }
  if (rank(S.lv)!==eskiR) kuyruk.push({tip:'rank',r:rank(S.lv)});
  const yL = lig(S.sezon[ay]);
  if (yL.i>eskiL) kuyruk.push({tip:'lig',l:yL});
  S.enIyiLig = Math.max(S.enIyiLig, yL.i);
}
function statEkle(k, d){
  const eskiS = sinif(), eski = statDeger(k);
  S.statP[k] = Math.max(0, S.statP[k]+d);
  if (statDeger(k)>eski) toast(`${STAT[k].ic} ${STAT[k].ad} ${statDeger(k)}'e yükseldi`);
  if (sinif()!==eskiS) kuyruk.push({tip:'sinif',s:sinif()});
}
function basarimKontrol(){
  for (const b of BASARIM) if (!S.basarim.includes(b.id) && b.k(S)) { S.basarim.push(b.id); kuyruk.push({tip:'basarim',b}); }
  if (window.IC) IC.kontrol();
}
function ilerle(id, deger){
  const g = gun(), q = QL[id]; if (!(id in g.h) || S.ceza) return;
  const h = g.h[id], eski = g.y[id]||0;
  deger = q.tip==='tik' ? (deger?1:0) : Math.max(0, Math.min(h*3, q.ondalik ? Math.round(deger*2)/2 : Math.round(deger)));
  if (deger===eski) return;
  const once = eski>=h, sonra = deger>=h;
  g.y[id] = deger;
  const xp = ZOR_XP[q.zor], sp = q.zor==='zor'?2:1;
  if (!once && sonra) { if (window.FX) FX.yeniQ = id; if (window.DY) DY.olay('gorev', q.kat); xpVer(xp, qAd(id,g)); statEkle(q.kat, sp); S.say.gorev++; ses('odul'); }
  if (once && !sonra) { xpVer(-xp); statEkle(q.kat, -sp); S.say.gorev--; }
  gunDegerlendir(g);
  basarimKontrol(); kaydet(); render(); sira();
}
function gunDegerlendir(g){
  const o = oran(g), gecerli = o>=esik();
  if (gecerli && !g.gecerli) {
    g.gecerli = true; S.seri++; S.enIyiSeri = Math.max(S.enIyiSeri,S.seri); S.say.gun++;
    toast(`🔥 Gün geçerli! Seri: ${S.seri}`);
    if (S.seri%7===0 && !g.frzVerildi && S.dondurucu<3) { g.frzVerildi=true; S.dondurucu++; toast('❄ 7 günlük seri: +1 seri dondurucu'); }
  } else if (!gecerli && g.gecerli) {
    g.gecerli = false; S.seri = Math.max(0,S.seri-1); S.say.gun = Math.max(0,S.say.gun-1);
  }
  if (o>=1 && !g.tamSayildi) { g.tamSayildi = true; S.say.tam++; }
  if (o>=1 && !g.ganimet) kuyruk.push({tip:'ganimet'});
}
function ganimetAc(){
  const g = gun(); if (g.ganimet || oran(g)<1) return null;
  g.ganimet = true;
  const xp = 20 + Math.min(S.seri,30)*2 + S.lv*2;
  const sonuc = {xp};
  const eksik = KARTLAR.map((_,i)=>i).filter(i=>!S.kartlar.includes(i));
  const r = Math.random();
  if (r<.5 && eksik.length) { const i = eksik[Math.floor(Math.random()*eksik.length)]; S.kartlar.push(i); sonuc.kart=i; }
  else if (r<.65 && S.dondurucu<3) { S.dondurucu++; sonuc.frz=true; }
  else { const k = Object.keys(STAT)[Math.floor(Math.random()*5)]; statEkle(k,3); sonuc.stat=k; }
  xpVer(xp);
  basarimKontrol(); kaydet();
  return sonuc;
}

/* ---------- KAÇIRILAN GÜNLER ---------- */
function gunKontrol(){
  const bugun = dk(); if (S.sonKontrol>=bugun) return;
  let kacan = 0, donan = 0;
  for (let d=S.sonKontrol; d<bugun; d=gunEkle(d,1)) {
    if (d<S.baslangic) continue;
    const g = S.gunler[d];
    if (g && (g.gecerli || g.dondu)) continue;
    if (d===S.baslangic && !g) continue; // kurulum günü affedilir
    if (S.dondurucu>0) { S.dondurucu--; S.say.frz++; donan++; (S.gunler[d] ||= {h:{},n:{},y:{}}).dondu = true; }
    else { kacan++; S.seri = 0; }
  }
  S.sonKontrol = bugun;
  if (donan) kuyruk.push({tip:'dondu',n:donan});
  if (kacan) {
    let kayip = 0;
    if (S.mod==='hard') {
      kayip = Math.round(gerekli(S.lv)*.25*Math.min(3,kacan));
      S.exp = Math.max(0,S.exp-kayip);
      const k = KOND[S.kond].k;
      S.ceza = {gorev:[`${Math.round(15*k)} burpee`,`${Math.round(45*k/5)*5} sn duvar oturuşu`,`${Math.round(30*k)} jumping jack`],yapilan:[]};
    }
    kuyruk.push({tip:'ceza',kacan,kayip,hard:S.mod==='hard'});
  }
  basarimKontrol(); kaydet();
}

/* ---------- SES / UI YARDIMCI ---------- */
let AC = null;
const TITRE = {tik:8, odul:30, lv:[60,40,140], ceza:[220,90,220], sandik:[40,30,40,30,140], bitti:[80,60,80]};
const gunKalan = () => { const s=new Date(), y=new Date(s.getFullYear(),s.getMonth(),s.getDate()+1), f=Math.max(0,Math.floor((y-s)/1000));
  return [Math.floor(f/3600), Math.floor(f/60)%60, f%60].map(x=>String(x).padStart(2,'0')).join(':'); };
function ses(tip){
  if (S && S.titresim!==false && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(TITRE[tip]||10); } catch(e) {}
  if (!S || !S.ses) return;
  try {
    AC = AC || new (window.AudioContext||window.webkitAudioContext)();
    const n = {tik:[[880,.04]],odul:[[660,.08],[990,.14]],lv:[[523,.1],[659,.1],[784,.1],[1047,.35]],ceza:[[220,.25],[170,.4]],
      sandik:[[392,.08],[523,.08],[659,.08],[784,.08],[1047,.3]],bitti:[[784,.15],[784,.15],[1047,.4]]}[tip] || [[880,.05]];
    let t = AC.currentTime;
    for (const [f,d] of n) { const o=AC.createOscillator(), g=AC.createGain(); o.type='triangle'; o.frequency.value=f;
      g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.18,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t+d+.02); t+=d*.9; }
  } catch(e) {}
}
function toast(m){ const el=document.getElementById('toast'), d=document.createElement('div'); d.textContent=m; el.appendChild(d); setTimeout(()=>d.remove(),2600); }
const esc = s => String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Kart nadirliği: her kategorideki 5 kartın sırasına göre
const NADIR = [['SIRADAN','sir',1],['SIRADAN','sir',1],['NADİR','nad',2],['EPİK','epi',3],['EFSANEVİ','efs',4]];
const kartNo = i => '#'+String(i+1).padStart(2,'0');
const kartHTML = (i, kilit, mod='') => {
  if (kilit) return `<div class="kart lock ${mod}"><div class="k-arka"><b>◈</b><span>${kartNo(i)}</span></div></div>`;
  const [k,s] = KARTLAR[i], [nAd,nC,yildiz] = NADIR[i%5], st = STAT[k];
  return `<div class="kart k3d ${nC} ${mod}" style="--c:${st.renk}" data-act="kartBak" data-id="${i}">
    <div class="k-ust"><span>${st.ad}</span><span>${kartNo(i)}</span></div>
    <div class="k-resim"><div class="k-sembol">${st.ic}</div></div>
    <div class="k-soz">“${esc(s)}”</div>
    <div class="k-alt">${'◆'.repeat(yildiz)} ${nAd}</div><div class="k-foil"></div></div>`; };
const rankHTML = (r, st='') => `<div class="rank r-${r}" style="${st}"><i class="rk-aura"></i><i class="rk-halka"></i><span>${r}</span></div>`;

const pop = document.getElementById('pop');
// Açılır pencere: yerel <dialog> (Esc ve telefonun geri hareketi kapatır, odak yönetimi tarayıcıda)
function katman(acik){
  const ust = acik ? pop : document.body;
  for (const id of ['fx','toast']) { const el = document.getElementById(id); if (el && el.parentNode !== ust) ust.appendChild(el); }
}
function popAc(html){
  katman(false); pop.innerHTML = html; pop.classList.add('show');
  const t = pop.querySelector('.ttl'); if (t) { t.id = 'popBaslik'; pop.setAttribute('aria-labelledby','popBaslik'); } else pop.removeAttribute('aria-labelledby');
  if (!pop.open) { try { pop.showModal(); } catch(e) { pop.setAttribute('open',''); } }
  katman(true);
}
function popKapat(){
  katman(false); pop.classList.remove('show'); pop.innerHTML='';
  if (pop.open) { try { pop.close(); } catch(e) { pop.removeAttribute('open'); } }
  katman(false); setTimeout(sira,150);
}
pop.addEventListener('close', () => { if (pop.classList.contains('show')) { popKapat(); render(); } });
function sira(){
  if (pop.classList.contains('show') || !kuyruk.length || document.getElementById('intro')) return;
  const q = kuyruk.shift();
  if (q.tip==='ganimet' && gun().ganimet) return sira();
  ses({lv:'lv',rank:'lv',lig:'lv',ceza:'ceza',ganimet:'sandik'}[q.tip]||'odul');
  const onay = (cls='') => `<button class="btn ${cls} full" data-act="kapat">Onayla</button>`;
  if (q.tip==='lv') popAc(`<div class="win lvlup center"><div class="ttl"><span class="bang">!</span>Bildirim</div>
    <div class="isin"></div><div class="lvup-yazi">SEVİYE ATLADIN</div><div class="big" style="margin:16px 0">LV. ${q.lv}</div>${onay()}</div>`);
  else if (q.tip==='rank') popAc(`<div class="win gold lvlup center"><div class="ttl" style="color:var(--gold)">Yeniden Değerlendirme</div>
    <div class="dim">Yeni rütbe atandı</div><div class="isin"></div>${rankHTML(q.r,'margin:22px auto;width:96px;height:96px;font-size:54px')}${onay('gold')}</div>`);
  else if (q.tip==='lig') popAc(`<div class="win gold lvlup center"><div class="ttl" style="color:${q.l.renk}">Lig Yükseldi</div>
    <div class="big" style="color:${q.l.renk};text-shadow:0 0 14px ${q.l.renk};font-size:46px;margin:14px 0">${q.l.ad}</div><div class="dim">Bu sezon ${q.l.ad} ligine çıktın.</div><br>${onay('gold')}</div>`);
  else if (q.tip==='sinif') { const c=SINIF[q.s]; popAc(`<div class="win purple lvlup center"><div class="ttl" style="color:var(--purple)">Sınıf Değişti</div>
    <div style="font-size:56px">${c.ic}</div><div class="big" style="font-size:36px;margin:6px 0 10px">${c.ad}</div><div class="dim">${c.acik}</div><br>${onay()}</div>`); }
  else if (q.tip==='basarim') popAc(`<div class="win purple lvlup center"><div class="ttl" style="color:var(--purple)">Başarım Açıldı</div>
    <div style="font-size:60px">${q.b.ic}</div><div class="big" style="font-size:32px;margin:8px 0">${esc(q.b.ad)}</div><div class="dim">${esc(q.b.acik)}</div><br>${onay()}</div>`);
  else if (q.tip==='ganimet') popAc(`<div class="win gold center"><div class="ttl" style="color:var(--gold)"><span class="bang">!</span>Görev Tamamlandı</div>
    <div>Bugünün tüm görevlerini bitirdin. Ödülün hazır.</div><div style="margin:18px 0"><span class="sandik" data-act="sandik">🎁</span></div>
    <button class="btn gold full" data-act="sandik">Sandığı Aç</button></div>`);
  else if (q.tip==='gunluk') { const g=gun(), n=gunNo();
    popAc(`<div class="win center gunluk-pop"><div class="ttl"><span class="bang">!</span>Günlük Görev Geldi</div>
    <div class="dim tiny" style="letter-spacing:3px">GÜN ${n} · ${evre(Math.min(n,S.uzunluk)).toUpperCase()} EVRESİ</div>
    <div class="gp-liste">${Object.keys(g.h).map(id=>{const q2=QL[id], h=g.h[id];
      return `<div class="gp-satir" style="--c:${STAT[q2.kat].renk}"><span class="gp-ic">${q2.ic}</span><span class="sp">${esc(qAd(id,g))}</span><b>${q2.tip==='tik'?'✓':(q2.ondalik?h.toFixed(1):h)+' '+(q2.birim||'dk')}</b></div>`}).join('')}</div>
    <div class="gp-uyari ${S.mod==='hard'?'hard':''}">${S.mod==='hard'?'⚠ UYARI: Görevlerin tamamı bitmezse ceza uygulanır.':'Seriyi korumak için en az yarısını tamamla.'}</div>
    <div class="gp-sure">KALAN SÜRE <b id="gpSure">${gunKalan()}</b></div>
    <button class="btn full" data-act="kapat">Kabul Et</button></div>`); }
  else if (q.tip==='boss' && window.IC) popAc(IC.bossPop(q));
  else if (q.tip==='dondu') popAc(`<div class="win center" style="--line:#6fd3ff"><div class="ttl" style="color:#6fd3ff">❄ Seri Korundu</div>
    <div>${q.n} günü kaçırdın ama seri dondurucu devreye girdi.</div><div class="dim small" style="margin:8px 0">Kalan dondurucu: ${S.dondurucu}</div>${onay()}</div>`);
  else if (q.tip==='ceza') popAc(`<div class="win red center"><div class="ttl" style="color:var(--bad)"><span class="bang">!</span>Uyarı</div>
    <div>${q.kacan} gün görevler tamamlanmadı. Seri sıfırlandı.</div>
    ${q.hard?`<div class="dim" style="margin:8px 0">HARD MODE: −${q.kayip} EXP.<br>Ceza görevi bitmeden bugünkü görevler kilitli.</div>`:'<div class="dim" style="margin:8px 0">Bugün yeniden başla. Her gün yeni bir şans.</div>'}
    <button class="btn bad full" data-act="kapat">Kabul Et</button></div>`);
  if (window.FX) FX.kutla(q.tip, q);
  if (window.DY) DY.olay(q.tip, q);
}
function sandikSonuc(){
  const r = ganimetAc(); if (!r) return popKapat();
  ses('sandik');
  let odul = '';
  if (r.kart!==undefined) odul = `<div class="yeni-kart" style="--c:${STAT[KARTLAR[r.kart][0]].renk}">YENİ KART · ${NADIR[r.kart%5][0]}</div>${kartHTML(r.kart,false,'buyuk flip')}`;
  else if (r.frz) odul = `<div style="font-size:40px;margin-top:10px">❄</div><b>+1 Seri Dondurucu</b><div class="dim small">Bir günü kaçırırsan serin korunur.</div>`;
  else odul = `<div style="font-size:40px;margin-top:10px">${STAT[r.stat].ic}</div><b style="color:${STAT[r.stat].renk}">${STAT[r.stat].ad} +1</b>`;
  popAc(`<div class="win gold center ganimet"><div class="isin"></div><div class="ttl" style="color:var(--gold)">Ganimet</div>
    <div class="big xp-sayi" style="font-size:38px">+${r.xp} EXP</div>${odul}<br><button class="btn gold full" data-act="kapat">Al</button></div>`);
}
function kartBak(i){
  ses('tik');
  popAc(`<div class="win center kartpop" style="--line:${STAT[KARTLAR[i][0]].renk}"><div class="isin"></div>${kartHTML(i,false,'buyuk')}
    <div class="dim tiny" style="margin:10px 0">Kartı parmağınla eğ</div><button class="btn full" data-act="kapat">Kapat</button></div>`);
}

/* ---------- ZAMANLAYICILAR ---------- */
let T = null;   // ana zamanlayıcı {tip:'odak'|'nefes', sure, bitis, durak}
let R = null;   // antrenman dinlenme {bitis}
let KR = null;  // plank kronometresi {id, bas}
let ANT = null; // aktif antrenman {sablon, yap:{}}
const kalan = t => t.durak!=null ? t.durak : Math.max(0, t.bitis-Date.now());
const mmss = ms => { const s=Math.ceil(ms/1000); return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); };
function zamanBaslat(tip, dakika){ T = {tip, sure:dakika*60000, bitis:Date.now()+dakika*60000, durak:null}; ses('tik'); render(); }
function zamanBitir(erken){
  if (!T) return;
  const gecen = T.sure - kalan(T), dakika = erken ? Math.floor(gecen/60000) : Math.round(T.sure/60000), tip = T.tip;
  T = null;
  if (dakika<1) { toast('1 dakikadan kısa oturum sayılmadı'); render(); return; }
  ses('bitti');
  const qid = tip==='odak' ? 'derin' : 'meditasyon';
  if (tip==='odak') S.say.odakDk += dakika; else S.say.medDk += dakika;
  toast(`${tip==='odak'?'🎯 Odak':'🧘 Nefes'}: ${dakika} dk kaydedildi`);
  const g = gun();
  if (qid in g.h && !S.ceza) ilerle(qid, (g.y[qid]||0)+dakika);
  else { xpVer(dakika, null); basarimKontrol(); kaydet(); render(); sira(); }
}
setInterval(()=>{
  if (T) {
    const k = kalan(T);
    const s = document.getElementById('tSaat'); if (s) s.textContent = mmss(k);
    const c = document.getElementById('tHalka'); if (c) c.style.strokeDashoffset = 628*(k/T.sure);
    const b = document.getElementById('tBanner'); if (b) b.textContent = mmss(k);
    if (T.tip==='nefes' && T.durak==null) {
      const e = (T.sure-k)/1000 % 14, f = e<4?['Nefes al',1.3]:e<8?['Tut',1.3]:['Ver',.85];
      const n = document.getElementById('tNefes'); if (n && n.dataset.f!==f[0]) { n.dataset.f=f[0]; n.textContent=f[0]; n.style.transform=`scale(${f[1]})`; }
    }
    if (k<=0 && T.durak==null) zamanBitir(false);
  }
  if (R) { const k=R.bitis-Date.now(), el=document.getElementById('rSaat');
    if (k<=0) { R=null; ses('bitti'); toast('Dinlenme bitti, sıradaki set!'); render(); } else if (el) el.textContent=mmss(k); }
  for (const id of ['gunSure','gpSure']) { const el=document.getElementById(id); if (el) el.textContent=gunKalan(); }
  if (KR) { const el=document.getElementById('kr-'+KR.id); if (el) el.textContent='⏹ '+Math.floor((Date.now()-KR.bas)/1000)+' sn'; }
}, 250);

/* ---------- EKRANLAR ---------- */
let sekme = 'bugun', arac = null, ob = null;
const app = document.getElementById('app');

function profilKart(){
  const p = Math.min(100, S.exp/gerekli(S.lv)*100), c = SINIF[sinif()];
  return `<div class="win pk"><div class="row">${rankHTML(rank(S.lv))}<div class="sp">
    <div class="row"><b style="font-size:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(S.ad)}</b><span class="tag" style="color:var(--purple);border-color:var(--purple)">${c.ic} ${c.ad}</span></div>
    <div class="row small dim"><span>LV. <b style="color:#fff;font-size:18px">${S.lv}</b></span><span class="sp"></span><span>${S.exp} / ${gerekli(S.lv)} EXP</span></div>
    <div class="bar" id="xpBar" style="margin-top:4px"><i style="width:${p}%"></i></div>
    <div class="row small dim" style="margin-top:5px"><span>🔥 Seri <b style="color:#fff">${S.seri}</b></span><span>❄ <b style="color:#6fd3ff">${S.dondurucu}</b></span>
      <span class="sp"></span>${S.mod==='hard'?'<span class="tag" style="color:var(--bad);border-color:var(--bad)">💀 HARD</span>':''}</div>
  </div></div></div>`;
}
// Bugün ekranının kahramanı: rütbe amblemi + görev halkası (her görev bir dilim)
function durumKart(g, ids, bitti, n){
  const c = SINIF[sinif()], p = Math.min(100, S.exp/gerekli(S.lv)*100), N = Math.max(1, ids.length);
  const R = 80, C = 2*Math.PI*R, bosluk = N>1 ? 7 : 0, dilim = C/N - bosluk;
  const daire = (cls, id, renk, i) => `<circle class="${cls}" ${id?`data-q="${id}"`:''} r="${R}" cx="100" cy="100" style="--c:${renk}" stroke-dasharray="${dilim.toFixed(1)} ${(C-dilim).toFixed(1)}" stroke-dashoffset="${(-i*C/N).toFixed(1)}"/>`;
  const zemin = ids.map((id,i) => daire('hs-zemin', '', '#1d3768', i)).join('');
  const dolu = ids.map((id,i) => yapildi(g,id) ? daire('hs', id, STAT[QL[id].kat].renk, i) : '').join('');
  const tamam = bitti === ids.length;
  return `<section class="win durum ${tamam?'tamam':''}" aria-label="Bugünkü durumun">
    <div class="d-halka">
      <svg viewBox="0 0 200 200" aria-hidden="true"><circle class="d-tik" r="96" cx="100" cy="100"/><g transform="rotate(-90 100 100)">${zemin}${dolu}</g></svg>
      <div class="d-merkez">${rankHTML(rank(S.lv))}<div class="d-lv">Seviye ${S.lv}</div></div>
    </div>
    <h1 class="d-ad">${esc(S.ad)}</h1>
    <p class="d-alt"><span class="d-sinif">${c.ic} ${c.ad}</span><span>${Math.min(n,S.uzunluk)}. gün / ${S.uzunluk}</span>${S.mod==='hard'?'<span class="d-hard">💀 Hard</span>':''}</p>
    <div class="d-xp"><div class="bar" id="xpBar"><i style="width:${p}%"></i></div>
      <div class="d-xp-yazi"><span>${S.exp} / ${gerekli(S.lv)} EXP</span><span>Sonraki seviyeye ${gerekli(S.lv)-S.exp}</span></div></div>
    <dl class="d-say">
      <div><dt>Görev</dt><dd class="${tamam?'ok':''}">${bitti}/${ids.length}</dd></div>
      <div><dt>${tamam?'Bugün':'Kalan süre'}</dt><dd ${tamam?'class="ok"':'id="gunSure"'}>${tamam?'Bitti':gunKalan()}</dd></div>
      <div><dt>Seri</dt><dd>🔥 ${S.seri}</dd></div>
      <div><dt>Dondurucu</dt><dd>❄ ${S.dondurucu}</dd></div>
    </dl>
    ${T?`<div class="banner" data-act="aracAc" data-id="${T.tip}"><span>${T.tip==='odak'?'🎯 Odak sayacı':'🧘 Nefes'} sürüyor</span><span class="sp"></span><b id="tBanner">${mmss(kalan(T))}</b></div>`:''}
  </section>${window.DY ? DY.kart() : ''}`;
}
function gorevSatir(id, g, kilit){
  const q = QL[id], h = g.h[id], v = g.y[id]||0, ok = v>=h, renk = STAT[q.kat].renk;
  const fmt = x => q.ondalik ? x.toFixed(1) : x;
  let ilerleme = '', ctl = '';
  if (q.tip!=='tik') ilerleme = `<div class="row" style="margin-top:6px"><div class="bar sp ${ok?'ok':''}"><i style="width:${Math.min(100,v/h*100)}%"></i></div>
    <span class="small" style="font-variant-numeric:tabular-nums;color:${ok?'var(--ok)':'#fff'}">${fmt(v)}/${fmt(h)} ${q.birim||'dk'}</span></div>`;
  if (!kilit) {
    const aracBtn = q.arac ? `<button class="mini" data-act="aracAc" data-id="${q.arac}">▶ ${q.arac==='odak'?'Sayacı aç':q.arac==='nefes'?'Nefese başla':q.arac==='gunluk'?'Yaz':'Başla'}</button>` : '';
    if (ok) ctl = `<div class="ctl"><button class="mini" data-act="geri" data-id="${id}">↺ Geri al</button></div>`;
    else if (q.tip==='tik') ctl = `<div class="ctl">${aracBtn}<button class="mini ok" data-act="tamam" data-id="${id}">✓ Tamamla</button></div>`;
    else if (q.tip==='sure') ctl = `<div class="ctl">${aracBtn}<button class="mini" data-act="ek" data-id="${id}" data-n="5">+5 dk</button><button class="mini ok" data-act="tamam" data-id="${id}">✓ Tamam</button></div>`;
    else ctl = `<div class="ctl"><button class="mini" data-act="ek" data-id="${id}" data-n="${-q.adim[0]}">−</button>`+
      q.adim.map(n=>`<button class="mini" data-act="ek" data-id="${id}" data-n="${n}">+${n}</button>`).join('')+
      (q.kron?`<button class="mini" id="kr-${id}" data-act="kron" data-id="${id}">${KR&&KR.id===id?'⏹ …':'⏱ Kronometre'}</button>`:'')+
      `<button class="mini ok" data-act="tamam" data-id="${id}">✓ Tamam</button></div>`;
  }
  return `<div class="q ${ok?'done':''}" data-q="${id}" style="--c:${renk}"><div class="ic">${ok?'✓':q.ic}</div><div class="sp">
    <div class="nm">${esc(qAd(id,g))}</div>
    <div class="meta"><span class="tag" style="color:${renk};border-color:${renk}">${STAT[q.kat].ad}</span><span class="tag zor-${q.zor}">${ZOR_AD[q.zor]}</span><span class="tag">+${ZOR_XP[q.zor]} EXP</span></div>
    ${ilerleme}${ctl}</div></div>`;
}
function ekranBugun(){
  const g = gun(), n = gunNo(), ids = Object.keys(g.h), bitti = ids.filter(id=>yapildi(g,id)).length;
  let h = durumKart(g, ids, bitti, n);
  if (n > S.uzunluk) h += `<div class="win gold center"><div class="ttl" style="color:var(--gold)">🏁 Program Tamamlandı</div>
    <div>${S.uzunluk} günü bitirdin. Yeni bir döngüye hazır mısın?</div><br>
    <div class="grid2"><button class="btn gold" data-act="uzat">+66 gün uzat</button><button class="btn" data-act="yenitest">Yeni program</button></div></div>`;
  if (S.ceza) h += `<div class="win red"><div class="ttl" style="color:var(--bad)"><span class="bang">!</span>Ceza Görevi</div>
    <div class="sub">Kaçırılan günün bedeli. Bitirmeden bugünkü görevler açılmaz.</div>`+
    S.ceza.gorev.map((x,i)=>`<div class="check ${S.ceza.yapilan.includes(i)?'on':''}" data-act="ceza" data-id="${i}"><div class="box">${S.ceza.yapilan.includes(i)?'✓':''}</div><div class="lbl">${x}</div></div>`).join('')+
    `<button class="btn bad full" style="margin-top:8px" data-act="cezaBitir" ${S.ceza.yapilan.length===S.ceza.gorev.length?'':'disabled'}>Cezayı Tamamla</button></div>`;
  h += `<div class="win"><div class="ttl"><span class="bang">!</span>Günlük Görevler</div>
    <div class="sub">${S.mod==='hard'?'Hard Mode: hepsini bitir, yoksa ceza.':'Seri için en az yarısını bitir. Hepsi = ganimet sandığı.'}</div>
    ${S.ceza?'<div class="lockmsg">🔒 Önce ceza görevini tamamla</div>':''}
    ${ids.map(id=>gorevSatir(id,g,!!S.ceza)).join('')}
    ${oran(g)>=1&&!g.ganimet?'<button class="btn gold full" style="margin-top:10px" data-act="ganimet">🎁 Ganimet sandığını aç</button>':''}
    ${g.ganimet?'<div class="center" style="color:var(--ok);font-weight:700;margin-top:10px">✓ BUGÜN TAMAMLANDI</div>':''}
  </div>`;
  const kartlar = S.kartlar.length ? S.kartlar : [hash(dk())%KARTLAR.length];
  if (window.IC) h += IC.bossHTML();
  h += `<div><div class="dim tiny center" style="letter-spacing:2px;margin-top:6px">GÜNÜN SÖZÜ</div><div style="margin-top:6px">${kartHTML(kartlar[hash(dk()+'k')%kartlar.length],false,'genis')}</div></div>`;
  return h;
}

/* --- Araçlar --- */
function ekranAraclar(){
  if (!arac) return `<div class="win"><div class="ttl">Araçlar</div><div class="sub">Araçla bitirdiğin oturumlar görevlerine otomatik işlenir.</div>
    <div class="tools">
      <button class="tool" data-act="aracAc" data-id="odak"><b>🎯</b>Odak Sayacı<div class="dim tiny">Derin çalışma</div></button>
      <button class="tool" data-act="aracAc" data-id="nefes"><b>🧘</b>Nefes & Meditasyon<div class="dim tiny">Rehberli nefes</div></button>
      <button class="tool" data-act="aracAc" data-id="gunluk"><b>✍</b>Günlük<div class="dim tiny">Her gün bir soru</div></button>
      <button class="tool" data-act="aracAc" data-id="antrenman"><b>🏋</b>Antrenman<div class="dim tiny">Ekipmansız programlar</div></button>
    </div></div>
    <div class="win"><div class="ttl">Toplam</div><div class="grid2 small">
      <div class="cell">🎯 Odak<br><b style="font-size:22px">${(S.say.odakDk/60).toFixed(1)} sa</b></div>
      <div class="cell">🧘 Meditasyon<br><b style="font-size:22px">${S.say.medDk} dk</b></div>
      <div class="cell">🏋 Antrenman<br><b style="font-size:22px">${S.say.antrenman}</b></div>
      <div class="cell">✍ Yazı<br><b style="font-size:22px">${S.say.yazi}</b></div></div></div>`;
  const geri = `<button class="btn ghost" data-act="aracKapat">← Araçlar</button>`;
  if (arac==='odak' || arac==='nefes') {
    const aktif = T && T.tip===arac, baska = T && T.tip!==arac;
    const secenek = arac==='odak' ? [25,50,90] : [3,5,10];
    let govde;
    if (aktif) {
      const k = kalan(T);
      govde = arac==='odak'
        ? `<div class="halka"><svg width="220" height="220"><circle cx="110" cy="110" r="100" fill="none" stroke="#1d3768" stroke-width="8"/>
            <circle id="tHalka" cx="110" cy="110" r="100" fill="none" stroke="var(--glow)" stroke-width="8" stroke-linecap="round" stroke-dasharray="628" style="stroke-dashoffset:${628*k/T.sure};filter:drop-shadow(0 0 6px var(--glow))"/></svg>
            <div class="ic"><div><div class="saat" id="tSaat">${mmss(k)}</div><div class="dim small">${T.durak!=null?'DURAKLATILDI':'ODAKTASIN'}</div></div></div></div>`
        : `<div class="nefes" id="tNefes" data-f="">Nefes al</div><div class="center saat" id="tSaat" style="font-size:32px">${mmss(k)}</div>`;
      govde += `<div class="grid2" style="margin-top:12px"><button class="btn" data-act="duraklat">${T.durak!=null?'▶ Devam':'⏸ Duraklat'}</button><button class="btn ok" data-act="zamanBitir">■ Bitir</button></div>
        <div class="dim small center" style="margin-top:8px">Erken bitirirsen geçen dakikalar sayılır.</div>`;
    } else {
      govde = `${baska?'<div class="lockmsg">Başka bir sayaç çalışıyor.</div>':''}
        <div class="dim center" style="margin:6px 0 12px">${arac==='odak'?'Telefonu kenara koy, tek bir işe odaklan.':'4 sn nefes al · 4 sn tut · 6 sn ver.'}</div>
        <div class="grid3">${secenek.map(m=>`<button class="btn" data-act="zamanBaslat" data-id="${m}" ${baska?'disabled':''}>${m} dk</button>`).join('')}</div>`;
    }
    return `${geri}<div class="win ${arac==='nefes'?'purple':''}"><div class="ttl">${arac==='odak'?'🎯 Odak Sayacı':'🧘 Nefes & Meditasyon'}</div>${govde}</div>`;
  }
  if (arac==='gunluk') {
    const k = dk(), soru = GUNLUK_SORU[hash(k)%GUNLUK_SORU.length];
    const eskiler = Object.keys(S.yazilar).filter(x=>x!==k).sort().reverse().slice(0,7);
    return `${geri}<div class="win"><div class="ttl">✍ Günlük</div><div class="sub">${kd(k).toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'})}</div>
      <div style="font-weight:700;margin-bottom:8px">${soru}</div>
      <textarea id="yazi" placeholder="Yaz... (en az 20 karakter görevi tamamlar)">${esc(S.yazilar[k]||'')}</textarea>
      <button class="btn full" style="margin-top:10px" data-act="yaziKaydet">Kaydet</button></div>
      ${eskiler.length?`<div class="win"><div class="ttl">Önceki Yazılar</div>${eskiler.map(x=>`<details style="padding:8px 0;border-bottom:1px dashed #1d3768">
        <summary class="small" style="cursor:pointer">${kd(x).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})}</summary>
        <div class="small" style="white-space:pre-wrap;margin-top:6px;color:var(--dim)">${esc(S.yazilar[x])}</div></details>`).join('')}</div>`:''}`;
  }
  if (arac==='antrenman') {
    if (!ANT) return `${geri}<div class="win"><div class="ttl">🏋 Antrenman</div><div class="sub">Ekipmansız · ${KOND[S.kond].ad} seviye · setler arası 60 sn</div>
      ${Object.entries(ANTRENMAN).map(([id,a])=>`<button class="opt" data-act="antSec" data-id="${id}">${a.ic} ${a.ad}<small>${a.h.map(x=>x[0]).join(' · ')}</small></button>`).join('')}</div>`;
    const a = ANTRENMAN[ANT.sablon], setS = S.kond==='ileri'?4:3, k = KOND[S.kond].k;
    const toplam = a.h.length*setS, yapilan = Object.keys(ANT.yap).length;
    return `${geri}<div class="win"><div class="ttl">${a.ic} ${a.ad}</div>
      <div class="row small"><span class="dim">${yapilan}/${toplam} set</span><span class="sp"></span>${R?`<span style="color:var(--gold)">⏳ Dinlenme <b id="rSaat">${mmss(R.bitis-Date.now())}</b></span> <button class="mini" data-act="dinlenmeAtla">Atla</button>`:''}</div>
      <div class="bar ok" style="margin:6px 0 8px"><i style="width:${yapilan/toplam*100}%"></i></div>
      ${a.h.map(([ad,t],i)=>`<div class="set"><div class="sp"><b>${ad}</b><div class="dim small">${setS} × ${Math.round(t*k)}</div></div>
        ${Array.from({length:setS},(_,j)=>`<div class="dot ${ANT.yap[i+'-'+j]?'on':''}" data-act="set" data-id="${i}-${j}">${j+1}</div>`).join('')}</div>`).join('')}
      <div class="grid2" style="margin-top:12px"><button class="btn bad" data-act="antIptal">Vazgeç</button><button class="btn ok" data-act="antBitir" ${yapilan===toplam?'':'disabled'}>Bitir</button></div></div>`;
  }
  return '';
}

/* --- Profil --- */
function radar(){
  const ks = Object.keys(STAT), mx = Math.max(20, ...ks.map(statDeger)), cx=120, cy=120, r=88;
  const nokta = (i,v) => { const a=-Math.PI/2+i*2*Math.PI/5; return [cx+Math.cos(a)*r*v, cy+Math.sin(a)*r*v]; };
  const halka = f => ks.map((_,i)=>nokta(i,f).join(',')).join(' ');
  return `<svg viewBox="0 0 240 240" width="100%" style="max-width:260px;display:block;margin:0 auto">
    ${[.25,.5,.75,1].map(f=>`<polygon points="${halka(f)}" fill="none" stroke="#1d3768"/>`).join('')}
    ${ks.map((_,i)=>`<line x1="${cx}" y1="${cy}" x2="${nokta(i,1)[0]}" y2="${nokta(i,1)[1]}" stroke="#1d3768"/>`).join('')}
    <polygon points="${ks.map((k,i)=>nokta(i,statDeger(k)/mx).join(',')).join(' ')}" fill="rgba(74,168,255,.3)" stroke="#4aa8ff" stroke-width="2" style="filter:drop-shadow(0 0 6px #4aa8ff)"/>
    ${ks.map((k,i)=>{const [x,y]=nokta(i,1.2);return `<text x="${x}" y="${y}" fill="#dbe8ff" font-size="11" font-weight="700" text-anchor="middle" dominant-baseline="middle" font-family="Rajdhani,sans-serif">${STAT[k].ad}</text>`}).join('')}
  </svg>`;
}
function ekranProfil(){
  const c = SINIF[sinif()], ay = ayKey(), sx = S.sezon[ay]||0, L = lig(sx);
  const ayBitis = new Date(new Date().getFullYear(), new Date().getMonth()+1, 0).getDate() - new Date().getDate();
  const n = gunNo(), blok = Math.floor((Math.min(n,S.uzunluk)-1)/66)*66;
  let takvim = '';
  for (let i=1;i<=66;i++) {
    const gNo = blok+i, k = gunEkle(S.baslangic,gNo-1), g = S.gunler[k];
    let cls = '';
    if (g && g.dondu) cls='frz'; else if (g && g.gecerli) cls = oran(g)>=1?'full':'half'; else if (k<dk()) cls='miss';
    takvim += `<div class="${cls} ${k===dk()?'now':''}">${gNo}</div>`;
  }
  return `<div class="win center">${rankHTML(rank(S.lv),'margin:8px auto 14px;width:84px;height:84px;font-size:46px')}
    <div style="font-size:24px;font-weight:700">${esc(S.ad)}</div>
    <div style="color:var(--purple);font-weight:700;letter-spacing:2px">${c.ic} ${c.ad.toUpperCase()} · LV. ${S.lv}</div>
    <div class="dim small" style="margin-top:4px">${c.acik}</div>
    <div class="bar" style="margin-top:10px"><i style="width:${S.exp/gerekli(S.lv)*100}%"></i></div>
    <div class="dim tiny" style="margin-top:4px">Toplam ${S.toplamExp.toLocaleString('tr-TR')} EXP</div></div>
  <div class="win gold"><div class="row"><div style="font-size:40px">🏆</div><div class="sp">
    <div class="dim tiny" style="letter-spacing:2px">SEZON · ${kd(dk()).toLocaleDateString('tr-TR',{month:'long'}).toUpperCase()}</div>
    <div style="font-size:24px;font-weight:700;color:${L.renk};text-shadow:0 0 10px ${L.renk}">${L.etiket}</div>
    <div class="bar gold" style="margin-top:4px"><i style="width:${L.yuzde}%"></i></div>
    <div class="row dim tiny" style="margin-top:4px"><span>${sx.toLocaleString('tr-TR')} sezon EXP${L.sonraki?' / '+L.sonraki.toLocaleString('tr-TR'):''}</span><span class="sp"></span><span>${ayBitis} gün kaldı</span></div>
  </div></div></div>
  <div class="win"><div class="ttl">Özellikler</div>${radar()}
    ${Object.entries(STAT).map(([k,s])=>`<div class="row" style="margin-top:8px"><span style="width:24px">${s.ic}</span><span class="small" style="width:96px">${s.ad}</span>
      <div class="bar sp"><i style="width:${(S.statP[k]%3)/3*100}%;background:${s.renk};box-shadow:0 0 6px ${s.renk}"></i></div><b style="width:30px;text-align:right">${statDeger(k)}</b></div>`).join('')}
    <div class="dim tiny" style="margin-top:8px">Görev tamamladıkça ilgili özellik büyür. En yüksek özellik sınıfını belirler.</div></div>
  <div class="win"><div class="ttl">${S.uzunluk} Günlük Yolculuk</div><div class="cal66">${takvim}</div>
    <div class="row tiny dim" style="margin-top:8px;gap:12px;flex-wrap:wrap"><span style="color:var(--ok)">■ hepsi</span><span style="color:var(--glow)">■ geçerli</span><span style="color:#6fd3ff">■ donduruldu</span><span style="color:var(--bad)">■ kaçtı</span></div></div>
  <div class="win"><div class="ttl">İstatistik</div><div class="grid2 small">
    <div class="cell">🔥 Seri<br><b style="font-size:22px">${S.seri}</b></div><div class="cell">🏅 En iyi seri<br><b style="font-size:22px">${S.enIyiSeri}</b></div>
    <div class="cell">📅 Geçerli gün<br><b style="font-size:22px">${S.say.gun}</b></div><div class="cell">✅ Görev<br><b style="font-size:22px">${S.say.gorev}</b></div></div></div>
  ${window.BL ? BL.ligHTML() : ''}
  ${window.IC ? IC.hikayeHTML() : ''}
  <div class="win center"><div class="ttl">Avcı Kartı</div><div class="sub">Profilini resim olarak kaydet ya da arkadaşlarına gönder.</div>
    <button class="btn gold full" data-act="avciKarti">🪪 Avcı kartımı oluştur</button></div>
  <div class="win purple"><div class="ttl" style="color:var(--purple)">Başarımlar ${S.basarim.length}/${BASARIM.length}</div>
    <div class="ach">${BASARIM.map(b=>`<div class="${S.basarim.includes(b.id)?'':'lock'}" title="${esc(b.acik)}"><b>${b.ic}</b>${esc(b.ad)}</div>`).join('')}</div></div>
  <div class="win"><div class="ttl">Kart Koleksiyonu ${S.kartlar.length}/${KARTLAR.length}</div><div class="sub">Tüm görevleri bitirince açılan sandıklardan düşer.</div>
    <div class="koleksiyon">${KARTLAR.map((_,i)=>kartHTML(i,!S.kartlar.includes(i))).join('')}</div></div>`;
}

/* --- Ayarlar --- */
function ekranAyar(){
  const kat = {};
  for (const [id,q] of Object.entries(QL)) (kat[q.kat] ||= []).push(id);
  return `<div class="win"><div class="ttl">Ayarlar</div>
    <label class="f">Avcı adı</label><input id="adIn" maxlength="20" value="${esc(S.ad)}">
    <label class="f">Zorluk modu</label>
    <div class="seg"><button class="${S.mod==='normal'?'on':''}" data-act="mod" data-id="normal">Normal</button><button class="${S.mod==='hard'?'on':''}" data-act="mod" data-id="hard">💀 Hard</button></div>
    <div class="dim small" style="margin-top:6px">${S.mod==='hard'?'Hard: günün tüm görevleri şart. Kaçırırsan EXP kaybı + ceza görevi.':'Normal: görevlerin yarısı seriyi korur, ceza yok.'}</div>
    <label class="f">Ses</label>
    <div class="seg"><button class="${S.ses?'on':''}" data-act="ses" data-id="1">Açık</button><button class="${S.ses?'':'on'}" data-act="ses" data-id="0">Kapalı</button></div>
    <label class="f">Ortam müziği</label>
    <div class="seg"><button class="${S.muzik?'on':''}" data-act="muzik" data-id="1">Açık</button><button class="${S.muzik?'':'on'}" data-act="muzik" data-id="0">Kapalı</button></div>
    <label class="f">Titreşim</label>
    <div class="seg"><button class="${S.titresim!==false?'on':''}" data-act="titresim" data-id="1">Açık</button><button class="${S.titresim===false?'on':''}" data-act="titresim" data-id="0">Kapalı</button></div>
    <label class="f">Efektler</label>
    <div class="seg"><button class="${S.efekt!=='az'?'on':''}" data-act="efekt" data-id="tam">✨ Tam</button><button class="${S.efekt==='az'?'on':''}" data-act="efekt" data-id="az">Az (hızlı)</button></div>
    <div class="dim small" style="margin-top:6px">Telefon kasıyorsa "Az" seç: parçacıklar ve açılış animasyonu kapanır.</div></div>
  ${window.HT ? HT.ayarHTML() : ''}
  ${window.IC ? IC.ozelHTML() : ''}
  ${window.BL ? BL.ayarHTML() : ''}
  <div class="win"><div class="ttl">Programını Düzenle</div><div class="sub">${S.gorevler.length} görev · değişiklik bugünden geçerli</div>
    ${S.gorevler.map(id=>{const q=QL[id];return `<div class="row" style="padding:6px 0;border-bottom:1px dashed #1d3768"><span>${q.ic}</span>
      <span class="sp">${esc(typeof q.ad==='function'?q.ad('…'):q.ad)}</span><span class="tag zor-${q.zor}">${ZOR_AD[q.zor]}</span><button class="mini" data-act="cikar" data-id="${id}">✕</button></div>`}).join('')}
    <div class="dim small" style="margin-top:12px">Görev ekle:</div>
    ${Object.entries(kat).map(([k,ids])=>{const kalanlar=ids.filter(id=>!S.gorevler.includes(id)); if(!kalanlar.length) return '';
      return `<div class="lib-cat" style="color:${STAT[k].renk}">${STAT[k].ic} ${STAT[k].ad}</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">`+
      kalanlar.map(id=>{const q=QL[id];return `<button class="mini" data-act="ekle" data-id="${id}">+ ${q.ic} ${esc(typeof q.ad==='function'?q.ad('…'):q.ad)}</button>`}).join('')+`</div>`}).join('')}
  </div>
  <div class="win"><div class="ttl">Kayıt</div><div class="sub">Veriler bu cihazda saklanır. Cihaz değiştirirken yedek al.</div>
    <div class="grid2"><button class="btn" data-act="disari">⇩ Yedek indir</button><button class="btn" data-act="iceri">⇧ Yedek yükle</button></div>
    <input type="file" id="dosya" accept=".json,application/json" hidden>
    <button class="btn full" style="margin-top:10px" data-act="yenitest">↻ Testi yeniden yap (seviye korunur)</button>
    <button class="btn bad full" style="margin-top:10px" data-act="sifirla">Her şeyi sıfırla</button></div>`;
}

/* --- Kurulum testi --- */
const OB_ADIM = 9;
function ekranKurulum(){
  const a = ob.adim, c = ob.c;
  const adimlar = `<div class="steps">${Array.from({length:OB_ADIM},(_,i)=>`<i class="${i<=a?'on':''}"></i>`).join('')}</div>`;
  const ileri = (ok=true, yazi='Devam') => `<button class="btn full" style="margin-top:14px" data-act="obIleri" ${ok?'':'disabled'}>${yazi}</button>`;
  const geri = a>0 ? `<button class="btn ghost full" style="margin-top:8px" data-act="obGeri">Geri</button>` : '';
  const tek = (alan, ops) => ops.map(([v,ad,alt])=>`<button class="opt ${c[alan]===v?'on':''}" data-act="obSec" data-alan="${alan}" data-id="${v}">${ad}${alt?`<small>${alt}</small>`:''}</button>`).join('');
  let g = '';
  if (a===0) g = `${window.DY?`<div class="ob-rehber">${DY.portre('aria')}</div><div class="ob-balon"><b>ARIA</b> · SİSTEM REHBERİ<div class="ob-yazi">Uyan... Seni bekliyordum. Ben ARIA, bu Sistem'in rehberiyim.</div></div>`:''}<div class="ttl"><span class="bang">!</span>Bildirim</div>
    <div class="center" style="font-size:19px">Gizli görevin koşullarını karşıladın.</div>
    <div class="center dim" style="margin:10px 0">Sistem seni 66 gün boyunca güçlendirmek için bir program hazırlayacak.<br>66 gün, yeni bir alışkanlığın otomatiğe bağlanması için gereken ortalama süre.</div>
    ${ileri(true,'Kabul Et')}${window.BL && BL.adres() ? '<button class="btn ghost full" style="margin-top:8px" data-act="blKodGir">Başka cihazda başladım, kurtarma kodum var</button>' : ''}`;
  else if (a===1) g = `<div class="ttl">Kimliğin</div><label class="f">Sana nasıl hitap edelim?</label>
    <input id="obAd" maxlength="20" placeholder="Avcı adın" value="${esc(c.ad||'')}">${ileri()}`;
  else if (a===2) g = `<div class="ttl">Hedeflerin</div><div class="sub">En fazla 3 tane seç</div>`+
    HEDEFLER.map(h=>`<button class="opt ${c.hedefler.includes(h.id)?'on':''}" data-act="obHedef" data-id="${h.id}">${h.ic} ${h.ad}</button>`).join('')+ileri(c.hedefler.length>0);
  else if (a===3) g = `<div class="ttl">Kondisyonun</div>`+tek('kond',Object.entries(KOND).map(([k,v])=>[k,v.ad,v.acik]))+ileri(!!c.kond);
  else if (a===4) g = `<div class="ttl">Günlük Vaktin</div><div class="sub">Kendine her gün ne kadar ayırabilirsin?</div>`+
    tek('vakit',[[15,'15 dakika','4 görev'],[30,'30 dakika','6 görev'],[60,'1 saat+','8 görev']])+ileri(!!c.vakit);
  else if (a===5) g = `<div class="ttl">Ekran Süren</div><div class="sub">Günde ortalama telefonda ne kadar kalıyorsun?</div>`+
    tek('ekran',[['az','2 saatten az'],['orta','2–4 saat'],['cok','4–6 saat'],['asiri','6 saatten fazla']])+ileri(!!c.ekran);
  else if (a===6) g = `<div class="ttl">Uyku Düzenin</div><div class="sub">Genelde kaçta yatıyorsun?</div>`+
    tek('uyku',[['erken',"23:00'ten önce"],['normal','23:00 – 01:00'],['gec',"01:00'den sonra"]])+ileri(!!c.uyku);
  else if (a===7) g = `<div class="ttl">Zorluk Modu</div>`+
    tek('mod',[['normal','⚔ Normal','Görevlerin yarısı seriyi korur. Ceza yok.'],['hard','💀 Hard Mode','Tüm görevler şart. Kaçırırsan EXP kaybı + ceza görevi.']])+ileri(!!c.mod,'Değerlendir');
  else {
    const d = degerlendir(c), sn = SINIF[d.sinif], prg = programOlustur(c);
    const mx = Math.max(...Object.values(d.stat));
    g = `<div class="ttl"><span class="bang">!</span>Değerlendirme</div>
      <div class="center"><div style="font-size:52px">${sn.ic}</div><div class="dim tiny" style="letter-spacing:2px">BAŞLANGIÇ SINIFIN</div>
      <div class="big" style="font-size:34px;margin:4px 0">${sn.ad}</div><div class="dim small">${sn.acik}</div></div>
      ${Object.entries(STAT).map(([k,s])=>`<div class="row" style="margin-top:8px"><span style="width:24px">${s.ic}</span><span class="small" style="width:96px">${s.ad}</span>
        <div class="bar sp"><i style="width:${d.stat[k]/mx*100}%;background:${s.renk}"></i></div><b style="width:24px;text-align:right">${d.stat[k]}</b></div>`).join('')}
      <div class="grid2" style="margin-top:14px"><div class="cell small"><div style="color:var(--ok);font-weight:700">GÜÇLÜ YANLAR</div>${d.guclu.map(k=>STAT[k].ic+' '+STAT[k].ad).join('<br>')}</div>
        <div class="cell small"><div style="color:var(--bad);font-weight:700">KÖR NOKTALAR</div>${d.zayif.map(k=>STAT[k].ic+' '+STAT[k].ad).join('<br>')}</div></div>
      <div class="lib-cat" style="margin-top:16px">66 günlük programın · ${prg.length} günlük görev</div>
      ${prg.map(id=>{const q=QL[id];return `<div class="row small" style="padding:5px 0"><span>${q.ic}</span><span class="sp">${esc(typeof q.ad==='function'?q.ad(paramOnizle(id,c)):q.ad)}</span><span class="tag" style="color:${STAT[q.kat].renk};border-color:${STAT[q.kat].renk}">${STAT[q.kat].ad}</span></div>`}).join('')}
      <div class="dim tiny" style="margin-top:8px">Hedefler 66 gün boyunca kademeli artar. Görevleri sonra Ayarlar'dan değiştirebilirsin.</div>
      ${ileri(true, ob.eski ? 'Yeni programı başlat' : 'Programı başlat')}`;
  }
  return `<div style="height:4vh"></div>${adimlar}<div class="win">${g}${geri}</div>`;
}
function paramOnizle(id, c){
  if (QL[id].param) return QL[id].param;
  return {az:2,orta:3,cok:4,asiri:5}[c.ekran]||4;
}

/* ---------- RENDER ---------- */
function render(){
  const nav = document.getElementById('nav');
  if (!S || ob) {
    ob ||= {adim:0, c:{hedefler:[]}};
    nav.style.display = 'none';
    app.innerHTML = ekranKurulum();
    if (window.FX) FX.sonra();
    return;
  }
  nav.style.display = '';
  app.innerHTML = {bugun:ekranBugun, araclar:ekranAraclar, profil:ekranProfil, ayar:ekranAyar}[sekme]();
  nav.querySelectorAll('button').forEach(b=>b.classList.toggle('on', b.dataset.tab===sekme));
  const adIn = document.getElementById('adIn');
  if (adIn) adIn.onchange = () => { S.ad = adIn.value.trim() || S.ad; kaydet(); toast('Kaydedildi'); };
  const dosya = document.getElementById('dosya');
  if (dosya) dosya.onchange = () => { const f=dosya.files[0]; if(!f) return;
    f.text().then(t=>{ const d=JSON.parse(t); if(!d||d.v!==2||!d.gunler) throw 0; S=d; if (S.ozel) Object.assign(QL, S.ozel); kaydet(); tazele(); toast('Yedek yüklendi'); }).catch(()=>toast('Geçersiz yedek dosyası')); };
  if (window.FX) FX.sonra();
}

/* ---------- OLAYLAR ---------- */
document.getElementById('nav').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const sira2 = ['bugun','araclar','profil','ayar'], yon = sira2.indexOf(b.dataset.tab) >= sira2.indexOf(sekme) ? 'ileri' : 'geri';
  sekme = b.dataset.tab; if (sekme!=='araclar') arac = null;
  ses('tik');
  const degis = () => { render(); scrollTo(0,0); };
  const kok = document.documentElement;
  if (document.startViewTransition && !document.body.classList.contains('az-efekt') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    kok.dataset.vt = yon;
    document.startViewTransition(degis).finished.finally(() => { delete kok.dataset.vt; app.focus({preventScroll:true}); });
  } else { degis(); app.focus({preventScroll:true}); }
};
// klavye: tıklanabilir kartlar Enter/Boşluk ile de çalışsın
document.addEventListener('keydown', e => {
  if ((e.key==='Enter' || e.key===' ') && e.target.matches && e.target.matches('[data-act]:not(button):not(input)')) { e.preventDefault(); e.target.click(); }
});
pop.onclick = e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (b.dataset.act==='kapat') { popKapat(); render(); }
  if (b.dataset.act==='kartIndir') avciKartiIndir();
  if (b.dataset.act==='kartPaylas') avciKartiPaylas();
  if (b.dataset.act==='sandik') { if (window.FX) FX.sandikAc(sandikSonuc); else sandikSonuc(); }
};
app.oninput = e => { if (e.target.id==='obAd') ob.c.ad = e.target.value; };
app.onclick = e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, id = b.dataset.id;
  /* kurulum */
  if (a==='obIleri') {
    if (ob.adim===1) ob.c.ad = (document.getElementById('obAd').value.trim() || 'Avcı');
    if (ob.adim===8) {
      S = programKur(ob.c, ob.eski ? S : null); ob = null; sekme = 'bugun';
      kaydet(); ses('lv'); tazele(); toast('Program başladı: Gün 1'); scrollTo(0,0); return;
    }
    ob.adim++; ses('tik'); render(); scrollTo(0,0); return;
  }
  if (a==='obGeri') { ob.adim--; render(); return; }
  if (a==='obSec') { const v=b.dataset.id; ob.c[b.dataset.alan] = b.dataset.alan==='vakit' ? Number(v) : v; ses('tik'); render(); return; }
  if (a==='obHedef') { const h=ob.c.hedefler, i=h.indexOf(id); if(i>=0) h.splice(i,1); else if(h.length<3) h.push(id); else toast('En fazla 3 hedef'); ses('tik'); render(); return; }
  if (!S) return;
  const g = gun();
  /* görevler */
  if (a==='ek') { ses('tik'); ilerle(id, (g.y[id]||0)+Number(b.dataset.n)); }
  else if (a==='tamam') ilerle(id, QL[id].tip==='tik' ? 1 : Math.max(g.y[id]||0, g.h[id]));
  else if (a==='geri') { if (confirm('Bu görevi tamamlanmamış olarak işaretleyelim mi?')) ilerle(id, 0); }
  else if (a==='kron') {
    if (KR && KR.id===id) { const sn=Math.floor((Date.now()-KR.bas)/1000); KR=null; ilerle(id,(g.y[id]||0)+sn); }
    else { KR = {id, bas:Date.now()}; render(); }
  }
  else if (a==='kartBak') kartBak(Number(id));
  else if (a==='rehber') { if (window.DY) DY.rastgele(id); }
  else if (a==='ganimet') { kuyruk.unshift({tip:'ganimet'}); sira(); }
  else if (a==='ceza') { const i=Number(id), y=S.ceza.yapilan, j=y.indexOf(i); if(j>=0) y.splice(j,1); else y.push(i); ses('tik'); kaydet(); render(); }
  else if (a==='cezaBitir') { if (S.ceza.yapilan.length<S.ceza.gorev.length) return; S.ceza=null; S.say.ceza++; xpVer(15,'Ceza tamamlandı'); toast('Kilit kalktı. Görevlerine dön.'); basarimKontrol(); kaydet(); render(); sira(); }
  else if (a==='uzat') { S.uzunluk += 66; kaydet(); render(); toast('Program 66 gün uzatıldı'); }
  else if (a==='yenitest') { ob = {adim:1, eski:true, c:{ad:S.ad, hedefler:[], mod:S.mod}}; render(); scrollTo(0,0); }
  /* araçlar */
  else if (a==='aracAc') { sekme='araclar'; arac=id; render(); scrollTo(0,0); }
  else if (a==='aracKapat') { arac=null; render(); }
  else if (a==='zamanBaslat') zamanBaslat(arac, Number(id));
  else if (a==='duraklat') { if (T.durak!=null) { T.bitis=Date.now()+T.durak; T.durak=null; } else T.durak=kalan(T); render(); }
  else if (a==='zamanBitir') zamanBitir(true);
  else if (a==='yaziKaydet') {
    const t = document.getElementById('yazi').value.trim(), k = dk(), ilk = !S.yazilar[k];
    if (!t) return toast('Önce bir şeyler yaz');
    S.yazilar[k] = t; if (ilk) S.say.yazi++;
    toast('Günlük kaydedildi');
    if (t.length>=20 && 'gunluk' in g.h && !yapildi(g,'gunluk') && !S.ceza) ilerle('gunluk',1);
    else { basarimKontrol(); kaydet(); render(); sira(); }
  }
  else if (a==='antSec') { ANT = {sablon:id, yap:{}}; render(); }
  else if (a==='set') { if (ANT.yap[id]) delete ANT.yap[id]; else { ANT.yap[id]=true; R={bitis:Date.now()+60000}; } ses('tik'); render(); }
  else if (a==='dinlenmeAtla') { R=null; render(); }
  else if (a==='antIptal') { if (confirm('Antrenmandan vazgeçilsin mi?')) { ANT=null; R=null; render(); } }
  else if (a==='antBitir') {
    ANT=null; R=null; S.say.antrenman++; ses('bitti'); toast('🏋 Antrenman tamamlandı!');
    if ('antrenman' in g.h && !yapildi(g,'antrenman') && !S.ceza) ilerle('antrenman',1);
    else { xpVer(30,'Antrenman'); basarimKontrol(); kaydet(); render(); sira(); }
  }
  /* ayarlar */
  else if (a==='mod') { S.mod=id; kaydet(); render(); toast(id==='hard'?'💀 Hard Mode aktif':'Normal mod'); }
  else if (a==='ses') { S.ses = id==='1'; kaydet(); render(); }
  else if (a==='muzik') { S.muzik = id==='1'; kaydet(); render(); if (window.SFX) SFX.muzik(S.muzik); }
  else if (a==='titresim') { S.titresim = id==='1'; kaydet(); render(); ses('odul'); }
  else if (a==='efekt') { S.efekt = id; kaydet(); render(); toast(id==='az'?'Efektler azaltıldı':'✨ Tüm efektler açık'); }
  else if (a==='avciKarti') avciKarti();
  else if (a==='cikar') { if (S.gorevler.length<=1) return toast('En az 1 görev kalmalı'); S.gorevler=S.gorevler.filter(x=>x!==id); programEsitle(g); gunDegerlendir(g); kaydet(); render(); }
  else if (a==='ekle') { if (S.gorevler.length>=12) return toast('En fazla 12 görev'); S.gorevler.push(id); programEsitle(g); gunDegerlendir(g); kaydet(); render(); toast('Görev eklendi'); }
  else if (a==='disari') { const u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})), l=document.createElement('a');
    l.href=u; l.download='seviye-yedek-'+dk()+'.json'; l.click(); setTimeout(()=>URL.revokeObjectURL(u),1000); }
  else if (a==='iceri') document.getElementById('dosya').click();
  else if (a==='sifirla') { if (confirm('Tüm ilerleme silinecek. Emin misin?') && confirm('Gerçekten? Geri alınamaz.')) { localStorage.removeItem(KEY); S=null; ob=null; sekme='bugun'; render(); } }
};

function tazele(){
  if (!S || ob) return;
  gunKontrol(); gun(); basarimKontrol();
  if (S.sonBildirim !== dk() && gunNo() <= S.uzunluk) { S.sonBildirim = dk(); kuyruk.push({tip:'gunluk'}); }
  kaydet(); render(); sira();
  if (window.DY) DY.olay('acilis');
}

/* ---------- AVCI KARTI (paylaşılabilir PNG) ---------- */
function avciKarti(){
  const W=1080, H=1350, c=document.createElement('canvas'); c.width=W; c.height=H;
  const x=c.getContext('2d'), css=getComputedStyle(document.documentElement);
  const renk = v => { const m=String(v).match(/var\((--[\w-]+)\)/); return m ? css.getPropertyValue(m[1]).trim() : v; };
  const RK = {E:'#9aa7bd',D:'#38e8a0',C:'#4aa8ff',B:'#a77bff',A:'#ffb340',S:'#ff3d5a'}, r=rank(S.lv), rc=RK[r];
  const F = (w,s) => `${w} ${s}px Rajdhani, "Segoe UI", sans-serif`;
  // zemin
  let g = x.createLinearGradient(0,0,0,H); g.addColorStop(0,'#0d1d40'); g.addColorStop(.55,'#060b1a'); g.addColorStop(1,'#03050c');
  x.fillStyle=g; x.fillRect(0,0,W,H);
  x.strokeStyle='rgba(47,125,255,.08)'; x.lineWidth=1;
  for (let i=0;i<=W;i+=54) { x.beginPath(); x.moveTo(i,0); x.lineTo(i,H); x.stroke(); }
  for (let i=0;i<=H;i+=54) { x.beginPath(); x.moveTo(0,i); x.lineTo(W,i); x.stroke(); }
  g = x.createRadialGradient(W/2,330,0,W/2,330,420); g.addColorStop(0,rc+'55'); g.addColorStop(1,'transparent'); x.fillStyle=g; x.fillRect(0,0,W,H);
  // çerçeve + köşe braketleri
  x.strokeStyle='rgba(74,168,255,.5)'; x.lineWidth=2; x.strokeRect(40,40,W-80,H-80);
  x.strokeStyle=rc; x.lineWidth=6; x.shadowColor=rc; x.shadowBlur=18;
  for (const [cx,cy,dx,dy] of [[40,40,1,1],[W-40,40,-1,1],[40,H-40,1,-1],[W-40,H-40,-1,-1]]) { x.beginPath(); x.moveTo(cx+dx*70,cy); x.lineTo(cx,cy); x.lineTo(cx,cy+dy*70); x.stroke(); }
  x.shadowBlur=0;
  x.textAlign='center'; x.fillStyle='#7f93b8'; x.font=F(700,30); x.fillText('S İ S T E M   ·   A V C I   K A Y D I', W/2, 115);
  // altıgen rütbe
  const hex = (cx,cy,R) => { x.beginPath(); for (let i=0;i<6;i++){ const a=Math.PI/3*i-Math.PI/2; x[i?'lineTo':'moveTo'](cx+Math.cos(a)*R, cy+Math.sin(a)*R); } x.closePath(); };
  x.save(); x.shadowColor=rc; x.shadowBlur=50; hex(W/2,330,150); x.fillStyle=rc; x.fill(); x.restore();
  hex(W/2,330,138); g=x.createRadialGradient(W/2,280,10,W/2,330,150); g.addColorStop(0,rc+'88'); g.addColorStop(1,'#050a18'); x.fillStyle=g; x.fill();
  x.setLineDash([6,10]); x.strokeStyle=rc+'aa'; x.lineWidth=2; x.beginPath(); x.arc(W/2,330,185,0,Math.PI*2); x.stroke(); x.setLineDash([]);
  x.fillStyle='#fff'; x.shadowColor=rc; x.shadowBlur=30; x.font=F(700,170); x.textBaseline='middle'; x.fillText(r, W/2, 340); x.shadowBlur=0; x.textBaseline='alphabetic';
  // isim, sınıf
  const sn = SINIF[sinif()];
  x.fillStyle='#fff'; x.font=F(700,84); x.fillText(S.ad, W/2, 610);
  x.fillStyle='#c3a6ff'; x.font=F(700,38); x.fillText(`◆  ${sn.ad.toUpperCase()}   ·   LV. ${S.lv}`, W/2, 668);
  // exp barı
  const bar = (bx,by,bw,bh,o,c1,c2) => { x.fillStyle='#0b1631'; x.fillRect(bx,by,bw,bh); const gg=x.createLinearGradient(bx,0,bx+bw,0); gg.addColorStop(0,c1); gg.addColorStop(1,c2||c1);
    x.fillStyle=gg; x.shadowColor=c1; x.shadowBlur=14; x.fillRect(bx,by,bw*Math.max(0,Math.min(1,o)),bh); x.shadowBlur=0; x.strokeStyle='#1d3768'; x.lineWidth=2; x.strokeRect(bx,by,bw,bh); };
  bar(160,700,W-320,18,S.exp/gerekli(S.lv),'#2f7dff','#7fd0ff');
  x.fillStyle='#7f93b8'; x.font=F(600,28); x.fillText(`${S.exp} / ${gerekli(S.lv)} EXP  ·  Toplam ${S.toplamExp.toLocaleString('tr-TR')}`, W/2, 760);
  // özellikler
  const mx = Math.max(20, ...Object.keys(STAT).map(statDeger));
  Object.entries(STAT).forEach(([k,s],i) => { const y=805+i*58, cc=renk(s.renk);
    x.textAlign='left'; x.fillStyle='#dbe8ff'; x.font=F(700,32); x.fillText(s.ad, 150, y+22);
    bar(400,y,450,22,statDeger(k)/mx,cc); x.textAlign='right'; x.fillStyle='#fff'; x.font=F(700,36); x.fillText(statDeger(k), 930, y+24); });
  // alt kutular
  const L = lig(S.sezon[ayKey()]||0);
  const kutu = [['SERİ',S.seri],['EN İYİ',S.enIyiSeri],['GÜN',`${Math.min(gunNo(),S.uzunluk)}/${S.uzunluk}`],['KART',`${S.kartlar.length}/${KARTLAR.length}`]];
  x.textAlign='center';
  kutu.forEach(([a,b],i) => { const bx=110+i*220, by=1140;
    x.fillStyle='rgba(12,24,52,.8)'; x.fillRect(bx,by,200,110); x.strokeStyle='#23406f'; x.lineWidth=2; x.strokeRect(bx,by,200,110);
    x.fillStyle='#7f93b8'; x.font=F(700,24); x.fillText(a, bx+100, by+40); x.fillStyle='#fff'; x.font=F(700,44); x.fillText(b, bx+100, by+90); });
  x.fillStyle=L.renk; x.font=F(700,34); x.shadowColor=L.renk; x.shadowBlur=14; x.fillText(`◆ ${L.etiket.toUpperCase()} LİG ◆`, W/2, 1108); x.shadowBlur=0;
  x.fillStyle='#3c5480'; x.font=F(600,24); x.fillText(kd(dk()).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'}), W/2, H-60);
  const url = c.toDataURL('image/png');
  popAc(`<div class="win center" style="--line:${rc}"><div class="ttl">Avcı Kartı</div><img src="${url}" alt="Avcı kartı" style="width:100%;border-radius:6px;display:block">
    <div class="grid2" style="margin-top:12px"><button class="btn gold" data-act="kartIndir">⇩ İndir</button><button class="btn" data-act="kartPaylas">↗ Paylaş</button></div>
    <button class="btn ghost full" style="margin-top:8px" data-act="kapat">Kapat</button></div>`);
  pop._kart = c; ses('odul');
}
function avciKartiIndir(){ const l=document.createElement('a'); l.href=pop._kart.toDataURL('image/png'); l.download=`avci-karti-${dk()}.png`; l.click(); }
function avciKartiPaylas(){
  pop._kart.toBlob(b => {
    const f = new File([b], 'avci-karti.png', {type:'image/png'});
    if (navigator.canShare && navigator.canShare({files:[f]})) navigator.share({files:[f], title:'Avcı Kartım'}).catch(()=>{});
    else { avciKartiIndir(); toast('Paylaşım desteklenmiyor, resim indirildi'); }
  }, 'image/png');
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) tazele(); });
setInterval(() => { if (S && !ob && S.sonKontrol<dk()) tazele(); }, 60000);

render(); tazele();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(()=>{});
