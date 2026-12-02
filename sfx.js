'use strict';
/* =====================================================================
   SES TASARIMI — tamamen sentezlenmiş efektler + isteğe bağlı ortam müziği.
   Dosya yok, internet yok. Tarayıcı kuralı gereği ilk dokunuştan sonra çalar.
   ===================================================================== */
window.SFX = (() => {
  let C = null, ana = null, gurultu = null, muzikAcik = false, muzikDugum = null;
  const izin = () => typeof S!=='undefined' && S && S.ses;
  function hazirla(){
    if (C) return C;
    try {
      C = new (window.AudioContext||window.webkitAudioContext)();
      ana = C.createGain(); ana.gain.value = .5;
      const k = C.createDynamicsCompressor(); ana.connect(k).connect(C.destination);
      gurultu = C.createBuffer(1, C.sampleRate, C.sampleRate);
      const d = gurultu.getChannelData(0); for (let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
    } catch(e) { C = null; }
    return C;
  }
  addEventListener('pointerdown', () => { if (hazirla() && C.state==='suspended') C.resume(); if (muzikAcik && !muzikDugum) muzikBaslat(); }, true);

  const zarf = (g, t, a, tepe, sure) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(tepe, t+a); g.gain.exponentialRampToValueAtTime(.0001, t+sure); };
  function gurultuCal(t, sure, filtre, f1, f2, q, tepe){
    const s = C.createBufferSource(); s.buffer = gurultu;
    const f = C.createBiquadFilter(); f.type = filtre; f.Q.value = q; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t+sure);
    const g = C.createGain(); zarf(g, t, .02, tepe, sure);
    s.connect(f).connect(g).connect(ana); s.start(t); s.stop(t+sure+.05);
  }
  function osc(t, tip, f1, f2, sure, tepe, a=.005){
    const o = C.createOscillator(); o.type = tip; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t+sure);
    const g = C.createGain(); zarf(g, t, a, tepe, sure); o.connect(g).connect(ana); o.start(t); o.stop(t+sure+.05);
  }
  function cal(tip){
    if (!izin() || !hazirla() || C.state!=='running') return;
    const t = C.currentTime;
    if (tip==='whoosh') gurultuCal(t, .35, 'bandpass', 400, 3200, 1.2, .25);
    else if (tip==='kesik') { gurultuCal(t, .18, 'highpass', 2500, 9000, .7, .35); osc(t, 'sawtooth', 1800, 500, .12, .06); }
    else if (tip==='darbe') { osc(t, 'sine', 90, 32, .7, .9, .003); gurultuCal(t, .25, 'lowpass', 1800, 120, .8, .35); }
    else if (tip==='parilti') [1319,1568,1976,2637].forEach((f,i) => osc(t+i*.06, 'triangle', f, f, .35, .07));
    else if (tip==='blip') osc(t, 'square', 1250+Math.random()*250, 1100, .03, .025, .002);
    else if (tip==='yukselis') { gurultuCal(t, 1.2, 'bandpass', 200, 5000, 2, .2); osc(t, 'sawtooth', 110, 440, 1.2, .05, .4); }
  }

  /* ---------- ortam müziği: yavaş akan pad akorları ---------- */
  const AKOR = [[220,261.6,329.6],[174.6,220,261.6],[261.6,329.6,392],[196,246.9,293.7]];
  function muzikBaslat(){
    if (!hazirla() || C.state!=='running' || muzikDugum) return;
    const g = C.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(.05, C.currentTime+3);
    const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = .6;
    const lfo = C.createOscillator(), lg = C.createGain(); lfo.frequency.value = .07; lg.gain.value = 400; lfo.connect(lg).connect(f.frequency); lfo.start();
    f.connect(g).connect(C.destination);
    const ses = [0,1,2].map(() => [0,1].map(d => { const o = C.createOscillator(); o.type = 'sawtooth'; o.detune.value = d ? 7 : -7; o.connect(f); o.start(); return o; }));
    let i = 0;
    const akor = () => { const a = AKOR[i++ % AKOR.length]; ses.forEach((cift,k) => cift.forEach(o => o.frequency.setTargetAtTime(a[k]/2, C.currentTime, 1.5))); };
    akor(); const zam = setInterval(akor, 9000);
    muzikDugum = {g, lfo, ses, zam};
  }
  function muzikDur(){
    if (!muzikDugum) return;
    const {g, lfo, ses, zam} = muzikDugum; clearInterval(zam);
    g.gain.cancelScheduledValues(C.currentTime); g.gain.setValueAtTime(g.gain.value, C.currentTime); g.gain.linearRampToValueAtTime(0, C.currentTime+1);
    setTimeout(() => { lfo.stop(); ses.flat().forEach(o => o.stop()); }, 1100);
    muzikDugum = null;
  }
  function muzik(acik){ muzikAcik = acik; if (acik) muzikBaslat(); else muzikDur(); }
  if (typeof S!=='undefined' && S && S.muzik) muzikAcik = true;
  return { cal, muzik };
})();
