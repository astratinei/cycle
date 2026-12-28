// Daily suggestions that combine cycle phase, last night's sleep and how you feel today.
import { D } from './store.js';
import { PHASES, labelAny } from './content.js';

const NOUN = { irritable: 'irritability', low: 'low mood', sad: 'sadness', anxious: 'anxiety', fatigue: 'tiredness', brainfog: 'brain fog', sensitive: 'feeling sensitive', swings: 'mood swings', headache: 'headaches', stressed: 'stress', energetic: 'high energy', happy: 'a good mood', calm: 'feeling calm', breasts: 'breast tenderness', back: 'back pain', pelvic: 'pelvic pain', joints: 'joint pain', insomnia: 'trouble sleeping', hairfall: 'hair fall', liblow: 'low libido', libhigh: 'high libido' };
const noun = id => NOUN[id] || labelAny(id).toLowerCase();
const list = ids => { const w = ids.map(noun); return w.length < 2 ? w.join('') : w.slice(0, -1).join(', ') + ' and ' + w.at(-1); };
const cap1 = t => t.charAt(0).toUpperCase() + t.slice(1);
import { hm } from './health.js';

const LEVELS = ['rest', 'easy', 'moderate', 'hard'];
export const LEVEL_NAME = { rest: 'Rest day', easy: 'Easy day', moderate: 'Moderate day', hard: 'Go-for-it day' };
const down = (l, n = 1) => LEVELS[Math.max(0, LEVELS.indexOf(l) - n)];
const cap = (l, max) => LEVELS[Math.min(LEVELS.indexOf(l), LEVELS.indexOf(max))];

export function sleepInfo(state, k) {
  const n = state.sleep[k];
  const prev = [1, 2, 3].map(i => state.sleep[D.add(k, -i + 1)]).filter(Boolean);
  const avg3 = prev.length >= 2 ? prev.reduce((s, x) => s + x.asleepMin, 0) / prev.length : null;
  if (!n) return { has: false, avg3, level: null };
  let level = n.asleepMin >= 420 ? 'good' : n.asleepMin >= 360 ? 'ok' : n.asleepMin >= 300 ? 'poor' : 'very poor';
  if (n.quality && n.quality <= 2 && level === 'good') level = 'ok';
  if (n.quality === 1 && level === 'ok') level = 'poor';
  return { has: true, min: n.asleepMin, quality: n.quality, level, avg3, rundown: avg3 != null && avg3 < 360, short: level === 'poor' || level === 'very poor' };
}

export function context(state, a) {
  const k = a.today, d = state.days[k] || {};
  const phase = a.phase || 'unknown';
  const sub = a.phaseSub;
  const sl = sleepInfo(state, k);
  const sym = [...(d.pain || []), ...(d.mood || []), ...(d.body || []), ...(d.libido && d.libido !== 'libnormal' ? [d.libido] : [])];
  const has = (...x) => x.some(v => sym.includes(v));
  const reasons = [];

  // 1. what the phase suggests
  let level = { menstrual: sub === 'early' ? 'easy' : 'moderate', follicular: 'hard', ovulatory: 'hard', luteal: sub === 'late' ? 'easy' : 'moderate', unknown: 'moderate' }[phase];
  const phaseWhy = {
    menstrual: sub === 'early' ? 'First days of your period — keep it gentle' : 'Later in your period — energy usually starts coming back',
    follicular: 'Follicular phase — energy and recovery tend to be good',
    ovulatory: 'Around ovulation — often your strongest days',
    luteal: sub === 'late' ? 'Days before your period — your body needs more recovery' : 'Luteal phase — steady and moderate suits most people',
    unknown: 'Phase unclear — going by your sleep and how you feel',
  }[phase];
  reasons.push(phaseWhy);

  // 2. sleep overrides
  if (sl.has) {
    if (sl.level === 'very poor') { level = sl.min < 270 || sl.quality === 1 ? 'rest' : cap(level, 'easy'); reasons.push(`You slept ${hm(sl.min)} — today is about recovering, not pushing`); }
    else if (sl.level === 'poor') { level = cap(down(level), 'moderate'); reasons.push(`You slept ${hm(sl.min)} — one notch easier than your phase would suggest`); }
    else if (sl.level === 'ok' && level === 'hard' && sl.quality && sl.quality <= 2) { level = 'moderate'; reasons.push('Sleep felt rough even though the hours were okay'); }
    else if (sl.level === 'good') reasons.push(`You slept ${hm(sl.min)} — well rested`);
    if (sl.rundown && !sl.short) { level = down(level); reasons.push(`Your last few nights average ${hm(sl.avg3)}, so there's some sleep debt`); }
  } else reasons.push('No sleep data for last night — sync or add it for better suggestions');

  // 3. how you feel today
  if (d.energy === 'exhausted') { level = cap(level, 'easy'); reasons.push('You logged feeling exhausted'); }
  else if (d.energy === 'low') { level = down(level); reasons.push('You logged low energy'); }
  else if (d.energy === 'high' && level === 'moderate' && !sl.short) { level = 'hard'; reasons.push('You logged high energy — go with it if you want'); }
  const yd = state.days[D.add(k, -1)] || {};
  const bladder = (d.uti || []).some(x => x !== 'antibiotics');
  const party = (d.party || []).length > 0, partyY = (yd.party || []).some(x => x !== 'drinks') || (yd.party || []).includes('drinks');
  const dry = ['dehydrated', 'low'].includes(d.hydration);
  if (bladder) { level = cap(level, 'easy'); reasons.push('You logged UTI symptoms — keep it gentle today'); }
  if ((d.party || []).includes('hungover') || (partyY && !party)) { level = down(level); reasons.push('After drinking, your body is still recovering — one notch easier'); }
  if (dry) { level = cap(level, 'moderate'); reasons.push('You logged being dehydrated — no all-out sessions until you\'ve caught up on fluids'); }
  if (has('cramps', 'pelvic', 'headache', 'nausea')) { level = cap(level, 'easy'); reasons.push(`You logged ${sym.filter(s => ['cramps', 'pelvic', 'headache', 'nausea'].includes(s)).map(labelAny).join(', ').toLowerCase()}`); }

  return { phase, sub, conf: a.phaseConf, sl, sym, has, level, reasons, energy: d.energy, today: k, bladder, party: party || partyY, hung: (d.party || []).includes('hungover'), dry };
}

// ---------- movement ----------
const WORKOUTS = {
  rest: [['Rest', 'Real rest is training too. A slow 15-minute walk only if it feels good.', 0], ['Gentle stretch or yoga nidra', 'Lying down, eyes closed, slow breathing', 10]],
  easy: [['Easy walk', 'Outside if you can — daylight and fresh air lift energy', 25], ['Restorative yoga', 'Hips, lower back, long exhales', 20], ['Easy elliptical', 'Conversational pace, no intervals', 25]],
  moderate: [['Steady elliptical', 'Even, moderate pace', 35], ['Lifting, moderate', 'Leave 2–3 reps in the tank on every set', 40], ['Pole technique', 'Spins and flow, skip the max-effort tricks', 40], ['Yoga flow', 'Mobility and core', 30]],
  hard: [['Heavy lifting', 'Compound lifts — go for a top set', 50], ['Pole: strength & new tricks', 'Climbs, inverts, the move you\'ve been working up to', 45], ['Elliptical intervals', '8 × 1 min hard / 1 min easy', 30]],
};
const PHASE_MOVE_NOTE = {
  menstrual: 'Heat pad after and extra iron-rich food help recovery.',
  follicular: 'Good window for progress — add weight or reps if it feels easy.',
  ovulatory: 'Warm up thoroughly; some people feel a bit looser in the joints around now.',
  luteal: 'You may feel warmer and tire sooner — drink more, and don\'t judge your numbers this week.',
  unknown: 'Let your energy decide; you can always stop early.',
};
export function movement(c) {
  return { level: c.level, title: LEVEL_NAME[c.level], items: WORKOUTS[c.level], note: PHASE_MOVE_NOTE[c.phase] };
}

// ---------- food ----------
const PHASE_FOOD = {
  menstrual: [['Iron-rich foods', 'Red meat, lentils, spinach — with vitamin C (peppers, citrus) to absorb more', 'cooking-pot'], ['Warm, filling meals', 'Soups, stews, porridge — easier when you feel drained', 'bowl-steam'], ['Ginger or peppermint tea', 'Can ease cramps and an unsettled gut', 'tea-bag']],
  follicular: [['Protein at every meal', 'Supports the training you\'re likely to feel up for', 'egg'], ['Lots of plants', 'Fermented foods, colourful veg — a good week to try new recipes', 'carrot'], ['Carbs around workouts', 'Fuel the harder sessions', 'grains']],
  ovulatory: [['Keep protein up', 'Appetite often dips now — don\'t under-eat on training days', 'fish'], ['Fibre-rich veg and wholegrains', 'Steady energy for busy, social days', 'carrot'], ['Hydrate around sessions', 'Especially on hard days', 'drop']],
  luteal: [['Eat a bit more, regularly', 'Your body burns slightly more now — regular meals beat fighting hunger', 'bowl-food'], ['Magnesium-rich foods', 'Nuts, seeds, beans, dark chocolate', 'nut'], ['Slow carbs at dinner', 'Rice, potatoes, oats — can help you sleep in this phase', 'grains']],
  unknown: [['Protein + fibre at each meal', 'Keeps energy and hunger steadier', 'egg'], ['Regular meal times', 'Helpful when your cycle isn\'t predictable', 'clock'], ['Notice patterns', 'Log cravings and bloating — Cycle will look for links', 'notebook']],
};
export function food(c) {
  const out = [];
  if (c.sl.short || c.sl.rundown) {
    out.push(['Protein-rich breakfast within an hour of waking', 'Eggs, Greek yogurt, cottage cheese. Short sleep makes blood sugar swingier and cravings louder', 'egg', 'sleep']);
    out.push(['Plan an afternoon snack', 'Fruit + nuts or yogurt around 3–4 pm, when short-sleep cravings usually peak', 'orange-slice', 'sleep']);
    out.push(['Coffee before 2 pm', 'So tonight\'s sleep doesn\'t take a hit too', 'coffee', 'sleep']);
    out.push(['Earlier dinner with slow carbs', 'About 3 hours before bed — rice, potatoes or oats with protein can help you fall asleep', 'grains', 'sleep']);
  }
  const you = [];
  if (c.has('bloating')) you.push(['Go easy on salt and fizzy drinks today', 'Peppermint or ginger tea can help bloating', 'balloon', 'you']);
  if (c.has('cravings')) you.push(['Pair sweets with protein or fat', 'Chocolate with nuts, fruit with yogurt — softer energy crash', 'cookie', 'you']);
  if (c.has('cramps')) you.push(['Warm drinks and ginger', 'Ginger has decent evidence for period pain', 'tea-bag', 'you']);
  if (c.has('fatigue') || c.energy === 'exhausted') you.push(['Don\'t skip meals', 'Low fuel on a tired day makes everything heavier', 'bread', 'you']);
  if (c.has('nausea')) you.push(['Small, plain, frequent meals', 'Crackers, toast, rice; sip water through the day', 'bread', 'you']);
  if (c.dry && !c.bladder) you.unshift(['Catch up on fluids', 'A big glass now, then little and often — soups and fruit count too', 'drop', 'you']);
  if (c.party || c.hung) you.unshift(['Rehydrate and eat a real meal', 'Water, something salty and some protein help more than another coffee', 'egg', 'you']);
  if (c.bladder) { you.unshift(['Sip water steadily all day', 'Little and often keeps your bladder flushing', 'drop', 'you']); you.splice(1, 0, ['Skip alcohol and go easy on coffee and fizzy drinks', 'They can make UTI symptoms feel worse', 'warning-circle', 'you']); }
  out.push(...you.slice(0, 3));
  for (const f of PHASE_FOOD[c.phase]) out.push([...f, 'phase']);
  return out;
}

// ---------- routines ----------
export const ROUTINES = {
  light: { name: 'Morning light walk', min: 10, steps: ['Get outside within an hour of waking', 'No sunglasses if it\'s safe and comfortable', 'Easy pace for 10 minutes'], why: 'Morning light helps reset your body clock after a bad night.' },
  nap: { name: 'Power nap rules', min: 20, steps: ['Only if you need it', 'Max 20 minutes', 'Before 3 pm so it doesn\'t steal from tonight'], why: 'A short early nap helps; a long late one makes tonight worse.' },
  winddown: { name: 'Wind down 30 min earlier', min: 30, steps: ['Dim the lights and put your phone across the room', 'Warm shower', 'Write tomorrow\'s top 3 so your brain can let go', 'Five slow breaths, longer out than in'], why: 'Your body needs to catch up — make falling asleep easy.' },
  cool: { name: 'Cool bedroom', min: 0, steps: ['Aim for around 18 °C', 'Lighter duvet', 'Cool shower before bed if you run hot'], why: 'Progesterone raises your temperature, which makes sleep lighter.' },
  heat: { name: 'Heat & stretch', min: 10, steps: ['Heat pad on your lower belly or back', 'Child\'s pose, 1 minute', 'Reclined butterfly, 2 minutes', 'Knees-to-chest rocking, 1 minute'], why: 'Heat relaxes the uterus and eases cramps.' },
  box: { name: 'Box breathing', min: 4, steps: ['In for 4', 'Hold for 4', 'Out for 4', 'Hold for 4 — repeat for 4 minutes'], why: 'A quick way to calm a stressed or anxious nervous system.' },
  legs: { name: 'Legs up the wall', min: 5, steps: ['Lie with your legs resting up a wall', 'Arms out, palms up', '5 minutes, slow breathing'], why: 'Gentle and calming — good for heavy legs and lower back.' },
  plan: { name: 'Put the hard stuff this week', min: 0, steps: ['Schedule demanding tasks, tough conversations and social plans now', 'Leave buffer in the days before your period'], why: 'Energy and confidence tend to peak in this part of your cycle.' },
  gentle: { name: 'Lower the bar today', min: 0, steps: ['Pick one must-do and let the rest be optional', 'Say no to one thing'], why: 'Mood and patience are often thinner right before a period — it\'s hormones, not you.' },
};
export function routines(c) {
  const ids = [];
  const add = id => { if (!ids.includes(id)) ids.push(id); };
  if (c.sl.short || c.sl.rundown) { add('light'); add('nap'); add('winddown'); }
  if (c.has('anxious', 'stressed', 'swings', 'irritable')) add('box');
  if (c.has('cramps', 'back') || c.bladder) add('heat');
  if (c.has('insomnia')) add('winddown');
  const byPhase = { menstrual: ['heat', 'legs', 'winddown'], follicular: ['light', 'plan'], ovulatory: ['plan', 'light'], luteal: c.sub === 'late' ? ['gentle', 'cool', 'winddown'] : ['cool', 'winddown', 'legs'], unknown: ['light', 'winddown', 'box'] }[c.phase];
  byPhase.forEach(add);
  return ids.slice(0, 5).map(id => ({ id, ...ROUTINES[id] }));
}

// ---------- "is it my cycle?" ----------
export function explain(c) {
  const ph = PHASES[c.phase];
  const common = c.sym.filter(s => ph.common.includes(s));
  const sleepy = c.sl.short ? c.sym.filter(s => ['irritable', 'cravings', 'low', 'anxious', 'fatigue', 'brainfog', 'sensitive', 'swings', 'headache', 'stressed'].includes(s)) : [];
  const other = c.phase === 'unknown' ? [] : c.sym.filter(s => !common.includes(s) && !sleepy.includes(s) && !['happy', 'calm', 'energetic', 'libhigh', 'liblow'].includes(s));
  const lines = [];
  if (common.length) lines.push(`${cap1(list(common))} ${common.length > 1 ? 'are' : 'is'} common in the ${ph.name.toLowerCase()} phase${c.sub === 'late' && c.phase === 'luteal' ? ', especially in the last days before a period' : ''} — so yes, this may well be your cycle.`);
  if (sleepy.length) lines.push(`Short sleep on its own makes ${list(sleepy)} worse — today it may be your sleep as much as your cycle.`);
  else if (c.sl.short) lines.push(`After ${hm(c.sl.min)} of sleep, expect more hunger, less patience and lower energy than usual — that's the sleep, not you.`);
  if (other.length) lines.push(`${cap1(list(other))} ${other.length > 1 ? "aren't" : "isn't"} especially typical of this phase — food, stress or something else may be behind ${other.length > 1 ? 'them' : 'it'}.`);
  if (c.phase === 'unknown' && c.has('breasts', 'bloating', 'cramps', 'acne')) lines.push('Breast tenderness, bloating, cramps or breakouts often come in the days before a period — yours may be on its way.');
  return lines;
}
