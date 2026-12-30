// Yoga: pick a flow (time of day, length, focus), then a full-screen player with an animated
// figure, breath pacer and voice narration. Landscape layout is made for mirroring to a TV.
import { POSES } from './poses.js';
import { resolve, blend, drawFigure } from './figure.js';
import { photoFor } from './photos.js';
import { clipFor } from './voiceclips.js';
import { breathSound } from './breathsound.js';
const pic = (k, cls = '', small = false) => { const src = photoFor(k, small); return src ? `<img class="yp-photo ${cls}" src="${src}" alt="" decoding="async">` : drawFigure(pose(k)); };
import { makeFlow, TIMES, LENGTHS, FOCUS, VARIANTS, BREATH, VINYASA, stepSecs } from './flows.js';
import { icon } from '../icons.js';

const KEY = 'cycle.yoga';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let prefs = { voiceOn: true, voice: '', pace: 9, chime: true, recorded: true, breathCue: true, breathSound: 'bowl', vin: 'full' };
try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
// v2 pace: everything a little slower (old 8/7/6 → 11/9/7.5)
if (!prefs.pv) { prefs.pace = ({ 8: 11, 7: 9, 6: 7.5 })[prefs.pace] || 9; prefs.pv = 2; }
const savePrefs = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch {} };

const R = {}; const pose = id => (R[id] ||= resolve(POSES[id]));
let opts = { rerender: () => {}, onDone: () => {}, toast: () => {} };
let sel = null, why = '';

export function initYoga(o) { Object.assign(opts, o); document.addEventListener('click', onClick); }

function timeNow() { const h = new Date().getHours() + new Date().getMinutes() / 60; return h >= 5 && h < 11 ? 'morning' : h < 17 ? 'midday' : h < 21.5 ? 'evening' : 'bedtime'; }
// The distinct variations of one time/length/focus, worked out only when needed (building every flow up front is slow on a phone).
const VAR = {};
const variantsFor = (t, m, f) => (VAR[t + m + f] ||= (() => { const seen = new Set(), out = []; for (let v = 0; v < VARIANTS; v++) { const sig = makeFlow(t, m, f, v).steps.map(s => s.p + s.m).join(','); if (!seen.has(sig)) { seen.add(sig); out.push(v); } } return out; })());
const randVariant = (t, m, f, not) => { const v = variantsFor(t, m, f).filter(x => x !== not); return v.length ? v[Math.floor(Math.random() * v.length)] : 0; };

// What would suit today, from the log, sleep and phase.
function suggest(c, day) {
  const sym = [...(day.pain || []), ...(day.body || [])], time = timeNow();
  let focus = 'mobility', reason = '';
  if (sym.includes('back')) { focus = 'spine'; reason = 'You logged back pain, so gentle spine mobility.'; }
  else if (sym.includes('cramps') || sym.includes('pelvic')) { focus = 'hips'; reason = 'Cramps logged: slow hip openers can ease the pelvis.'; }
  else if (sym.includes('bloating')) { focus = 'spine'; reason = 'Bloating logged: gentle twists and waves help things move.'; }
  else if (c.level === 'rest') { focus = 'spine'; reason = 'A recovery day, so gentle mobility.'; }
  else if (c.phase === 'menstrual') { focus = 'hips'; reason = 'Period days: soft hips and low effort.'; }
  else if (c.phase === 'ovulatory') { focus = 'balance'; reason = 'Around ovulation you are often steadiest: nice day for balance work.'; }
  else if (c.phase === 'luteal') { focus = c.sub === 'late' ? 'spine' : 'core'; reason = c.sub === 'late' ? 'Days before your period: unwinding waves and twists.' : 'Luteal phase: steady core work suits you now.'; }
  else if (c.phase === 'follicular') { focus = 'strength'; reason = 'Follicular phase: energy is up, a good day for strength.'; }
  if (time === 'bedtime' && ['core', 'balance', 'mobility', 'strength'].includes(focus)) { focus = 'spine'; reason = 'Bedtime: slow floor waves and twists to wind down.'; }
  const minutes = 15;
  if (c.sl?.level === 'very poor' || c.sl?.level === 'poor') reason += ' Short sleep, so nothing too hard.';
  return { time, minutes, focus, variant: randVariant(time, minutes, focus), why: reason.trim() };
}

const strip = flow => {
  const seen = new Set(), picks = [];
  for (const s of flow.steps) if (!seen.has(s.p) && !s.bridge && s.p !== 'kneesBent' && s.p !== 'savasana') { seen.add(s.p); picks.push(s); }
  const step = Math.max(1, Math.floor(picks.length / 6));
  return BREATH_SVG + picks.filter((_, i) => i % step === 0).slice(0, 6).map(s => `<span class="yg-mini${s.m ? ' flip' : ''}">${pic(s.p, '', true)}</span>`).join('');
};
// An inhale/exhale wave: two strands that swell and narrow, crossing like a slow spiral, over a glowing floor line.
const BREATH_SVG = (() => {
  const W = 1200, mid = 58, pts = (sign, ph) => { let d = ''; for (let x = 0; x <= W; x += 6) { const env = 0.55 + 0.45 * Math.sin(x / W * Math.PI * 4 - Math.PI / 2); const y = mid + sign * 15 * env * Math.sin(x / 100 * Math.PI + ph); d += (x ? ' L' : 'M') + x + ' ' + y.toFixed(1); } return d; };
  return `<svg class="yg-breath" viewBox="0 0 600 100" preserveAspectRatio="none" aria-hidden="true"><defs>
    <linearGradient id="ygbr" x1="0" x2="1"><stop offset="0" stop-color="#FF7EB0" stop-opacity="0"/><stop offset=".15" stop-color="#FF7EB0"/><stop offset=".5" stop-color="#B49BFF"/><stop offset=".85" stop-color="#6FA8FF"/><stop offset="1" stop-color="#6FA8FF" stop-opacity="0"/></linearGradient>
    <linearGradient id="ygfl" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="600" y2="0"><stop offset="0" stop-color="#FF7EB0" stop-opacity="0"/><stop offset=".2" stop-color="#FF7EB0" stop-opacity=".9"/><stop offset=".8" stop-color="#6FA8FF" stop-opacity=".9"/><stop offset="1" stop-color="#6FA8FF" stop-opacity="0"/></linearGradient></defs>
    <g class="ybw"><path d="${pts(1, 0)}" stroke="url(#ygbr)" class="s1"/><path d="${pts(-1, 0)}" stroke="url(#ygbr)" class="s2"/></g>
    <path d="M0 81 L600 81" stroke="url(#ygfl)" class="fl"/></svg>`;
})();

export function yogaPanel(c, day) {
  if (!sel) { sel = suggest(c, day || {}); why = sel.why; }
  const flow = makeFlow(sel.time, sel.minutes, sel.focus, sel.variant, { vin: prefs.vin });
  const n = variantsFor(sel.time, sel.minutes, sel.focus).length;
  const f = FOCUS.find(x => x[0] === sel.focus);
  const opt = (k, v, inner, cls = '') => `<button class="yo ${cls}${sel[k] === v ? ' on' : ''}" data-y="set" data-k="${k}" data-v="${v}" aria-pressed="${sel[k] === v}">${inner}</button>`;
  const tog = (on, a, inner, extra = '') => `<button class="yo${on ? ' on' : ''}" data-y="${a}" ${extra} aria-pressed="${!!on}">${inner}</button>`;
  const paceL = ({ 11: 'Slow', 9: 'Flowing', 7.5: 'Brisk' })[prefs.pace] || 'Flowing';
  const parts = []; for (const st of flow.steps) { const nm = st.seg === 'Transition' && parts.length ? parts.at(-1)[0] : st.seg; const sec = st.sec; if (parts.length && parts.at(-1)[0] === nm) parts.at(-1)[1] += sec; else parts.push([nm, sec]); }
  return `<section class="card yg-make">
      <h3 class="yg-t">Make a flow</h3>
      <p class="yg-lbl">Time of day</p>
      <div class="yg-grid g4">${TIMES.map(([v, l, e]) => opt('time', v, `${icon(e + '.duo')}<span>${l}</span>`, 'stk')).join('')}</div>
      <p class="yg-lbl">Length</p>
      <div class="yg-grid g3">${LENGTHS.map(m => opt('minutes', m, `<b>${m}</b><span>min</span>`, 'len')).join('')}</div>
      <p class="yg-lbl">Focus</p>
      <div class="yg-grid g-focus">${FOCUS.map(([v, l]) => opt('focus', v, `<span>${l}</span>`)).join('')}</div>
      <p class="yg-fdesc">${esc(f[2])}</p>
    </section>
    <section class="card yg-hero yg-flow">
      <div class="yg-top"><i class="yg-leaves" aria-hidden="true"></i><div class="yg-txt">
        <small class="yg-k">${why ? 'Picked for today' : 'Your flow'}</small>
        <h3 class="yg-name">${esc(flow.name)}</h3>
        <p class="yg-meta">${Math.round(flow.secs / 60)} min · ${f[1]} · ${TIMES.find(t => t[0] === sel.time)[1]}</p>
        ${why ? `<p class="yg-why">${esc(why)}</p>` : ''}</div></div>
      <div class="yg-strip">${strip(flow)}</div>
      <div class="yg-btns"><button class="btn primary" data-y="start">${icon('play.fill')}Start flow</button><button class="btn soft" data-y="shuffle">${icon('shuffle')}Shuffle</button></div>
    </section>
    <section class="card yg-more">
      <details class="yg-acc"><summary><span class="ya-ic">${icon('list-numbers')}</span><span class="ya-t"><b>What's in it</b><small>${parts.length} parts</small></span><span class="ya-chev">${icon('caret-down')}</span></summary>
        <ol class="ya-tl">${parts.map(([nm, sec]) => `<li><span>${esc(nm)}</span><em>${sec >= 60 ? Math.round(sec / 60) + ' min' : Math.round(sec) + ' sec'}</em></li>`).join('')}</ol></details>
      <details class="yg-acc yg-set"${setOpen ? ' open' : ''}><summary><span class="ya-ic">${icon(prefs.voiceOn ? 'speaker-high' : 'speaker-slash')}</span><span class="ya-t"><b>Voice & pace</b><small>${prefs.voiceOn ? (prefs.recorded !== false ? 'Recorded voice' : 'iPhone voice') : 'Voice off'} · ${paceL}</small></span><span class="ya-chev">${icon('caret-down')}</span></summary>
        <div class="ya-body">
          <div class="ya-row"><span>Voice</span><div class="ya-seg">${tog(prefs.voiceOn, 'voiceOn', 'On', 'data-v="1"')}${tog(!prefs.voiceOn, 'voiceOn', 'Off', 'data-v="0"')}</div></div>
          <div class="ya-row"><span>Pace</span><div class="ya-seg">${[[11, 'Slow'], [9, 'Flowing'], [7.5, 'Brisk']].map(([v, l]) => tog(prefs.pace === v || (!prefs.pace && v === 9), 'pace', l, `data-v="${v}"`)).join('')}</div></div>
          <div class="ya-row"><span>Vinyasa</span><div class="ya-seg">${VINYASA.map(([v, l]) => tog((prefs.vin || 'full') === v, 'vin', l, `data-v="${v}"`)).join('')}</div></div>
          <div class="ya-row"><span>Voice type</span><div class="ya-seg">${tog(prefs.recorded !== false, 'recorded', 'Recorded', 'data-v="1"')}${tog(prefs.recorded === false, 'recorded', 'iPhone', 'data-v="0"')}</div></div>
          ${prefs.recorded === false ? `<label class="ya-voice"><select data-y-voice>${voiceOptions()}</select></label>
          <p class="ya-note">For a softer voice: iPhone Settings › Accessibility › Spoken Content › Voices › English, then download an Enhanced voice.</p>` : ''}
          <p class="ya-note">${icon('television-simple.duo')}<span>To watch on your TV, use Screen Mirroring from Control Centre and turn your phone sideways.</span></p>
        </div></details>
    </section>`;
}

let setOpen = false;
if (typeof document !== 'undefined') document.addEventListener('toggle', e => { if (e.target.classList?.contains('yg-set')) setOpen = e.target.open; }, true);

// ── voice ─────────────────────────────────────────────────────────────────────
const synth = typeof speechSynthesis !== 'undefined' ? speechSynthesis : null;
const LIKE = ['Ava (Premium)', 'Zoe (Premium)', 'Serena (Premium)', 'Ava (Enhanced)', 'Zoe (Enhanced)', 'Serena (Enhanced)', 'Samantha (Enhanced)', 'Kate (Enhanced)', 'Samantha', 'Karen', 'Moira', 'Tessa', 'Serena', 'Kate', 'Google UK English Female', 'Microsoft Aria'];
const voices = () => (synth ? synth.getVoices().filter(v => /^en/i.test(v.lang)) : []);
function pickVoice() {
  const vs = voices(); if (!vs.length) return null;
  return vs.find(v => v.name === prefs.voice) || LIKE.map(n => vs.find(v => v.name === n || v.name.startsWith(n))).find(Boolean) || vs.find(v => v.default) || vs[0];
}
function voiceOptions() {
  const vs = voices(), cur = pickVoice();
  if (!vs.length) return '<option>Default voice</option>';
  return vs.sort((a, b) => a.name.localeCompare(b.name)).map(v => `<option value="${esc(v.name)}"${cur && v.name === cur.name ? ' selected' : ''}>${esc(v.name)} · ${esc(v.lang)}</option>`).join('');
}
if (synth) synth.addEventListener?.('voiceschanged', () => { const s = document.querySelector('[data-y-voice]'); if (s) s.innerHTML = voiceOptions(); });
document.addEventListener('change', e => { if (e.target.matches?.('[data-y-voice]')) { prefs.voice = e.target.value; savePrefs(); say('Hi. I will guide your flow.'); } });
const aud = typeof Audio !== 'undefined' ? new Audio() : null; let audQ = [];
if (aud) { aud.addEventListener('ended', () => playNext()); window.__yogaAudio = aud; }
function playNext() { const u = audQ.shift(); if (!u || !aud) return; aud.src = u; aud.preservesPitch = true; aud.playbackRate = 0.9; aud.play().catch(() => {}); }
function stopVoice() { synth?.cancel(); if (aud) { audQ = []; aud.pause(); } }
// A flow uses the recorded voice only if every line it says has a clip, so voices never mix mid-flow.
const recordedFor = flow => !!aud && prefs.recorded !== false && ["Let's begin. Follow your breath.", 'Namaste. Lovely work.', ...flow.steps.flatMap(s => [s.c, s.d])].every(t => !t || clipFor(t));
// New lines never cut off a line that is still being spoken; they wait their turn (only the latest waits,
// so the voice can't fall behind). Skipping, going back or resuming does cut in.
function say(text, more, cut = false) {
  if (!prefs.voiceOn) return;
  if (P?.recorded && aud) {
    const next = [clipFor(text), more && clipFor(more)].filter(Boolean);
    const busy = aud.src && !aud.paused && !aud.ended;
    if (cut || !busy) { stopVoice(); audQ = next; playNext(); } else audQ = next;
    return;
  }
  if (!synth) return;
  if (cut) synth.cancel();
  const mk = t => { const u = new SpeechSynthesisUtterance(t); const v = pickVoice(); if (v) { u.voice = v; u.lang = v.lang; } u.rate = 0.85; u.pitch = 1.02; return u; };
  synth.speak(mk(text)); if (more) synth.speak(mk(more));
}

// ── chime ─────────────────────────────────────────────────────────────────────
let actx = null;
function chime(big) {
  if (!prefs.chime) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime;
    for (const [f, g] of [[528, 0.22], [792, 0.1], [1056, 0.06], [1584, 0.03]]) {
      const o = actx.createOscillator(), v = actx.createGain(); o.type = 'sine'; o.frequency.value = big ? f * 0.75 : f;
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, t + (big ? 5 : 3));
      o.connect(v).connect(actx.destination); o.start(t); o.stop(t + 5.2);
    }
  } catch {}
}

// Breath sound on each inhale and exhale (see breathsound.js), quiet, under the voice.
function breathCue(ph) {
  if (!prefs.breathCue) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume();
    breathSound(actx, prefs.breathSound || 'bowl', ph, prefs.pace * (P?.flow?.tempo || 1) / 2);
  } catch {}
}

// ── player ────────────────────────────────────────────────────────────────────
let P = null, wake = null;
// A step lasts its breaths at your pace (slower at morning and bedtime), or as long as its line takes to say, whichever is longer.
const dur = s => stepSecs(s, prefs.pace, P?.flow?.tempo || 1);
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const ease = t => 0.5 - Math.cos(Math.PI * Math.min(1, Math.max(0, t))) / 2;

function openPlayer(flow) {
  const el = document.createElement('div'); el.id = 'yoga'; el.className = 'yp';
  document.body.appendChild(el);
  P = { flow, el, i: -1, t: 0, playing: false, last: 0, from: pose(flow.steps[0].p), q: pose(flow.steps[0].p), stepStart: 0, raf: 0, starts: [], drawn: '', recorded: recordedFor(flow) };
  let acc = 0; for (const s of flow.steps) { P.starts.push(acc); acc += dur(s); } P.total = acc;
  el.innerHTML = `<div class="yp-intro">
      <div class="yp-fig big">${pic('easySeat')}</div>
      <small class="eyebrow">${Math.round(P.total / 60)} min · ${FOCUS.find(f => f[0] === flow.focus)[1]}</small>
      <h2 class="serif">${esc(flow.name)}</h2>
      <p class="muted">Roll out your mat. Follow the figure and the voice; move with your breath and stop anything that pinches.</p>
      <button class="btn primary big" data-y="begin">${icon('play.fill')}Begin</button>
      <button class="btn ghost" data-y="close">Not now</button>
      <small class="yp-tvtip">${icon('television-simple')}<span>Mirroring to your TV? Turn your phone sideways for the big view.</span></small>
    </div>`;
  document.documentElement.classList.add('yoga-open');
}

function begin() {
  const el = P.el;
  el.innerHTML = `<div class="yp-stage"><div class="yp-figwrap"><div class="yp-halo" aria-hidden="true"><i></i><i></i><b></b></div><div class="yp-floor" aria-hidden="true"></div><div class="yp-fig"></div></div></div>
    <div class="yp-side">
      <small class="yp-seg"></small>
      <h2 class="yp-pose serif"></h2>
      <p class="yp-cue"></p>
      <div class="yp-breath"><b></b></div>
      <small class="yp-next"></small>
    </div>
    <div class="yp-foot">
      <div class="yp-bar"><i></i></div>
      <div class="yp-ctl">
        <span class="yp-time"></span>
        <button class="yp-b" data-y="prev" aria-label="Back">${icon('skip-back.fill')}</button>
        <button class="yp-b main" data-y="toggle" aria-label="Pause">${icon('pause.fill')}</button>
        <button class="yp-b" data-y="next" aria-label="Skip">${icon('skip-forward.fill')}</button>
        <button class="yp-b" data-y="voice" aria-label="Voice">${icon(prefs.voiceOn ? 'speaker-high' : 'speaker-slash')}</button>
        <button class="yp-b" data-y="close" aria-label="Close">${icon('x')}</button>
      </div>
    </div>`;
  P.$ = s => el.querySelector(s);
  chime(); say("Let's begin. Follow your breath.");
  try { navigator.wakeLock?.request('screen').then(l => (wake = l)).catch(() => {}); } catch {}
  P.playing = true; P.last = performance.now(); P.t = -4; // room for the welcome line before the first cue
  P.raf = requestAnimationFrame(frame);
}

// Pictures: load the next one a step ahead, and only swap once it is decoded, as a crossfade (no pop, no dip).
// Each picture carries its own mirroring, so the figure never squishes through a flip.
function preload(step) {
  const u = step && photoFor(step.p); if (!u || !P) return;
  P.pre ||= []; if (P.pre.some(x => x.src.endsWith(u))) return;
  const im = new Image(); im.decoding = 'async'; im.src = u; im.decode?.().catch(() => {});
  P.pre.push(im); if (P.pre.length > 3) P.pre.shift();
}
function swapPhoto(fig, src, m) {
  fig.querySelector('svg')?.remove();
  const img = new Image(); img.className = 'yp-photo pre' + (m ? ' m' : ''); img.alt = ''; img.decoding = 'async'; img.src = src;
  const token = (P.swap = (P.swap || 0) + 1);
  (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => {
    if (!P || P.swap !== token || !fig.isConnected) return; // a newer picture is already on its way
    const olds = fig.querySelectorAll('.yp-photo:not(.pre)');
    fig.appendChild(img); img.getBoundingClientRect(); img.classList.remove('pre');
    olds.forEach(o => { o.classList.add('out'); setTimeout(() => o.remove(), 900); });
  });
}

function stepAt(t) { let i = 0; while (i + 1 < P.starts.length && P.starts[i + 1] <= t) i++; return i; }

function enter(i) {
  const s = P.flow.steps[i], prev = P.flow.steps[i - 1];
  P.from = P.q; P.i = i; P.stepStart = P.starts[i];
  P.$('.yp-pose').textContent = POSES[s.p].n;
  P.$('.yp-cue').textContent = s.c;
  const side = /\bright\b/.test(s.c) ? 'right side' : /\bleft\b/.test(s.c) ? 'left side' : '';
  P.$('.yp-seg').textContent = s.seg === 'Transition' ? 'Flowing on' : `${s.seg}${side && s.seg !== 'Rest' ? ' · ' + side : ''}`;
  const nx = P.flow.steps[i + 1]; P.$('.yp-next').textContent = nx ? `Next: ${POSES[nx.p].n}` : 'Last one';
  // breath: half-breath steps follow their cue word; longer holds start on an inhale
  P.breath0 = /^exhale/i.test(s.c) ? 1 : /^inhale/i.test(s.c) ? 0 : s.b === 0.5 ? (prev && P.breathPrev === 0 ? 1 : 0) : 0;
  P.breathPrev = s.b === 0.5 ? P.breath0 : 1;
  preload(P.flow.steps[i + 1]);
  say(s.c, s.b * prefs.pace * (P.flow.tempo || 1) >= 9 && s.d ? s.d : '', P.cut); P.cut = false;
  if (s.seg === 'Rest' && prev && prev.seg !== 'Rest') chime(true);
}

function frame(now) {
  if (!P) return;
  const dt = (now - P.last) / 1000; P.last = now;
  if (P.playing) P.t += dt;
  if (P.t >= P.total) return finish();
  if (P.t >= 0) {
    const i = stepAt(P.t);
    if (i !== P.i) enter(i);
    const s = P.flow.steps[P.i], into = P.t - P.stepStart;
    if (P.ready) { P.ready = false; P.el.classList.remove('ready'); }
    const k = ease(into / Math.min(2.6, dur(s) * 0.8));
    P.q = blend(P.from, pose(s.p), k);
    const key = k < 1 ? `${P.i}:${k.toFixed(3)}` : `${P.i}:done`;
    const src = photoFor(s.p), fig = P.$('.yp-fig');
    if (src) {
      const key = src + (s.m ? '|m' : '');
      if (key !== P.src) { P.src = key; P.drawn = ''; P.$('.yp-figwrap').classList.remove('flip'); swapPhoto(fig, src, s.m); }
    } else {
      if (P.src) { fig.innerHTML = ''; P.src = null; }
      P.$('.yp-figwrap').classList.toggle('flip', !!s.m);
      if (key !== P.drawn) { fig.innerHTML = drawFigure(P.q); P.drawn = key; }
    }
    // breath pacer
    const half = prefs.pace * (P.flow.tempo || 1) / 2, n = Math.floor(into / half), ph = (P.breath0 + n) % 2, f = ease((into % half) / half);
    const bk = P.i + ':' + n; if (bk !== P.bk) { P.bk = bk; if (P.playing && s.seg !== 'Rest') breathCue(ph); }
    // halo: fills on the inhale, empties on the exhale (0 = empty, 1 = full)
    const hb = ph === 0 ? f : 1 - f, ring = P.ring ||= P.$('.yp-halo b');
    ring.style.scale = (0.68 + 0.32 * hb).toFixed(3); ring.style.opacity = (0.42 + 0.58 * hb).toFixed(3);
    const word = s.seg === 'Rest' ? 'Breathe' : ph === 0 ? 'Inhale' : 'Exhale', bw = P.$('.yp-breath b');
    if (bw.textContent !== word) { bw.textContent = word; P.$('.yp-breath').dataset.ph = ph; }
    P.$('.yp-bar i').style.width = `${(P.t / P.total * 100).toFixed(2)}%`;
    P.$('.yp-time').textContent = `${fmt(P.total - P.t)} left`;
  } else if (P.$('.yp-fig').innerHTML === '') {
    const src0 = photoFor(P.flow.steps[0].p);
    const s0 = P.flow.steps[0];
    P.$('.yp-fig').innerHTML = src0 ? `<img class="yp-photo${s0.m ? ' m' : ''}" src="${src0}" alt="">` : drawFigure(P.q); P.src = src0 ? src0 + (s0.m ? '|m' : '') : null;
    preload(s0); preload(P.flow.steps[1]);
    P.$('.yp-pose').textContent = 'Get ready'; P.$('.yp-cue').textContent = 'Step onto your mat.'; P.ready = true; P.el.classList.add('ready');
    P.$('.yp-time').textContent = `${fmt(P.total)} left`;
  }
  P.raf = requestAnimationFrame(frame);
}

function jump(d) {
  if (!P || P.t < 0) return;
  const i = Math.max(0, Math.min(P.flow.steps.length - 1, P.i + d));
  P.t = P.starts[i] + 0.001; P.i = -1; P.cut = true;
}

function finish() {
  cancelAnimationFrame(P.raf);
  const mins = Math.max(1, Math.round(P.total / 60)), flow = P.flow;
  chime(true); say('Namaste. Lovely work.');
  opts.onDone({ minutes: mins, name: flow.name, focus: FOCUS.find(f => f[0] === flow.focus)[1] });
  P.el.innerHTML = `<div class="yp-intro done">
      <img class="yp-bouquet" src="img/lotus-bouquet.webp" alt="">
      <small class="eyebrow">Namaste</small><h2 class="serif">Lovely work</h2>
      <p class="muted">${mins} minutes of ${esc(flow.name)}. Saved to your workouts.</p>
      <button class="btn primary big" data-y="close">Done</button></div>`;
  P.done = true;
}

function closePlayer() {
  if (!P) return;
  cancelAnimationFrame(P.raf); stopVoice();
  // most of the way through? count it
  if (!P.done && P.t > Math.max(180, P.total * 0.5)) { const m = Math.round(P.t / 60); opts.onDone({ minutes: m, name: P.flow.name, focus: FOCUS.find(f => f[0] === P.flow.focus)[1], partial: true }); opts.toast(`${m} min of yoga saved`); }
  P.el.remove(); P = null; document.documentElement.classList.remove('yoga-open');
  try { wake?.release(); } catch {} wake = null;
}

function onClick(e) {
  const b = e.target.closest('[data-y]'); if (!b) return;
  const a = b.dataset.y;
  if (a === 'set') { const k = b.dataset.k; sel[k] = k === 'minutes' ? +b.dataset.v : b.dataset.v; sel.variant = randVariant(sel.time, sel.minutes, sel.focus); why = ''; opts.rerender(); }
  else if (a === 'shuffle') { sel.variant = randVariant(sel.time, sel.minutes, sel.focus, sel.variant); why = ''; opts.rerender(); }
  else if (a === 'voiceOn') { prefs.voiceOn = b.dataset.v ? b.dataset.v === '1' : !prefs.voiceOn; savePrefs(); opts.rerender(); }
  else if (a === 'recorded') { prefs.recorded = b.dataset.v ? b.dataset.v === '1' : prefs.recorded === false; savePrefs(); opts.rerender(); }
  else if (a === 'pace') { prefs.pace = +b.dataset.v; savePrefs(); opts.rerender(); }
  else if (a === 'breathCue') { prefs.breathCue = !prefs.breathCue; savePrefs(); if (prefs.breathCue) breathCue(0); opts.rerender(); }
  else if (a === 'chime') { prefs.chime = !prefs.chime; savePrefs(); if (prefs.chime) chime(); opts.rerender(); }
  else if (a === 'vin') { prefs.vin = b.dataset.v === 'knees' ? 'knees' : 'full'; savePrefs(); opts.rerender(); }
  else if (a === 'start') openPlayer(makeFlow(sel.time, sel.minutes, sel.focus, sel.variant, { vin: prefs.vin }));
  else if (a === 'begin') begin();
  else if (a === 'close') closePlayer();
  else if (a === 'toggle' && P) { P.playing = !P.playing; b.innerHTML = icon(P.playing ? 'pause.fill' : 'play.fill'); if (!P.playing) stopVoice(); else { const s = P.flow.steps[P.i]; if (s) say(s.c, '', true); } }
  else if (a === 'next') jump(1);
  else if (a === 'prev') jump(P && P.t - P.starts[P.i] > 2 ? 0 : -1);
  else if (a === 'voice' && P) { prefs.voiceOn = !prefs.voiceOn; savePrefs(); b.innerHTML = icon(prefs.voiceOn ? 'speaker-high' : 'speaker-slash'); if (!prefs.voiceOn) stopVoice(); }
}

// For quick links from elsewhere in the app (e.g. "try a flow" on Today).
export function startSuggested(c, day) { sel = sel || suggest(c, day || {}); openPlayer(makeFlow(sel.time, sel.minutes, sel.focus, sel.variant, { vin: prefs.vin })); }
export { VARIANTS };
