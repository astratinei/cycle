// Apple Health bridge. A Shortcut copies lines like these to the clipboard:
//   CYCLE-HEALTH
//   STEPS;2026-12-07T00:00:00+02:00;8123
//   SLEEP;2026-12-06T23:41:00+02:00;2026-12-07T03:10:00+02:00;Core
// and the app imports them. Manual edits to a night are never overwritten.
import { D } from './store.js';

const SHORTCUT_NAME = 'Cycle Sync';
export const shortcutURL = () => `shortcuts://run-shortcut?name=${encodeURIComponent(SHORTCUT_NAME)}`;
export { SHORTCUT_NAME };

function num(s) {
  s = String(s).trim().replace(/[^\d.,]/g, '');
  if (/^\d{1,3}([.,\s]\d{3})+$/.test(s)) return parseInt(s.replace(/[.,\s]/g, ''), 10);
  return Math.round(parseFloat(s.replace(',', '.')));
}
function sleepKind(v) {
  v = String(v || '').toLowerCase();
  if (/awake|treaz/.test(v)) return 'awake';
  if (/bed|pat/.test(v)) return 'inbed';
  return 'asleep'; // Asleep, Core, Deep, REM, Unspecified …
}
// Health flow values: Light / Medium / Heavy / Unspecified / None (also a few Romanian labels)
function flowKind(v) {
  v = String(v || '').toLowerCase();
  if (/none|no flow|f[aă]r[aă]|niciun/.test(v)) return null;
  if (/heavy|abundent|puternic/.test(v)) return 'heavy';
  if (/medium|moderat|mediu/.test(v)) return 'medium';
  if (/light|u[sș]or|slab/.test(v)) return 'light';
  return 'unspecified';
}
const parseDate = s => { const t = Date.parse(String(s).trim()); return isNaN(t) ? null : t; };

function union(intervals) {
  const s = [...intervals].sort((a, b) => a[0] - b[0]), out = [];
  for (const iv of s) {
    const l = out[out.length - 1];
    if (l && iv[0] <= l[1]) l[1] = Math.max(l[1], iv[1]); else out.push([...iv]);
  }
  return out;
}
const total = ivs => ivs.reduce((s, [a, b]) => s + (b - a), 0);
const localISO = t => { const d = new Date(t); return `${D.key(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

export function parseHealth(text) {
  const lines = String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (!lines.some(l => /^CYCLE-HEALTH/i.test(l)) && !lines.some(l => /^(STEPS|SLEEP|FLOW|SPOT)\s*[;|]/i.test(l)))
    throw new Error("That doesn't look like data from the Cycle Sync shortcut.");
  const steps = {}, asleep = [], inbed = [], flow = {}, spot = new Set();
  for (const line of lines) {
    const p = line.split(/\s*[;|]\s*/);
    const tag = (p[0] || '').toUpperCase();
    if (tag === 'STEPS' && p.length >= 3) {
      const date = (p[1].match(/\d{4}-\d{2}-\d{2}/) || [])[0];
      const v = num(p[2]);
      if (date && !isNaN(v)) steps[date] = (steps[date] || 0) + v;
    } else if (tag === 'SLEEP' && p.length >= 4) {
      const s = parseDate(p[1]), e = parseDate(p[2]);
      if (s == null || e == null || e <= s) continue;
      const k = sleepKind(p[3]);
      if (k === 'asleep') asleep.push([s, e]); else if (k === 'inbed') inbed.push([s, e]);
    } else if ((tag === 'FLOW' || tag === 'MENSTRUATION') && p.length >= 2) {
      const date = (p[1].match(/\d{4}-\d{2}-\d{2}/) || [])[0];
      const f = flowKind(p[2]);
      if (date && f) flow[date] = f;
    } else if ((tag === 'SPOT' || tag === 'SPOTTING') && p.length >= 2) {
      const date = (p[1].match(/\d{4}-\d{2}-\d{2}/) || [])[0];
      if (date) spot.add(date);
    }
  }
  return { steps, nights: buildNights(asleep.length ? asleep : inbed, inbed.length > 0 && !asleep.length), flow, spot: [...spot] };
}

// Group sleep into nights: merge overlapping sources, split into sessions at gaps > 90 min,
// file each session under the date you woke up, keep the longest as the main sleep.
export function buildNights(intervals, onlyInBed = false) {
  const merged = union(intervals);
  const sessions = [];
  for (const iv of merged) {
    const s = sessions[sessions.length - 1];
    if (s && iv[0] - s.end <= 90 * 60e3) { s.end = iv[1]; s.parts.push(iv); }
    else sessions.push({ start: iv[0], end: iv[1], parts: [iv] });
  }
  const byDate = {};
  for (const s of sessions) {
    const asleepMin = Math.round(total(s.parts) / 60e3);
    if (asleepMin < 20) continue;
    const date = D.key(new Date(s.end));
    const night = { bed: localISO(s.start), wake: localISO(s.end), asleepMin, awakeMin: Math.max(0, Math.round((s.end - s.start) / 60e3) - asleepMin), onlyInBed };
    const cur = byDate[date];
    if (!cur) byDate[date] = { ...night, napMin: 0 };
    else if (asleepMin > cur.asleepMin) byDate[date] = { ...night, napMin: cur.napMin + cur.asleepMin };
    else cur.napMin += asleepMin;
  }
  return byDate;
}

// Merge parsed data into the store. Returns a summary for the UI.
export function applyHealth(state, parsed) {
  let stepsDays = 0, nights = 0, kept = 0;
  for (const [k, v] of Object.entries(parsed.steps)) { state.steps[k] = v; stepsDays++; }
  for (const [k, n] of Object.entries(parsed.nights)) {
    const cur = state.sleep[k];
    if (cur && cur.edited) { cur.health = n; kept++; continue; }
    state.sleep[k] = { ...(cur || {}), ...n, source: 'health', edited: false, health: n, quality: cur?.quality ?? null, note: cur?.note || '' };
    nights++;
  }
  // Period days from Health's cycle tracking. Anything you logged in Cycle for that day wins.
  let periodDays = 0;
  for (const [k, f] of Object.entries(parsed.flow || {})) {
    const d = state.days[k] || {};
    if (d.bleed || d.noHealth) continue;
    state.days[k] = { ...d, bleed: 'period', ...(f !== 'unspecified' ? { flow: f } : {}), fromHealth: true };
    periodDays++;
  }
  for (const k of parsed.spot || []) {
    const d = state.days[k] || {};
    if (d.bleed || d.noHealth) continue;
    state.days[k] = { ...d, bleed: 'spotting', fromHealth: true };
    periodDays++;
  }
  state.lastSync = new Date().toISOString();
  return { stepsDays, nights, kept, periodDays };
}

export const minutesBetween = (bed, wake) => Math.round((Date.parse(wake) - Date.parse(bed)) / 60e3);
export const hm = min => min == null ? '—' : `${Math.floor(min / 60)}h ${String(Math.round(min % 60)).padStart(2, '0')}m`;
