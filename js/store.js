// Cycle — local data store. Everything lives on this device (localStorage).
const KEY = 'cycle.v1';

export const D = {
  key(date = new Date()) {
    const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  },
  today() { return D.key(new Date()); },
  parse(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); },
  add(k, n) { const dt = D.parse(k); dt.setDate(dt.getDate() + n); return D.key(dt); },
  diff(a, b) { // days from a to b
    const [ay, am, ad] = a.split('-').map(Number), [by, bm, bd] = b.split('-').map(Number);
    return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 864e5);
  },
  fmt(k, opts = { month: 'short', day: 'numeric' }) { return D.parse(k).toLocaleDateString('en-GB', opts); },
  weekday(k, style = 'short') { return D.parse(k).toLocaleDateString('en-GB', { weekday: style }); },
  long(k) { return D.parse(k).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); },
  range(a, b) { const out = []; for (let k = a; k <= b; k = D.add(k, 1)) out.push(k); return out; },
};

export const uid = () => Math.random().toString(36).slice(2, 9);

const fresh = () => ({
  version: 1,
  profile: { name: '', periodLength: 5, defaultCycle: 29, fertileMode: 'auto', onboarded: false, createdAt: D.today() },
  days: {},     // 'YYYY-MM-DD' -> { bleed, flow, pain[], mood[], energy, body[], sex, note, plan[] }
  sleep: {},    // wake-date -> { bed, wake, asleepMin, awakeMin, quality, note, source, edited, health:{...} }
  steps: {},    // date -> number
  meds: [],     // { id, name, dose, times[], active }
  medLog: {},   // date -> { 'id@HH:MM': 'taken' | 'skipped' }
  doctorQs: [], // { id, text, createdAt, done }
  dismissedNotes: [],
  lastSync: null,
});

let state;
const listeners = new Set();

export function load() {
  try { state = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || 'null') || {}); }
  catch { state = fresh(); }
  state.profile = Object.assign(fresh().profile, state.profile);
  if (state.uti) { // fold the short-lived separate UTI tracker into day logs
    for (const [k, u] of Object.entries(state.uti.days || {})) {
      const d = state.days[k] = state.days[k] || {};
      if (u.sym?.length) d.uti = [...new Set([...(d.uti || []), ...u.sym.filter(x => ['burning', 'urgency', 'frequency', 'pressure', 'cloudy', 'blood', 'fever', 'flank'].includes(x))])];
      if (u.drinks) d.party = [...new Set([...(d.party || []), 'drinks'])];
      if (!Object.keys(d).length) delete state.days[k];
    }
    delete state.uti;
  }
  return state;
}
export const S = () => state;

export function save(silent) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('save failed', e); }
  if (!silent) listeners.forEach(fn => fn(state));
}
export function onChange(fn) { listeners.add(fn); }

export function day(k) { return state.days[k] || {}; }
export function setDay(k, patch, silent) {
  const cur = Object.assign({}, state.days[k] || {}, patch);
  // drop empty values so the calendar knows what is "logged"
  for (const [f, v] of Object.entries(cur)) {
    if (v == null || v === '' || v === false || (Array.isArray(v) && !v.length)) delete cur[f];
  }
  if (Object.keys(cur).length) state.days[k] = cur; else delete state.days[k];
  save(silent);
}

export function hasLog(k) {
  const d = state.days[k];
  if (!d) return false;
  return Object.keys(d).some(f => !['plan', 'fromHealth', 'noHealth'].includes(f));
}

const WKEY = 'workout-v1'; // Workouts tab data, included in the same backup
export function exportJSON() {
  let workouts = null; try { workouts = JSON.parse(localStorage.getItem(WKEY) || 'null'); } catch {}
  return JSON.stringify(workouts ? { ...state, workouts } : state, null, 2);
}
export function importJSON(text) {
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object' || !('days' in data)) throw new Error('This does not look like a Cycle backup.');
  const { workouts, ...rest } = data;
  state = Object.assign(fresh(), rest);
  state.profile = Object.assign(fresh().profile, rest.profile || {});
  save();
  if (workouts && Array.isArray(workouts.sessions)) { try { localStorage.setItem(WKEY, JSON.stringify({ ...workouts, active: null })); } catch {} return true; }
  return false;
}
export function wipe() { state = fresh(); save(); try { localStorage.removeItem(WKEY); } catch {} }

// Ask the browser to keep our storage (no-op where unsupported)
export async function persist() {
  try { if (navigator.storage?.persist) return await navigator.storage.persist(); } catch {}
  return false;
}
