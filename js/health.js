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
  const m = String(s).replace(/[\u00a0\u202f]/g, ' ').match(/\d[\d.,\s]*/);
  if (!m) return NaN;
  s = m[0].trim().replace(/\s/g, '');
  if (/^\d{1,3}([.,]\d{3})+$/.test(s)) return parseInt(s.replace(/[.,]/g, ''), 10);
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
// Accepts ISO 8601 (preferred) and the usual Shortcuts default formats, e.g.
// "7 Dec 2026 at 23:41", "Dec 7, 2026 at 11:41 PM", "07/12/2026, 23:41".
const MON = { jan: 0, ian: 0, feb: 1, mar: 2, apr: 3, may: 4, mai: 4, jun: 5, iun: 5, jul: 6, iul: 6, aug: 7, sep: 8, oct: 9, nov: 10, noi: 10, dec: 11 };
export function parseDate(raw) {
  const s0 = String(raw || '').replace(/[\u00a0\u202f]/g, ' ').trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s0)) { const t = Date.parse(s0.length === 10 ? s0 + 'T00:00' : s0); if (!isNaN(t)) return t; }
  const s = s0.replace(/\b(at|la|ora)\b/gi, ' ').replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
  const T = '(?: (\\d{1,2})[:.](\\d{2})(?:[:.]\\d{2})?\\s*(am|pm|a\\.m\\.|p\\.m\\.)?)?';
  let m, d, mo, y, h = 0, mi = 0, ap;
  if ((m = s.match(new RegExp('^(\\d{1,2})\\.? ([A-Za-zăâîșț]+)\\.? (\\d{4})' + T, 'i')))) { d = +m[1]; mo = MON[m[2].slice(0, 3).toLowerCase()]; y = +m[3]; h = +(m[4] || 0); mi = +(m[5] || 0); ap = m[6]; }
  else if ((m = s.match(new RegExp('^([A-Za-z]+)\\.? (\\d{1,2}) (\\d{4})' + T, 'i')))) { mo = MON[m[1].slice(0, 3).toLowerCase()]; d = +m[2]; y = +m[3]; h = +(m[4] || 0); mi = +(m[5] || 0); ap = m[6]; }
  else if ((m = s.match(new RegExp('^(\\d{1,2})[/.-](\\d{1,2})[/.-](\\d{2,4})' + T, 'i')))) {
    const a = +m[1], b = +m[2]; if (b > 12) { mo = a - 1; d = b; } else { d = a; mo = b - 1; }
    y = +m[3]; if (y < 100) y += 2000; h = +(m[4] || 0); mi = +(m[5] || 0); ap = m[6];
  } else { const t = Date.parse(s0); return isNaN(t) ? null : t; }
  if (mo == null || isNaN(mo)) return null;
  if (ap) { const pm = /^p/i.test(ap); h = (h % 12) + (pm ? 12 : 0); }
  return new Date(y, mo, d, h, mi).getTime();
}
const dayOf = s => { const t = parseDate(s); return t == null ? null : D.key(new Date(t)); };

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
  if (lines.some(l => /\[(Start|End) Date/i.test(l))) throw new Error("That's the setup instructions, not data from your shortcut. Run Cycle Sync first, then tap Import.");
  if (lines.some(l => /^SLEEP\s*[;|]\s*\d{4}-\d{2}-\d{2}\s*[;|]/i.test(l) || /^SLEEP\s*[;|][^;|]*[;|]\s*\d{4}-\d{2}-\d{2}\s*[;|]/i.test(l))) throw new Error('Sleep times are missing. In the SLEEP text, tap Start Date and End Date and turn on "ISO 8601 Time".');
  const steps = {}, asleep = [], inbed = [], flow = {}, spot = new Set();
  for (const line of lines) {
    const p = line.split(/\s*[;|]\s*/);
    const tag = (p[0] || '').toUpperCase();
    if (tag === 'STEPS' && p.length >= 3) {
      const date = dayOf(p[1]);
      const v = num(p[2]);
      if (date && !isNaN(v)) steps[date] = (steps[date] || 0) + v;
    } else if (tag === 'SLEEP' && p.length >= 4) {
      const s = parseDate(p[1]), e = parseDate(p[2]);
      if (s == null || e == null || e <= s) continue;
      const k = sleepKind(p[3]);
      if (k === 'asleep') asleep.push([s, e]); else if (k === 'inbed') inbed.push([s, e]);
    } else if ((tag === 'FLOW' || tag === 'MENSTRUATION') && p.length >= 2) {
      const date = dayOf(p[1]);
      const f = flowKind(p[2]);
      if (date && f) flow[date] = f;
    } else if ((tag === 'SPOT' || tag === 'SPOTTING') && p.length >= 2) {
      const date = dayOf(p[1]);
      if (date) spot.add(date);
    }
  }
  const sample = lines.find(l => /^(STEPS|SLEEP|FLOW)/i.test(l)) || lines[1] || lines[0] || '';
  return { sample, steps, nights: buildNights(asleep.length ? asleep : inbed, inbed.length > 0 && !asleep.length), flow, spot: [...spot] };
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
