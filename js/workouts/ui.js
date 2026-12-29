// Workouts (formerly Hourglass) inside Cycle. It renders into its own shadow root,
// so its fonts and colours stay separate from Cycle's styles.
import { EX, TAGS, ACTIVITIES, templates, stageFor } from './plan.js';
import * as st from './store.js';

let S = st.load();
const ui = { view: S.active ? 'session' : 'today', exIdx: 0, histMonth: null, histDay: null, editing: null, openCard: null, log: null, logFrom: 'today' };
const persist = () => st.save(S);
let host, root, $wrap, $view, $rest, $toast, opts = { cycle: () => null, onGo: () => {} };

// ── helpers ──────────────────────────────────────────────────────────────────
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clock = sec => { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60), s = sec % 60, hr = Math.floor(m / 60);
  return hr ? `${hr}:${String(m % 60).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`; };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const longDate = d => `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
const shortDate = s => { const d = st.parseDay(s); return `${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`; };
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? '' : Math.round(n * 10) / 10; };
const COLORS = { gym: 'crimson', home: 'olive', short_gym: 'olive', home_bb: 'berry', ht_stop: 'berry', activity: 'forest', imported: 'plum' };
const colorOf = s => COLORS[s.template] || 'plum';
const unitOf = key => EX[key]?.kind === 'time' ? 'sec' : 'reps';
const icon = (name) => ({
  today: '<path d="M4 5h16M4 12h16M4 19h10"/>',
  session: '<path d="M7 4h10M7 20h10M8 4c0 5 8 5 8 8s-8 3-8 8M16 4c0 5-8 5-8 8"/>',
  history: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  minus: '<path d="M6 12h12"/>', plus: '<path d="M12 6v12M6 12h12"/>',
  note: '<path d="M5 19h4L19.5 8.5l-4-4L5 15v4z"/><path d="M13.5 6.5l4 4"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
}[name]);
const svg = (name, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${icon(name)}</svg>`;

// ── session building ─────────────────────────────────────────────────────────
function stage() { return stageFor(S.settings.planStart); }

// What to aim for on set i today, from last time: one more rep until the top of the range, then more weight.
function recFor(key, i, excludeId) {
  const d = EX[key], last = st.lastSets(S, key, excludeId); if (!last?.sets.length) return null;
  const p = last.sets[i] || last.sets.at(-1), hint = d ? st.progressHint(S, key, excludeId) : null;
  if (hint?.type === 'up') return { w: hint.weight, r: d.range[0] };
  if (hint?.type === 'hold') return { w: p.w, r: Math.min(d.range[1], (num(p.r) || 0) + 1) };
  return { w: p.w, r: p.r };
}

function buildSession(tpl) {
  const exercises = tpl.exercises.map(({ key, sets }) => {
    return { key, sets: Array.from({ length: sets }, (_, i) => {
      const p = recFor(key, i);
      return { w: EX[key].kind === 'load' ? (p?.w ?? '') : '', r: p?.r ?? EX[key].range[0], done: false };
    }) };
  });
  return { id: st.uid(), date: st.iso(), template: tpl.id, title: tpl.title, startTime: Date.now(), duration: 0,
    exercises, tags: [], notes: '', warmDone: [], completed: false, back: null, restEnd: null };
}

const tplById = id => templates(stage().idx).find(t => t.id === id);

// ── views ────────────────────────────────────────────────────────────────────
function viewToday() {
  const today = new Date(), stg = stage();
  const target = S.settings.gluteTarget, done = st.weekGluteSets(S);
  const ticks = Array.from({ length: Math.max(target, done) }, (_, i) => `<i class="${i < done ? 'on' : ''}${i >= target ? ' over' : ''}"></i>`).join('');
  const weekS = st.weekSessions(S), ws = st.weekStart();
  const strip = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(ws); d.setDate(d.getDate() + i); const ds = st.iso(d);
    const dots = weekS.filter(s => s.date === ds).map(s => `<b class="c-${colorOf(s)}"></b>`).join('');
    return `<div class="wd${ds === st.iso() ? ' now' : ''}"><span>${'MTWTFSS'[i]}</span><div class="dots">${dots}</div></div>`;
  }).join('');

  const lastBack = st.lastBackAnswer(S);
  const recentSore = lastBack && lastBack.back !== 'fine' && (st.parseDay(st.iso()) - st.parseDay(lastBack.date)) / 864e5 <= 8;
  const secondDone = weekS.some(s => s.template === 'home_bb' || s.template === 'ht_stop');

  const row = t => {
    const locked = t.from && stg.idx < t.from;
    const doneNote = t.second && secondDone ? 'Done this week' : '';
    return `<li class="tpl c-${t.color}${locked ? ' locked' : ''}">
      <div class="grow">
        <h3>${h(t.title)}</h3>
        <p>${h(t.where)}. ${h(t.minutes)}${doneNote ? `. <em>${doneNote}</em>` : ''}</p>
      </div>
      ${locked ? '<span class="soon">From week 3</span>' : `<button class="start" data-act="start" data-id="${t.id}">Start</button>`}
    </li>`;
  };
  const all = templates(stg.idx), main = all.filter(t => t.id === 'gym' || t.id === 'home'), more = all.filter(t => !main.includes(t));

  return `
  <header class="hello">
    <p class="kicker">${longDate(today)}</p>
    <div class="hello-t"><h1>Week ${stg.week}</h1><span class="stage-pill">${h(stg.title)}</span></div>
    <p class="stage">${h(stg.text)}</p>
  </header>
  ${cycleStrip()}

  ${S.active ? `<button class="resume" data-act="go" data-v="session"><span>${h(S.active.title)} in progress</span><span class="resume-t" data-live="elapsed">${clock((Date.now() - S.active.startTime) / 1000)}</span></button>` : ''}

  ${recentSore ? `<section class="warn">
    <p><strong>Your back was ${lastBack.back === 'flare' ? 'flaring' : 'sore'} after ${h(lastBack.title.toLowerCase())} on ${shortDate(lastBack.date)}.</strong>
    Repeat that week's loads next time: no extra weight and no extra sets.${lastBack.back === 'flare' ? ' Numbness in the groin or saddle area, leg weakness, or bladder or bowel changes mean see a doctor.' : ''}</p>
    <button class="undo" data-act="backReset" data-id="${lastBack.id}">Change answer</button>
  </section>` : ''}

  <section class="glass">
    <div class="glass-head">
      <span class="glass-n">${done}</span>
      <span class="glass-of">of ${target} glute sets<br>this week</span>
    </div>
    <div class="ticks" role="img" aria-label="${done} of ${target} glute sets">${ticks}</div>
    <div class="week">${strip}</div>
  </section>

  <h2 class="sec">Start a session</h2>
  <ul class="tpls">${row(main[0])}
    <li class="tpl c-yoga"><div class="grow"><h3>Yoga</h3><p>Pick a time, length and focus.</p></div><button class="start" data-act="yoga">Start</button></li>
    ${main.slice(1).map(row).join('')}</ul>
  ${more.length ? `<details class="more-tpl"${ui.moreOpen ? ' open' : ''}><summary data-act="moreTpl">See more options</summary><ul class="tpls">${more.map(row).join('')}</ul></details>` : ''}

  <button class="past-link" data-act="go" data-v="past">Log a session you did on another day</button>

  <h2 class="sec">Log something else</h2>
  <div class="acts">${ACTIVITIES.map(a => `<button data-act="logOpen" data-v="${a.type}">${a.type}</button>`).join('')}</div>
  `;
}

const ADVICE = {
  hard: 'Good day for your gym day.',
  moderate: 'Train as planned.',
  easy: 'Keep it light: a home session or the short gym session, no new weights.',
  rest: 'Rest, stretch or walk today.',
};
function cycleStrip() {
  const c = opts.cycle(); if (!c) return '';
  const bits = [c.phaseName, c.levelName, c.sleep ? `slept ${c.sleep}` : ''].filter(Boolean);
  return `<section class="cyc lv-${c.level}">
    <p class="cyc-h">${bits.map(h).join('<i></i>')}</p>
    <p class="cyc-a">${h(c.uti ? 'You logged UTI symptoms. Keep it gentle today.' : ADVICE[c.level] || '')}</p>
  </section>`;
}

function exTarget(ex, sets) {
  const d = EX[ex.key]; if (!d) return `${sets} sets`;
  const [a, b] = d.range; const r = a === b ? `${a}` : `${a}–${b}`;
  return `${sets} ${sets === 1 ? 'set' : 'sets'} of ${r}${d.kind === 'time' ? ' seconds' : ''}${d.side ? ' per side' : ''}`;
}

function setRow(ex, si, t, ei) {
  const d = EX[ex.key] || { kind: 'load', inc: 2.5 };
  const wcell = d.kind === 'load' ? `
    <div class="step">
      <button data-act="step" data-ei="${ei}" data-si="${si}" data-f="w" data-d="-${d.inc || 2.5}" aria-label="Less weight">${svg('minus')}</button>
      <label><input data-in="w" data-ei="${ei}" data-si="${si}" inputmode="decimal" value="${h(t.w)}" placeholder="0" aria-label="Set ${si + 1} kg"><small>kg</small></label>
      <button data-act="step" data-ei="${ei}" data-si="${si}" data-f="w" data-d="${d.inc || 2.5}" aria-label="More weight">${svg('plus')}</button>
    </div>` : '';
  return `<div class="set${t.done ? ' done' : ''}${d.kind !== 'load' ? ' solo' : ''}">
    <span class="sn">${si + 1}</span>
    ${wcell}
    <div class="step">
      <button data-act="step" data-ei="${ei}" data-si="${si}" data-f="r" data-d="-1" aria-label="One less">${svg('minus')}</button>
      <label><input data-in="r" data-ei="${ei}" data-si="${si}" inputmode="numeric" value="${h(t.r)}" placeholder="0" aria-label="Set ${si + 1} ${unitOf(ex.key)}"><small>${unitOf(ex.key)}</small></label>
      <button data-act="step" data-ei="${ei}" data-si="${si}" data-f="r" data-d="1" aria-label="One more">${svg('plus')}</button>
    </div>
    <button class="tick" data-act="done" data-ei="${ei}" data-si="${si}" aria-pressed="${t.done}" aria-label="Set ${si + 1} done">${svg('check')}</button>
  </div>`;
}

const fmtSet = (key, t) => (EX[key]?.kind === 'load' || (!EX[key] && t.w)) && t.w !== '' && t.w != null ? `${num(t.w)}×${num(t.r)}` : `${num(t.r)}`;
const warmSecs = w => { const m = /(\d+)\s*min/.exec(w); return m ? +m[1] * 60 : 0; };
const warmLeft = wt => wt.target - (wt.acc + (wt.start ? (Date.now() - wt.start) / 1000 : 0));
const warmClock = wt => { const l = warmLeft(wt); return l >= 0 ? clock(l) : '+' + clock(-l); };

function warmPanel(s, tpl) {
  const wt = s.wt || (s.wt = { target: warmSecs(tpl.warmup.find(warmSecs) || '') || 0, acc: 0, start: null, done: false });
  const timed = tpl.warmup.findIndex(w => warmSecs(w));
  const running = !!wt.start, started = running || wt.acc > 0, over = warmLeft(wt) < 0;
  const list = tpl.warmup.map((w, i) => i === timed ? '' : `<li><button data-act="warm" data-i="${i}" aria-pressed="${s.warmDone.includes(i)}">${svg('check')}</button>${h(w)}</li>`).join('');
  return `<section class="panel wu">
    <div class="ex-head"><h2>Warm-up</h2></div>
    ${timed >= 0 ? `<div class="wt${running ? ' run' : ''}${over ? ' over' : ''}${wt.done ? ' fin' : ''}">
      <p class="wt-k">${h(tpl.warmup[timed].replace(/^\d+\s*minutes?\s*(on the |of )?/i, '').replace(/^./, c => c.toUpperCase()))}</p>
      <div class="wt-clock" data-live="warm">${wt.done ? clock(wt.min * 60) : warmClock(wt)}</div>
      ${wt.done ? `<p class="wt-done">${svg('check')} Done, ${wt.min} min</p>` : `
      <div class="wt-btns">
        <button data-act="wAdj" data-d="-60" aria-label="One minute less">−1 min</button>
        <button class="wt-go" data-act="${running ? 'wPause' : 'wStart'}">${running ? 'Pause' : started ? 'Resume' : 'Start'}</button>
        <button data-act="wAdj" data-d="60" aria-label="One minute more">+1 min</button>
      </div>`}
    </div>` : ''}
    ${list ? `<ul class="wu-list">${list}</ul>` : ''}
    <div class="wu-foot">
      ${wt.done || s.warmSkipped ? `<button class="wt-next" data-act="ex" data-i="0">Start exercises ${svg('right')}</button>`
        : `<button class="wt-next" data-act="wDone">${started ? 'Done' : 'Done, I warmed up'}</button><button class="wt-skip" data-act="wSkip">Skip warm-up</button>`}
    </div>
  </section>`;
}

function exPanel(s, ex, ei, editing) {
  const d = EX[ex.key];
  const id = st.exId(ex), last = st.lastSets(S, id, s.id);
  const hint = d ? st.progressHint(S, ex.key, s.id) : null;
  const lastPills = last ? last.sets.map(t => `<b>${h(fmtSet(ex.key, t))}</b>`).join('') : '';
  const nowPills = ex.sets.map((t, i) => {
    if (!t.done) { const r = recFor(id, i, s.id); return `<b class="todo">${r ? h(fmtSet(ex.key, r)) : '–'}</b>`; }
    const p = last?.sets[i] || last?.sets.at(-1), wv = num(t.w) || 0, rv = num(t.r) || 0, pw = num(p?.w) || 0, pr = num(p?.r) || 0;
    const cls = !p ? '' : (wv > pw || (wv === pw && rv > pr)) ? 'up' : (wv < pw || (wv === pw && rv < pr)) ? 'down' : 'same';
    return `<b class="${cls}">${h(fmtSet(ex.key, t))}</b>`;
  }).join('');
  const [a, b] = d?.range || [];
  return `<section class="panel">
    <div class="ex-head"><h2>${h(st.exName(ex))}</h2>
      <div class="ex-meta"><span>${ex.sets.length} ${ex.sets.length === 1 ? 'set' : 'sets'}</span>${d ? `<span>${a === b ? a : `${a}–${b}`} ${d.kind === 'time' ? 'sec' : 'reps'}${d.side ? ' per side' : ''}</span>` : ''}${d?.glute ? '<span class="gl">Glutes</span>' : ''}</div>
    </div>
    ${d?.cue ? `<p class="cue">${h(d.cue)}</p>` : ''}
    ${last ? `<div class="cmp" style="--n:${Math.max(last.sets.length, ex.sets.length)}">
      <div class="cmp-r"><span class="cmp-k">Last time<small>${shortDate(last.date)}</small></span><div class="cmp-v">${lastPills}</div></div>
      <div class="cmp-r now"><span class="cmp-k">For today${hint?.type === 'up' ? `<small>+${d.inc} kg</small>` : hint?.type === 'hold' ? '<small>+1 rep</small>' : ''}</span><div class="cmp-v">${nowPills}</div></div>
      ${hint?.type === 'harder' ? `<div class="cmp-tip harder"><p>${h(hint.text)}</p></div>` : ''}
      ${hint?.weight && ex.sets.some(t => !t.done && num(t.w) !== hint.weight) ? `<div class="cmp-tip up"><p>Time to go up to ${hint.weight} kg.</p><button data-act="useW" data-ei="${ei}" data-w="${hint.weight}">Use ${hint.weight} kg</button></div>` : ''}
      ${last.note ? `<p class="cmp-note">${svg('note')} ${h(last.note)}</p>` : ''}
    </div>` : ''}
    <div class="sets">${ex.sets.map((t, si) => setRow(ex, si, t, ei)).join('')}</div>
    <div class="set-actions">
      ${editing ? `<button data-act="tickAll" data-ei="${ei}">Tick all sets</button>` : ''}
      <button data-act="addSet" data-ei="${ei}">Add a set</button>
      <button data-act="rmSet" data-ei="${ei}"${ex.sets.length <= 1 ? ' disabled' : ''}>Remove last set</button>
      <button data-act="moveEx" data-ei="${ei}" data-d="-1"${ei === 0 ? ' disabled' : ''}>Move earlier</button>
      <button data-act="moveEx" data-ei="${ei}" data-d="1"${ei >= s.exercises.length - 1 ? ' disabled' : ''}>Move later</button>
      <button data-act="rmEx" data-ei="${ei}" class="quiet">Remove exercise</button>
    </div>
    <details class="exnote"${ex.note ? ' open' : ''}><summary>${svg('note')} Note for this exercise</summary>
      <textarea data-in="exNote" data-ei="${ei}" rows="2" placeholder="Seat height, how it felt, what to try next time">${h(ex.note || '')}</textarea></details>
  </section>`;
}

function finishPanel(s, tpl, editing) {
  const mine = [...new Map([...S.sessions, s].flatMap(x => x.exercises || []).filter(e => e.key === 'custom' && e.name).map(e => [e.name.trim().toLowerCase(), e.name.trim()])).values()].sort();
  const addOpts = (mine.length ? `<optgroup label="Added before">${mine.map(n => `<option value="custom:${h(n)}">${h(n)}</option>`).join('')}</optgroup><optgroup label="From the plan">` : '')
    + Object.entries(EX).map(([k, v]) => `<option value="${k}">${h(v.name)}</option>`).join('') + (mine.length ? '</optgroup>' : '');
  const doneN = s.exercises.reduce((n, e) => n + e.sets.filter(t => t.done).length, 0);
  return `<section class="panel fin">
    <div class="ex-head"><h2>${editing ? 'Save' : 'Finish'}</h2><div class="ex-meta"><span>${doneN} ${doneN === 1 ? 'set' : 'sets'} ticked</span></div></div>
    ${tpl?.finish && !editing ? `<p class="cue"><strong>To finish:</strong> ${h(tpl.finish.join('. '))}.</p>` : ''}
    <label class="add"><span>Add an exercise</span>
      <select data-act-change="addEx"><option value="">Choose…</option>${addOpts}<option value="custom">Something else…</option></select>
    </label>
    <h3>How it went</h3>
    <div class="tags">${TAGS.map(t => `<button data-act="tag" data-v="${h(t)}" aria-pressed="${s.tags.includes(t)}">${h(t)}</button>`).join('')}</div>
    <textarea data-in="notes" rows="3" placeholder="Anything to remember for next time">${h(s.notes)}</textarea>
    <div class="final">
      ${editing
        ? `<button class="primary" data-act="saveEdit">${s.isNew ? 'Save session' : 'Save changes'}</button><button data-act="cancelEdit">Cancel</button>`
        : `<button class="primary" data-act="finish">Finish workout</button><button data-act="discard">Discard</button>`}
    </div>
  </section>`;
}

function viewSession() {
  const editing = !!ui.editing;
  const s = editing ? ui.editing : S.active;
  if (!s) { ui.view = 'today'; return viewToday(); }
  const tpl = tplById(s.template);
  const hasWarm = !editing && !!tpl?.warmup?.length, n = s.exercises.length;
  ui.exIdx = Math.max(hasWarm ? -1 : 0, Math.min(ui.exIdx, n));
  const ei = ui.exIdx;
  const total = s.exercises.reduce((a, e) => a + e.sets.length, 0);
  const doneN = s.exercises.reduce((a, e) => a + e.sets.filter(t => t.done).length, 0);
  const warmOk = s.wt?.done || s.warmSkipped || (tpl?.warmup && s.warmDone.length >= tpl.warmup.length);
  const chips = (hasWarm ? `<button class="chip wchip${ei === -1 ? ' on' : ''}${warmOk ? ' all' : ''}" data-act="ex" data-i="-1">Warm-up${s.wt?.done ? `<span>${s.wt.min} min</span>` : s.warmSkipped ? '<span>skipped</span>' : ''}</button>` : '')
    + s.exercises.map((e, i) => {
      const dn = e.sets.filter(t => t.done).length, all = dn === e.sets.length && dn > 0;
      return `<button class="chip${i === ei ? ' on' : ''}${all ? ' all' : ''}" data-act="ex" data-i="${i}">${h(st.exName(e))}<span>${dn}/${e.sets.length}</span></button>`;
    }).join('')
    + `<button class="chip fchip${ei === n ? ' on' : ''}" data-act="ex" data-i="${n}">${editing ? 'Save' : 'Finish'}</button>`;
  const label = i => i === -1 ? 'Warm-up' : i === n ? (editing ? 'Save' : 'Finish') : h(st.exName(s.exercises[i]));
  const pager = ei === -1 ? '' : `<div class="pager">
      <button data-act="ex" data-i="${ei - 1}"${ei <= (hasWarm ? -1 : 0) ? ' disabled' : ''}>${svg('left')}<span>${ei > (hasWarm ? -1 : 0) ? label(ei - 1) : ''}</span></button>
      <button data-act="ex" data-i="${ei + 1}"${ei >= n ? ' disabled' : ''}><span>${ei < n ? label(ei + 1) : ''}</span>${svg('right')}</button>
    </div>`;
  const body = ei === -1 ? warmPanel(s, tpl) : ei === n ? finishPanel(s, tpl, editing) : exPanel(s, s.exercises[ei], ei, editing);
  return `
  <header class="sess c-${colorOf(s)}">
    <button class="back" data-act="go" data-v="${editing ? (s.isNew ? 'past' : 'history') : 'today'}">${svg('left')}<span>Workouts</span></button>
    <div class="sess-top">
      <div class="sess-t"><h1>${h(s.title)}</h1>${editing ? `<span class="sess-k">${s.isNew ? `Logging ${shortDate(s.date)}` : 'Editing'}</span>` : '<i class="pulse" role="img" aria-label="In progress"></i>'}</div>
      ${editing ? '' : `<div class="timer" data-live="elapsed">${clock((Date.now() - s.startTime) / 1000)}</div>`}
    </div>
    <div class="bar"><i style="width:${total ? (doneN / total) * 100 : 0}%"></i></div>
    <nav class="chips">${chips}</nav>
  </header>
  ${editing ? `<div class="edit-meta">
      <label>Date<input type="date" data-in="date" value="${h(s.date)}"></label>
      <label>Minutes<input inputmode="numeric" data-in="duration" value="${h(s.duration || '')}"></label>
    </div>` : ''}
  ${n === 0 && ei !== n ? '<p class="empty">No exercises yet. Add one on the Finish page.</p>' : ''}
  ${body}
  ${pager}`;
}

function activityCard(s) {
  return `<article class="card c-forest">
    <button class="card-h" data-act="editLog" data-id="${s.id}">
      <div class="grow"><h3>${h(s.title)}</h3>
      <p>${shortDate(s.date)}${s.duration ? `, ${s.duration} min` : ''}${s.notes ? `. ${h(s.notes)}` : ''}</p></div>
      <span class="quiet edit-l">Edit</span>
    </button>
  </article>`;
}

function sessionCard(s) {
  if (s.template === 'activity') return activityCard(s);
  const open = ui.openCard === s.id;
  const sets = s.exercises.reduce((n, e) => n + e.sets.filter(t => t.done).length, 0);
  const back = s.back ? { fine: 'Back fine next morning', sore: 'Back a bit sore next morning', flare: 'Back flare next morning' }[s.back] : '';
  return `<article class="card c-${colorOf(s)}${open ? ' open' : ''}">
    <button class="card-h" data-act="card" data-id="${s.id}">
      <div class="grow"><h3>${h(s.title)}</h3>
      <p>${shortDate(s.date)}${s.duration ? `, ${s.duration} min` : ''}, ${sets} ${sets === 1 ? 'set' : 'sets'}</p></div>
      ${(s.tags || []).length ? `<div class="mini-tags">${s.tags.map(t => `<span>${h(t)}</span>`).join('')}</div>` : ''}
    </button>
    ${open ? `<div class="card-b">
      ${back ? `<p class="backline ${s.back}">${back}</p>` : ''}
      ${s.wt?.done ? `<p class="note">Warm-up: ${s.wt.min} min</p>` : ''}
      ${s.notes ? `<p class="note">${h(s.notes)}</p>` : ''}
      <table>${s.exercises.filter(e => e.sets.some(t => t.done)).map(e => `<tr><th>${h(st.exName(e))}${e.note ? `<small class="exn">${h(e.note)}</small>` : ''}</th><td>${e.sets.filter(t => t.done).map(t => `<span class="${t.done ? '' : 'skip'}">${EX[e.key]?.kind === 'load' || (!EX[e.key] && t.w) ? `${h(t.w || '–')}×${h(t.r || '–')}` : h(t.r || '–')}</span>`).join('')}</td></tr>`).join('')}</table>
      <div class="card-a"><button data-act="edit" data-id="${s.id}">Edit</button><button data-act="del" data-id="${s.id}" class="quiet">Delete</button></div>
    </div>` : ''}
  </article>`;
}

function viewHistory() {
  const now = new Date();
  const m = ui.histMonth || { y: now.getFullYear(), m: now.getMonth() };
  ui.histMonth = m;
  const first = new Date(m.y, m.m, 1), days = new Date(m.y, m.m + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const by = {}; S.sessions.filter(s => s.completed).forEach(s => (by[s.date] ??= []).push(s));
  let cells = '';
  for (let i = 0; i < lead; i++) cells += '<span></span>';
  for (let d = 1; d <= days; d++) {
    const ds = st.iso(new Date(m.y, m.m, d)); const list = by[ds] || [];
    cells += `<button class="day${list.length ? ' has' : ''}${ds === st.iso() ? ' now' : ''}${ui.histDay === ds ? ' sel' : ''}" data-act="day" data-v="${ds}"${list.length ? '' : ' disabled'}>
      <span>${d}</span><div class="dots">${list.map(s => `<b class="c-${colorOf(s)}"></b>`).join('')}</div></button>`;
  }
  const sorted = [...S.sessions].filter(s => s.completed).sort((a, b) => b.date.localeCompare(a.date) || (b.startTime || 0) - (a.startTime || 0));
  const shown = ui.histDay ? sorted.filter(s => s.date === ui.histDay) : sorted.slice(0, 40);
  return `
  <header class="page"><h1>History</h1></header>
  <section class="cal">
    <div class="cal-h">
      <button data-act="month" data-d="-1" aria-label="Previous month">${svg('left')}</button>
      <h2>${MONTHS[m.m]} ${m.y}</h2>
      <button data-act="month" data-d="1" aria-label="Next month">${svg('right')}</button>
    </div>
    <div class="grid">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<em>${x}</em>`).join('')}${cells}</div>
    <div class="legend"><span><b class="c-crimson"></b>Gym day</span><span><b class="c-olive"></b>Home</span><span><b class="c-berry"></b>Second hip thrust day</span><span><b class="c-forest"></b>Pole and other</span></div>
  </section>
  ${ui.histDay ? `<p class="filter">Showing ${shortDate(ui.histDay)}. <button data-act="day" data-v="">Show all</button></p>` : ''}
  <div class="cards">${shown.length ? shown.map(sessionCard).join('') : '<p class="empty">Finished sessions show up here. Start one from Today.</p>'}</div>`;
}

function viewLog() {
  const l = ui.log; if (!l) { ui.view = 'today'; return viewToday(); }
  return `
  <header class="page"><p class="kicker">${l.id ? 'Edit' : 'Log'}</p><h1>${h(l.title)}</h1></header>
  <div class="acts pick">${ACTIVITIES.map(a => `<button data-act="logType" data-v="${a.type}" aria-pressed="${l.title === a.type}">${a.type}</button>`).join('')}</div>
  <section class="opts">
    <div class="opt"><div class="grow"><h3>Minutes</h3></div>
      <div class="step sm"><button data-act="logMin" data-d="-5" aria-label="5 minutes less">${svg('minus')}</button><output>${l.duration}</output><button data-act="logMin" data-d="5" aria-label="5 minutes more">${svg('plus')}</button></div></div>
    <div class="opt"><div class="grow"><h3>Day</h3></div><input type="date" data-in="logDate" value="${h(l.date)}"></div>
  </section>
  <textarea data-in="logNotes" rows="3" placeholder="${l.title === 'Pole' ? 'Moves you worked on, how your grip felt' : 'Anything worth remembering'}">${h(l.notes)}</textarea>
  <div class="final">
    <button class="primary" data-act="logSave">${l.id ? 'Save changes' : 'Save'}</button>
    <button data-act="logCancel">Cancel</button>
  </div>
  ${l.id ? '<button class="del-l quiet" data-act="logDel">Delete this entry</button>' : ''}`;
}

function viewPast() {
  ui.pastDate ??= st.iso(new Date(Date.now() - 864e5));
  const rows = templates(stage().idx).map(t => `<li class="tpl c-${t.color}">
      <div class="grow"><h3>${h(t.title)}</h3><p>${h(t.where)}</p></div>
      <button class="start" data-act="pastStart" data-id="${t.id}">Log</button></li>`).join('');
  return `
  <header class="page"><p class="kicker">Backlog</p><h1>Log a past session</h1></header>
  <section class="opts"><div class="opt"><div class="grow"><h3>Day</h3><p>When you did it.</p></div>
    <input type="date" data-in="pastDate" value="${h(ui.pastDate)}" max="${st.iso()}"></div></section>
  <p class="help">Pick the session, then fill in your weights and reps and tick the sets you did. Pole, stretching and the rest have their own day picker under "Log something else" on Today.</p>
  <ul class="tpls">${row(main[0])}
    <li class="tpl c-yoga"><div class="grow"><h3>Yoga</h3><p>Pick a time, length and focus.</p></div><button class="start" data-act="yoga">Start</button></li>
    ${main.slice(1).map(row).join('')}</ul>
  ${more.length ? `<details class="more-tpl"${ui.moreOpen ? ' open' : ''}><summary data-act="moreTpl">See more options</summary><ul class="tpls">${more.map(row).join('')}</ul></details>` : ''}`;
}

function viewSettings() {
  const s = S.settings;
  return `
  <header class="page"><h1>Settings</h1></header>
  <section class="opts">
    <div class="opt"><div class="grow"><h3>Rest between sets</h3><p>Starts when you tick a set.</p></div>
      <div class="step sm"><button data-act="setting" data-k="rest" data-d="-15" aria-label="Shorter">${svg('minus')}</button><output>${clock(s.rest)}</output><button data-act="setting" data-k="rest" data-d="15" aria-label="Longer">${svg('plus')}</button></div></div>
    <div class="opt"><div class="grow"><h3>Lock-screen rest timer</h3><p>Starts the iPhone Clock timer when you tick a set, so the countdown shows on your lock screen and rings at the end.</p></div>
      <button class="tgl ${s.lockTimer ? 'on' : ''}" data-act="lockTimer" aria-pressed="${!!s.lockTimer}"><i></i></button></div>
    ${s.lockTimer ? `<div class="lock-setup"><b>One-time setup in Shortcuts</b><ol>
      <li>Open <b>Shortcuts</b>, tap <b>+</b> and name it exactly <code>Rest Timer</code>.</li>
      <li>Add the <b>Start Timer</b> action.</li>
      <li>Tap the time, choose <b>Shortcut Input</b>, and set the unit to <b>seconds</b>. If it asks what input to receive, pick <b>Text</b>.</li>
      <li>Done. Tap <b>Test</b> below — a ${clock(s.rest)} timer should appear on your lock screen.</li></ol>
      <button data-act="lockTest">Test</button>
      <p>After each set, Shortcuts opens for a second to start the timer — tap <b>◀ Cycle</b> in the top-left corner to come back. −15 / +15 / Skip only change the in-app timer, not the Clock one.</p></div>` : ''}
    <div class="opt"><div class="grow"><h3>Weekly glute sets</h3><p>Your target for the week.</p></div>
      <div class="step sm"><button data-act="setting" data-k="gluteTarget" data-d="-1" aria-label="Fewer">${svg('minus')}</button><output>${s.gluteTarget}</output><button data-act="setting" data-k="gluteTarget" data-d="1" aria-label="More">${svg('plus')}</button></div></div>
    <div class="opt"><div class="grow"><h3>Plan started</h3><p>Sets the week number and what unlocks when.</p></div>
      <input type="date" data-in="planStart" value="${h(s.planStart)}"></div>
  </section>
  <h2 class="sec">Your data</h2>
  <p class="help">Workouts are included in Cycle's backup. Use these to move data from the old Hourglass app.</p>
  <div class="btns">
    <button data-act="exportCSV">Export CSV</button>
    <button data-act="importCSV">Import CSV</button>
    <button data-act="backup">Save workouts backup</button>
    <button data-act="restore">Restore Hourglass backup</button>
  </div>
`;
}

function nav() {
  const items = [['today', 'Today'], ['session', 'Session'], ['history', 'History'], ['settings', 'Settings']];
  return `<nav class="subnav">${items.map(([v, l]) => {
    const dis = v === 'session' && !S.active && !ui.editing;
    return `<button class="${ui.view === v || (v === 'today' && (ui.view === 'past' || (ui.view === 'log' && ui.logFrom === 'today'))) || (v === 'history' && ui.view === 'log' && ui.logFrom === 'history') ? 'on' : ''}" data-act="go" data-v="${v}"${dis ? ' disabled' : ''}>${l}${v === 'session' && S.active ? '<b class="live"></b>' : ''}</button>`;
  }).join('')}</nav>`;
}

function restBar() {
  const s = S.active; if (!s?.restEnd || ui.view !== 'session' || ui.editing) return '';
  const left = (s.restEnd - Date.now()) / 1000;
  if (left <= 0) return '';
  return `<div class="rest" role="timer">
    <div><small>Rest</small><span data-live="rest">${clock(left)}</span></div>
    <button data-act="rest" data-d="-15">−15</button><button data-act="rest" data-d="15">+15</button><button data-act="rest" data-d="skip">Skip</button>
  </div>`;
}

// ── render ───────────────────────────────────────────────────────────────────
function render(keepScroll = true) {
  if (!host?.isConnected) return;
  const y = window.scrollY;
  const v = { today: viewToday, session: viewSession, history: viewHistory, settings: viewSettings, log: viewLog, past: viewPast }[ui.view] || viewToday;
  $view.innerHTML = (ui.view === 'session' ? '' : nav()) + v();
  $view.dataset.view = ui.view;
  $rest.innerHTML = restBar();
  $wrap.classList.toggle('resting', !!$rest.innerHTML);
  if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  const chip = $view.querySelector('.chip.on'); chip?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
function go(v) { ui.view = v; render(false); }
function toast(msg) { if (!$toast) return; $toast.textContent = msg; $toast.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => $toast.classList.remove('show'), 2400); }

// ── sound + screen ───────────────────────────────────────────────────────────
let actx;
function beep() {
  try {
    actx ??= new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.28].forEach(t => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(0.0001, actx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.25, actx.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t + 0.22);
      o.start(actx.currentTime + t); o.stop(actx.currentTime + t + 0.25); });
    navigator.vibrate?.([200, 100, 200]);
  } catch {}
}
let lock;
async function keepAwake(on) { try { if (on && !lock && 'wakeLock' in navigator) lock = await navigator.wakeLock.request('screen'); if (!on && lock) { await lock.release(); lock = null; } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { lock = null; if (S.active) keepAwake(true); tick(); } });

// Lock-screen timer: hands the countdown to the iPhone Clock app via a Shortcut,
// which shows it on the lock screen / Dynamic Island and rings when it ends.
function startLockTimer() { location.href = `shortcuts://run-shortcut?name=${encodeURIComponent('Rest Timer')}&input=text&text=${S.settings.rest}`; }

// ── live timers ──────────────────────────────────────────────────────────────
let restWasOn = false;
function tick() {
  if (S.active) {
    const el = (Date.now() - S.active.startTime) / 1000;
    const wt = S.active.wt;
    if (wt?.start && !wt.done) {
      root?.querySelectorAll('[data-live="warm"]').forEach(n => { n.textContent = warmClock(wt); n.closest('.wt')?.classList.toggle('over', warmLeft(wt) < 0); });
      if (warmLeft(wt) <= 0 && !wt.beeped) { wt.beeped = true; persist(); beep(); toast('Warm-up time is up'); }
    }
    root?.querySelectorAll('[data-live="elapsed"]').forEach(n => n.textContent = clock(el));
    if (S.active.restEnd) {
      const left = (S.active.restEnd - Date.now()) / 1000;
      const r = root?.querySelector('[data-live="rest"]');
      if (left > 0) { restWasOn = true; if (r) r.textContent = clock(left); else if (host?.isConnected && ui.view === 'session' && !ui.editing) { $rest.innerHTML = restBar(); $wrap.classList.add('resting'); } }
      else { S.active.restEnd = null; persist(); if ($rest) { $rest.innerHTML = ''; $wrap.classList.remove('resting'); } if (restWasOn) beep(); restWasOn = false; }
    }
  }
}
setInterval(tick, 500);

// ── actions ──────────────────────────────────────────────────────────────────
const cur = () => ui.editing || S.active;
function changed() { if (!ui.editing) persist(); }

const actions = {
  go: b => { if (b.dataset.v === 'session' && !S.active && !ui.editing) return; go(b.dataset.v); },
  start: b => {
    if (S.active && !confirm(`You have ${S.active.title} in progress. Discard it and start a new session?`)) return;
    const tpl = tplById(b.dataset.id); S.active = buildSession(tpl);
    const c = opts.cycle(); if (c?.bleeding) S.active.tags.push('Period'); if (c?.shortSleep) S.active.tags.push('Bad sleep');
    ui.exIdx = tpl.warmup?.length ? -1 : 0; ui.editing = null; persist(); keepAwake(true); go('session');
  },
  yoga: () => opts.openYoga?.(),
  moreTpl: () => { ui.moreOpen = !ui.moreOpen; },
  back: b => { const s = S.sessions.find(x => x.id === b.dataset.id); if (s) { s.back = b.dataset.v; persist(); toast(b.dataset.v === 'fine' ? 'Noted. Carry on as planned.' : 'Noted. Repeat those loads next time.'); render(); } },
  backReset: b => { const s = S.sessions.find(x => x.id === b.dataset.id); if (s) { s.back = null; persist(); render(); } },
  ex: b => { const i = +b.dataset.i; const s = cur(); const lo = !ui.editing && tplById(s.template)?.warmup?.length ? -1 : 0; if (i < lo || i > s.exercises.length) return; ui.exIdx = i; render(false); },
  wStart: () => { const wt = S.active.wt; wt.start = Date.now(); persist(); try { actx ??= new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch {} render(); },
  wPause: () => { const wt = S.active.wt; if (wt.start) { wt.acc += (Date.now() - wt.start) / 1000; wt.start = null; } persist(); render(); },
  wAdj: b => { const wt = S.active.wt; wt.target = Math.max(60, wt.target + +b.dataset.d); if (warmLeft(wt) > 0) wt.beeped = false; persist(); render(); },
  wDone: () => { const s = S.active, wt = s.wt, tpl = tplById(s.template);
    const el = wt.acc + (wt.start ? (Date.now() - wt.start) / 1000 : 0);
    wt.min = Math.max(1, Math.round((el > 30 ? el : wt.target) / 60)); wt.start = null; wt.done = true;
    s.warmDone = tpl.warmup.map((_, i) => i); s.warmSkipped = false; persist(); toast(`Warm-up done, ${wt.min} min`); ui.exIdx = 0; render(false); },
  wSkip: () => { const s = S.active; s.warmSkipped = true; if (s.wt) s.wt.start = null; persist(); ui.exIdx = 0; render(false); },
  warm: b => { const s = S.active, i = +b.dataset.i; s.warmDone = s.warmDone.includes(i) ? s.warmDone.filter(x => x !== i) : [...s.warmDone, i]; persist(); render(); },
  step: b => {
    const s = cur(), t = s.exercises[+b.dataset.ei].sets[+b.dataset.si], f = b.dataset.f, dlt = parseFloat(b.dataset.d);
    const base = num(t[f]) === '' ? 0 : num(t[f]);
    t[f] = Math.max(0, Math.round((base + dlt) * 10) / 10);
    // fill later unticked sets with the same value
    s.exercises[+b.dataset.ei].sets.forEach((x, j) => { if (j > +b.dataset.si && !x.done) x[f] = t[f]; });
    changed(); render();
  },
  done: b => {
    const s = cur(), t = s.exercises[+b.dataset.ei].sets[+b.dataset.si]; t.done = !t.done;
    if (t.done && !ui.editing) { S.active.restEnd = Date.now() + S.settings.rest * 1000; restWasOn = true; try { actx ??= new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch {} }
    if (t.done && !ui.editing && S.settings.lockTimer) { changed(); render(); return startLockTimer(); }
    if (!t.done && !ui.editing) S.active.restEnd = null;
    changed(); render();
  },
  useW: b => { const s = cur(); s.exercises[+b.dataset.ei].sets.forEach(t => { if (!t.done) { t.w = +b.dataset.w; t.r = EX[s.exercises[+b.dataset.ei].key].range[0]; } }); changed(); render(); },
  addSet: b => { const e = cur().exercises[+b.dataset.ei], l = e.sets[e.sets.length - 1] || { w: '', r: '' }; e.sets.push({ w: l.w, r: l.r, done: false }); changed(); render(); },
  rmSet: b => { const e = cur().exercises[+b.dataset.ei]; if (e.sets.length > 1) { e.sets.pop(); changed(); render(); } },
  rmEx: b => { const s = cur(); if (!confirm(`Remove ${st.exName(s.exercises[+b.dataset.ei])} from this session?`)) return; s.exercises.splice(+b.dataset.ei, 1); ui.exIdx = Math.max(0, ui.exIdx - 1); changed(); render(); },
  tag: b => { const s = cur(), v = b.dataset.v; s.tags = s.tags.includes(v) ? s.tags.filter(x => x !== v) : [...s.tags, v]; changed(); b.setAttribute('aria-pressed', s.tags.includes(v)); },
  rest: b => { if (!S.active?.restEnd) return; if (b.dataset.d === 'skip') { S.active.restEnd = null; restWasOn = false; } else S.active.restEnd += +b.dataset.d * 1000; persist(); $rest.innerHTML = restBar(); $wrap.classList.toggle('resting', !!$rest.innerHTML); tick(); },
  finish: () => {
    const s = S.active; const n = s.exercises.reduce((a, e) => a + e.sets.filter(t => t.done).length, 0);
    if (!n && !confirm('No sets are ticked. Finish anyway?')) return;
    s.completed = true; s.duration = Math.round((Date.now() - s.startTime) / 6e4); delete s.restEnd; if (s.wt) { s.wt.start = null; if (!s.wt.done) delete s.wt; }
    S.sessions.push(s); S.active = null; persist(); keepAwake(false);
    ui.openCard = s.id; ui.histDay = null; ui.histMonth = null; toast('Workout saved'); go('history');
  },
  discard: () => { if (!confirm('Discard this session? Nothing from it will be saved.')) return; S.active = null; persist(); keepAwake(false); go('today'); },
  moveEx: b => { const s = cur(), i = +b.dataset.ei, j = i + +b.dataset.d; if (j < 0 || j >= s.exercises.length) return;
    [s.exercises[i], s.exercises[j]] = [s.exercises[j], s.exercises[i]]; ui.exIdx = j; changed(); render(); },
  logOpen: b => { const a = ACTIVITIES.find(x => x.type === b.dataset.v); ui.log = { title: a.type, duration: a.minutes, date: st.iso(), notes: '' }; ui.logFrom = 'today'; go('log'); },
  logType: b => { const a = ACTIVITIES.find(x => x.type === b.dataset.v); const l = ui.log; if (!l.id && l.duration === (ACTIVITIES.find(x => x.type === l.title)?.minutes)) l.duration = a.minutes; l.title = a.type; render(); },
  logMin: b => { ui.log.duration = Math.max(5, Math.min(600, ui.log.duration + +b.dataset.d)); render(); },
  logSave: () => {
    const l = ui.log;
    if (l.id) { const i = S.sessions.findIndex(x => x.id === l.id); S.sessions[i] = { ...S.sessions[i], ...l }; }
    else S.sessions.push({ id: st.uid(), template: 'activity', startTime: Date.now(), exercises: [], tags: [], completed: true, back: null, ...l });
    persist(); ui.log = null; toast(`${l.title} saved`); go(ui.logFrom);
  },
  logCancel: () => { ui.log = null; go(ui.logFrom); },
  logDel: () => { const l = ui.log; if (!confirm(`Delete ${l.title} on ${shortDate(l.date)}?`)) return; S.sessions = S.sessions.filter(x => x.id !== l.id); persist(); ui.log = null; go(ui.logFrom); },
  editLog: b => { const s = S.sessions.find(x => x.id === b.dataset.id); ui.log = { id: s.id, title: s.title, duration: s.duration || 0, date: s.date, notes: s.notes || '' }; ui.logFrom = 'history'; go('log'); },
  card: b => { ui.openCard = ui.openCard === b.dataset.id ? null : b.dataset.id; render(); },
  edit: b => { ui.editing = structuredClone(S.sessions.find(x => x.id === b.dataset.id)); ui.exIdx = 0; go('session'); },
  saveEdit: () => {
    const e = ui.editing, isNew = e.isNew; delete e.isNew;
    if (isNew) S.sessions.push(e); else { const i = S.sessions.findIndex(x => x.id === e.id); S.sessions[i] = e; }
    ui.openCard = e.id; ui.histDay = null; ui.histMonth = null; ui.editing = null; persist(); toast(isNew ? 'Session saved' : 'Changes saved'); go('history');
  },
  cancelEdit: () => { const wasNew = ui.editing?.isNew; ui.editing = null; go(wasNew ? 'past' : 'history'); },
  pastStart: b => {
    if (!ui.pastDate) return;
    const s = buildSession(tplById(b.dataset.id));
    Object.assign(s, { date: ui.pastDate, startTime: new Date(ui.pastDate + 'T12:00:00').getTime(), completed: true, isNew: true, duration: 0 });
    delete s.restEnd; ui.editing = s; ui.exIdx = 0; go('session');
  },
  tickAll: b => { cur().exercises[+b.dataset.ei].sets.forEach(t => t.done = true); render(); },
  del: b => { const s = S.sessions.find(x => x.id === b.dataset.id); if (!confirm(`Delete ${s.title} on ${shortDate(s.date)}?`)) return; S.sessions = S.sessions.filter(x => x !== s); persist(); render(); },
  month: b => { const m = ui.histMonth; let mm = m.m + +b.dataset.d, y = m.y; if (mm < 0) { mm = 11; y--; } if (mm > 11) { mm = 0; y++; } ui.histMonth = { y, m: mm }; ui.histDay = null; render(); },
  day: b => { ui.histDay = b.dataset.v || null; render(); },
  lockTimer: () => { S.settings.lockTimer = !S.settings.lockTimer; persist(); render(); },
  lockTest: () => startLockTimer(),
  setting: b => { const k = b.dataset.k, lim = { rest: [30, 300], gluteTarget: [4, 40] }[k]; S.settings[k] = Math.min(lim[1], Math.max(lim[0], S.settings[k] + +b.dataset.d)); persist(); render(); },
  exportCSV: () => st.download(`workouts-${st.iso()}.csv`, st.toCSV(S.sessions.filter(s => s.completed)), 'text/csv'),
  backup: () => st.download(`workout-backup-${st.iso()}.json`, JSON.stringify(S, null, 1), 'application/json'),
  importCSV: () => pickFile('csv'),
  restore: () => pickFile('json'),
};

function pickFile(kind) {
  const f = root.getElementById('file'); f.value = '';
  f.onchange = async () => {
    const file = f.files[0]; if (!file) return; const text = await file.text();
    try {
      if (kind === 'json') {
        const data = JSON.parse(text); if (!Array.isArray(data.sessions)) throw 0;
        if (!confirm(`Replace everything on this phone with the backup (${data.sessions.length} sessions)?`)) return;
        S = { ...st.load(), ...data }; S.active = null; persist(); toast('Backup restored');
      } else {
        const got = st.fromCSV(text); const have = new Set(S.sessions.map(s => s.date + '__' + s.title));
        const fresh = got.filter(s => !have.has(s.date + '__' + s.title)); S.sessions.push(...fresh); persist();
        toast(`Imported ${fresh.length} session${fresh.length === 1 ? '' : 's'}`);
      }
      render();
    } catch { toast(kind === 'json' ? "That file isn't a Workout backup." : "That CSV couldn't be read. Export one from this app or the old tracker."); }
  };
  f.click();
}

function listen() {
root.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  actions[b.dataset.act]?.(b);
});
root.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.actChange === 'addEx') {
    const s = cur(); let key = t.value; if (!key) return;
    let entry;
    if (key === 'custom') { const name = prompt('Exercise name'); if (!name) { t.value = ''; return; } entry = { key: 'custom', name: name.trim(), sets: [{ w: '', r: '', done: false }] }; }
    else if (key.startsWith('custom:')) { const name = key.slice(7); const last = st.lastSets(S, 'custom:' + name.toLowerCase()); const n = Math.max(1, last?.sets.length || 3);
      entry = { key: 'custom', name, sets: Array.from({ length: n }, (_, i) => { const p = last?.sets[i] || last?.sets.at(-1); return { w: p?.w ?? '', r: p?.r ?? '', done: false }; }) }; }
    else { entry = { key, sets: Array.from({ length: 3 }, (_, i) => { const p = recFor(key, i); return { w: p?.w ?? '', r: p?.r ?? '', done: false }; }) }; }
    s.exercises.push(entry); ui.exIdx = s.exercises.length - 1; changed(); render(false);
  }
  if (t.dataset.in === 'planStart' && t.value) { S.settings.planStart = t.value; persist(); render(); }
  if (t.dataset.in === 'date' && t.value && ui.editing) ui.editing.date = t.value;
  if (t.dataset.in === 'logDate' && t.value && ui.log) ui.log.date = t.value;
  if (t.dataset.in === 'pastDate' && t.value) ui.pastDate = t.value;
});
root.addEventListener('input', e => {
  const t = e.target, f = t.dataset.in; if (!f) return;
  if (f === 'logNotes') { ui.log.notes = t.value; return; }
  const s = cur(); if (!s) return;
  if (f === 'w' || f === 'r') { const set = s.exercises[+t.dataset.ei].sets[+t.dataset.si]; set[f] = t.value.replace(',', '.'); changed(); }
  else if (f === 'notes') { s.notes = t.value; changed(); }
  else if (f === 'exNote') { s.exercises[+t.dataset.ei].note = t.value; changed(); }
  else if (f === 'duration' && ui.editing) ui.editing.duration = parseInt(t.value) || 0;
});
root.addEventListener('focusin', e => { if (e.target.matches('.step input')) e.target.select(); });
}

// ── public API for Cycle ─────────────────────────────────────────────────────
export function initWorkouts(o = {}) {
  Object.assign(opts, o);
  host = document.createElement('div'); host.className = 'workouts-host';
  root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<link rel="stylesheet" href="css/workouts.css"><div class="root" style="visibility:hidden"><main id="view"></main><div id="restbar"></div><div id="toast" role="status" aria-live="polite"></div><input type="file" id="file" accept=".csv,.json,text/csv,application/json" hidden></div>`;
  $wrap = root.querySelector('.root');
  const lk = root.querySelector('link'), show = () => { $wrap.style.visibility = ''; };
  lk.addEventListener('load', show); lk.addEventListener('error', show); if (lk.sheet) show();
  $view = root.getElementById('view'); $rest = root.getElementById('restbar'); $toast = root.getElementById('toast');
  listen();
  if (S.active) keepAwake(true);
  return { host, render: () => render(false), inSession: () => !!S.active };
}

// Sessions on a given day, for Cycle's calendar.
export function sessionsOn(date) {
  return S.sessions.filter(s => s.completed && s.date === date).map(s => ({ title: s.title, minutes: s.duration || 0, sets: s.exercises.reduce((n, e) => n + e.sets.filter(t => t.done).length, 0) }));
}
export function workoutsData() { return S; }
// Log a finished activity (e.g. a yoga flow) from elsewhere in Cycle.
export function logActivity(o) { S.sessions.push({ id: st.uid(), template: 'activity', startTime: Date.now(), exercises: [], tags: [], completed: true, back: null, date: st.iso(), notes: '', ...o }); persist(); }
export function setWorkoutsData(data) { if (data && Array.isArray(data.sessions)) { S = { ...st.load(), ...data }; persist(); } }
