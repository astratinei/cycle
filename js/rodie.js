// Rodie — a little pomegranate who reads your day and says something kind (and a bit sassy) about it.
// Everything is worked out on the phone from what you log; nothing is sent anywhere.
import { D } from './store.js';
import { labelAny } from './content.js';
import { hm } from './health.js';

// stable "random" pick per day + topic, so the message doesn't change every time you open the app
function pick(list, seed) {
  let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return list[h % list.length];
}

const PHASE_LINES = {
  'menstrual-early': [
    'Period day {cd}. Your body is literally shedding a whole layer, so blankets, heat and carbs are officially on the menu. 🩸',
    'Day {cd} of your period. Low energy is not laziness, it\'s biology — move gently or not at all.',
  ],
  'menstrual-late': [
    'Tail end of your period — energy usually starts creeping back about now. No sprinting, but you can come out of hibernation.',
    'Almost done bleeding. Iron-y food and an early night and you\'ll be back to your menace self soon.',
  ],
  follicular: [
    'Follicular era ✨ Estrogen\'s climbing, so more energy and more patience are on the way. Great week to push in the gym and send the scary emails.',
    'You\'re in your follicular phase — your body\'s building up, mood usually follows. Use it.',
  ],
  ovulatory: [
    'You\'re probably around ovulation — hence the glow, the spice and the main-character energy. Enjoy it.',
    'Ovulation-ish territory: peak estrogen, peak confidence. Wear the outfit.',
  ],
  'luteal-early': [
    'Luteal phase: progesterone\'s up, so a bit sleepier, a bit hungrier, a bit warmer at night. Totally normal, totally you.',
    'Post-ovulation mode. If you want more food and more cosy — your body is asking for it, not you being "bad".',
  ],
  'luteal-late': [
    'Final stretch before your period. If everything feels 20% more annoying — that\'s hormones dropping, not your life falling apart.',
    'Pre-period days. Lower the bar, raise the snacks, and don\'t make big decisions after 10pm. 💜',
  ],
  unknown: [
    'Your cycle\'s keeping secrets this week, so I\'m going off how you feel instead. Keep logging and I\'ll get smarter.',
    'I can\'t pin your phase today — but I can read your log, and that\'s plenty.',
  ],
};

const has = (arr, ...x) => (arr || []).some(v => x.includes(v));

export function rodie(state, a, c, extra = {}) {
  const t = a.today, d = state.days[t] || {}, y = state.days[D.add(t, -1)] || {};
  const sl = c.sl || {}, seed = t;
  const out = []; // [priority, text, mood]
  const say = (p, text, mood = 'happy') => out.push([p, text, mood]);

  // urgent first
  const uti = (d.uti || []).filter(x => x !== 'antibiotics');
  if (has(d.uti, 'fever', 'flank', 'blood')) say(100, 'Fever, back pain or blood with bladder symptoms means today is a doctor day, babe — no toughing it out. 🚨', 'worried');
  else if (uti.length) say(90, pick(['Your bladder\'s complaining. Water, heat pad, and if it burns or gets worse — call your doctor, not Dr. Google.', 'Bladder drama again? I\'m so sorry. Sip water all day, rest, and don\'t hold it in.'], seed + 'uti'), 'worried');
  else if (has(d.uti, 'antibiotics')) say(60, pick(['Still on antibiotics — finish the course and go easy on yourself, warrior.', 'Antibiotic day. Your body\'s fighting, so tired is allowed.'], seed + 'abx'), 'worried');

  if (d.energy === 'exhausted') say(75, pick(['Running on fumes today. Your only jobs: eat, hydrate, rest. Gold star for existing. ⭐', 'Exhausted is a real answer. Cancel something if you can — I\'ll allow it.'], seed + 'ex'), 'sleepy');

  // sleep
  if (sl.has) {
    if (sl.min < 300) say(70, pick([`${hm(sl.min)} of sleep? Bold strategy. Easy mode today and bed before midnight — I'll be watching. 👀`, `Only ${hm(sl.min)} of sleep. Expect a shorter fuse and bigger cravings — that's sleep debt talking, not you.`], seed + 'sl'), 'sleepy');
    else if (sl.min < 390) say(55, pick([`A bit short on sleep (${hm(sl.min)}). Be extra nice to yourself, and maybe give the phone a curfew tonight.`, `${hm(sl.min)} of sleep — not terrible, not great. Coffee before 2pm only, deal?`], seed + 'sl'), 'sleepy');
    else if (sl.quality && sl.quality <= 2) say(50, 'Enough hours, rough quality. Some nights are like that — a calm evening tonight will help.', 'sleepy');
    else if (sl.min >= 480) say(35, pick([`${hm(sl.min)} of sleep — look at you, well-rested and dangerous. 💅`, `${hm(sl.min)} of sleep! Your future self says thank you.`], seed + 'sl'), 'happy');
  }

  // mood
  const late = c.phase === 'luteal' && c.sub === 'late';
  if (has(d.mood, 'anxious', 'stressed')) say(65, pick(['Anxiety\'s loud today. You don\'t have to win against it, just outlast it. Five slow breaths, longer out than in — humour me.', 'Stress is visiting. Not everything needs answering today — pick one thing and let the rest wait.'], seed + 'anx') + (late ? ' The pre-period hormone drop makes it louder, and it passes.' : ''), 'worried');
  else if (has(d.mood, 'sad', 'low')) say(65, pick(['Feeling low is allowed. No fixing needed today — water, food, something soft to watch.', 'Heavy day. You don\'t have to be productive to be doing okay. 💗'], seed + 'sad') + (late ? ' It often lifts once your period starts.' : ''), 'worried');
  else if (has(d.mood, 'sensitive')) say(55, 'Crying at your show counts as having a heart, not being dramatic. 💗', 'happy');
  else if (has(d.mood, 'irritable', 'swings')) say(55, pick(['Short fuse today? Valid. Maybe eat before replying to that one message.', 'Mood swings are on the menu. Feel them, don\'t text them. 😌'], seed + 'irr'), 'sassy');
  else if (has(d.mood, 'happy', 'calm', 'energetic')) say(40, pick(['Good mood detected ✨ Not saying it\'s because of me, but I\'m not not saying it.', 'You\'re in a good place today — notice it, it counts too.'], seed + 'hap'), 'happy');

  // libido
  if (d.libido === 'libhigh') {
    const txt = late || (c.phase === 'luteal' && a.prediction && D.diff(t, a.prediction.from) <= 7)
      ? 'Spicy right before your period — very on-brand for you. Enjoy it, and pee after. 😌'
      : c.phase === 'ovulatory' ? 'High libido mid-cycle is textbook ovulation energy. Pee after sex, bestie — I say it with love. 💞'
      : 'Feeling frisky? Love that for you. Pee after, always. 😌';
    say(58, txt, 'sassy');
  } else if (d.libido === 'liblow') say(45, 'Libido\'s off duty today. That\'s a mood, not a verdict — it\'ll clock back in.', 'happy');
  if (d.sex && !uti.length && d.libido !== 'libhigh') say(42, 'Sex logged ✓ Did you pee after? Your bladder wants to know. 😇', 'sassy');

  // body
  if (has(d.pain, 'cramps')) say(50, 'Cramps are rude. Heat pad, gentle stretch, and painkillers if you need them — no medals for suffering.', 'worried');
  if (has(d.pain, 'back')) say(48, 'Back\'s grumpy — skip heavy hip thrusts today, walk it out and heat it up.', 'worried');
  if (has(d.body, 'bloating')) say(44, pick(['Bloated again? It\'s gas, not fat. Peppermint tea and a little walk.', 'Bloating\'s back. Your jeans are the problem today, not you.'], seed + 'bl'), 'sassy');
  if (has(d.body, 'cravings')) say(44, 'Cravings are legit — feed her. Protein first, then the chocolate, zero guilt.', 'sassy');

  // nights out & water
  if (has(d.party, 'hungover') || (has(y.party, 'party', 'drinks') && !(d.party || []).length)) say(52, 'Rough night? Water, salt, eggs — in that order. I\'m not mad, just hydrating you.', 'sassy');
  else if (has(d.party, 'party', 'drinks')) say(40, 'Going out? Have fun! Alternate with water and pee before bed. 🍸', 'sassy');
  if (['dehydrated', 'low'].includes(d.hydration)) say(46, 'You said you\'re dry — big glass of water right now. I\'ll wait. 💧', 'sassy');

  // nudges
  if (extra.untaken?.length) say(47, `Also — ${extra.untaken.join(' and ')} ${extra.untaken.length > 1 ? 'aren\'t' : 'isn\'t'} ticked yet. Just saying. 💊`, 'sassy');
  if (extra.workedOut) say(38, 'And you trained today. Look at you. 🏋️‍♀️', 'happy');
  if (!Object.keys(d).some(k => !['plan', 'fromHealth', 'noHealth'].includes(k))) say(30, 'Tell me how you\'re doing — tap Add symptoms. I\'m cute, but I\'m not psychic.', 'sassy');

  // phase line always leads
  const key = c.phase === 'menstrual' ? `menstrual-${a.phaseSub || 'early'}` : c.phase === 'luteal' ? `luteal-${c.sub || 'early'}` : c.phase;
  const lead = pick(PHASE_LINES[key] || PHASE_LINES.unknown, seed + key).replace('{cd}', a.cycleDay ?? '');
  const top = out.sort((x, y2) => y2[0] - x[0]).slice(0, 3);
  const mood = (top.find(x => x[2] !== 'happy') || top[0] || [0, '', 'happy'])[2];
  const why = a.phaseConf === 'symptoms' && a.sym?.why?.length
    ? `Phase guessed from your log: ${a.sym.why.slice(0, 4).map(w => `${labelAny(w.id).toLowerCase()} (${D.fmt(w.k)})`).join(', ')}.`
    : '';
  return { lead, lines: top.map(x => x[1]), mood, why };
}

// Little pomegranate. mood: happy | sassy | sleepy | worried
export function rodieFace(mood = 'happy', size = 64) {
  const eyes = {
    happy: '<circle cx="40" cy="58" r="4"/><circle cx="60" cy="58" r="4"/>',
    sassy: '<circle cx="40" cy="58" r="4"/><path d="M55 58 q5 -5 10 0" stroke-width="3.2" fill="none" stroke="#2A1433" stroke-linecap="round"/>',
    sleepy: '<path d="M35 59 q5 4 10 0M55 59 q5 4 10 0" stroke-width="3" fill="none" stroke="#2A1433" stroke-linecap="round"/>',
    worried: '<circle cx="40" cy="59" r="3.6"/><circle cx="60" cy="59" r="3.6"/><path d="M34 51 l9 -3M66 51 l-9 -3" stroke="#2A1433" stroke-width="2.6" stroke-linecap="round"/>',
  }[mood] || '';
  const mouth = {
    happy: '<path d="M43 68 q7 7 14 0" stroke="#2A1433" stroke-width="3" fill="none" stroke-linecap="round"/>',
    sassy: '<path d="M44 69 q8 5 13 -2" stroke="#2A1433" stroke-width="3" fill="none" stroke-linecap="round"/>',
    sleepy: '<ellipse cx="50" cy="70" rx="3.5" ry="2.6" fill="#2A1433"/>',
    worried: '<path d="M44 71 q6 -4 12 0" stroke="#2A1433" stroke-width="3" fill="none" stroke-linecap="round"/>',
  }[mood] || '';
  return `<svg class="rodie-face" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <defs><radialGradient id="rg" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#FF8FB1"/><stop offset=".55" stop-color="#EC3C74"/><stop offset="1" stop-color="#B8185A"/></radialGradient></defs>
    <path d="M38 22 l4 -12 l6 9 l4 -11 l4 11 l6 -9 l4 12 z" fill="#C2185B"/>
    <circle cx="50" cy="60" r="34" fill="url(#rg)"/>
    <ellipse cx="38" cy="44" rx="9" ry="5" fill="#fff" opacity=".35" transform="rotate(-25 38 44)"/>
    <circle cx="31" cy="67" r="5" fill="#FFB3C8" opacity=".8"/><circle cx="69" cy="67" r="5" fill="#FFB3C8" opacity=".8"/>
    <g fill="#2A1433">${eyes}</g>${mouth}
    ${mood === 'sleepy' ? '<text x="78" y="32" font-size="14" fill="#8D6BF2" font-family="sans-serif" font-weight="700">z</text>' : ''}
  </svg>`;
}
