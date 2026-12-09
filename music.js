/* soft music-box "Happy Birthday" (public-domain melody), synthesized live */
window.BdayMusic = (() => {
  let ctx, master, verb, timer, nextT = 0, step = 0, on = false, started = false;
  const BPM = 92, B = 60 / BPM;
  // [midi, beats] — melody
  const MEL = [[67,.75],[67,.25],[69,1],[67,1],[72,1],[71,2],[67,.75],[67,.25],[69,1],[67,1],[74,1],[72,2],
    [67,.75],[67,.25],[79,1],[76,1],[72,1],[71,1],[69,2],[77,.75],[77,.25],[76,1],[72,1],[74,1],[72,3]];
  // chord per bar (bar starts after the 1-beat pickup)
  const CH = [[48,52,55],[43,47,50],[43,47,50],[48,52,55],[48,52,55],[41,45,48],[48,52,55,43],[48,52,55]];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  function impulse(sec) {
    const len = ctx.sampleRate * sec, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    return buf;
  }
  function bell(t, m, vel, dec) {
    const f = hz(m), g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dec);
    g.connect(master); g.connect(verb);
    [[1, 1, 'sine'], [2, .32, 'sine'], [3.01, .12, 'triangle'], [4.2, .05, 'sine']].forEach(([mul, amp, type]) => {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = type; o.frequency.value = f * mul; og.gain.value = amp;
      o.connect(og); og.connect(g); o.start(t); o.stop(t + dec + .05);
    });
  }
  // build one pass of events: melody + soft arpeggiated chords, then a short breath
  const EV = []; (() => {
    let t = 0;
    MEL.forEach(([m, d]) => { EV.push({ t, m: m + 12, v: .2, d: 1.9 }); t += d; });
    CH.forEach((c, bar) => {
      const bt = 1 + bar * 3;
      c.slice(0, 3).forEach((m, k) => EV.push({ t: bt + k * .5, m: m + 12, v: .07, d: 2.4 }));
      EV.push({ t: bt + 2, m: c[1] + 24, v: .045, d: 1.6 });
    });
    EV.sort((a, b) => a.t - b.t);
    EV.len = t + 3; // pause before it repeats
  })();
  let passStart = 0, idx = 0, pass = 0;
  function schedule() {
    const ahead = ctx.currentTime + .25;
    while (true) {
      if (idx >= EV.length) { passStart += EV.len * B; idx = 0; pass++; }
      const e = EV[idx], t = passStart + e.t * B;
      if (t > ahead) break;
      // every other pass, lift the melody an octave like a music box
      const lift = pass % 2 === 1 && e.v > .1 ? 12 : 0;
      bell(t, e.m + lift, lift ? e.v * .7 : e.v, e.d);
      idx++;
    }
  }
  // iPhones mute Web Audio on the silent switch; a playing <audio> element + 'playback' session lifts that
  let keep;
  function unlockIOS() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    try {
      const sr = 8000, n = sr / 2, buf = new ArrayBuffer(44 + n * 2), dv = new DataView(buf);
      const w = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
      w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
      dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
      keep = new Audio(URL.createObjectURL(new Blob([buf], { type: 'audio/wav' })));
      keep.loop = true; keep.setAttribute('playsinline', ''); keep.volume = 0.01;
      const p = keep.play(); if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  }
  function start() {
    if (started) return resume();
    unlockIOS();
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    verb = ctx.createConvolver(); verb.buffer = impulse(2.6);
    const vg = ctx.createGain(); vg.gain.value = .35; verb.connect(vg); vg.connect(comp);
    master.gain.linearRampToValueAtTime(.9, ctx.currentTime + 2.5);
    passStart = ctx.currentTime + .6; started = on = true;
    timer = setInterval(schedule, 60);
  }
  function pause() { if (!ctx) return; on = false; ctx.suspend(); keep && keep.pause(); }
  function resume() { if (!ctx) return; on = true; ctx.resume(); if (keep) { const p = keep.play(); p && p.catch && p.catch(() => {}); } }
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (on) ctx.resume(); });
  return { start, toggle() { if (!started) { start(); return true; } on ? pause() : resume(); return on; }, get on() { return on; } };
})();
