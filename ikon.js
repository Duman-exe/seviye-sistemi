'use strict';
/* =====================================================================
   İKON SETİ — uygulamadaki emojileri parlayan çizgi ikonlara çevirir.
   Sayfaya eklenen her metni izler (MutationObserver); veri dosyalarına dokunmaz.
   ===================================================================== */
window.IKON = (() => {
  // 24x24 çizgi ikonlar (stroke = currentColor)
  const P = {
    hedef:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><path d="M22 2l-8 8M18 2h4v4"/>',
    alev:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    meditasyon:'<circle cx="12" cy="4.5" r="2"/><path d="M12 7.5v4.5M7 11l5 1 5-1M4 20c2.5-2.6 5-3.5 8-3.5s5.5.9 8 3.5M8 15.5l4 1 4-1"/>',
    dambil:'<path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12"/>',
    kalem:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    kar:'<path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5M3.5 9l2.5 3-2.5 3M20.5 9 18 12l2.5 3"/>',
    kafatasi:'<path d="M12 2a8 8 0 0 0-8 8c0 3 1.5 5.2 4 6.3V20h8v-3.7c2.5-1.1 4-3.3 4-6.3a8 8 0 0 0-8-8z"/><circle cx="9" cy="11" r="1.6"/><circle cx="15" cy="11" r="1.6"/><path d="M10 20v-2M14 20v-2M12 14l-1 2h2z"/>',
    guc:'<path d="M6.5 20c-2-1-3-3-3-5.5 0-2.4 1.3-4.2 3.2-5L8.5 4h4.2l-1 4.2 1.8 1c2.8-1.1 7 .6 7 4.8 0 3.6-3.4 6-7.5 6z"/><path d="M11 14c1-.8 2.4-.8 3.5.2"/>',
    kitap:'<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
    kiliclar:'<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5M5 14l4 4M7 17l-3 3M3 19l2 2"/>',
    zincir:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.8 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    tac:'<path d="M3 7l4.5 5L12 4l4.5 8L21 7l-2 11H5z"/><path d="M5 21h14"/>',
    bacak:'<path d="M9 2h5v7l1.5 5.5L18 20v2h-6l-1.5-6L9 9z"/>',
    kosucu:'<circle cx="15" cy="4" r="2"/><path d="M7 21l3-5.5 3 2.5v4M5 11l3.5-3 4.5.5 2 3h3.5M12.5 8.5l-1.5 5 3 2.5"/>',
    telefonYok:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2M3 3l18 18"/>',
    simsek:'<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    bayrak:'<path d="M4 22V3"/><path d="M4 4h14l-2.5 4.5L18 13H4"/>',
    onay:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
    kartlar:'<rect x="7" y="3" width="13" height="17" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h9"/><path d="M13.5 8l2.2 3.5-2.2 3.5-2.2-3.5z"/>',
    hediye:'<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13"/><path d="M12 8C10.5 4.5 7 4 7 6.5S10 8 12 8c2 0 5-0 5-1.5S13.5 4.5 12 8z"/>',
    dur:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
    durakla:'<path d="M9 5v14M15 5v14"/>',
    kronometre:'<circle cx="12" cy="14" r="8"/><path d="M12 14v-4M10 2h4M12 2v4M19 7l1.5-1.5"/>',
    kumsaati:'<path d="M6 2h12M6 22h12M7 2v3.5L12 12l5-6.5V2M7 22v-3.5L12 12l5 6.5V22"/>',
    kupa:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3.5 4M17 6h3a3 3 0 0 1-3.5 4"/>',
    madalya:'<circle cx="12" cy="15" r="6"/><path d="M8 2l4 7 4-7M12 12.5l.8 1.7 1.9.3-1.4 1.3.3 1.9-1.6-.9-1.6.9.3-1.9-1.4-1.3 1.9-.3z"/>',
    takvim:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h2M14 14h2M8 18h2"/>',
    parilti:'<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8zM5 2l.6 1.4L7 4l-1.4.6L5 6l-.6-1.4L3 4l1.4-.6z"/>',
    parsomen:'<path d="M8 21h11a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 0 0-2-2"/><path d="M19 17V5a2 2 0 0 0-2-2H4M10 8h6M10 12h6"/>',
    hancer:'<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>',
    kalkan:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 7v10M8 11h8"/>',
    sarmal:'<path d="M12 12a1.5 1.5 0 1 0 1.5 1.5A3.5 3.5 0 1 0 10 10a5.5 5.5 0 1 0 5.5 5.5A7.5 7.5 0 1 0 8 8"/>',
    tugla:'<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9.3h18M3 14.7h18M9 4v5.3M15 9.3v5.4M9 14.7V20"/>',
    ayakizi:'<path d="M5 16c-.5-3 .5-7 2.5-7s2.5 3 2 6zM5.2 17.5l4 .3-.5 3c-1.7.4-3.3-.4-3.5-3.3zM15 11c-.5-3 .5-7 2.5-7s2.5 3 2 6zM15.2 12.5l4 .3-.5 3c-1.7.4-3.3-.4-3.5-3.3z"/>',
    esneme:'<circle cx="12" cy="4" r="2"/><path d="M3 9l9 2 9-2M12 11v4l-5 7M12 15l5 7"/>',
    ampul:'<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
    dunya:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
    gundogumu:'<path d="M12 2v6M8.5 5.5 12 2l3.5 3.5M4 18h16M2 22h20M6 18a6 6 0 0 1 12 0M4.2 10.2l1.4 1.4M18.4 11.6l1.4-1.4"/>',
    ay:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    alarm:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M5 3 2 6M22 6l-3-3"/>',
    damla:'<path d="M12 2.7l5.7 5.7a8 8 0 1 1-11.4 0z"/>',
    kup:'<path d="M21 16V8l-9-5-9 5v8l9 5z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
    yasak:'<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
    roket:'<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
    durus:'<circle cx="12" cy="4" r="2"/><path d="M12 7v8M8 10.5h8M10 22l2-7 2 7"/>',
    konusma:'<circle cx="9" cy="8" r="4"/><path d="M2.5 21c0-4 3-6.5 6.5-6.5s6.5 2.5 6.5 6.5M17.5 6c1.2 1.2 1.2 3.8 0 5M20.5 4c2.3 2.4 2.3 6.6 0 9"/>',
    kalp:'<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
    filiz:'<path d="M7 21h10M12 21v-9"/><path d="M12 12C12 8 9 6 5 6c0 4 3 6 7 6zM12 10c0-3 2-5.5 6-5.5 0 3.3-2 5.5-6 5.5z"/>',
    dna:'<path d="M5 3c4 0 10 18 14 18M19 3C15 3 9 21 5 21M7.5 7.5h9M6.5 12h11M7.5 16.5h9"/>',
    yuz:'<path d="M4 4h16v16H4z"/><path d="M7.5 9v6M11 9h2.5v6H11zM16.5 9H19v6h-2.5z"/>',
    yildiz:'<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    yildiz2:'<path d="M12 5l2.2 4.4 4.8.7-3.5 3.4.8 4.8L12 16l-4.3 2.3.8-4.8L5 10.1l4.8-.7z"/><path d="M12 1v2M23 12h-2M3 12H1M19.8 4.2l-1.4 1.4M4.2 4.2l1.4 1.4"/>',
    elmas:'<path d="M6 3h12l4 6-10 13L2 9z"/><path d="M2 9h20M12 22 8 9l4-6 4 6z"/>',
    arsiv:'<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>',
    uyari:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    kilit:'<rect x="4" y="11" width="16" height="11" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    kimlik:'<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16c.6-1.6 1.7-2.3 3-2.3s2.4.7 3 2.3M14 10h5M14 14h4"/>',
    disli:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    elmasCerceve:'<path d="M12 2 22 12 12 22 2 12z"/><path d="M12 7l5 5-5 5-5-5z"/>'
  };
  const HARITA = {
    '🎯':'hedef','🔥':'alev','🧘':'meditasyon','🏋':'dambil','✍':'kalem','❄':'kar','💀':'kafatasi','💪':'guc','📖':'kitap',
    '⚔':'kiliclar','⛓':'zincir','👑':'tac','🦵':'bacak','🏃':'kosucu','📵':'telefonYok','⚡':'simsek','🏁':'bayrak','✅':'onay',
    '🃏':'kartlar','🎁':'hediye','⏹':'dur','⏸':'durakla','⏱':'kronometre','⏳':'kumsaati','🏆':'kupa','🏅':'madalya','📅':'takvim',
    '✨':'parilti','📜':'parsomen','🗡':'hancer','🛡':'kalkan','🌀':'sarmal','🧱':'tugla','👣':'ayakizi','🤸':'esneme','💡':'ampul',
    '🌍':'dunya','🌅':'gundogumu','🌙':'ay','⏰':'alarm','💧':'damla','🧊':'kup','🚫':'yasak','🚀':'roket','🧍':'durus',
    '🗣':'konusma','🤝':'kalp','🌱':'filiz','🧬':'dna','💯':'yuz','⭐':'yildiz','🌟':'yildiz2','💫':'parilti','🎖':'madalya',
    '🥇':'madalya','💎':'elmas','🗃':'arsiv','⚠':'uyari','🔒':'kilit','🪪':'kimlik','⚙':'disli','◈':'elmasCerceve'
  };
  const svg = ad => `<svg class="ik ik-${ad}" viewBox="0 0 24 24" aria-hidden="true">${P[ad]}</svg>`;
  const kacis = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const RE = new RegExp('(' + Object.keys(HARITA).sort((a,b)=>b.length-a.length).map(kacis).join('|') + ')\\uFE0F?', 'gu');
  const ATLA = new Set(['SCRIPT','STYLE','TEXTAREA','INPUT','svg','text','textPath','CANVAS','TITLE']);

  function metinIsle(t){
    const s = t.nodeValue; RE.lastIndex = 0;
    if (!s || !RE.test(s)) return;
    const p = t.parentNode; if (!p || ATLA.has(p.nodeName) || p.closest && p.closest('svg,textarea')) return;
    RE.lastIndex = 0;
    const tmp = document.createElement('span');
    tmp.innerHTML = s.replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])).replace(RE, (_, e) => svg(HARITA[e]));
    const f = document.createDocumentFragment(); while (tmp.firstChild) f.appendChild(tmp.firstChild);
    p.replaceChild(f, t);
  }
  function isle(kok){
    if (!kok) return;
    if (kok.nodeType === 3) return metinIsle(kok);
    if (kok.nodeType !== 1 || ATLA.has(kok.nodeName)) return;
    const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT), liste = [];
    while (w.nextNode()) liste.push(w.currentNode);
    liste.forEach(metinIsle);
  }
  isle(document.body);
  new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(isle); })
    .observe(document.body, {childList:true, subtree:true});
  return { svg, isle, P };
})();
