// A soft, stylised side-view figure drawn from joint angles, so poses can melt into each other.
// Angles are absolute directions in degrees: 0 = forward (right), 90 = down, -90 = up, 180 = back.
// Pose keys: t1 (hip→mid-back), t2 (mid-back→shoulders), h (neck/head), a1/a2 near/far arm [upper, fore],
// l1/l2 near/far leg [thigh, shin, foot]. Shorthands: t (both torso parts), a (both arms), l (both legs).
// hand / hand1 / hand2: put the wrist on the floor, this far ahead of the shoulder (solved with IK).
// handX: same, measured from the hip. sup: lying face up (turns the face to the ceiling).

const L = { t1: 31, t2: 33, neck: 8, head: 13, ua: 29, fa: 27, th: 50, sh: 47, ft: 13 };
const W = { t1: 22, t2: 23, ua1: 11, fa1: 9, ua2: 10, fa2: 8, th1: 16, sh1: 13, ft1: 9, th2: 15, sh2: 12, ft2: 8 };
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const step = (p, a, len) => [p[0] + Math.cos(rad(a)) * len, p[1] + Math.sin(rad(a)) * len];

function joints(p) {
  const hip = [0, 0];
  const mid = step(hip, p.t1, L.t1), sh = step(mid, p.t2, L.t2);
  const head = step(sh, p.h, L.neck + L.head);
  const arm = a => { const e = step(sh, a[0], L.ua); return [e, step(e, a[1], L.fa)]; };
  const leg = l => { const k = step(hip, l[0], L.th), an = step(k, l[1], L.sh); return [k, an, step(an, l[2], L.ft)]; };
  const [e1, w1] = arm(p.a1), [e2, w2] = arm(p.a2);
  const [k1, n1, f1] = leg(p.l1), [k2, n2, f2] = leg(p.l2);
  return { hip, mid, sh, head, e1, w1, e2, w2, k1, n1, f1, k2, n2, f2 };
}

function segments(j) {
  return [
    [j.sh, j.e2, W.ua2, 'far'], [j.e2, j.w2, W.fa2, 'far'],
    [j.hip, j.k2, W.th2, 'far'], [j.k2, j.n2, W.sh2, 'far'], [j.n2, j.f2, W.ft2, 'far'],
    [j.hip, j.mid, W.t1, 'body'], [j.mid, j.sh, W.t2, 'body'],
    [j.hip, j.k1, W.th1, 'body'], [j.k1, j.n1, W.sh1, 'body'], [j.n1, j.f1, W.ft1, 'body'],
    [j.sh, j.e1, W.ua1, 'skin'], [j.e1, j.w1, W.fa1, 'skin'],
  ];
}

// Lowest point of everything except (optionally) the arms — that's the floor.
function floorOf(j, withArms = true) {
  let y = j.head[1] + L.head;
  for (const [a, b, w, c] of segments(j)) {
    if (!withArms && (a === j.sh || a === j.e1 || a === j.e2)) continue;
    y = Math.max(y, a[1] + w / 2, b[1] + w / 2);
  }
  return y;
}

function ikArm(sh, target) {
  const dx = target[0] - sh[0], dy = target[1] - sh[1];
  let d = Math.hypot(dx, dy); const max = L.ua + L.fa - 0.5;
  const base = deg(Math.atan2(dy, dx));
  if (d >= max) return [base, base];
  d = Math.max(d, Math.abs(L.ua - L.fa) + 1);
  const alpha = deg(Math.acos((L.ua * L.ua + d * d - L.fa * L.fa) / (2 * L.ua * d)));
  // pick the elbow that sits further back (elbows hug towards the body/hips)
  const opts = [base + alpha, base - alpha].map(u => { const e = step(sh, u, L.ua); return { u, e }; });
  const { u, e } = opts[0].e[0] < opts[1].e[0] ? opts[0] : opts[1];
  return [u, deg(Math.atan2(target[1] - e[1], target[0] - e[0]))];
}

export function resolve(p) {
  const q = {};
  q.t1 = p.t1 ?? p.t ?? -90; q.t2 = p.t2 ?? p.t ?? q.t1; q.h = p.h ?? q.t2;
  q.a1 = [...(p.a1 || p.a || [92, 88])]; q.a2 = [...(p.a2 || p.a || q.a1)];
  const leg = l => [l[0], l[1], l[2] ?? 0];
  q.l1 = leg(p.l1 || p.l || [90, 90, 0]); q.l2 = leg(p.l2 || p.l || q.l1);
  const h1 = p.hand1 ?? p.hand, h2 = p.hand2 ?? p.hand, hx = p.handX;
  if (h1 != null || h2 != null || hx != null) {
    const j = joints(q), floor = floorOf(j, false) - W.fa1 / 2;
    if (h1 != null || hx != null) q.a1 = ikArm(j.sh, [hx != null ? hx : j.sh[0] + h1, floor]);
    if (h2 != null || (hx != null && p.hand2 == null && !p.a2)) q.a2 = ikArm(j.sh, [hx != null && p.hand2 == null ? hx - 3 : j.sh[0] + h2, floor]);
  }
  q.f = q.h + (p.sup ? -90 : 90); // which way the face looks
  return q;
}

// Interpolate angle-wise along the shortest way round.
const lerpA = (a, b, t) => { const d = ((b - a + 540) % 360) - 180; return a + d * t; };
export function blend(a, b, t) {
  const o = {};
  for (const k of ['t1', 't2', 'h', 'f']) o[k] = lerpA(a[k], b[k], t);
  for (const k of ['l1', 'l2']) o[k] = a[k].map((v, i) => lerpA(v, b[k][i], t));
  // Arms: when it's a near half-turn either way, sweep in front of the body, never behind the back.
  const back = a.f + 180;
  const dist = (x, y) => Math.abs(((x - y + 540) % 360) - 180);
  for (const k of ['a1', 'a2']) o[k] = a[k].map((v, i) => {
    let d = ((b[k][i] - v + 540) % 360) - 180;
    if (Math.abs(d) > 150) { const alt = d > 0 ? d - 360 : d + 360; if (dist(v + alt / 2, back) > dist(v + d / 2, back)) d = alt; }
    return v + d * t;
  });
  return o;
}

const FLOOR = 232, CX = 200;
export function drawFigure(q, opts = {}) {
  const j = joints(q), segs = segments(j);
  let minX = Infinity, maxX = -Infinity;
  for (const [a, b] of segs) for (const pt of [a, b]) { minX = Math.min(minX, pt[0]); maxX = Math.max(maxX, pt[0]); }
  minX = Math.min(minX, j.head[0] - L.head); maxX = Math.max(maxX, j.head[0] + L.head);
  const dx = CX - (minX + maxX) / 2, dy = FLOOR - floorOf(j);
  const P = pt => `${(pt[0] + dx).toFixed(1)},${(pt[1] + dy).toFixed(1)}`;
  const hx = j.head[0] + dx, hy = j.head[1] + dy;
  let minY = Infinity; for (const [a, b] of segs) minY = Math.min(minY, a[1], b[1]); minY = Math.min(minY, j.head[1] - L.head);
  const top = minY + dy, h = FLOOR - top, w = maxX - minX, cy = (top + FLOOR) / 2;
  const r = Math.min(112, Math.max(46, Math.max(h, w) * .52));
  // tapered limbs: [from, to, start radius, end radius, layer]
  const T = {
    far: [[j.sh, j.e2, 5.2, 4.2], [j.e2, j.w2, 4.2, 3], [j.hip, j.k2, 8.6, 5.6], [j.k2, j.n2, 5.6, 3.6], [j.n2, j.f2, 3.8, 2.6]],
    body: [[j.hip, j.k1, 9.2, 6], [j.k1, j.n1, 6, 3.8], [j.n1, j.f1, 4, 2.8], [j.hip, j.mid, 10.5, 8.2], [j.mid, j.sh, 8.4, 10.6],
           [j.sh, step(j.sh, q.h, L.neck + 2), 4, 3.6]],
    near: [[j.sh, j.e1, 5.4, 4.3], [j.e1, j.w1, 4.3, 3]],
  };
  const cap = ([a, b, ra, rb]) => {
    const A = [a[0] + dx, a[1] + dy], B = [b[0] + dx, b[1] + dy];
    const len = Math.hypot(B[0] - A[0], B[1] - A[1]) || .01, nx = -(B[1] - A[1]) / len, ny = (B[0] - A[0]) / len;
    const f = v => v.toFixed(1);
    return `M${f(A[0] + nx * ra)},${f(A[1] + ny * ra)} L${f(B[0] + nx * rb)},${f(B[1] + ny * rb)} A${rb},${rb} 0 0 0 ${f(B[0] - nx * rb)},${f(B[1] - ny * rb)} L${f(A[0] - nx * ra)},${f(A[1] - ny * ra)} A${ra},${ra} 0 0 0 ${f(A[0] + nx * ra)},${f(A[1] + ny * ra)}Z`;
  };
  const shapes = k => T[k].map(cap).join(' ');
  const paths = (k, fill) => T[k].map(c => `<path d="${cap(c)}"${fill ? ` fill="${fill}"` : ''}/>`).join('');
  const head = `<ellipse cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" rx="${(L.head * .86).toFixed(1)}" ry="${L.head}" transform="rotate(${(q.h + 90).toFixed(0)} ${hx.toFixed(1)} ${hy.toFixed(1)})"/>`;
  const all = `${paths('far')}${paths('body')}${paths('near')}${head}`;
  return `<svg class="yoga-fig" viewBox="0 0 400 250" role="img" aria-hidden="true">
    <defs>
      <linearGradient id="yg-body" gradientUnits="userSpaceOnUse" x1="140" y1="10" x2="260" y2="250"><stop offset="0" stop-color="#F8E6F6"/><stop offset=".5" stop-color="#EBCDEE"/><stop offset="1" stop-color="#CDB2E6"/></linearGradient>
      <linearGradient id="yg-far" gradientUnits="userSpaceOnUse" x1="140" y1="10" x2="260" y2="250"><stop offset="0" stop-color="#DCC0E4"/><stop offset="1" stop-color="#B29ACF"/></linearGradient>
      <radialGradient id="yg-floor" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFD6BE" stop-opacity=".6"/><stop offset=".5" stop-color="#F2A6D6" stop-opacity=".22"/><stop offset="1" stop-color="#F2A6D6" stop-opacity="0"/></radialGradient>
      <filter id="yg-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .76  0 0 0 0 .84  0 0 0 1 0"/></filter>
      <filter id="yg-rim" x="-20%" y="-20%" width="140%" height="140%"><feMorphology operator="dilate" radius="1"/><feGaussianBlur stdDeviation="1.1"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .93  0 0 0 0 .9  0 0 0 .95 0"/></filter>
    </defs>
    <g fill="none" stroke="#FFD0B4">
      <ellipse cx="${CX}" cy="${cy.toFixed(1)}" rx="${(w * .5 + 18).toFixed(1)}" ry="${Math.min(h * .52 + 10, 122, 238 - cy).toFixed(1)}" stroke-opacity=".32" stroke-width="1.1"/>
      <ellipse cx="${CX}" cy="${cy.toFixed(1)}" rx="${(w * .55 + 24).toFixed(1)}" ry="${Math.min(h * .58 + 14, 128, 247 - cy).toFixed(1)}" stroke-opacity=".14" stroke-width=".8"/>
    </g>
    <ellipse cx="${CX}" cy="${FLOOR + 2}" rx="${Math.max(w * .7, 64).toFixed(1)}" ry="8" fill="url(#yg-floor)"/>
    <g filter="url(#yg-glow)" fill="#fff">${all}</g>
    <g filter="url(#yg-rim)" fill="#fff">${all}</g>
    ${paths('far', 'url(#yg-far)')}
    ${paths('body', 'url(#yg-body)')}
    <g fill="url(#yg-body)">${head}</g>
    ${paths('near', 'url(#yg-body)')}
  </svg>`;
}
