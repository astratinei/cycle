import { D, S, load, save, day, setDay, hasLog, uid, exportJSON, importJSON, wipe, persist, onChange } from './store.js';
import { analyze, estimatedDays, fertileDays, periodsPerYear, patternNotes, phaseOn, REF } from './cycle.js';
import { parseHealth, applyHealth, shortcutURL, SHORTCUT_NAME, minutesBetween, hm } from './health.js';
import { OPTS, label, PHASES, PHASE_ORDER, BLEED_INFO, ENERGY_SCORE, MOOD_DELTA } from './content.js';
import { context, movement, food, routines, explain, LEVEL_NAME } from './coach.js';

load();
if (!S().profile.medSlots) {
  for (const m of S().meds) if (m.times.length === 1 && m.times[0] === '08:00' && m.created === '2026-12-07') m.times = ['Morning'];
  S().profile.medSlots = true; save(true);
}
const ui = { view: 'today', calMonth: D.today().slice(0, 7), calSel: D.today(), insight: 'cycles', story: 'week', well: 'phase', showRange: false, sheet: null };
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const A = () => analyze(S());
// medication times: named moments of the day (or an exact HH:MM / free text)
const SLOTS = [['Morning', '08:00', '🌅'], ['With breakfast', '08:30', '🥐'], ['Midday', '12:00', '☀️'], ['With lunch', '13:00', '🥗'], ['Afternoon', '15:30', '🌤️'], ['With dinner', '19:00', '🍽️'], ['Evening', '20:30', '🌆'], ['Bedtime', '22:30', '🌙']];
const slotHour = t => (SLOTS.find(s => s[0] === t) || [])[1] || (/^\d{2}:\d{2}$/.test(t) ? t : '12:00');
const slotIcon = t => (SLOTS.find(s => s[0] === t) || [])[2] || '⏰';
const bySlot = (x, y) => slotHour(x).localeCompare(slotHour(y));
const nf = n => Number(n).toLocaleString('en-GB');

// ---------- icons ----------
const I = {
  home: '<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  chart: '<path d="M4 19.5h16M6.5 16l4-5 3.5 3 4.5-7"/>',
  leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7"/>',
  book: '<path d="M5 4.5h9.5A2.5 2.5 0 0 1 17 7v13H7.5A2.5 2.5 0 0 1 5 17.5zM17 7h2v13h-2M8.5 9h5"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
  sync: '<path d="M19 8a7.5 7.5 0 0 0-13.5-1.5M5 4v3h3M5 16a7.5 7.5 0 0 0 13.5 1.5M19 20v-3h-3"/>',
  user: '<circle cx="12" cy="9" r="3.5"/><path d="M5.5 19.5c1.2-3 3.6-4.5 6.5-4.5s5.3 1.5 6.5 4.5"/><circle cx="12" cy="12" r="9.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  left: '<path d="m14.5 6-6 6 6 6"/>', right: '<path d="m9.5 6 6 6-6 6"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.5"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>', feet: '<path d="M8 13c-1.6 0-2.5-1.8-2.5-4S6.5 4 8 4s2.3 2 2.3 4.3S9.6 13 8 13zM7 15.5h2.5V18a1.3 1.3 0 0 1-2.5 0zM16 16c-1.6 0-2.3-1.8-2.3-4.1S14.5 7 16 7s2.5 2 2.5 4.3S17.6 16 16 16zM14.6 18.5h2.6v1.2a1.3 1.3 0 0 1-2.6 0z"/>',
  steth: '<path d="M6 4v5a4 4 0 0 0 8 0V4M10 13v2.5a4.5 4.5 0 0 0 9 0V13"/><circle cx="19" cy="11" r="2"/>', edit: '<path d="M5 19h3.5L19 8.5 15.5 5 5 15.5zM13.5 7l3.5 3.5"/>',
  clip: '<rect x="6" y="4.5" width="12" height="16" rx="2"/><path d="M9.5 4.5h5v2.5h-5zM9 11h6M9 14.5h4"/>', drop: '<path d="M12 3.5s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  pill: '<rect x="3.5" y="9" width="17" height="6.5" rx="3.25" transform="rotate(-35 12 12)"/><path d="m10 8.5 4.5 6.5"/>', more: '<circle cx="6" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/>',
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

// ---------- small helpers ----------
const rangeFmt = (a, b) => {
  const da = D.parse(a), db = D.parse(b);
  return da.getMonth() === db.getMonth() ? `${D.fmt(a, { month: 'short' })} ${da.getDate()}–${db.getDate()}` : `${D.fmt(a)} – ${D.fmt(b)}`;
};
const timeOf = iso => iso ? iso.slice(11, 16) : '—';
const ago = iso => {
  if (!iso) return 'never';
  const m = Math.round((Date.now() - Date.parse(iso)) / 60e3);
  if (m < 2) return 'just now'; if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60); if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
};
const greeting = () => { const h = new Date().getHours(); return h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
const cycleDayOf = (a, k) => { const g = [...a.groups].reverse().find(g => g.start <= k); return g ? D.diff(g.start, k) + 1 : null; };
const score = k => {
  const d = S().days[k]; if (!d) return null;
  if (!d.energy && !(d.mood || []).length) return null;
  let v = d.energy ? ENERGY_SCORE[d.energy] : 60;
  for (const m of d.mood || []) v += MOOD_DELTA[m] || 0;
  return Math.max(5, Math.min(100, v));
};
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('in'));
  setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 300); }, 2600);
}

// ---------- ring ----------
function ring(a, size = 270) {
  const C = size / 2, R = C - 38;
  const head = `<svg class="ring" viewBox="0 0 ${size} ${size}"><defs>
    <pattern id="stripe" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)"><rect width="2.6" height="5" fill="var(--berry)"/></pattern>
    <linearGradient id="pgrad" x1="0" x2="1"><stop offset="0" stop-color="var(--berry)"/><stop offset="1" stop-color="var(--coral)"/></linearGradient></defs>
    <circle cx="${C}" cy="${C}" r="${R}" class="track"/>`;
  if (!a.last) return `${head}<text x="${C}" y="${C + 12}" class="ring-num" text-anchor="middle">—</text></svg>`;
  const cd = a.cycleDay;
  let T = a.prediction ? Math.max(a.prediction.base + a.prediction.half, cd + 1) : Math.max(a.stats ? a.stats.max : 35, cd + 3);
  const pt = (d, r = R) => { const t = (d / T) * 2 * Math.PI - Math.PI / 2; return `${(C + r * Math.cos(t)).toFixed(1)} ${(C + r * Math.sin(t)).toFixed(1)}`; };
  const arc = (d0, d1, cls) => {
    d0 = Math.max(0, d0); d1 = Math.min(T - 1, d1); if (d1 < d0) return '';
    const large = (d1 + 1 - d0) / T > 0.5 ? 1 : 0;
    return `<path d="M${pt(d0 + 0.14)} A${R} ${R} 0 ${large} 1 ${pt(d1 + 0.86)}" class="${cls}"/>`;
  };
  let out = head;
  // ticks
  for (let d = 0; d < T; d++) {
    const major = [0, 6, 13, 20, 27, 34, 41].includes(d) && T <= 60;
    if (T <= 60) out += `<path d="M${pt(d + 0.5, R + 12)} L${pt(d + 0.5, R + (major ? 19 : 15))}" class="tick ${major ? 'major' : ''}"/>`;
    if (major) { const [x, y] = pt(d + 0.5, R + 29).split(' '); out += `<text x="${x}" y="${+y + 4}" class="tick-l" text-anchor="middle">${d + 1}</text>`; }
  }
  const f = a.fertile;
  if (f) out += arc(D.diff(a.last.start, f.from), D.diff(a.last.start, f.to), 'arc fert');
  if (a.prediction && !a.prediction.late) out += arc(D.diff(a.last.start, a.prediction.from), D.diff(a.last.start, a.prediction.to), 'arc est');
  out += arc(0, D.diff(a.last.start, a.last.end), `arc per ${a.last.kind}`);
  const [tx, ty] = pt(Math.min(cd, T) - 0.5).split(' ');
  out += `<circle cx="${tx}" cy="${ty}" r="9" class="today-o"/><circle cx="${tx}" cy="${ty}" r="4" class="today-i"/>`;
  return out + '</svg>';
}

// ---------- views ----------
function header(title, sub = '') {
  return `<header class="top"><div><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>
    <div class="top-actions"><button class="icon-btn" data-a="search" aria-label="Search">${ic('search')}</button>
    <button class="icon-btn" data-a="settings" aria-label="Profile and settings">${ic('user')}</button></div></header>`;
}

function predictionCard(a) {
  if (a.mode === 'empty') return `<section class="card cta"><h3 class="serif">Let's find your rhythm</h3><p>Log the first day of your last period and Cycle starts counting from there.</p><button class="btn primary" data-a="onboard">${ic('drop')} Log my last period</button></section>`;
  if (a.prediction && !a.prediction.late) return `<section class="card pred">
    <h3 class="serif">Next period likely ${rangeFmt(a.prediction.from, a.prediction.to)}</h3>
    <span class="chip-s">${a.prediction.confidence === 'Narrow range' ? '⟷' : '↔'} ${a.prediction.confidence}</span>
    <p class="muted">${a.prediction.basis}</p></section>`;
  if (a.prediction && a.prediction.late) return `<section class="card pred">
    <h3 class="serif">A little later than usual</h3>
    <p>Your period would usually have started by ${D.fmt(a.prediction.to)}. Cycles shift for lots of reasons — log it when it comes and Cycle will adjust.</p></section>`;
  const r = a.range;
  const lead = a.mode === 'postpill' ? "Cycles after stopping the pill often vary, so we won't guess a date yet. We'll keep counting from your withdrawal bleed." : "Your cycles vary, so we won't guess a date. We'll keep counting from your last period.";
  return `<section class="card pred"><p class="lead">${lead}</p>
    ${ui.showRange && r ? (r.to >= a.today
      ? `<div class="range-box"><b>Somewhere between ${D.fmt(r.from)} and ${D.fmt(r.to)}</b><span class="muted">${r.basis}. An estimate, not a promise.</span></div>`
      : `<div class="range-box"><b>You're past the ${r.hi}-day mark</b><span class="muted">This cycle is already longer than ${a.mode === 'postpill' ? 'the usual post-pill range' : 'any of your recent ones'}, so there's no honest date to show. Cycle keeps counting.</span></div>`) : ''}
    <button class="link" data-a="toggleRange">${ui.showRange ? 'Hide the estimated range' : 'Show an estimated range'} ${ic('right')}</button></section>`;
}

function weekStrip(a, center) {
  const est = estimatedDays(a), fer = fertileDays(a);
  let h = '<div class="week">';
  for (let i = -3; i <= 3; i++) {
    const k = D.add(center, i), d = S().days[k] || {};
    const cls = [k === a.today ? 'is-today' : '', d.bleed === 'period' || d.bleed === 'withdrawal' ? 'is-period' : '', est.has(k) ? 'is-est' : '', fer.get(k) ? 'is-' + fer.get(k) : '', k > a.today ? 'is-future' : ''].join(' ');
    h += `<button class="wd ${cls}" data-a="log" data-d="${k}"><span>${D.weekday(k).slice(0, 2)}</span><b>${D.parse(k).getDate()}</b><i class="${hasLog(k) ? 'dot' : ''}"></i></button>`;
  }
  return h + '</div>';
}

function healthCard(t) {
  const s = S(), sl = s.sleep[t], st = s.steps[t], goal = s.profile.stepsGoal || 8000;
  const pct = st ? Math.min(100, Math.round(st / goal * 100)) : 0;
  return `<section class="card hs">
    <button class="hs-cell sleep" data-a="editSleep" data-d="${t}">
      <span class="hs-k">${ic('moon')} Last night ${sl?.edited ? '<em class="badge">edited</em>' : ''}</span>
      ${sl ? `<b>${hm(sl.asleepMin)}</b><small>${timeOf(sl.bed)} → ${timeOf(sl.wake)}${sl.quality ? ' · ' + ['', '😫', '😕', '🙂', '😊', '🤩'][sl.quality] : ''}</small>` : `<b class="soft">—</b><small>Tap to add or fix</small>`}
    </button>
    <div class="hs-cell steps">
      <span class="hs-k">${ic('feet')} Steps today</span>
      <b>${st != null ? nf(st) : '—'}</b>
      <div class="bar"><i style="width:${pct}%"></i></div><small>${pct}% of ${nf(goal)}</small>
    </div>
    <div class="hs-foot"><span class="muted">${s.lastSync ? 'Synced ' + ago(s.lastSync) : 'Apple Health not connected yet'}</span>
      ${s.lastSync ? `<span class="btns"><button class="btn small soft" data-a="sync">${ic('sync')} Sync</button><button class="btn small primary" data-a="importClip">Import</button></span>` : `<button class="btn small" data-a="guide">Connect</button>`}</div>
  </section>`;
}

function planItems(a) {
  const c = context(S(), a), t = a.today, r = routines(c)[0], mv = movement(c).items[0];
  return [
    { id: 'r:' + r.id, text: r.name, min: r.min || 5, a: 'well', d: 'routines' },
    { id: 'log', text: "Log today's mood and symptoms", min: 2, a: 'log', d: t, auto: hasLog(t) },
    { id: 'm:' + mv[0], text: mv[0], min: mv[2] || 15, a: 'well', d: 'move' },
  ];
}

const CONF = { estimated: 'estimated from your cycles', likely: 'likely, from days since your period', bleeding: 'you\'re bleeding', ongoing: 'period probably still going — log today to confirm' };
function phaseCard(a, c, full) {
  const ph = PHASES[c.phase], ex = explain(c);
  const feel = full ? ph.feel : ph.feel.slice(0, 3);
  return `<section class="card phase-card ph-${c.phase}">
    <div class="pc-h"><span class="phase-pill">${ph.name}${c.phase === 'luteal' && c.sub === 'late' ? ' · late' : ''}</span>${c.conf ? `<small>${CONF[c.conf]}</small>` : ''}</div>
    <p class="pc-what">${ph.what}</p>
    ${ex.length ? `<div class="pc-you">${ex.map(l => `<p>✦ ${esc(l)}</p>`).join('')}</div>` : ''}
    <h4 class="pc-sub">If you're feeling…</h4>
    <ul class="feel">${feel.map(([f, why]) => `<li><b>${f}</b> — it might be because ${why}</li>`).join('')}</ul>
    ${full ? '' : `<button class="link" data-a="well" data-d="phase">More about your phase ${ic('right')}</button>`}
  </section>`;
}
const LVL_IC = { rest: '🛋️', easy: '🌿', moderate: '⚖️', hard: '🔥' };
function basedOn(c) {
  const ph = PHASES[c.phase];
  return `<div class="based"><span class="ph-${c.phase}">${ph.name}</span><span class="sl-${c.sl.level ? c.sl.level.replace(' ', '') : 'none'}">${ic('moon')} ${c.sl.has ? hm(c.sl.min) : 'no sleep data'}</span>${c.energy ? `<span>Energy: ${label('energy', c.energy).toLowerCase()}</span>` : ''}</div>`;
}
function todayFor(a, c) {
  const mv = movement(c), fd = food(c), rt = routines(c);
  return `<section class="card for-today">
    <div class="ft-h"><span class="lvl lvl-${c.level}">${LVL_IC[c.level]} ${LEVEL_NAME[c.level]}</span></div>
    ${basedOn(c)}
    <ul class="why">${c.reasons.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
    <button class="ft-row" data-a="well" data-d="move"><span class="ft-ic mv">🏃‍♀️</span><div class="grow"><small>Move</small><b>${mv.items[0][0]}${mv.items[0][2] ? ` · ${mv.items[0][2]} min` : ''}</b></div>${ic('right')}</button>
    <button class="ft-row" data-a="well" data-d="food"><span class="ft-ic nr">${fd[0][2]}</span><div class="grow"><small>Eat</small><b>${fd[0][0]}</b></div>${ic('right')}</button>
    <button class="ft-row" data-a="well" data-d="routines"><span class="ft-ic rt">🌙</span><div class="grow"><small>Routine</small><b>${rt[0].name}</b></div>${ic('right')}</button>
  </section>`;
}

function medsToday(t) {
  const s = S(), meds = s.meds.filter(m => m.active !== false);
  if (!meds.length) return '';
  const log = s.medLog[t] || {};
  const groups = {};
  for (const m of meds) for (const time of m.times) (groups[time] = groups[time] || []).push(m);
  return `<h2 class="sec">Medications today</h2><section class="card list meds">${Object.keys(groups).sort(bySlot).map(time => `<h4 class="slot-h">${slotIcon(time)} ${esc(time)}</h4>` + groups[time].map(m => {
    const k = `${m.id}@${time}`, v = log[k];
    return `<div class="row"><span class="row-ic pill-ic">${ic('pill')}</span><div class="grow"><b>${esc(m.name)}</b>${m.dose ? `<small>${esc(m.dose)}</small>` : ''}</div>
      <button class="tag ${v === 'taken' ? 'on' : ''}" data-a="med" data-k="${k}" data-v="taken">${v === 'taken' ? ic('check') + ' Taken' : 'Took it'}</button>
      <button class="tag ghost ${v === 'skipped' ? 'on-skip' : ''}" data-a="med" data-k="${k}" data-v="skipped">Skip</button></div>`;
  }).join('')).join('')}<p class="tiny muted">One missed dose is okay — just take today's when you can.</p></section>`;
}

function viewToday() {
  const a = A(), t = a.today, s = S();
  const pk = a.phase || 'unknown', ph = PHASES[pk];
  const notes = patternNotes(s, a);
  const plan = planItems(a), done = day(t).plan || [], ctx = context(s, a);
  const since = a.last ? (a.last.kind === 'withdrawal' ? 'withdrawal bleed' : 'last period') : '';
  return `
  <header class="top greet"><div><p class="sub">${D.long(t)}</p><h1>${greeting()}${s.profile.name ? `,<br><em>${esc(s.profile.name)}</em>` : ''}</h1></div>
    <div class="top-actions"><button class="icon-btn" data-a="search">${ic('search')}</button><button class="icon-btn" data-a="settings">${ic('user')}</button></div></header>
  <section class="hero ph-${pk}">
    <div class="hero-top"><span class="phase-pill">${ph.name}</span><span class="hero-short">${ph.short}</span></div>
    <div class="ring-wrap">${ring(a)}
      <div class="ring-center">${a.last ? `
        <span class="rc-k">${a.prediction || a.inPeriod ? 'Cycle day' : 'Day'}</span><span class="rc-num">${a.cycleDay}</span>
        <span class="rc-pill">${a.prediction && !a.prediction.late ? `Next period ${rangeFmt(a.prediction.from, a.prediction.to)}` : `since your ${since} · ${D.fmt(a.last.start)}`}</span>` : '<span class="rc-k">Start by logging<br>your last period</span>'}</div>
    </div>
    <p class="hero-line">${a.mode === 'postpill' && !a.inPeriod ? 'Your body is finding its own rhythm after the pill — Cycle follows what you log.' : a.mode === 'empty' ? 'Log your last period and your cycle ring fills in.' : ph.line}</p>
    <div class="legend"><span><i class="lg per"></i>Period</span>${a.prediction && !a.prediction.late ? '<span><i class="lg est"></i>Estimated</span>' : ''}${a.fertile ? '<span><i class="lg fert"></i>Fertile window</span>' : ''}<span><i class="lg tod"></i>Today</span></div>
  </section>
  ${predictionCard(a)}
  <div class="two">
    <button class="btn primary big" data-a="quickPeriod">${ic('drop')} ${day(t).bleed === 'period' ? 'Period logged' : 'Log period'}</button>
    <button class="btn soft big" data-a="log" data-d="${t}">${ic('plus')} Add symptoms</button>
  </div>
  ${weekStrip(a, t)}
  ${healthCard(t)}
  ${bladderCard(t)}
  ${notes.length ? `<button class="card notice" data-a="goInsights">${ic('steth')}<div class="grow"><small>Worth mentioning to a clinician</small><b>${esc(notes[0].title)}${notes.length > 1 ? ` + ${notes.length - 1} more` : ''}</b></div>${ic('right')}</button>` : ''}
  <h2 class="sec">Your phase today</h2>
  ${phaseCard(a, ctx)}
  <h2 class="sec">For today</h2>
  ${todayFor(a, ctx)}
  <h2 class="sec">Your gentle plan for today</h2>
  <section class="card list plan">${plan.map((p, i) => {
    const on = p.auto || done.includes(p.id);
    return `<div class="row"><button class="check ${on ? 'on' : ''}" data-a="plan" data-id="${p.id}" aria-label="Done">${on ? ic('check') : i + 1}</button>
      <button class="grow plain" data-a="${p.a}" data-d="${p.d}"><b class="${on ? 'struck' : ''}">${p.text}</b></button><span class="mins">${p.min} min</span></div>`;
  }).join('')}</section>
  ${medsToday(t)}
  <h2 class="sec">Today's journal</h2>
  <button class="card journal" data-a="log" data-d="${t}" data-focus="note">${ic('edit')}<div class="grow"><b>${day(t).note ? 'Your entry' : "Write today's entry"}</b><small>${day(t).note ? esc(day(t).note.slice(0, 120)) : 'How are you feeling today?'}</small></div>${ic('right')}</button>
  <div class="spacer"></div>`;
}

function viewCalendar() {
  const a = A(), s = S(), est = estimatedDays(a), fer = fertileDays(a);
  const [y, m] = ui.calMonth.split('-').map(Number);
  const first = `${ui.calMonth}-01`, startOff = (D.parse(first).getDay() + 6) % 7;
  const dim = new Date(y, m, 0).getDate();
  const isP = k => ['period', 'withdrawal'].includes(s.days[k]?.bleed);
  let cells = '';
  for (let i = 0; i < startOff; i++) cells += '<span></span>';
  for (let d = 1; d <= dim; d++) {
    const k = `${ui.calMonth}-${String(d).padStart(2, '0')}`, dd = s.days[k] || {};
    const col = (startOff + d - 1) % 7;
    const p = isP(k), pl = p && col > 0 && d > 1 && isP(D.add(k, -1)), pr = p && col < 6 && d < dim && isP(D.add(k, 1));
    const cls = ['cd', p ? 'p' : '', pl ? 'pl' : '', pr ? 'pr' : '', dd.bleed === 'withdrawal' ? 'wd-b' : '', est.has(k) ? 'est' : '', fer.get(k) || '',
      ['spotting', 'breakthrough'].includes(dd.bleed) ? 'spot' : '', k === a.today ? 'today' : '', k === ui.calSel ? 'sel' : '', k > a.today ? 'fut' : ''].join(' ');
    const n = (dd.pain?.length || 0) + (dd.mood?.length || 0) + (dd.body?.length || 0) + (dd.energy ? 1 : 0) + (dd.note ? 1 : 0);
    const ph = phaseOn(s, a, k), phPrev = col > 0 && d > 1 ? phaseOn(s, a, D.add(k, -1)) : null, phNext = col < 6 && d < dim ? phaseOn(s, a, D.add(k, 1)) : null;
    const same = (x, y) => x && y && x.phase === y.phase && x.pred === y.pred;
    const tint = ph ? ` tint t-${ph.phase}${ph.pred ? ' tp' : ''}${same(ph, phPrev) ? '' : ' tl'}${same(ph, phNext) ? '' : ' tr'}` : '';
    const u = s.uti.days[k];
    cells += `<button class="${cls}${tint}" data-a="calSel" data-d="${k}"><b>${d}</b><i>${n ? '•'.repeat(Math.min(3, n)) : ''}</i>${dd.sex ? '<em class="sx">♥</em>' : ''}${u?.sym?.length ? '<em class="ux">◆</em>' : ''}</button>`;
  }
  const k = ui.calSel, dd = s.days[k] || {}, cday = cycleDayOf(a, k);
  const bits = [];
  if (dd.bleed) bits.push(`${label('bleed', dd.bleed)}${dd.flow ? ' · ' + label('flow', dd.flow) : ''}`);
  for (const g of ['pain', 'mood', 'body']) for (const v of dd[g] || []) bits.push(label(g, v));
  if (dd.energy) bits.push('Energy: ' + label('energy', dd.energy));
  if (dd.sex) bits.push('Intercourse');
  const sl = s.sleep[k], st = s.steps[k];
  const sub = a.last ? `${a.prediction || a.inPeriod ? 'Cycle day' : 'Day'} ${a.cycleDay}${a.prediction && !a.prediction.late ? ' · next period likely ' + rangeFmt(a.prediction.from, a.prediction.to) : ''}` : 'Tap a day to log it';
  return `${header(`${D.parse(first).toLocaleDateString('en-GB', { month: 'long' })} <span class="light">${y}</span>`, sub)}
  <div class="cal-nav"><button class="icon-btn" data-a="calMove" data-n="-1">${ic('left')}</button><button class="btn small soft" data-a="calToday">Today</button><button class="icon-btn" data-a="calMove" data-n="1">${ic('right')}</button></div>
  <section class="card calendar"><div class="cal-h">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span>${x}</span>`).join('')}</div><div class="cal-g">${cells}</div></section>
  <section class="card daycard">
    <div class="dc-top"><div><b>${D.long(k)}</b><small>${cday ? 'Cycle day ' + cday : ''}${(() => { const p = phaseOn(s, a, k); return p ? ` · ${PHASES[p.phase].name}${p.pred || p.phase !== 'menstrual' ? ' (estimate)' : ''}` : ''; })()}${est.has(k) ? ' · estimated period' : ''}${fer.get(k) === 'ovu' ? ' · estimated ovulation' : fer.get(k) ? ' · fertile window (estimate)' : ''}</small></div>
      <button class="btn small soft" data-a="log" data-d="${k}">${ic('plus')} Log this day</button></div>
    <p class="${bits.length ? '' : 'muted'}">${bits.length ? bits.map(b => `<span class="mini">${esc(b)}</span>`).join('') : 'Nothing logged'}</p>
    ${dd.fromHealth ? '<p class="tiny muted">Bleeding imported from Apple Health</p>' : ''}
    ${(() => { const u = s.uti.days[k]; if (!u) return ''; const b = [...(u.sym || []).map(x => (UTI_SYM.find(o => o[0] === x) || [, x])[1])]; if (u.water) b.push(`${(u.water / 1000).toFixed(2).replace(/0$/, '')} L water`); if (u.pees?.length) b.push(`Peed ${u.pees.length}×`); if (u.drinks) b.push(`${u.drinks} drink${u.drinks > 1 ? 's' : ''}`); return b.length ? `<p class="dc-uti"><button class="plain" data-a="utiDay" data-d="${k}">💧 ${b.map(esc).join(' · ')}</button></p>` : ''; })()}
    ${dd.note ? `<p class="note-q">“${esc(dd.note)}”</p>` : ''}
    ${(sl || st != null) ? `<div class="dc-h">${sl ? `<button class="plain" data-a="editSleep" data-d="${k}">${ic('moon')} ${hm(sl.asleepMin)} <small>${timeOf(sl.bed)}→${timeOf(sl.wake)}</small>${sl.edited ? ' <em class="badge">edited</em>' : ''}</button>` : ''}${st != null ? `<span>${ic('feet')} ${nf(st)} steps</span>` : ''}</div>` : `<div class="dc-h"><button class="plain" data-a="editSleep" data-d="${k}">${ic('moon')} Add sleep</button></div>`}
  </section>
  <section class="card key"><b>Key</b><div class="key-g">
    <span><i class="k per"></i>Period</span><span><i class="k wd"></i>Withdrawal bleed</span><span><i class="k spot"></i>Spotting / other bleeding</span>
    <span><i class="k est"></i>Estimated period</span>${a.fertile ? '<span><i class="k fert"></i>Fertile window (estimate)</span><span><i class="k ovu"></i>Ovulation (estimate)</span>' : ''}<span><i class="k tod"></i>Today</span><span><i class="k dots">•••</i>Logged symptoms or notes</span><span><i class="k sxk">♥</i>Intercourse</span><span><i class="k uxk">◆</i>Bladder symptoms</span></div>
    <div class="key-ph">${PHASE_ORDER.map(p => `<span><i class="sw t-${p}"></i>${PHASES[p].name}</span>`).join('')}<span><i class="sw t-luteal tp"></i>Predicted</span></div>
    <p class="tiny muted">${ic('info')} Phase colours are estimates: past phases are worked out backwards from when your next period came, and future ones only show when your cycles are regular. Striped = predicted.</p></section>
  <div class="spacer"></div>`;
}

function cycleChart(a) {
  const cyc = a.natural.slice(-8).map(c => ({ len: c.length, lab: D.fmt(c.start, { month: 'short' }), done: true }));
  if (a.last && a.last.kind === 'period') cyc.push({ len: a.cycleDay, lab: D.fmt(a.last.start, { month: 'short' }), done: false });
  if (!cyc.length) return '<p class="muted">Log at least two periods to see your cycle lengths.</p>';
  const W = 330, H = 190, pad = 26, top = 18, maxY = Math.max(45, ...cyc.map(c => c.len)) + 3;
  const y = v => top + (H - top - pad) * (1 - v / maxY), bw = Math.min(30, (W - pad - 10) / cyc.length - 8);
  const xs = i => pad + 8 + i * ((W - pad - 10) / cyc.length);
  let g = `<svg viewBox="0 0 ${W} ${H}" class="chart"><defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)"><rect width="3" height="6" fill="var(--lav)" opacity=".55"/></pattern>
    <linearGradient id="barg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--berry)"/><stop offset="1" stop-color="var(--lav)"/></linearGradient></defs>`;
  g += `<rect x="${pad}" y="${y(REF.max)}" width="${W - pad}" height="${y(REF.min) - y(REF.max)}" class="refband"/>`;
  for (const v of [0, 20, 40]) g += `<text x="${pad - 6}" y="${y(v) + 4}" class="ax" text-anchor="end">${v}</text><line x1="${pad}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="grid"/>`;
  if (a.stats) g += `<line x1="${pad}" x2="${W}" y1="${y(a.stats.min)}" y2="${y(a.stats.min)}" class="usual"/><line x1="${pad}" x2="${W}" y1="${y(a.stats.max)}" y2="${y(a.stats.max)}" class="usual"/>`;
  cyc.forEach((c, i) => {
    const x = xs(i), h = Math.max(3, y(0) - y(Math.min(c.len, maxY)));
    g += `<rect x="${x}" y="${y(0) - h}" width="${bw}" height="${h}" rx="7" fill="${c.done ? 'url(#barg)' : 'url(#hatch)'}" ${c.done ? '' : 'class="ghostbar"'}/>`;
    g += `<text x="${x + bw / 2}" y="${y(0) - h - 5}" class="bl" text-anchor="middle">${c.len}${c.done ? '' : '+'}</text>`;
    g += `<text x="${x + bw / 2}" y="${H - 6}" class="ax" text-anchor="middle">${c.lab}</text>`;
  });
  return g + '</svg>';
}

function topSymptoms(days = 90) {
  const since = D.add(D.today(), -days), cnt = {};
  for (const [k, d] of Object.entries(S().days)) if (k >= since) for (const g of ['pain', 'mood', 'body']) for (const v of d[g] || []) cnt[g + ':' + v] = (cnt[g + ':' + v] || 0) + 1;
  return Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => { const [g, v] = k.split(':'); return { name: label(g, v), emoji: (OPTS[g].find(o => o[0] === v) || [])[2], n }; });
}

function viewInsights() {
  const a = A(), s = S();
  const seg = `<div class="seg"><button class="${ui.insight === 'cycles' ? 'on' : ''}" data-a="insight" data-v="cycles">Cycles</button><button class="${ui.insight === 'story' ? 'on' : ''}" data-a="insight" data-v="story">My story</button><button class="${ui.insight === 'doctor' ? 'on' : ''}" data-a="insight" data-v="doctor">Doctor list</button></div>`;
  if (ui.insight === 'story') return header('Insights', 'Your pattern story') + seg + viewStory();
  if (ui.insight === 'doctor') return header('Insights', 'Questions for your next appointment') + seg + viewDoctor();
  const notes = patternNotes(s, a), st = a.stats, py = periodsPerYear(s, a), top = topSymptoms();
  return `${header('Insights', st ? `Based on ${st.n} completed cycle${st.n > 1 ? 's' : ''}` : 'Keep logging — insights grow with your data')}${seg}
  ${notes.map(n => `<section class="card pnote"><div class="pn-h">${ic('steth')}<div><small>Worth mentioning to a clinician</small><b>${esc(n.title)}</b></div></div>
    <p>${esc(n.body)}</p>
    <button class="btn small soft" data-a="addQ" data-q="${esc(n.q)}">${ic('clip')} Add to doctor questions</button>
    <div class="pn-l"><button class="link" data-a="goCal">Review my log ${ic('right')}</button><button class="link" data-a="why" data-id="${n.id}">Why am I seeing this? ${ic('right')}</button></div>
    <p class="tiny muted">${ic('info')} Based only on what you've logged. Not a diagnosis.</p></section>`).join('')}
  <div class="tiles">
    <div class="tile"><small>Median cycle</small><b>${st ? st.median : '—'}<span> days</span></b>${st ? `<div class="mini-scale"><i style="left:${Math.min(100, (st.median - 15) / 45 * 100)}%"></i></div><small>Last ${st.n} cycles</small>` : '<small>Needs 1 full cycle</small>'}</div>
    <div class="tile"><small>Variation</small><b>${st ? `${st.min}–${st.max}` : '—'}<span> days</span></b><small>${st ? `Shortest ${st.min} · Longest ${st.max} · Difference ${st.spread} days` : 'Needs 2 full cycles'}</small></div>
    <div class="tile"><small>Periods per year</small><b>${py.n}</b><small>${py.months ? `Tracking for ${py.months} month${py.months > 1 ? 's' : ''}` : 'Just getting started'}</small></div>
    <div class="tile"><small>Period length</small><b>${a.groups.some(g => g.kind === 'period') ? a.periodLen : '—'}<span> days</span></b><small>Average, recent periods</small></div>
  </div>
  <section class="card"><small class="eyebrow">${ic('chart')} Cycle length · all cycles</small>
    <h3 class="serif">${st ? `Your last ${st.n} cycle${st.n > 1 ? 's' : ''} ranged from ${st.min} to ${st.max} days. Middle value: ${st.median} days.` : 'Your cycle lengths will appear here.'}</h3>
    ${cycleChart(a)}
    <div class="chart-key"><span><i class="refsw"></i>${REF.min}–${REF.max} days · typical adult range (FIGO)</span>${st ? '<span><i class="usualsw"></i>Your usual range</span>' : ''}<span><i class="hatchsw"></i>Cycle in progress</span></div></section>
  ${top.length ? `<section class="card"><small class="eyebrow">Most logged · last 90 days</small><div class="sym">${top.map(t => `<div><span>${t.emoji || '•'}</span><b>${esc(t.name)}</b><em>${t.n}×</em></div>`).join('')}</div></section>` : ''}
  <div class="spacer"></div>`;
}

function seriesFor(n) {
  const out = []; for (let i = n - 1; i >= 0; i--) out.push(D.add(D.today(), -i)); return out;
}
function lineChart(keys, vals, cls, max = 100) {
  const W = 330, H = 140, p = 8, pts = vals.map((v, i) => v == null ? null : [p + i * (W - 2 * p) / Math.max(1, keys.length - 1), H - 22 - (H - 40) * v / max]);
  const real = pts.filter(Boolean);
  if (real.length < 2) return `<div class="empty-chart">Log your energy and mood for a few days to see this.</div>`;
  let d = '';
  real.forEach((q, i) => { if (!i) d = `M${q[0]} ${q[1]}`; else { const pr = real[i - 1], cx = (pr[0] + q[0]) / 2; d += ` C${cx} ${pr[1]} ${cx} ${q[1]} ${q[0]} ${q[1]}`; } });
  const area = `${d} L${real.at(-1)[0]} ${H - 22} L${real[0][0]} ${H - 22} Z`;
  const step = Math.ceil(keys.length / 7);
  const labs = keys.map((k, i) => i % step === 0 || i === keys.length - 1 ? `<text x="${p + i * (W - 2 * p) / Math.max(1, keys.length - 1)}" y="${H - 5}" class="ax" text-anchor="middle">${keys.length <= 7 ? D.weekday(k).slice(0, 2) : D.parse(k).getDate()}</text>` : '').join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart ${cls}"><defs><linearGradient id="ag-${cls}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".45"/><stop offset="1" stop-color="var(--c)" stop-opacity=".03"/></linearGradient></defs>
    <path d="${area}" fill="url(#ag-${cls})"/><path d="${d}" class="ln"/>${real.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="${keys.length <= 31 ? 3 : 1.6}" class="pt"/>`).join('')}${labs}</svg>`;
}
function barChart(keys, vals, cls, fmt, goal, marks = []) {
  const W = 330, H = 140, p = 8, max = Math.max(goal || 0, ...vals.filter(v => v != null), 1) * 1.1;
  const bw = Math.max(2, (W - 2 * p) / keys.length - (keys.length > 40 ? 1 : 4));
  const step = Math.ceil(keys.length / 7);
  let g = `<svg viewBox="0 0 ${W} ${H}" class="chart ${cls}">`;
  if (goal) g += `<line x1="${p}" x2="${W - p}" y1="${H - 22 - (H - 40) * goal / max}" y2="${H - 22 - (H - 40) * goal / max}" class="goal"/>`;
  keys.forEach((k, i) => {
    const v = vals[i], x = p + i * (W - 2 * p) / keys.length;
    if (v != null) { const h = Math.max(2, (H - 40) * v / max); g += `<rect x="${x}" y="${H - 22 - h}" width="${bw}" height="${h}" rx="${Math.min(5, bw / 2)}" class="br ${marks[i] ? 'mk' : ''}"><title>${D.fmt(k)}: ${fmt(v)}</title></rect>`; }
    if (i % step === 0) g += `<text x="${x + bw / 2}" y="${H - 5}" class="ax" text-anchor="middle">${keys.length <= 7 ? D.weekday(k).slice(0, 2) : D.parse(k).getDate()}</text>`;
  });
  return g + '</svg>';
}

function storyInsights(keys) {
  const s = S(), out = [];
  let streak = 0; for (let k = D.today(); hasLog(k) || (k === D.today() && hasLog(D.add(k, -1)) && streak === 0 && false); k = D.add(k, -1)) streak++;
  if (streak >= 2) out.push(`You checked in ${streak} days in a row. Showing up is the quiet engine of everything else.`);
  const sc = keys.map(score).filter(v => v != null);
  if (sc.length) {
    const best = keys.filter(k => score(k) != null).sort((a, b) => score(b) - score(a))[0];
    out.push(`Your steadiest day reached ${score(best)} — ${D.long(best)}. Worth noticing what that day looked like.`);
  }
  const nights = keys.map(k => s.sleep[k]).filter(Boolean);
  if (nights.length >= 3) {
    const avg = nights.reduce((a, n) => a + n.asleepMin, 0) / nights.length;
    out.push(`You averaged ${hm(avg)} of sleep across ${nights.length} nights${nights.some(n => n.edited) ? ` (${nights.filter(n => n.edited).length} corrected by you)` : ''}.`);
  }
  // sleep ↔ energy
  const pairs = Object.keys(s.sleep).map(k => [s.sleep[k].asleepMin, score(k)]).filter(p => p[1] != null);
  const good = pairs.filter(p => p[0] >= 420).map(p => p[1]), poor = pairs.filter(p => p[0] < 360).map(p => p[1]);
  if (good.length >= 3 && poor.length >= 3) {
    const g = Math.round(good.reduce((a, b) => a + b) / good.length), p = Math.round(poor.reduce((a, b) => a + b) / poor.length);
    out.push(`After 7h+ nights your energy score averages ${g}; after nights under 6h it's ${p}.`);
  }
  const stepPairs = Object.keys(s.steps).map(k => [s.steps[k], score(k)]).filter(p => p[1] != null);
  const act = stepPairs.filter(p => p[0] >= 8000).map(p => p[1]), lazy = stepPairs.filter(p => p[0] < 4000).map(p => p[1]);
  if (act.length >= 3 && lazy.length >= 3) out.push(`On 8,000+ step days your energy averages ${Math.round(act.reduce((a, b) => a + b) / act.length)}, vs ${Math.round(lazy.reduce((a, b) => a + b) / lazy.length)} on quieter days.`);
  return out;
}

function viewStory() {
  const n = ui.story === 'week' ? 7 : ui.story === 'month' ? 30 : 90, keys = seriesFor(n), s = S();
  const sc = keys.map(score), real = sc.filter(v => v != null), avg = real.length ? Math.round(real.reduce((a, b) => a + b) / real.length) : null;
  const prevKeys = keys.map(k => D.add(k, -n)), prev = prevKeys.map(score).filter(v => v != null), pavg = prev.length ? Math.round(prev.reduce((a, b) => a + b) / prev.length) : null;
  const sleepV = keys.map(k => s.sleep[k] ? s.sleep[k].asleepMin / 60 : null), sleepE = keys.map(k => s.sleep[k]?.edited);
  const stepsV = keys.map(k => s.steps[k] ?? null);
  const sv = sleepV.filter(v => v != null), stv = stepsV.filter(v => v != null);
  const ins = storyInsights(keys);
  return `<div class="seg small">${['week', 'month', '3m'].map(v => `<button class="${ui.story === v ? 'on' : ''}" data-a="story" data-v="${v}">${{ week: 'Week', month: 'Month', '3m': '3 Months' }[v]}</button>`).join('')}</div>
  <section class="card"><div class="ch-h"><small class="eyebrow">Energy flow</small><small class="eyebrow">Avg score</small></div>
    <div class="ch-h"><h3 class="serif">${PHASES[A().phase || 'unknown'].name}</h3><b class="big-n">${avg ?? '—'}<span>/100</span></b></div>
    ${lineChart(keys, sc, 'energy')}
    ${avg != null && pavg != null ? `<p class="vs">${ic('chart')} This ${ui.story === 'week' ? 'week' : 'period'} vs. your usual <span class="pillnum">${avg - pavg >= 0 ? '+' : ''}${avg - pavg}</span></p>` : ''}</section>
  <section class="card"><div class="ch-h"><small class="eyebrow">${ic('moon')} Sleep</small><b>${sv.length ? hm(sv.reduce((a, b) => a + b) / sv.length * 60) : '—'} <small>avg</small></b></div>
    ${barChart(keys, sleepV, 'sleepc', v => hm(v * 60), 7, sleepE)}<p class="tiny muted">Darker bars are nights you corrected. Goal line: 7 h.</p></section>
  <section class="card"><div class="ch-h"><small class="eyebrow">${ic('feet')} Steps</small><b>${stv.length ? nf(Math.round(stv.reduce((a, b) => a + b) / stv.length)) : '—'} <small>avg</small></b></div>
    ${barChart(keys, stepsV, 'stepsc', nf, s.profile.stepsGoal || 8000)}</section>
  <section class="card insight-card"><div class="ins-h"><span class="lotus">✿</span><small class="eyebrow">Insight from your log</small></div>
    <h3 class="serif">${ins.length ? 'Quietly finding rhythm' : 'Your story starts here'}</h3>
    ${ins.length ? ins.map(t => `<p>${esc(t)}</p>`).join('') : '<p>Log energy, mood and sleep for a few days and Cycle will start connecting the dots — like how your sleep shows up in your energy.</p>'}</section>
  <div class="spacer"></div>`;
}

function viewDoctor() {
  const qs = S().doctorQs;
  return `<section class="card list">${qs.length ? qs.map(q => `<div class="row"><button class="check ${q.done ? 'on' : ''}" data-a="qDone" data-id="${q.id}">${q.done ? ic('check') : ''}</button><div class="grow"><b class="${q.done ? 'struck' : ''}">${esc(q.text)}</b><small>Added ${D.fmt(q.createdAt)}</small></div><button class="icon-btn sm" data-a="qDel" data-id="${q.id}">${ic('x')}</button></div>`).join('') : '<p class="muted pad">No questions yet. Add them from pattern notes, or write your own below.</p>'}</section>
  <div class="addq"><input id="newQ" placeholder="Add your own question…" /><button class="btn small primary" data-a="qAdd">${ic('plus')}</button></div>
  <button class="btn soft wide" data-a="shareSummary">${ic('clip')} Share summary for my doctor</button>
  <div class="spacer"></div>`;
}

function viewWellness() {
  const tabs = [['phase', 'Your phase'], ['move', 'Move'], ['food', 'Food'], ['routines', 'Routines'], ['sleep', 'Sleep & steps'], ['meds', 'Medications']];
  const a = A(), c = context(S(), a), pk = c.phase;
  const seg = `<div class="seg scroll">${tabs.map(([v, l]) => `<button class="${ui.well === v ? 'on' : ''}" data-a="well" data-d="${v}">${l}</button>`).join('')}</div>`;
  let body = '';
  if (ui.well === 'phase') {
    body = phaseCard(a, c, true) + `<h2 class="sec">The four phases</h2>` + PHASE_ORDER.map(p => {
      const ph = PHASES[p];
      return `<details class="card guide-ph ${p === pk ? 'cur' : ''}" ${p === pk ? 'open' : ''}><summary><span class="phase-dot ph-${p}"></span><div class="grow"><b>${ph.name} · ${ph.short}</b><small>${ph.days}</small></div>${p === pk ? '<em class="badge">now</em>' : ''}</summary>
        <p>${ph.what}</p><ul class="feel">${ph.feel.map(([f, why]) => `<li><b>${f}</b> — ${why}</li>`).join('')}</ul></details>`;
    }).join('') + `<p class="tiny muted pad">${ic('info')} Phases are estimates. When your cycles vary, Cycle only names a phase it can reasonably tell, and leans on your sleep and symptoms instead.</p>`;
  } else if (ui.well === 'move') {
    const mv = movement(c);
    body = `<section class="card for-today"><div class="ft-h"><span class="lvl lvl-${c.level}">${LVL_IC[c.level]} ${mv.title}</span></div>${basedOn(c)}<ul class="why">${c.reasons.map(r => `<li>${esc(r)}</li>`).join('')}</ul></section>
      <h2 class="sec">Workouts for today</h2><section class="card list">${mv.items.map(w => `<div class="row"><span class="row-ic mv">${ic('chart')}</span><div class="grow"><b>${w[0]}</b><small>${w[1]}</small>${w[2] ? `<span class="tags"><em>${w[2]} min</em></span>` : ''}</div></div>`).join('')}</section>
      <section class="card soft-note"><p>${mv.note}</p></section>
      <p class="tiny muted pad">If you feel better than this once you start, it's fine to do more — and fine to stop early if you feel worse.</p>`;
  } else if (ui.well === 'food') {
    const TAG = { sleep: ['After short sleep', 'sky'], you: ['For what you logged', 'coral'], phase: [`${PHASES[pk].name} phase`, 'ph'] };
    body = `${basedOn(c)}<section class="card list">${food(c).map(f => `<div class="row"><span class="row-ic nr">${f[2]}</span><div class="grow"><b>${f[0]}</b><small>${f[1]}</small><span class="tags"><em class="t-${TAG[f[3]][1]}">${TAG[f[3]][0]}</em></span></div></div>`).join('')}</section>
      <p class="tiny muted pad">Ideas, not rules — eat in a way that feels good.</p>`;
  } else if (ui.well === 'routines') {
    body = basedOn(c) + routines(c).map(r => `<section class="card ritual"><div class="rt-h"><b class="serif">${r.name}</b>${r.min ? `<span class="mins">${r.min} min</span>` : ''}</div><p class="muted rt-why">${r.why}</p><ol>${r.steps.map(x => `<li>${x}</li>`).join('')}</ol>${r.min ? `<button class="btn small soft" data-a="timer" data-min="${r.min}" data-name="${esc(r.name)}">▶ Start ${r.min}-min timer</button>` : ''}</section>`).join('');
  } else if (ui.well === 'sleep') {
    const s = S(), keys = seriesFor(14).reverse();
    body = `<section class="card hs-sync"><div class="grow"><b>Apple Health</b><small>${s.lastSync ? 'Synced ' + ago(s.lastSync) : 'Not connected yet'} · your edits are never overwritten</small></div>
      ${s.lastSync ? `<button class="btn small primary" data-a="sync">${ic('sync')} Sync</button>` : ''}<button class="btn small soft" data-a="guide">${s.lastSync ? 'Setup' : 'Connect'}</button></section>
      <section class="card list nights">${keys.map(k => {
        const n = s.sleep[k], st = s.steps[k];
        return `<button class="row" data-a="editSleep" data-d="${k}"><div class="nd"><b>${D.weekday(k)}</b><small>${D.fmt(k)}</small></div>
          <div class="grow">${n ? `<b>${hm(n.asleepMin)}</b><small>${timeOf(n.bed)} → ${timeOf(n.wake)}${n.quality ? ' · ' + ['', '😫', '😕', '🙂', '😊', '🤩'][n.quality] : ''}</small>` : '<b class="soft">No sleep</b><small>Tap to add</small>'}</div>
          ${n ? `<em class="badge ${n.edited ? '' : n.source === 'health' ? 'hb' : 'mb'}">${n.edited ? 'edited' : n.source === 'health' ? 'Health' : 'manual'}</em>` : ''}
          <span class="stp">${st != null ? ic('feet') + nf(st) : ''}</span></button>`;
      }).join('')}</section>`;
  } else {
    const s = S(), meds = s.meds;
    let sched = 0, taken = 0;
    for (const m of meds.filter(m => m.active !== false)) for (let i = 0; i < 30; i++) {
      const k = D.add(D.today(), -i); if (m.created && k < m.created) continue;
      for (const t of m.times) { if (k === D.today() && slotHour(t) > new Date().toTimeString().slice(0, 5)) continue; sched++; if (s.medLog[k]?.[`${m.id}@${t}`] === 'taken') taken++; }
    }
    body = `<section class="card soft-note"><p>I track what you already take and remind you kindly — I never suggest medicines or doses. That's your doctor's job, and I stay in my lane.</p>${sched ? `<span class="pillnum big">${Math.round(taken / sched * 100)}%</span><small class="muted"> taken, last 30 days</small>` : ''}</section>
      ${medsToday(D.today()) || ''}
      <h2 class="sec">Your list</h2><section class="card list">${meds.length ? meds.map(m => `<button class="row" data-a="medEdit" data-id="${m.id}"><span class="row-ic pill-ic">${ic('pill')}</span><div class="grow"><b>${esc(m.name)}</b><small>${m.dose ? esc(m.dose) + ' · ' : ''}${[...m.times].sort(bySlot).map(esc).join(' · ')}${m.active === false ? ' · paused' : ''}</small></div>${ic('right')}</button>`).join('') : '<p class="muted pad">Nothing added yet.</p>'}</section>
      <button class="btn soft wide" data-a="medEdit">${ic('plus')} Add medication or supplement</button>`;
  }
  return `${header('Wellness', `${PHASES[pk].name} · ${PHASES[pk].short}`)}${seg}${body}<div class="spacer"></div>`;
}

// ---------- bladder: UTI tracker, water, pee & drinks ----------
const UTI_SYM = [['burning', 'Burning', '🔥'], ['urgency', 'Urgency', '⏱️'], ['frequency', 'Going often', '🔁'], ['pressure', 'Bladder pressure', '🎈'], ['pelvic', 'Pelvic pain', '🌀'], ['incomplete', 'Not emptying fully', '◐'], ['blood', 'Blood in urine', '🩸'], ['cloudy', 'Cloudy / smelly', '🌫️'], ['fever', 'Fever / chills', '🌡️'], ['flank', 'Back / side pain', '⚠️'], ['nausea', 'Nausea', '🤢']];
const RED = ['fever', 'flank', 'blood', 'nausea'];
const PHS = ['5.0', '5.5', '6.0', '6.5', '7.0', '7.5', '8.0'];
const ORGS = ['E. coli', 'Klebsiella', 'Enterococcus', 'Proteus', 'Staph. saprophyticus', 'Mixed / contaminated', 'No growth', 'Other'];
const DIP = { leu: ['—', 'neg', 'trace', '+', '++', '+++'], nit: ['—', 'neg', 'pos'], blood: ['—', 'neg', 'trace', '+', '++', '+++'] };
const uday = k => S().uti.days[k] || {};
function setU(k, patch, silent) {
  const cur = Object.assign({}, S().uti.days[k] || {}, patch);
  for (const [f, v] of Object.entries(cur)) if (v == null || v === '' || v === 0 || v === false || (Array.isArray(v) && !v.length)) delete cur[f];
  if (Object.keys(cur).length) S().uti.days[k] = cur; else delete S().uti.days[k];
  save(silent);
}
const waterGoal = () => S().profile.waterGoal || 2000;
const L = ml => `${(ml / 1000).toFixed(2).replace(/\.?0+$/, '')} L`;
const openEp = () => S().uti.episodes.find(e => !e.end);
const epDays = e => D.diff(e.start, e.end || D.today()) + 1;

function waterBlock(k, compact) {
  const u = uday(k), w = u.water || 0, pct = Math.min(100, Math.round(w / waterGoal() * 100));
  return `<div class="water ${compact ? 'compact' : ''}"><div class="w-top"><span>💧 <b>${L(w)}</b> <small>of ${L(waterGoal())}</small></span>
    <span class="w-btns"><button class="pill-btn ghost" data-a="water" data-d="${k}" data-v="-250">−</button><button class="pill-btn" data-a="water" data-d="${k}" data-v="250">+250</button>${compact ? '' : `<button class="pill-btn" data-a="water" data-d="${k}" data-v="500">+500</button>`}</span></div>
    <div class="bar wbar"><i style="width:${pct}%"></i></div></div>`;
}
function peeBlock(k, compact) {
  const p = uday(k).pees || [], last = p.filter(Boolean).at(-1);
  let since = '';
  if (last && k === D.today()) { const [h, m] = last.split(':').map(Number), now = new Date(), mins = now.getHours() * 60 + now.getMinutes() - (h * 60 + m); if (mins >= 0) since = mins < 60 ? `${mins} min ago` : `${Math.floor(mins / 60)} h ${mins % 60} min ago`; }
  return `<div class="pee ${compact ? 'compact' : ''}"><span>🚽 <b>${p.length}×</b> <small>${last ? `last ${last}${since ? ' · ' + since : ''}` : 'no pees logged'}</small></span>
    <span class="w-btns">${p.length ? `<button class="pill-btn ghost" data-a="peeUndo" data-d="${k}">−</button>` : ''}<button class="pill-btn pee-b" data-a="pee" data-d="${k}">+ Pee</button></span></div>`;
}
function bladderCard(t) {
  const ep = openEp();
  return `<section class="card bladder">
    <div class="bl-h"><b>Water & bladder</b>${ep ? `<button class="flare-pill" data-a="tab" data-v="uti">UTI flare · day ${epDays(ep)}</button>` : `<button class="link" data-a="tab" data-v="uti">UTI tracker ${ic('right')}</button>`}</div>
    ${waterBlock(t, true)}${peeBlock(t, true)}</section>`;
}

function utiForm(k) {
  const u = uday(k), d = day(k), sym = u.sym || [];
  return `<h3 class="sh-h">How's your bladder?</h3>
  <div class="chips">${UTI_SYM.map(([id, l, e]) => `<button class="chip g-uti ${sym.includes(id) ? 'on' : ''}" data-a="uchip" data-d="${k}" data-v="${id}"><span>${e}</span>${l}</button>`).join('')}
    <button class="chip ${!sym.length ? 'on g-ok' : ''}" data-a="uclear" data-d="${k}">✨ All good</button></div>
  ${sym.length ? `<label class="painl">Pain / discomfort: <b id="painOut">${u.pain ?? 0}</b>/10<input type="range" min="0" max="10" value="${u.pain ?? 0}" data-f="upain" data-d="${k}"/></label>` : ''}
  ${sym.some(x => RED.includes(x)) ? `<div class="redflag">⚠️ Fever, back or side pain, blood or nausea can mean the infection is spreading. Get seen today — don't wait it out.</div>` : ''}
  <h3 class="sh-h">Water</h3>${waterBlock(k)}
  <h3 class="sh-h">Pee</h3>${peeBlock(k)}
  <h3 class="sh-h">Sex & drinks</h3>
  <label class="toggle"><span>💞 Sex</span><input type="checkbox" data-f="usex" data-d="${k}" ${d.sex ? 'checked' : ''}/><i></i></label>
  ${d.sex ? `<label class="toggle"><span>🚽 Peed within 30 min after</span><input type="checkbox" data-f="upeed" data-d="${k}" ${u.peedAfter ? 'checked' : ''}/><i></i></label>` : ''}
  <div class="drinks"><span>🍸 Drinks <small>alcohol, nights out</small></span><span class="w-btns">${u.drinks ? `<button class="pill-btn ghost" data-a="drink" data-d="${k}" data-v="-1">−</button>` : ''}<b>${u.drinks || 0}</b><button class="pill-btn" data-a="drink" data-d="${k}" data-v="1">+1</button></span></div>
  <h3 class="sh-h">Urine pH <small class="inl">if you test with strips</small></h3>
  <div class="chips">${PHS.map(p => `<button class="chip ph-chip ${u.ph === p ? 'on' : ''} ${+p > 6 ? 'hi' : ''}" data-a="uph" data-d="${k}" data-v="${p}">${p}</button>`).join('')}</div>
  <h3 class="sh-h">Note</h3><textarea rows="3" data-f="unote" data-d="${k}" placeholder="Anything worth remembering…">${esc(u.note || '')}</textarea>`;
}

function utiPatterns() {
  const s = S(), eps = [...s.uti.episodes].sort((x, y) => x.start.localeCompare(y.start)), a = A();
  if (!eps.length) return '';
  const t = D.today(), y1 = eps.filter(e => e.start >= D.add(t, -365)).length, m6 = eps.filter(e => e.start >= D.add(t, -182)).length;
  let sex = 0, noPee = 0, phHi = 0, phN = 0, drinks = 0, low = 0, wN = 0; const phases = {};
  for (const e of eps) {
    const win = D.range(D.add(e.start, -3), e.start);
    const sd = win.filter(k => s.days[k]?.sex);
    if (sd.length) { sex++; if (sd.some(k => !s.uti.days[k]?.peedAfter)) noPee++; }
    const phs = win.map(k => s.uti.days[k]?.ph).filter(Boolean); if (phs.length) { phN++; if (phs.some(p => +p > 6)) phHi++; }
    if (win.some(k => s.uti.days[k]?.drinks)) drinks++;
    const ws = win.map(k => s.uti.days[k]?.water).filter(Boolean); if (ws.length) { wN++; if (ws.some(w => w < 1500)) low++; }
    const p = phaseOn(s, a, e.start); const pn = p ? PHASES[p.phase].name : 'Unknown'; phases[pn] = (phases[pn] || 0) + 1;
  }
  const n = eps.length, row = (l, v) => `<div class="pat"><span>${l}</span><b>${v}</b></div>`;
  return `<h2 class="sec">Your patterns</h2><section class="card">
    <h3 class="serif">${y1} UTI${y1 === 1 ? '' : 's'} in the last 12 months · ${m6} in the last 6</h3>
    <small class="eyebrow">In the 3 days before each one started</small>
    ${row('Sex', `${sex} of ${n}`)}${sex ? row('…without peeing soon after', `${noPee} of ${sex}`) : ''}
    ${row('Urine pH above 6', phN ? `${phHi} of ${phN} tested` : 'no pH logged')}
    ${row('Alcohol', `${drinks} of ${n}`)}
    ${row('Under 1.5 L water on a day', wN ? `${low} of ${wN} tracked` : 'no water logged')}
    ${row('Cycle phase at the start', Object.entries(phases).map(([k, v]) => `${k} ${v}`).join(' · '))}
    <p class="tiny muted">Counts only what you've logged — the more you track, the clearer this gets.</p></section>`;
}

function viewUti() {
  const s = S(), t = D.today(), ep = openEp();
  const eps = [...s.uti.episodes].sort((x, y) => y.start.localeCompare(x.start));
  const lastEnd = eps.find(e => e.end);
  const sub = ep ? `Flare · day ${epDays(ep)}` : lastEnd ? `${D.diff(lastEnd.end, t)} days since your last UTI` : 'Bladder, water and UTI flares';
  const sym = uday(t).sym || [];
  return `${header('UTI tracker', sub)}
  ${ep ? `<section class="card flare"><div class="fl-h"><b class="serif">Flare · day ${epDays(ep)}</b><small>since ${D.fmt(ep.start, { weekday: 'short', day: 'numeric', month: 'short' })}</small></div>
    <p>${ep.treatment ? `Treatment: <b>${esc(ep.treatment)}</b>${ep.txStart ? ` from ${D.fmt(ep.txStart)}` : ''}` : 'No treatment logged yet.'}${ep.orgs?.length ? `<br>Culture: <b>${ep.orgs.map(esc).join(', ')}</b>` : ''}</p>
    ${!ep.treatment && epDays(ep) >= 2 ? '<p class="tiny">If it isn\'t settling within a day or two, or you\'re getting worse, get a urine test and see your doctor.</p>' : ''}
    ${ep.treatment && ep.txStart && D.diff(ep.txStart, t) >= 2 && sym.length ? '<p class="tiny">Still symptomatic 48 h into treatment — worth calling your doctor; the culture may need checking against what you\'re taking.</p>' : ''}
    <div class="two"><button class="btn small soft" data-a="epEdit" data-id="${ep.id}">${ic('edit')} Tests & treatment</button><button class="btn small primary" data-a="epEnd" data-id="${ep.id}">${ic('check')} It's gone</button></div></section>`
    : sym.length ? `<section class="card flare soft"><p>You logged bladder symptoms today.</p><button class="btn small primary" data-a="epStart">Start tracking a flare</button></section>` : ''}
  <h2 class="sec">Today</h2>
  <section class="card uti-today">${utiForm(t)}</section>
  ${utiPatterns()}
  <h2 class="sec">History</h2>
  <section class="card list">${eps.length ? eps.map(e => `<button class="row" data-a="epEdit" data-id="${e.id}"><span class="row-ic uti-ic">💧</span><div class="grow"><b>${D.fmt(e.start, { day: 'numeric', month: 'short', year: 'numeric' })}${e.end ? '' : ' · ongoing'}</b><small>${epDays(e)} day${epDays(e) > 1 ? 's' : ''}${e.orgs?.length ? ' · ' + e.orgs.map(esc).join(', ') : ''}${e.treatment ? ' · ' + esc(e.treatment) : ''}</small></div>${ic('right')}</button>`).join('') : '<p class="muted pad">No UTIs logged. Long may it last.</p>'}</section>
  <button class="btn soft wide" data-a="epNew">${ic('plus')} Add a past UTI</button>
  <p class="tiny muted pad">${ic('info')} Get seen promptly for fever, back or side pain, blood in your urine, vomiting, or no improvement 48 hours into antibiotics.</p>
  <div class="spacer"></div>`;
}

function epSheet(id) {
  const e = S().uti.episodes.find(x => x.id === id) || { start: D.today() };
  const sel = (name, opts) => `<select name="${name}">${opts.map(o => `<option ${e[name] === o ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
  return `<div class="sh-top"><button class="icon-btn" data-a="close">${ic('x')}</button><div class="sh-nav"><div><b>${id ? 'UTI flare' : 'Add a past UTI'}</b><small>Tests, culture and treatment</small></div></div><span></span></div>
  <form id="epForm" class="form" data-id="${id || ''}">
    <div class="two"><label>Started<input type="date" name="start" value="${e.start}" max="${D.today()}" required/></label><label>Gone by<input type="date" name="end" value="${e.end || ''}" max="${D.today()}"/></label></div>
    <label>Dipstick</label>
    <div class="dip"><label>Leukocytes${sel('leu', DIP.leu)}</label><label>Nitrites${sel('nit', DIP.nit)}</label><label>Blood${sel('blood', DIP.blood)}</label></div>
    <label>Culture result</label>
    <div class="chips">${ORGS.map(o => `<label class="chip pick"><input type="checkbox" name="orgs" value="${o}" ${(e.orgs || []).includes(o) ? 'checked' : ''}/>${o}</label>`).join('')}</div>
    <label>Resistant to<input name="resistant" value="${esc(e.resistant || '')}" placeholder="from the antibiogram"/></label>
    <label>Sensitive to<input name="sensitive" value="${esc(e.sensitive || '')}"/></label>
    <div class="two"><label>Treatment<input name="treatment" value="${esc(e.treatment || '')}" placeholder="what your doctor gave you"/></label><label>Started on<input type="date" name="txStart" value="${e.txStart || ''}"/></label></div>
    <label>Notes<textarea name="notes" rows="3">${esc(e.notes || '')}</textarea></label>
    <button class="btn primary wide" type="submit">${ic('check')} Save</button>
    ${id ? `<button class="btn ghost wide danger" type="button" data-a="epDel" data-id="${id}">Delete this UTI</button>` : ''}
  </form>`;
}
function utiDaySheet(k) {
  return `<div class="sh-top"><button class="icon-btn" data-a="close">${ic('x')}</button><div class="sh-nav"><div><b>Bladder</b><small>${D.fmt(k, { weekday: 'short', day: 'numeric', month: 'short' })}</small></div></div><button class="icon-btn done" data-a="close">${ic('check')}</button></div>${utiForm(k)}`;
}

// ---------- sheets ----------
function openSheet(render, opts = {}) { ui.sheet = { render, ...opts }; drawSheet(true); }
function closeSheet() {
  const n = $('#note'); if (n) setDay(n.dataset.d, { note: n.value }, true);
  clearInterval(timerInt);
  const el = $('#sheet'); el.classList.remove('open'); ui.sheet = null; setTimeout(() => { if (!ui.sheet) el.innerHTML = ''; }, 280); renderView(); }
function drawSheet(first) {
  const el = $('#sheet'); if (!ui.sheet) return;
  const body = el.querySelector('.sheet-body'), st = body ? body.scrollTop : 0;
  el.innerHTML = `<div class="scrim" data-a="close"></div><div class="panel ${ui.sheet.tall ? 'tall' : ''}"><div class="grab"></div><div class="sheet-body">${ui.sheet.render()}</div></div>`;
  if (!first) el.querySelector('.sheet-body').scrollTop = st;
  requestAnimationFrame(() => { if (ui.sheet) el.classList.add('open'); });
}

function chipRow(group, k, multi) {
  const d = day(k), cur = multi ? (d[group] || []) : d[group];
  return `<div class="chips">${OPTS[group].map(([id, l, e]) => {
    const on = multi ? cur.includes(id) : cur === id;
    return `<button class="chip ${on ? 'on' : ''} g-${group}" data-a="chip" data-g="${group}" data-v="${id}" data-d="${k}" data-m="${multi ? 1 : 0}">${e && typeof e === 'string' ? `<span>${e}</span>` : ''}${l}</button>`;
  }).join('')}</div>`;
}

function logSheet(k) {
  const a = A(), d = day(k), cday = cycleDayOf(a, k);
  return `<div class="sh-top"><button class="icon-btn" data-a="close">${ic('x')}</button>
    <div class="sh-nav"><button class="icon-btn sm" data-a="logNav" data-d="${D.add(k, -1)}">${ic('left')}</button><div><b>${k === D.today() ? 'Today' : D.fmt(k, { weekday: 'short', day: 'numeric', month: 'short' })}</b><small>${cday ? 'Cycle day ' + cday : ''}</small></div>
    <button class="icon-btn sm" data-a="logNav" data-d="${D.add(k, 1)}" ${k >= D.today() ? 'disabled' : ''}>${ic('right')}</button></div>
    <button class="icon-btn done" data-a="close">${ic('check')}</button></div>
  <h3 class="sh-h">Bleeding <button class="icon-btn sm" data-a="bleedInfo">${ic('info')}</button></h3>${chipRow('bleed', k)}
  ${d.bleed ? `<h4 class="sh-sub">Flow</h4>${chipRow('flow', k)}` : ''}
  <h3 class="sh-h">Pain</h3>${chipRow('pain', k, true)}
  <h3 class="sh-h">Mood</h3>${chipRow('mood', k, true)}
  <h3 class="sh-h">Energy</h3><div class="energy">${OPTS.energy.map(([id, l, lv]) => `<button class="en ${d.energy === id ? 'on' : ''}" data-a="chip" data-g="energy" data-v="${id}" data-d="${k}" data-m="0"><span class="batt">${'<i></i>'.repeat(lv)}</span>${l}</button>`).join('')}</div>
  <h3 class="sh-h">Body & mind</h3>${chipRow('body', k, true)}
  <h3 class="sh-h">Other</h3><label class="toggle"><span>💞 Intercourse</span><input type="checkbox" data-f="sex" data-d="${k}" ${d.sex ? 'checked' : ''}/><i></i></label>
  <h3 class="sh-h">Journal</h3><textarea id="note" rows="4" data-f="note" data-d="${k}" placeholder="How are you feeling today?">${esc(d.note || '')}</textarea>
  <button class="btn soft wide" data-a="editSleep" data-d="${k}">${ic('moon')} ${S().sleep[k] ? 'Edit' : 'Add'} sleep for this night</button>`;
}

function sleepSheet(k) {
  const n = S().sleep[k] || {}, h = n.health;
  // new nights start from your most recent night's times (or 23:30 → 08:00), so you only nudge them
  const lastN = Object.keys(S().sleep).filter(x => x < k).sort().map(x => S().sleep[x]).pop();
  const bt = lastN ? lastN.bed.slice(11, 16) : '23:30', wt = lastN ? lastN.wake.slice(11, 16) : '08:00';
  const bed = n.bed || `${bt >= '12:00' ? D.add(k, -1) : k}T${bt}`, wake = n.wake || `${k}T${wt}`;
  const asleep = Math.max(0, minutesBetween(bed, wake) - (n.awakeMin || 0));
  return `<div class="sh-top"><button class="icon-btn" data-a="close">${ic('x')}</button><div class="sh-nav"><div><b>Sleep</b><small>Night ending ${D.fmt(k, { weekday: 'short', day: 'numeric', month: 'short' })}</small></div></div><span></span></div>
  ${h ? `<div class="health-said">${ic('moon')}<div><small>Apple Health recorded</small><b>${hm(h.asleepMin)} asleep · ${timeOf(h.bed)} → ${timeOf(h.wake)}</b>${h.napMin ? `<small>plus ${hm(h.napMin)} of naps</small>` : ''}</div></div>` : ''}
  <form id="sleepForm" class="form" data-k="${k}">
    <label>Fell asleep<input type="datetime-local" name="bed" value="${bed}" required/></label>
    <label>Woke up<input type="datetime-local" name="wake" value="${wake}" required/></label>
    <label>Awake during the night (minutes)<input type="number" name="awake" min="0" max="600" inputmode="numeric" value="${n.awakeMin || 0}"/></label>
    <p class="calc">Asleep: <b id="asleepOut">${hm(asleep)}</b></p>
    <label>How did you sleep?</label><div class="quality">${[1, 2, 3, 4, 5].map(q => `<label><input type="radio" name="quality" value="${q}" ${n.quality == q ? 'checked' : ''}/><span>${['', '😫', '😕', '🙂', '😊', '🤩'][q]}</span></label>`).join('')}</div>
    <label>Note<input name="note" value="${esc(n.note || '')}" placeholder="Woke at 4am, wine, late screen…"/></label>
    <button class="btn primary wide" type="submit">${ic('check')} Save night</button>
    ${h && n.edited ? `<button class="btn soft wide" type="button" data-a="sleepReset" data-d="${k}">Use Apple Health's version</button>` : ''}
    ${n.bed ? `<button class="btn ghost wide" type="button" data-a="sleepDel" data-d="${k}">Delete this night</button>` : ''}
  </form>`;
}

function medSheet(id) {
  const m = S().meds.find(x => x.id === id) || { name: '', dose: '', times: ['Morning'], active: true };
  const custom = m.times.filter(t => !SLOTS.some(s => s[0] === t));
  return `<div class="sh-top"><button class="icon-btn" data-a="close">${ic('x')}</button><div class="sh-nav"><div><b>${id ? 'Edit' : 'Add'} medication</b><small>Reminders show on your Today screen</small></div></div><span></span></div>
  <form id="medForm" class="form" data-id="${id || ''}">
    <label>Name<input name="name" value="${esc(m.name)}" required placeholder="e.g. Vitamin D3"/></label>
    <label>Dose (as prescribed)<input name="dose" value="${esc(m.dose)}" placeholder="e.g. 1 tablet"/></label>
    <label>When do you take it?</label>
    <div class="chips slots">${SLOTS.map(([s, , e]) => `<label class="chip pick"><input type="checkbox" name="slot" value="${s}" ${m.times.includes(s) ? 'checked' : ''}/><span>${e}</span>${s}</label>`).join('')}</div>
    <label>Something else? (optional)<input name="custom" value="${esc(custom.join(', '))}" placeholder="e.g. after the gym, 14:00"/></label>
    <label class="toggle"><span>Active</span><input type="checkbox" name="active" ${m.active !== false ? 'checked' : ''}/><i></i></label>
    <button class="btn primary wide" type="submit">${ic('check')} Save</button>
    ${id ? `<button class="btn ghost wide" type="button" data-a="medDel" data-id="${id}">Remove</button>` : ''}
  </form>`;
}

function alertSheet(title, body) {
  openSheet(() => `<div class="sh-top"><button class="icon-btn" data-a="close">${ic('x')}</button><span></span><span></span></div><article class="article"><h2 class="serif">${esc(title)}</h2><p>${esc(body)}</p></article>`);
}
function bleedSheet() {
  return `<div class="sh-top"><button class="icon-btn" data-a="close">${ic('x')}</button><span></span><span></span></div>
  <article class="article"><h2 class="serif">Types of bleeding</h2>${BLEED_INFO.map(([t, d]) => `<p><b>${t}.</b> ${d}</p>`).join('')}</article>`;
}

function guideSheet() {
  return `<div class="sh-top"><button class="icon-btn" data-a="close">${ic('x')}</button><div class="sh-nav"><div><b>Connect Apple Health</b><small>One-time setup, about 5 minutes</small></div></div><span></span></div>
  <div class="guide">
  <p>Apple only lets App Store apps read Health directly, so Cycle uses a small Shortcut that copies your steps, sleep and period data. You tap <b>Sync</b>, it runs, you come back and tap <b>Import</b>. Nothing leaves your phone.</p>
  <ol class="guide-steps">
    <li>Open <b>Shortcuts</b> → tap <b>+</b> → rename the shortcut exactly <code>${SHORTCUT_NAME}</code>.</li>
    <li><b>Steps:</b> add <b>Find Health Samples</b> → Type <b>Steps</b>, filter <b>Start Date is in the last 7 days</b>, <b>Group By: Day</b>. Then <b>Repeat with Each</b> with a <b>Text</b> inside:<br><code>STEPS;</code>[Repeat Item → Start Date, format <b>ISO 8601</b>, time on]<code>;</code>[Repeat Item → Value]</li>
    <li><b>Sleep:</b> below <b>End Repeat</b>, add <b>Find Health Samples</b> → Type <b>Sleep Analysis</b>, <b>last 7 days</b>, no grouping. Then <b>Repeat with Each</b> with a <b>Text</b>:<br><code>SLEEP;</code>[Start Date, ISO 8601]<code>;</code>[End Date, ISO 8601]<code>;</code>[Value]</li>
    <li><b>Periods:</b> add <b>Find Health Samples</b> → Type <b>Menstruation</b>, <b>Start Date is in the last 12 months</b>. Then <b>Repeat with Each</b> with a <b>Text</b>:<br><code>FLOW;</code>[Start Date, ISO 8601]<code>;</code>[Value]</li>
    <li><b>Spotting (optional — skip if you don't log spotting in Health):</b> add <b>Find Health Samples</b> → Type <b>Intermenstrual Bleeding</b>, <b>last 12 months</b>. Then <b>Repeat with Each</b> with a <b>Text</b>:<br><code>SPOT;</code>[Start Date, ISO 8601]</li>
    <li>After the last <b>End Repeat</b>, add a <b>Text</b> action with <code>CYCLE-HEALTH</code> on the first line, then each <b>Repeat Results</b> (steps, sleep, periods, and spotting if you added it), one per line.</li>
    <li>Add <b>Copy to Clipboard</b> as the very last action (not "Stop and output"). Run it once and tap <b>Allow</b> for Steps, Sleep and Menstruation (and Spotting if you added it).</li>
  </ol>
  <p class="tiny muted">Period days from Health fill in days you haven't logged in Cycle. Anything you log here wins, so you can mark a bleed as withdrawal or spotting and it stays that way. For a one-time import of older history, change "12 months" to a longer range, run it, then change it back.</p>
  <h3 class="sh-h">Make it automatic</h3>
  <ol class="guide-steps">
    <li>In <b>Shortcuts</b>, open the <b>Automation</b> tab → <b>+</b> → <b>Time of Day</b>.</li>
    <li>Pick a time after you usually wake up (e.g. 9:00), <b>Daily</b>, and choose <b>Run Immediately</b>.</li>
    <li>Tap <b>Next</b> and choose <b>${SHORTCUT_NAME}</b>.</li>
  </ol>
  <p class="tiny muted">Then each day just open Cycle and tap <b>Import</b> on the Today screen. If you skip a few days nothing is lost — each sync brings in the last 7 days.</p>
  <button class="btn primary wide" data-a="sync">${ic('sync')} Run ${SHORTCUT_NAME} now</button>
  <button class="btn soft wide" data-a="importClip">${ic('clip')} Import from clipboard</button>
  <details><summary>Paste manually instead</summary><textarea id="pasteBox" rows="5" placeholder="CYCLE-HEALTH&#10;STEPS;2026-12-07T00:00:00+02:00;8123"></textarea><button class="btn soft wide" data-a="importPaste">Import pasted text</button></details>
  </div>`;
}

function settingsSheet() {
  const p = S().profile;
  return `<div class="sh-top"><button class="icon-btn" data-a="close">${ic('x')}</button><div class="sh-nav"><div><b>Profile & settings</b><small>Everything stays on this phone</small></div></div><span></span></div>
  <form id="settingsForm" class="form">
    <label>Your name<input name="name" value="${esc(p.name)}"/></label>
    <div class="two"><label>Usual period length<input type="number" name="periodLength" min="1" max="15" value="${p.periodLength}"/></label>
    <label>Usual cycle length<input type="number" name="defaultCycle" min="15" max="90" value="${p.defaultCycle}"/></label></div>
    <p class="tiny muted">Used only until you've logged a few cycles.</p>
    <label>Fertile window & ovulation estimates<select name="fertileMode"><option value="auto" ${p.fertileMode === 'auto' ? 'selected' : ''}>Only when my cycles are regular</option><option value="on" ${p.fertileMode === 'on' ? 'selected' : ''}>Always (when there's a prediction)</option><option value="off" ${p.fertileMode === 'off' ? 'selected' : ''}>Never</option></select></label>
    <div class="two"><label>Daily steps goal<input type="number" name="stepsGoal" min="1000" step="500" value="${p.stepsGoal || 8000}"/></label>
    <label>Water goal (ml)<input type="number" name="waterGoal" min="500" step="250" value="${p.waterGoal || 2000}"/></label></div>
    <button class="btn primary wide" type="submit">${ic('check')} Save</button>
  </form>
  <h3 class="sh-h">Apple Health</h3><button class="btn soft wide" data-a="guide">${ic('sync')} Health sync setup</button>
  <h3 class="sh-h">Backup</h3>
  <p class="tiny muted">Your data lives only in this app on this phone. Export a backup now and then (save it to Files or iCloud Drive).</p>
  <button class="btn soft wide" data-a="export">Export backup</button>
  <label class="btn soft wide filebtn">Restore from backup<input type="file" accept=".json,application/json" id="importFile" hidden/></label>
  <button class="btn ghost wide danger" data-a="wipe">Delete all data</button>
  <p class="tiny muted center">Cycle · made for one · no accounts, no tracking</p>`;
}

function onboardSheet() {
  const p = S().profile;
  return `<div class="sh-top"><span></span><div class="sh-nav"><div><b>Welcome to Cycle</b><small>Private, offline, yours</small></div></div><span></span></div>
  <form id="onboardForm" class="form">
    <label>What should I call you?<input name="name" value="${esc(p.name)}" placeholder="Your name"/></label>
    <label>First day of your last bleed<input type="date" name="start" max="${D.today()}" required/></label>
    <label>It lasted (days)<input type="number" name="len" min="1" max="15" value="${p.periodLength}"/></label>
    <label class="toggle"><span>That was a withdrawal bleed after stopping the pill</span><input type="checkbox" name="pill"/><i></i></label>
    <label>Your usual cycle length, if you know it<input type="number" name="cycle" min="15" max="90" value="${p.defaultCycle}"/></label>
    <button class="btn primary wide" type="submit">Start tracking</button>
    <button class="btn ghost wide" type="button" data-a="skipOnboard">Skip for now</button>
  </form>`;
}

function searchSheet(q = '') {
  q = q.trim().toLowerCase();
  let res = '';
  if (q.length >= 2) {
    const days = Object.entries(S().days).filter(([k, d]) => {
      const txt = [d.note, d.bleed && label('bleed', d.bleed), ...(d.pain || []).map(v => label('pain', v)), ...(d.mood || []).map(v => label('mood', v)), ...(d.body || []).map(v => label('body', v)), d.energy && 'energy ' + d.energy].join(' ').toLowerCase();
      return txt.includes(q);
    }).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 30);
    res = `${days.length ? `<h4 class="sh-sub">Your log · ${days.length} day${days.length > 1 ? 's' : ''}</h4>${days.map(([k, d]) => `<button class="row" data-a="log" data-d="${k}"><div class="grow"><b>${D.long(k)}</b><small>${esc((d.note || '').slice(0, 90))}</small></div>${ic('right')}</button>`).join('')}` : ''}
      ${!days.length ? '<p class="muted pad">Nothing found.</p>' : ''}`;
  }
  return `<div class="sh-top"><button class="icon-btn" data-a="close">${ic('x')}</button><span></span><span></span></div>
  <input id="searchIn" class="search-in" placeholder="Search symptoms and notes…" value="${esc(q)}" autocomplete="off"/>
  <div class="list">${res || '<p class="muted pad">Try "headache", "bloating" or a word from your journal.</p>'}</div>`;
}

let timerInt;
function timerSheet(min, name) {
  let left = min * 60;
  clearInterval(timerInt);
  timerInt = setInterval(() => {
    left--; const el = $('#timerOut'); if (!el) return clearInterval(timerInt);
    el.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    if (left <= 0) { clearInterval(timerInt); el.textContent = 'Done ✿'; navigator.vibrate?.(300); }
  }, 1000);
  return () => `<div class="sh-top"><button class="icon-btn" data-a="close">${ic('x')}</button><span></span><span></span></div><div class="timer"><small class="eyebrow">${esc(name)}</small><b id="timerOut">${min}:00</b><p class="muted">Breathe slowly. You can close this any time.</p></div>`;
}

// ---------- health sync ----------
async function importText(text) {
  try {
    const parsed = parseHealth(text);
    if (!Object.keys(parsed.steps).length && !Object.keys(parsed.nights).length && !Object.keys(parsed.flow).length && !parsed.spot.length) throw new Error(parsed.sample ? `Couldn't read this line: "${parsed.sample.slice(0, 70)}". Check the Start Date pills are set to ISO 8601.` : 'The clipboard has no Health data yet — run Cycle Sync first.');
    const r = applyHealth(S(), parsed); save();
    if (!r.nights) {
      const why = !parsed.sleepLines
        ? 'No sleep came from Health. Check Health → Sleep has last night, and that Cycle Sync is allowed to read Sleep (Settings → Health → Data Access).'
        : `Got ${parsed.sleepLines} sleep entries but couldn't use them. First one: "${parsed.sleepSample.slice(0, 80)}". Start and End Date both need ISO 8601 Time switched on.`;
      setTimeout(() => alertSheet('Sleep didn\'t import', why), 2700);
    }
    toast(`Imported ${r.nights} night${r.nights === 1 ? '' : 's'}, ${r.stepsDays} days of steps${r.periodDays ? `, ${r.periodDays} bleeding day${r.periodDays === 1 ? '' : 's'}` : ''}${r.kept ? ` · kept ${r.kept} edited` : ''}`);
    sessionStorage.removeItem('pendingSync'); hideBanner();
    if (ui.sheet) closeSheet(); else renderView();
  } catch (e) { toast(e.message); }
}
async function importClipboard() {
  try { const t = await navigator.clipboard.readText(); await importText(t); }
  catch { openSheet(guideSheet, { tall: true }); toast("Couldn't read the clipboard — paste it below instead"); }
}
function showBanner() {
  if ($('.banner')) return;
  const b = document.createElement('div'); b.className = 'banner';
  b.innerHTML = `${ic('sync')}<span>Back from Health?</span><button class="btn small primary" data-a="importClip">Import</button><button class="icon-btn sm" data-a="hideBanner">${ic('x')}</button>`;
  document.body.appendChild(b); requestAnimationFrame(() => b.classList.add('in'));
}
function hideBanner() { $('.banner')?.remove(); }
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  const p = +sessionStorage.getItem('pendingSync');
  if (p && Date.now() - p < 10 * 60e3) showBanner();
  renderView();
});

// ---------- actions ----------
const go = v => { ui.view = v; renderView(true); };
const actions = {
  close: closeSheet,
  uchip: d => { const cur = new Set(uday(d.d).sym || []); cur.has(d.v) ? cur.delete(d.v) : cur.add(d.v); setU(d.d, { sym: [...cur] }); },
  uclear: d => setU(d.d, { sym: [], pain: null }),
  water: d => { setU(d.d, { water: Math.max(0, (uday(d.d).water || 0) + +d.v) }); if (+d.v > 0) navigator.vibrate?.(8); },
  pee: d => { const now = new Date(), tm = d.d === D.today() ? `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}` : ''; setU(d.d, { pees: [...(uday(d.d).pees || []), tm] }); navigator.vibrate?.(8); },
  peeUndo: d => setU(d.d, { pees: (uday(d.d).pees || []).slice(0, -1) }),
  drink: d => setU(d.d, { drinks: Math.max(0, (uday(d.d).drinks || 0) + +d.v) }),
  uph: d => setU(d.d, { ph: uday(d.d).ph === d.v ? null : d.v }),
  utiDay: d => openSheet(() => utiDaySheet(d.d), { tall: true }),
  epStart: () => { const e = { id: uid(), start: D.today() }; S().uti.episodes.push(e); save(); },
  epNew: () => openSheet(() => epSheet(null), { tall: true }),
  epEdit: d => openSheet(() => epSheet(d.id), { tall: true }),
  epEnd: d => { const e = S().uti.episodes.find(x => x.id === d.id); e.end = D.today(); save(); toast('Glad it\'s gone 💛'); },
  epDel: d => { if (!confirm('Delete this UTI from your history?')) return; S().uti.episodes = S().uti.episodes.filter(x => x.id !== d.id); save(); closeSheet(); },
  tab: d => go(d.v),
  search: () => openSheet(() => searchSheet($('#searchIn')?.value || ''), { tall: true }),
  settings: () => openSheet(settingsSheet, { tall: true }),
  guide: () => openSheet(guideSheet, { tall: true }),
  onboard: () => openSheet(onboardSheet, { tall: true }),
  skipOnboard: () => { S().profile.onboarded = true; save(); closeSheet(); },
  log: (d, el) => { const k = d.d; openSheet(() => logSheet(k), { tall: true }); if (el.dataset.focus) setTimeout(() => $('#note')?.focus(), 350); },
  logNav: d => { if (d.d > D.today()) return; openSheet(() => logSheet(d.d), { tall: true }); },
  chip: d => {
    const cur = day(d.d);
    if (d.m === '1') { const arr = new Set(cur[d.g] || []); arr.has(d.v) ? arr.delete(d.v) : arr.add(d.v); setDay(d.d, { [d.g]: [...arr] }); }
    else { const v = cur[d.g] === d.v ? null : d.v; const patch = { [d.g]: v }; if (d.g === 'bleed' && !v) patch.flow = null; if (d.g === 'bleed' && v === 'period' && !cur.flow) patch.flow = 'medium'; if (d.g === 'bleed' && cur.fromHealth) { patch.fromHealth = null; patch.noHealth = true; } setDay(d.d, patch); }
    navigator.vibrate?.(8);
  },
  quickPeriod: () => {
    const t = D.today();
    if (day(t).bleed === 'period') return actions.log({ d: t }, { dataset: {} });
    setDay(t, { bleed: 'period', flow: day(t).flow || 'medium' }); toast('Period logged for today 🩸');
  },
  toggleRange: () => { ui.showRange = !ui.showRange; renderView(); },
  plan: d => { const t = D.today(), cur = new Set(day(t).plan || []); cur.has(d.id) ? cur.delete(d.id) : cur.add(d.id); setDay(t, { plan: [...cur] }); },
  well: d => { ui.well = d.d; if (ui.view !== 'wellness') go('wellness'); else renderView(); },
  med: d => { const t = D.today(); const log = S().medLog[t] = S().medLog[t] || {}; log[d.k] = log[d.k] === d.v ? undefined : d.v; if (!log[d.k]) delete log[d.k]; save(); },
  medEdit: d => openSheet(() => medSheet(d.id), { tall: true }),
  medDel: d => { S().meds = S().meds.filter(m => m.id !== d.id); save(); closeSheet(); },
  editSleep: d => openSheet(() => sleepSheet(d.d), { tall: true }),
  sleepReset: d => { const n = S().sleep[d.d]; Object.assign(n, n.health, { edited: false, source: 'health' }); save(); closeSheet(); toast('Restored Apple Health data'); },
  sleepDel: d => { delete S().sleep[d.d]; save(); closeSheet(); },
  calSel: d => { ui.calSel = d.d; renderView(); },
  calMove: d => { const [y, m] = ui.calMonth.split('-').map(Number); const dt = new Date(y, m - 1 + +d.n, 1); ui.calMonth = D.key(dt).slice(0, 7); renderView(); },
  calToday: () => { ui.calMonth = D.today().slice(0, 7); ui.calSel = D.today(); renderView(); },
  goCal: () => go('calendar'),
  goInsights: () => { ui.insight = 'cycles'; go('insights'); },
  insight: d => { ui.insight = d.v; renderView(); },
  story: d => { ui.story = d.v; renderView(); },
  why: d => { const n = patternNotes(S(), A()).find(x => x.id === d.id); openSheet(() => `<div class="sh-top"><button class="icon-btn" data-a="close">${ic('x')}</button><span></span><span></span></div><article class="article"><small class="eyebrow">Why am I seeing this?</small><h2 class="serif">${esc(n.title)}</h2><p>${esc(n.why)}</p><p class="tiny muted">Cycle only looks at what you've logged. It can't diagnose anything — it just helps you notice what's worth raising.</p></article>`); },
  addQ: d => { if (!S().doctorQs.some(q => q.text === d.q)) { S().doctorQs.push({ id: uid(), text: d.q, createdAt: D.today(), done: false }); save(); } toast('Added to your doctor list'); },
  qAdd: () => { const v = $('#newQ').value.trim(); if (!v) return; S().doctorQs.push({ id: uid(), text: v, createdAt: D.today(), done: false }); save(); },
  qDone: d => { const q = S().doctorQs.find(x => x.id === d.id); q.done = !q.done; save(); },
  qDel: d => { S().doctorQs = S().doctorQs.filter(x => x.id !== d.id); save(); },
  shareSummary: async () => {
    const a = A(), st = a.stats, s = S();
    const lines = ['Cycle summary', `Generated ${D.long(D.today())}`, ''];
    if (a.last) lines.push(`Last ${a.last.kind === 'withdrawal' ? 'withdrawal bleed' : 'period'} started: ${D.long(a.last.start)} (day ${a.cycleDay} today)`);
    if (st) lines.push(`Last ${st.n} cycles: ${a.recent.map(c => c.length).join(', ')} days (median ${st.median}, range ${st.min}–${st.max})`);
    lines.push(`Recent periods: ${a.groups.slice(-6).map(g => `${D.fmt(g.start)} (${g.length}d${g.kind === 'withdrawal' ? ', withdrawal' : ''})`).join('; ') || '—'}`);
    const notes = patternNotes(s, a); if (notes.length) lines.push('', 'Patterns noticed:', ...notes.map(n => '• ' + n.body));
    const top = topSymptoms(); if (top.length) lines.push('', 'Most logged symptoms (90 days): ' + top.map(t => `${t.name} ${t.n}×`).join(', '));
    const nights = Object.entries(s.sleep).filter(([k]) => k >= D.add(D.today(), -30)).map(([, n]) => n.asleepMin);
    if (nights.length) lines.push(`Average sleep (30 days): ${hm(nights.reduce((a, b) => a + b) / nights.length)}`);
    const ue = [...s.uti.episodes].sort((x, y) => y.start.localeCompare(x.start)).filter(e => e.start >= D.add(D.today(), -365));
    if (ue.length) lines.push('', `UTIs in the last 12 months: ${ue.length}`, ...ue.map(e => `• ${D.fmt(e.start, { day: 'numeric', month: 'short', year: 'numeric' })}, ${epDays(e)} days${e.orgs?.length ? ' · ' + e.orgs.join(', ') : ''}${e.resistant ? ' · resistant: ' + e.resistant : ''}${e.treatment ? ' · ' + e.treatment : ''}`));
    const qs = s.doctorQs.filter(q => !q.done); if (qs.length) lines.push('', 'My questions:', ...qs.map(q => '• ' + q.text));
    const text = lines.join('\n');
    try { if (navigator.share) await navigator.share({ title: 'Cycle summary', text }); else { await navigator.clipboard.writeText(text); toast('Summary copied'); } } catch {}
  },
  bleedInfo: () => openSheet(bleedSheet),
  timer: d => openSheet(timerSheet(+d.min, d.name)),
  sync: () => { sessionStorage.setItem('pendingSync', Date.now()); location.href = shortcutURL(); setTimeout(showBanner, 1500); },
  importClip: importClipboard,
  importPaste: () => importText($('#pasteBox').value),
  hideBanner: () => { sessionStorage.removeItem('pendingSync'); hideBanner(); },
  export: async () => {
    const blob = new Blob([exportJSON()], { type: 'application/json' }), name = `cycle-backup-${D.today()}.json`;
    const file = new File([blob], name, { type: 'application/json' });
    try { if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], title: 'Cycle backup' }); } catch { return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  },
  wipe: () => { if (confirm('Delete everything in Cycle on this phone? Export a backup first if you might want it.')) { wipe(); closeSheet(); toast('All data deleted'); } },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const fn = actions[el.dataset.a]; if (!fn) return;
  e.preventDefault(); fn(el.dataset, el, e);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'searchIn') { const pos = t.selectionStart; drawSheet(); const n = $('#searchIn'); n.focus(); n.setSelectionRange(pos, pos); return; }
  if (t.dataset.f === 'upain') { $('#painOut').textContent = t.value; clearTimeout(t._t); t._t = setTimeout(() => setU(t.dataset.d, { pain: +t.value }, true), 300); return; }
  if (t.dataset.f === 'unote') { clearTimeout(t._t); t._t = setTimeout(() => setU(t.dataset.d, { note: t.value }, true), 400); return; }
  if (t.dataset.f === 'note') { clearTimeout(t._t); t._t = setTimeout(() => setDay(t.dataset.d, { note: t.value }, true), 400); return; }
  if (t.form?.id === 'sleepForm') {
    const f = new FormData(t.form), m = Math.max(0, minutesBetween(f.get('bed'), f.get('wake')) - (+f.get('awake') || 0));
    $('#asleepOut').textContent = isNaN(m) ? '—' : hm(m);
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.f === 'sex' || t.dataset.f === 'usex') setDay(t.dataset.d, { sex: t.checked });
  if (t.dataset.f === 'upeed') setU(t.dataset.d, { peedAfter: t.checked });
  if (t.id === 'importFile' && t.files[0]) {
    t.files[0].text().then(txt => { try { importJSON(txt); toast('Backup restored'); closeSheet(); } catch (err) { toast(err.message); } });
  }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, fd = new FormData(f), s = S();
  if (f.id === 'sleepForm') {
    const bed = fd.get('bed'), wake = fd.get('wake');
    if (wake <= bed) return toast('Wake time has to be after you fell asleep');
    const date = wake.slice(0, 10), awake = +fd.get('awake') || 0, orig = f.dataset.k;
    const old = s.sleep[orig] || s.sleep[date] || {};
    if (orig && orig !== date) delete s.sleep[orig]; // wake date moved to another day
    s.sleep[date] = { ...old, bed, wake, awakeMin: awake, asleepMin: Math.max(0, minutesBetween(bed, wake) - awake), quality: +fd.get('quality') || null, note: fd.get('note') || '', edited: !!old.health, source: old.health ? 'health' : 'manual' };
    save(); closeSheet(); toast('Night saved'); return;
  }
  if (f.id === 'medForm') {
    const custom = String(fd.get('custom') || '').split(',').map(x => x.trim()).filter(Boolean).map(x => /^\d{1,2}:\d{2}$/.test(x) ? x.padStart(5, '0') : x);
    const times = [...new Set([...fd.getAll('slot'), ...custom])].sort(bySlot);
    if (!times.length) return toast('Pick at least one time of day');
    const m = { name: fd.get('name').trim(), dose: fd.get('dose').trim(), times, active: fd.get('active') === 'on' };
    if (f.dataset.id) Object.assign(s.meds.find(x => x.id === f.dataset.id), m); else s.meds.push({ id: uid(), created: D.today(), ...m });
    save(); closeSheet(); return;
  }
  if (f.id === 'epForm') {
    const e = { start: fd.get('start'), end: fd.get('end') || null, leu: fd.get('leu'), nit: fd.get('nit'), blood: fd.get('blood'), orgs: fd.getAll('orgs'), resistant: fd.get('resistant').trim(), sensitive: fd.get('sensitive').trim(), treatment: fd.get('treatment').trim(), txStart: fd.get('txStart') || null, notes: fd.get('notes').trim() };
    if (e.end && e.end < e.start) return toast('The end date is before the start');
    if (f.dataset.id) Object.assign(s.uti.episodes.find(x => x.id === f.dataset.id), e); else s.uti.episodes.push({ id: uid(), ...e });
    save(); closeSheet(); toast('Saved'); return;
  }
  if (f.id === 'settingsForm') {
    Object.assign(s.profile, { name: fd.get('name').trim(), periodLength: +fd.get('periodLength') || 5, defaultCycle: +fd.get('defaultCycle') || 29, fertileMode: fd.get('fertileMode'), stepsGoal: +fd.get('stepsGoal') || 8000, waterGoal: +fd.get('waterGoal') || 2000 });
    save(); closeSheet(); toast('Saved'); return;
  }
  if (f.id === 'onboardForm') {
    const start = fd.get('start'), len = Math.max(1, +fd.get('len') || 5), pill = fd.get('pill') === 'on';
    Object.assign(s.profile, { name: fd.get('name').trim(), periodLength: pill ? s.profile.periodLength : len, defaultCycle: +fd.get('cycle') || 29, onboarded: true });
    for (let i = 0; i < len; i++) { const k = D.add(start, i); if (k > D.today()) break; s.days[k] = { ...(s.days[k] || {}), bleed: pill ? 'withdrawal' : 'period', flow: i === 0 || i === len - 1 ? 'light' : 'medium' }; }
    save(); closeSheet(); persist(); return;
  }
});

// ---------- render ----------
function renderView(scrollTop) {
  const v = { today: viewToday, calendar: viewCalendar, insights: viewInsights, wellness: viewWellness, uti: viewUti }[ui.view];
  const y = window.scrollY;
  $('#view').innerHTML = v();
  window.scrollTo(0, scrollTop ? 0 : y);
  document.querySelectorAll('.tabbar [data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === ui.view));
  const a = A(); document.documentElement.dataset.phase = a.phase || 'unknown';
}
function shell() {
  const tabs = [['today', 'home', 'Today'], ['calendar', 'cal', 'Calendar'], ['insights', 'chart', 'Insights'], ['wellness', 'leaf', 'Wellness'], ['uti', 'drop', 'UTI']];
  document.body.innerHTML = `<main id="view"></main>
  <nav class="tabbar">${tabs.map(([v, i, l]) => `<button data-a="tab" data-v="${v}">${ic(i)}<span>${l}</span></button>`).join('')}</nav>
  <div id="sheet"></div>`;
}
onChange(() => { renderView(); if (ui.sheet) drawSheet(); });
shell(); renderView();
if (!S().profile.onboarded && !Object.keys(S().days).length) openSheet(onboardSheet, { tall: true });
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(() => {});
persist();
// expose for debugging / tests
window.__cycle = { S, save, D };
