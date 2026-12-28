// Fewer lines: when a short text wraps, shrink it a touch (at most 10%) if that saves a line.
// If shrinking can't save a line, balance the lines so nothing is left dangling on its own.
const SEL = 'p, small, h1, h2, h3, li, b, .sub, .yp-cue, .yp-pose, .ft-t, .muted, .stage, .glass-of';
const lines = el => { const lh = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.3; return Math.round(el.getBoundingClientRect().height / lh); };
function fit(el) {
  if (el.dataset.fit === el.textContent) return;          // already handled this text
  el.style.fontSize = ''; el.style.textWrap = '';
  if (!el.offsetParent || el.children.length > 3) return;  // hidden, or a container rather than a text
  const n = lines(el); if (n < 2 || n > 6) { el.dataset.fit = el.textContent; return; }
  const base = parseFloat(getComputedStyle(el).fontSize);
  for (const k of [0.97, 0.94, 0.91]) {
    el.style.fontSize = `${(base * k).toFixed(2)}px`;
    if (lines(el) < n) { el.dataset.fit = el.textContent; return; }
  }
  el.style.fontSize = ''; el.style.textWrap = 'balance'; el.dataset.fit = el.textContent;
}
let queued = false;
const run = roots => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; for (const r of roots()) { r.querySelectorAll(SEL).forEach(fit); } }); };
const LIVE = '.yp-bar, .yp-time, .yp-breath, .yp-ring, [data-live]';
export function autoFit(roots) {
  const go = () => run(roots), seen = new WeakSet();
  const mo = new MutationObserver(ms => { if (ms.some(m => { const t = m.target.nodeType === 1 ? m.target : m.target.parentElement; return !t?.closest?.(LIVE); })) { watch(); go(); } });
  const watch = () => { for (const r of roots()) { if (seen.has(r)) continue; seen.add(r); mo.observe(r === document ? document.body : r, { childList: true, subtree: true, characterData: true }); } };
  watch();
  addEventListener('resize', () => { for (const r of roots()) r.querySelectorAll('[data-fit]').forEach(e => delete e.dataset.fit); go(); });
  go(); return go;
}
