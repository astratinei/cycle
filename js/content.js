// Static content: logging options and what each cycle phase is about.

export const OPTS = {
  bleed: [['period', 'Period', '🩸'], ['spotting', 'Spotting', '•'], ['withdrawal', 'Withdrawal bleed', '◐'], ['breakthrough', 'Breakthrough bleed', '◉']],
  flow: [['light', 'Light'], ['medium', 'Medium'], ['heavy', 'Heavy']],
  pain: [['cramps', 'Cramps', '⚡'], ['pelvic', 'Pelvic pain', '🌀'], ['headache', 'Headache', '🤕'], ['back', 'Back pain', '🦴'], ['breasts', 'Breast tenderness', '💗'], ['joints', 'Joint pain', '🦵']],
  mood: [['happy', 'Happy', '😊'], ['calm', 'Calm', '🌿'], ['energetic', 'Energetic', '✨'], ['sensitive', 'Sensitive', '🫧'], ['sad', 'Sad', '🌧️'], ['anxious', 'Anxious', '🌪️'], ['irritable', 'Irritable', '🌶️'], ['swings', 'Mood swings', '🎢'], ['stressed', 'Stressed', '📈'], ['low', 'Low', '☁️']],
  energy: [['exhausted', 'Exhausted', 1], ['low', 'Low', 2], ['okay', 'Okay', 3], ['high', 'High', 4]],
  uti: [['burning', 'Burning', '🔥'], ['urgency', 'Urgency', '⏱️'], ['frequency', 'Peeing often', '🔁'], ['pressure', 'Bladder pressure', '🎈'], ['cloudy', 'Cloudy / smelly urine', '🌫️'], ['blood', 'Blood in urine', '🩸'], ['fever', 'Fever / chills', '🌡️'], ['flank', 'Back / side pain', '⚠️'], ['antibiotics', 'On antibiotics', '💊']],
  party: [['drinks', 'Drinks', '🍸'], ['party', 'Party / night out', '🎉'], ['hungover', 'Hungover', '🥴']],
  libido: [['liblow', 'Low libido', '🧊'], ['libnormal', 'Usual libido', '🙂'], ['libhigh', 'High libido', '🔥']],
  hydration: [['dehydrated', 'Dehydrated', '🏜️'], ['low', 'Drank too little', '🥤'], ['good', 'Well hydrated', '💧']],
  body: [['fatigue', 'Fatigue', '😴'], ['brainfog', 'Brain fog', '🌫️'], ['insomnia', 'Insomnia', '🌙'], ['bloating', 'Bloating', '🎈'], ['acne', 'Acne', '🔴'], ['hairfall', 'Hair fall', '💇‍♀️'], ['cravings', 'Cravings', '🍫'], ['nausea', 'Nausea', '🤢'], ['discharge', 'Discharge', '💧']],
};
export const label = (group, id) => (OPTS[group].find(o => o[0] === id) || [id, id])[1];
export const labelAny = id => { for (const g of ['pain', 'mood', 'body', 'uti', 'party', 'libido']) { const o = OPTS[g].find(x => x[0] === id); if (o) return o[1]; } return id; };
export const ENERGY_SCORE = { exhausted: 20, low: 42, okay: 66, high: 90 };
export const MOOD_DELTA = { happy: 6, calm: 5, energetic: 6, sensitive: -2, sad: -6, anxious: -6, irritable: -4, swings: -4, stressed: -5, low: -6 };

export const BLEED_INFO = [
  ['Period', 'Your own menstrual bleed — flow you\'d need a pad, tampon or cup for. This starts a new cycle.'],
  ['Spotting', 'A few drops or light brown discharge, often around ovulation or just before a period. Doesn\'t start a new cycle.'],
  ['Withdrawal bleed', 'Bleeding caused by stopping hormones — the pill-free week, or after quitting the pill. Cycle doesn\'t use it in your cycle statistics.'],
  ['Breakthrough bleed', 'Unexpected bleeding while on hormonal contraception.'],
];

// Phase guide. `feel` = things you might notice and why; `common` = logged symptoms that often show up in this phase.
export const PHASES = {
  menstrual: {
    name: 'Menstrual', short: 'Rest & restore', days: 'Day 1 to the end of bleeding',
    line: 'Energy often dips while you bleed — warmth, iron and gentle movement help.',
    what: 'Estrogen and progesterone are at their lowest, and the uterus is shedding its lining.',
    feel: [
      ['Tired or flat', 'hormones are at their lowest and you\'re losing iron with the blood.'],
      ['Cramps or a sore lower back', 'prostaglandins make the uterus contract to shed its lining.'],
      ['Low or teary', 'the hormone drop that started your period can pull mood down — it usually lifts within a couple of days.'],
      ['Headache', 'the drop in estrogen is a common headache trigger.'],
      ['Looser stools or bloating', 'prostaglandins affect the gut too.'],
    ],
    common: ['cramps', 'back', 'fatigue', 'low', 'sad', 'headache', 'bloating', 'sensitive', 'liblow'],
  },
  follicular: {
    name: 'Follicular', short: 'Build momentum', days: 'After your period until ovulation',
    line: 'Energy is usually on your side right now — a lovely window for more active days.',
    what: 'Estrogen climbs steadily as an egg matures. Most people feel a lift in energy, mood and motivation.',
    feel: [
      ['More energy and motivation', 'rising estrogen tends to lift mood and drive.'],
      ['Clearer skin', 'estrogen is up and the androgen-sensitive premenstrual days are behind you.'],
      ['Easier sleep', 'progesterone is low, so your body runs a little cooler at night.'],
      ['Libido picking up', 'rising estrogen tends to bring desire back up after your period.'],
      ['Ready to push in training', 'many people recover well in this phase.'],
    ],
    common: ['energetic', 'happy', 'calm', 'libhigh'],
  },
  ovulatory: {
    name: 'Ovulatory', short: 'Peak energy', days: 'Around ovulation (a few days)',
    line: 'Many people feel most social and strong around now. Enjoy it.',
    what: 'Estrogen peaks and an LH surge releases the egg. Testosterone also has a small peak.',
    feel: [
      ['Confident, social, higher libido', 'estrogen and testosterone peak together.'],
      ['A one-sided twinge low in your belly', 'some people feel the follicle releasing the egg.'],
      ['Clear, stretchy discharge', 'cervical mucus changes around ovulation.'],
      ['A little spotting', 'a brief estrogen dip after ovulation can cause light spotting.'],
    ],
    common: ['energetic', 'happy', 'pelvic', 'discharge', 'libhigh'],
  },
  luteal: {
    name: 'Luteal', short: 'Wind down & nourish', days: 'After ovulation until your period',
    line: 'Wind down and turn inward — nourish and restore.',
    what: 'Progesterone rises after ovulation, then both hormones fall in the last days before your period.',
    feel: [
      ['Hungrier than usual', 'progesterone nudges your metabolism and appetite up slightly.'],
      ['Sleepy but sleeping lighter, warmer at night', 'progesterone raises your body temperature a little.'],
      ['Bloated or tender breasts', 'progesterone affects fluid balance and breast tissue.'],
      ['Irritable, anxious, low or up-and-down (late luteal)', 'estrogen and progesterone fall fast before a period — this is the PMS window.'],
      ['Breakouts', 'skin is more reactive to androgens before a period.'],
      ['Libido shifting (either way)', 'some people dip after ovulation; many peak right before their period, when progesterone falls away and blood flow to the pelvis increases.'],
    ],
    common: ['bloating', 'breasts', 'cravings', 'irritable', 'swings', 'anxious', 'sensitive', 'acne', 'insomnia', 'fatigue', 'low', 'headache', 'liblow', 'libhigh'],
  },
  unknown: {
    name: 'Your rhythm', short: 'Follow your body', days: '',
    line: 'Your cycles vary, so instead of guessing a phase, Cycle follows your sleep and what you log.',
    what: 'When cycles vary, a calendar can\'t tell where you are. Your body gives clues, though.',
    feel: [
      ['Breast tenderness, bloating, cramps or breakouts', 'these often show up in the days before a period — it may be on its way.'],
      ['Clear, stretchy discharge or a one-sided twinge', 'can be signs you\'re around ovulation.'],
      ['Energy and mood lifting after a period', 'typical of the follicular phase.'],
    ],
    common: [],
  },
};
export const PHASE_ORDER = ['menstrual', 'follicular', 'ovulatory', 'luteal'];
