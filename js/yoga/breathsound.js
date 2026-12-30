// Breath cues, quiet and under the voice. ph 0 = inhale, 1 = exhale; dur = length of that half-breath in seconds.
// 'bowl'  – a soft singing-bowl swell: higher on the inhale, lower on the exhale ('bowlLow' a fourth deeper)
// 'ocean' – a filtered noise swell, like breathing through the nose: brightens on the inhale, darkens on the exhale
// 'pluck' – a warm two-note pluck (kalimba-like): up on the inhale, down on the exhale
export const BREATH_SOUNDS = [['bowl', 'Singing bowl'], ['bowlLow', 'Low bowl'], ['ocean', 'Ocean breath'], ['pluck', 'Soft pluck']];

const noiseBuf = new WeakMap();
function noise(ctx) {
  if (noiseBuf.has(ctx)) return noiseBuf.get(ctx);
  const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  // pink noise (Paul Kellet's filter), seeded so it sounds the same every time
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (let i = 0; i < len; i++) {
    const w = rnd();
    b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
    d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
  }
  // soft loop seam
  const f = Math.floor(ctx.sampleRate * 0.05);
  for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * k + d[len - f + i] * (1 - k); }
  noiseBuf.set(ctx, buf); return buf;
}

function tone(ctx, out, t, f, g, decay, attack = 0.012) {
  const o = ctx.createOscillator(), v = ctx.createGain(); o.type = 'sine'; o.frequency.value = f;
  v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + attack); v.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  o.connect(v).connect(out); o.start(t); o.stop(t + decay + 0.05);
}

export function breathSound(ctx, kind, ph, dur = 4.5, out = ctx.destination, t = ctx.currentTime) {
  if (kind === 'bowl' || kind === 'bowlLow') {
    // soft-mallet singing bowl: slow swell instead of a strike, low partials only, a gentle beat from a detuned pair.
    // inhale a fourth above the exhale. 'bowlLow' is the same bowl a fourth lower.
    const base = kind === 'bowlLow' ? 220 : 293.66, f = ph === 0 ? base : base * 0.749, d = Math.min(7, dur + 2.5);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = 0.5; lp.connect(out);
    tone(ctx, lp, t, f, 0.06, d, 0.14); tone(ctx, lp, t, f * 1.006, 0.04, d, 0.16);
    tone(ctx, lp, t, f * 2.0, 0.008, d * 0.55, 0.2); tone(ctx, lp, t, f * 2.76, 0.004, d * 0.35, 0.18);
  } else if (kind === 'ocean') {
    const src = ctx.createBufferSource(); src.buffer = noise(ctx); src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.6;
    const bp = ctx.createBiquadFilter(); bp.type = 'peaking'; bp.gain.value = 5; bp.Q.value = 0.8;
    const v = ctx.createGain(), len = Math.max(1.5, dur * 0.92);
    const [f0, f1] = ph === 0 ? [380, 1500] : [1300, 300];
    lp.frequency.setValueAtTime(f0, t); lp.frequency.exponentialRampToValueAtTime(f1, t + len * 0.85);
    bp.frequency.setValueAtTime(f0 * 1.4, t); bp.frequency.exponentialRampToValueAtTime(f1 * 1.2, t + len * 0.85);
    // swell: in over ~40% of the half-breath, out over the rest
    const peak = ph === 0 ? 0.3 : 0.24;
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(peak * 0.55, t + len * 0.2); v.gain.linearRampToValueAtTime(peak, t + len * 0.45);
    v.gain.linearRampToValueAtTime(peak * 0.4, t + len * 0.78); v.gain.linearRampToValueAtTime(0, t + len);
    src.connect(lp).connect(bp).connect(v).connect(out); src.start(t, (ph * 1.3) % 2.5); src.stop(t + len + 0.05);
  } else if (kind === 'pluck') {
    const [a, b] = ph === 0 ? [392, 587.3] : [587.3, 392], gap = 0.32;
    for (const [i, f] of [[0, a], [1, b]]) {
      const s = t + i * gap;
      tone(ctx, out, s, f, 0.07, 1.6, 0.004); tone(ctx, out, s, f * 2, 0.018, 0.6, 0.003); tone(ctx, out, s, f * 3.01, 0.006, 0.25, 0.002);
    }
  }
}
