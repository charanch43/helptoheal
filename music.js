// Original calm music for HelpToHeal, made live in the browser. No recording or sample is used.
window.Calm = {
  make(ctx) {
    const out = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), room = ctx.createConvolver(), soft = ctx.createDynamicsCompressor();
    const len = Math.floor(ctx.sampleRate * 4.5), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      let low = 0;
      for (let i = 0; i < len; i++) { low += ((Math.random() * 2 - 1) - low) * 0.35; d[i] = low * Math.pow(1 - i / len, 3); }
    }
    room.buffer = ir;
    dry.gain.value = 0.55; wet.gain.value = 0.7;
    dry.connect(soft); room.connect(wet); wet.connect(soft); soft.connect(out);
    const bus = ctx.createGain(); bus.connect(dry); bus.connect(room);

    // Soft drone: D and A, slowly swelling
    const warm = ctx.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 480; warm.connect(bus);
    [[73.42, 0.1, 0.031], [110, 0.075, 0.043], [146.83, 0.07, 0.037], [147.2, 0.05, 0.053], [220, 0.028, 0.061]].forEach(([f, v, r]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = f; g.gain.value = v; l.frequency.value = r; lg.gain.value = v * 0.45;
      l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(warm); o.start(); l.start();
    });

    const scale = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.26];
    const flute = (f, t, d, v) => {
      const g = ctx.createGain(), vib = ctx.createOscillator(), vg = ctx.createGain();
      vib.frequency.value = 4.6; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.006, t + d * 0.6);
      vib.connect(vg); vib.start(t); vib.stop(t + d + 0.1);
      [[1, 1], [2, 0.16], [3, 0.05]].forEach(([m, a]) => {
        const o = ctx.createOscillator(), k = ctx.createGain();
        o.frequency.value = f * m; k.gain.value = a; vg.connect(o.frequency); o.connect(k); k.connect(g); o.start(t); o.stop(t + d + 0.1);
      });
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(0.5, d * 0.3)); g.gain.setValueAtTime(v, t + d * 0.55); g.gain.linearRampToValueAtTime(0, t + d);
      g.connect(bus);
    };
    const bell = (f, t, v) => [[1, 1, 5], [2.76, 0.22, 2.2]].forEach(([m, a, d]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.05);
    });

    let at = ctx.currentTime + 2.5, step = 3;
    const phrase = () => {
      const n = 3 + Math.floor(Math.random() * 3);
      if (Math.random() < 0.7) bell(scale[Math.floor(Math.random() * 4)] * 2, at, 0.035);
      for (let i = 0; i < n; i++) {
        step = Math.max(0, Math.min(scale.length - 1, step + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]));
        if (i === n - 1) step = Math.random() < 0.6 ? 0 : 3;
        const d = i === n - 1 ? 4.5 : 1.6 + Math.random() * 1.6;
        flute(scale[step], at, d, 0.085); at += d * 0.92;
      }
      at += 3 + Math.random() * 4;
    };
    return { out, fill(until) { if (at < ctx.currentTime) at = ctx.currentTime + 0.5; while (at < until) phrase(); } };
  }
};
