// Cycle analysis: periods, cycle lengths, predictions, phases and pattern notes.
// Reference ranges follow FIGO 2018: typical frequency 24–38 days, duration up to 8 days,
// cycle-to-cycle variation of about 7–9 days or less.
import { D } from './store.js';

export const REF = { min: 24, max: 38, maxPeriod: 8, maxSpread: 7 };
const BLEED_START = ['period', 'withdrawal'];

const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };

export function periodGroups(state) {
  const keys = Object.keys(state.days).filter(k => BLEED_START.includes(state.days[k].bleed)).sort();
  const groups = [];
  for (const k of keys) {
    const g = groups[groups.length - 1];
    if (g && D.diff(g.end, k) <= 2) { g.end = k; g.days.push(k); }
    else groups.push({ start: k, end: k, days: [k], kind: state.days[k].bleed === 'withdrawal' ? 'withdrawal' : 'period' });
  }
  for (const g of groups) {
    g.length = D.diff(g.start, g.end) + 1;
    g.heavyDays = g.days.filter(k => state.days[k].flow === 'heavy').length;
  }
  return groups;
}


// ---- symptom-based phase guess (for cycles that aren't regular enough to predict) ----
const OV_W = { libhigh: 2, discharge: 2.5, pelvic: 1, energetic: 0.75, happy: 0.25 };
const LUT_W = { breasts: 2, bloating: 1, cravings: 1, acne: 1, irritable: 1, swings: 1, sensitive: 0.5, sad: 0.5, low: 0.5, insomnia: 0.5, fatigue: 0.5, liblow: 0.75, cramps: 0.5, headache: 0.5 };
const tagsOf = d => [...(d.pain || []), ...(d.mood || []), ...(d.body || []), d.libido].filter(Boolean);
const scoreOf = (d, W) => tagsOf(d).reduce((s, t) => s + (W[t] || 0), 0) + (W === OV_W && d.bleed === 'spotting' ? 1 : 0);

export function symptomPhase(state, start, today) {
  const cd = D.diff(start, today) + 1;
  if (cd < 10) return null;
  const sc = k => k > today ? 0 : scoreOf(state.days[k] || {}, OV_W);
  // ovulation: the strongest 2-day run of ovulation-type signs from cycle day 10 on
  let ovu = null, best = 0;
  for (let k = D.add(start, 9); k <= today; k = D.add(k, 1)) {
    const w = sc(k) + sc(D.add(k, 1));
    if (w > best) { best = w; ovu = sc(D.add(k, 1)) > sc(k) ? D.add(k, 1) : k; }
  }
  if (best < 3) ovu = null;
  const why = [];
  const addWhy = (k, W) => { for (const t of tagsOf(state.days[k] || {})) if (W[t] >= 0.75 && !why.some(x => x.id === t)) why.push({ id: t, k }); };
  if (ovu) {
    addWhy(ovu, OV_W); addWhy(D.add(ovu, 1), OV_W); addWhy(D.add(ovu, -1), OV_W);
    const since = D.diff(ovu, today);
    if (since <= 1) return { phase: 'ovulatory', ovu, why, pred: { from: D.add(ovu, 12), to: D.add(ovu, 16) } };
    if (since <= 18) {
      for (let i = 0; i < 3; i++) addWhy(D.add(today, -i), LUT_W);
      return { phase: 'luteal', sub: since >= 10 ? 'late' : 'early', ovu, why, pred: { from: D.add(ovu, 12), to: D.add(ovu, 16) } };
    }
    return null; // too long since — that guess was probably wrong
  }
  let lut = 0; for (let i = 0; i < 3; i++) lut += scoreOf(state.days[D.add(today, -i)] || {}, LUT_W);
  if (lut >= 3 && cd >= 15) { for (let i = 0; i < 3; i++) addWhy(D.add(today, -i), LUT_W); return { phase: 'luteal', sub: 'late', ovu: null, why }; }
  if (sc(today) >= 2) { addWhy(today, OV_W); return { phase: 'ovulatory', ovu: today, why }; }
  return null;
}

export function analyze(state, today = D.today()) {
  const groups = periodGroups(state).filter(g => g.start <= today);
  const cycles = [];
  for (let i = 0; i < groups.length - 1; i++) {
    const length = D.diff(groups[i].start, groups[i + 1].start);
    if (length < 10) continue; // probably a logging slip, not a cycle
    cycles.push({ start: groups[i].start, end: D.add(groups[i + 1].start, -1), length, kind: groups[i].kind, periodLen: groups[i].length });
  }
  const natural = cycles.filter(c => c.kind === 'period');
  const recent = natural.slice(-6);
  const lens = recent.map(c => c.length);
  const stats = lens.length ? {
    n: lens.length, median: median(lens), min: Math.min(...lens), max: Math.max(...lens),
    spread: Math.max(...lens) - Math.min(...lens),
  } : null;
  const natGroups = groups.filter(g => g.kind === 'period').slice(-6);
  const periodLen = natGroups.length ? Math.round(natGroups.reduce((s, g) => s + g.length, 0) / natGroups.length) : state.profile.periodLength;

  const last = groups[groups.length - 1] || null;
  const cycleDay = last ? D.diff(last.start, today) + 1 : null;
  const todayBleed = state.days[today]?.bleed;
  const inPeriod = BLEED_START.includes(todayBleed) || (last && last.end === D.add(today, -1) && cycleDay <= Math.max(periodLen, 3) + 1);

  let mode = 'empty';
  if (last) {
    if (last.kind === 'withdrawal') mode = 'postpill';
    else if (!stats || stats.n < 2) mode = 'learning';
    else if (stats.spread <= REF.maxSpread && stats.median >= 21 && stats.median <= 45) mode = 'regular';
    else mode = 'irregular';
  }

  let prediction = null;
  if (mode === 'regular' || mode === 'learning') {
    const base = mode === 'regular' ? stats.median : (stats ? Math.round((stats.median + state.profile.defaultCycle) / 2) : state.profile.defaultCycle);
    const half = mode === 'regular' ? Math.min(4, Math.max(1, Math.ceil(stats.spread / 2))) : 4;
    let next = D.add(last.start, base);
    // if we're already past it, keep the estimate honest instead of inventing a new date
    const late = today > D.add(next, half) && !inPeriod ? D.diff(D.add(next, half), today) : 0;
    prediction = {
      base, next, from: D.add(next, -half), to: D.add(next, half), half,
      confidence: mode === 'regular' ? (half <= 2 ? 'Narrow range' : 'Wider range') : 'Rough estimate',
      basis: mode === 'regular' ? `Based on your last ${stats.n} cycles` : stats ? 'Based on 1 cycle and your usual length' : 'Based on your usual cycle length — log a few periods to sharpen this',
      late,
    };
  }
  let range = null; // on-demand range for irregular / post-pill cycles
  if ((mode === 'irregular' || mode === 'postpill') && last) {
    const lo = stats ? stats.min : 28, hi = stats ? stats.max : 45;
    range = { from: D.add(last.start, lo), to: D.add(last.start, hi), lo, hi, basis: stats ? `Shortest to longest of your last ${stats.n} cycles` : 'A broad range — cycles after the pill often vary' };
  }

  const fertileOn = state.profile.fertileMode === 'on' || (state.profile.fertileMode === 'auto' && mode === 'regular');
  let fertile = null;
  if (prediction && fertileOn && mode === 'regular') {
    const ovu = D.add(prediction.next, -14);
    fertile = { ovu, from: D.add(ovu, -5), to: D.add(ovu, 1) };
  }

  // phase: 'estimated' from a regular pattern, 'likely' from simple day counting, null when we can't tell
  let phase = null, phaseSub = null, phaseConf = null;
  if (inPeriod) { phase = 'menstrual'; phaseConf = BLEED_START.includes(todayBleed) ? 'bleeding' : 'ongoing'; phaseSub = cycleDay <= 2 ? 'early' : 'late'; }
  else if (mode === 'regular' && prediction) {
    const ovu = D.add(prediction.next, -14);
    phaseConf = 'estimated';
    if (today < D.add(ovu, -5)) phase = 'follicular';
    else if (today <= D.add(ovu, 1)) phase = 'ovulatory';
    else { phase = 'luteal'; phaseSub = D.diff(today, prediction.from) <= 5 ? 'late' : 'early'; }
  } else if (last && cycleDay <= 10) { phase = 'follicular'; phaseConf = 'likely'; }
  let sym = null;
  if (!phase && last && mode !== 'regular') {
    sym = symptomPhase(state, last.start, today);
    if (sym) { phase = sym.phase; phaseSub = sym.sub || null; phaseConf = 'symptoms'; }
  }
  if (sym && sym.pred && sym.ovu) { // ~14 days after ovulation beats a calendar guess
    const next = D.add(sym.pred.from, 2);
    prediction = { base: D.diff(last.start, next), next, from: sym.pred.from, to: sym.pred.to, half: 2,
      confidence: 'From your symptoms', basis: `About two weeks after you likely ovulated (around ${D.fmt(sym.ovu)}), going by your symptoms`,
      late: today > sym.pred.to && !inPeriod ? D.diff(sym.pred.to, today) : 0 };
  }

  return { groups, cycles, natural, recent, stats, periodLen, last, cycleDay, inPeriod, mode, prediction, range, fertile, phase, phaseSub, phaseConf, sym, today };
}

// Which future days to draw as "estimated period"
export function estimatedDays(a) {
  const out = new Set();
  if (!a.prediction || a.prediction.late) return out;
  const reps = a.mode === 'regular' ? 3 : 1;
  for (let r = 0; r < reps; r++) {
    const start = D.add(a.prediction.next, r * a.prediction.base);
    for (let i = 0; i < a.periodLen; i++) { const k = D.add(start, i); if (k > a.today) out.add(k); }
  }
  return out;
}
export function fertileDays(a) {
  const out = new Map();
  if (!a.fertile) return out;
  for (const k of D.range(a.fertile.from, a.fertile.to)) out.set(k, k === a.fertile.ovu ? 'ovu' : 'fertile');
  return out;
}

export function periodsPerYear(state, a) {
  const since = D.add(a.today, -365);
  const n = a.groups.filter(g => g.kind === 'period' && g.start >= since).length;
  const first = Object.keys(state.days).sort()[0];
  const months = first ? Math.max(1, Math.round(D.diff(first, a.today) / 30.4)) : 0;
  return { n, months };
}

// "Worth mentioning to a clinician" — based only on what was logged. Not a diagnosis.
export function patternNotes(state, a) {
  const notes = [];
  const { recent, stats, groups } = a;

  // bleeding between periods
  const periodDays = new Set();
  for (const g of groups) for (let i = -2; i <= g.length + 1; i++) periodDays.add(D.add(g.start, i));
  const between = Object.entries(state.days)
    .filter(([k, d]) => ['spotting', 'breakthrough'].includes(d.bleed) && !periodDays.has(k)).map(([k]) => k);
  const window = [...recent.map(c => [c.start, c.end])];
  if (a.last) window.push([a.last.start, a.today]);
  const cyclesWith = window.filter(([s, e]) => between.some(k => k >= s && k <= e)).length;
  if (cyclesWith >= 2) notes.push({
    id: 'between', title: 'Bleeding between periods',
    body: `You logged spotting or other bleeding between periods in ${cyclesWith} of your last ${window.length} cycles. Bleeding between periods is worth mentioning to a clinician.`,
    why: 'Bleeding outside your period can have many harmless causes (ovulation spotting, hormonal shifts, starting or stopping the pill), but it can also point to things worth checking, like polyps, infection or thyroid changes.',
    q: `I've had bleeding between periods in ${cyclesWith} of my last ${window.length} cycles — should we look into it?`,
  });

  if (stats) {
    const longs = recent.filter(c => c.length > REF.max).length, shorts = recent.filter(c => c.length < REF.min).length;
    if (longs) notes.push({
      id: 'long', title: 'Longer cycles',
      body: `${longs} of your last ${stats.n} cycles ${longs === 1 ? 'was' : 'were'} longer than ${REF.max} days (longest ${stats.max} days).`,
      why: `A typical adult cycle is ${REF.min}–${REF.max} days (FIGO 2018). Longer cycles often mean ovulation is happening late or not every cycle — this can come from hormonal conditions, thyroid changes, stress, weight change or stopping the pill.`,
      q: `Several of my cycles are longer than ${REF.max} days (up to ${stats.max}). What could be behind this?`,
    });
    if (shorts) notes.push({
      id: 'short', title: 'Shorter cycles',
      body: `${shorts} of your last ${stats.n} cycles ${shorts === 1 ? 'was' : 'were'} shorter than ${REF.min} days.`,
      why: `Cycles shorter than ${REF.min} days are outside the typical range and can be worth discussing, especially if they're new for you.`,
      q: `Some of my cycles are shorter than ${REF.min} days. Is that something to check?`,
    });
    if (stats.n >= 3 && stats.spread > REF.maxSpread) notes.push({
      id: 'variable', title: 'Cycle length varies a lot',
      body: `Your last ${stats.n} cycles ranged from ${stats.min} to ${stats.max} days — a difference of ${stats.spread} days.`,
      why: `A difference of more than about 7–9 days between your shortest and longest cycle is usually called "irregular". It's common and often linked to ovulation timing.`,
      q: `My cycles vary by ${stats.spread} days (${stats.min}–${stats.max}). Is that worth investigating?`,
    });
  }
  if (a.last && a.cycleDay > 90 && !a.inPeriod) notes.push({
    id: 'gap', title: `No period for ${a.cycleDay - 1} days`,
    body: `It's been ${a.cycleDay - 1} days since your last ${a.last.kind === 'withdrawal' ? 'withdrawal bleed' : 'period'} started.`,
    why: 'Going 3 months or more without a period (when not pregnant and not on hormonal contraception that stops periods) is worth checking with a clinician.',
    q: `I haven't had a period for ${a.cycleDay - 1} days. What should we check?`,
  });
  const recentGroups = groups.filter(g => g.kind === 'period').slice(-6);
  const longP = recentGroups.filter(g => g.length > REF.maxPeriod);
  if (longP.length) notes.push({
    id: 'longperiod', title: 'Long periods',
    body: `${longP.length} recent period${longP.length > 1 ? 's' : ''} lasted more than ${REF.maxPeriod} days.`,
    why: `Bleeding that lasts more than ${REF.maxPeriod} days is outside the typical range and worth mentioning.`,
    q: `Some of my periods last more than ${REF.maxPeriod} days. Should we look into it?`,
  });
  const heavy = recentGroups.filter(g => g.heavyDays >= 3);
  if (heavy.length) notes.push({
    id: 'heavy', title: 'Heavy flow on several days',
    body: `You logged heavy flow on 3 or more days in ${heavy.length} recent period${heavy.length > 1 ? 's' : ''}.`,
    why: 'Heavy bleeding that interferes with daily life, or soaking through protection every hour or two, is worth raising — it can also lower iron levels.',
    q: 'My periods have several heavy days. Could we check iron/ferritin and talk about it?',
  });
  const since = D.add(a.today, -60);
  const pelvic = Object.entries(state.days).filter(([k, d]) => k >= since && (d.pain || []).includes('pelvic') && !periodDays.has(k)).length;
  if (pelvic >= 4) notes.push({
    id: 'pelvic', title: 'Pelvic pain outside your period',
    body: `You logged pelvic pain on ${pelvic} days outside your period in the last 2 months.`,
    why: 'Recurring pelvic pain that isn\'t tied to your period is worth describing to a clinician — a log of when it happens is genuinely useful to them.',
    q: `I've had pelvic pain on ${pelvic} non-period days in 2 months. What could cause it?`,
  });
  return notes.filter(n => !(state.dismissedNotes || []).includes(n.id + ':' + n.body));
}

// Phase for any calendar day. Past cycles are estimated backwards from when the next period came
// (ovulation ≈ 14 days before it). Future days are only coloured when cycles are regular.
export function phaseOn(state, a, k) {
  const d = state.days[k];
  if (d && BLEED_START.includes(d.bleed)) return { phase: 'menstrual', pred: false };
  const gs = a.groups;
  let i = -1;
  for (let j = gs.length - 1; j >= 0; j--) if (gs[j].start <= k) { i = j; break; }
  const fromCycle = (start, next, pred) => {
    const ovu = D.add(next, -14);
    if (k < D.add(ovu, -2)) return { phase: 'follicular', pred };
    if (k <= D.add(ovu, 1)) return { phase: 'ovulatory', pred };
    return { phase: 'luteal', pred };
  };
  if (i >= 0 && i < gs.length - 1) {
    const next = gs[i + 1].start;
    if (D.diff(gs[i].start, next) > 60) return D.diff(gs[i].start, k) < 10 ? { phase: 'follicular', pred: false } : null;
    return fromCycle(gs[i].start, next, false);
  }
  if (i < 0) return null;
  const g = gs[i], pred = k > a.today;
  if (a.mode === 'regular' && a.prediction) {
    const base = a.prediction.base;
    if (k < a.prediction.next) return fromCycle(g.start, a.prediction.next, pred);
    const n = Math.floor(D.diff(a.prediction.next, k) / base);
    const start = D.add(a.prediction.next, n * base);
    if (D.diff(start, k) < a.periodLen) return { phase: 'menstrual', pred: true };
    return fromCycle(start, D.add(start, base), true);
  }
  if (k <= g.end) return null;
  const sy = a.sym;
  if (sy && sy.ovu) {
    if (k < D.add(sy.ovu, -1)) return { phase: 'follicular', pred };
    if (k <= D.add(sy.ovu, 1)) return { phase: 'ovulatory', pred };
    if (k <= D.add(sy.ovu, 13)) return { phase: 'luteal', pred };
    return null;
  }
  if (sy && sy.phase === 'luteal' && k <= a.today && D.diff(k, a.today) <= 2) return { phase: 'luteal', pred: false };
  if (D.diff(g.start, k) < 10) return { phase: 'follicular', pred };
  return null;
}
