// Static content: options for logging, phase guidance, movement & food ideas, rituals, Learn library.

export const OPTS = {
  bleed: [['period', 'Period', '🩸'], ['spotting', 'Spotting', '•'], ['withdrawal', 'Withdrawal bleed', '◐'], ['breakthrough', 'Breakthrough bleed', '◉']],
  flow: [['light', 'Light'], ['medium', 'Medium'], ['heavy', 'Heavy']],
  pain: [['cramps', 'Cramps', '⚡'], ['pelvic', 'Pelvic pain', '🌀'], ['headache', 'Headache', '🤕'], ['back', 'Back pain', '🦴'], ['breasts', 'Breast tenderness', '💗'], ['joints', 'Joint pain', '🦵']],
  mood: [['happy', 'Happy', '😊'], ['calm', 'Calm', '🌿'], ['energetic', 'Energetic', '✨'], ['sensitive', 'Sensitive', '🫧'], ['sad', 'Sad', '🌧️'], ['anxious', 'Anxious', '🌪️'], ['irritable', 'Irritable', '🌶️'], ['swings', 'Mood swings', '🎢'], ['stressed', 'Stressed', '📈'], ['low', 'Low', '☁️']],
  energy: [['exhausted', 'Exhausted', 1], ['low', 'Low', 2], ['okay', 'Okay', 3], ['high', 'High', 4]],
  body: [['fatigue', 'Fatigue', '😴'], ['brainfog', 'Brain fog', '🌫️'], ['insomnia', 'Insomnia', '🌙'], ['bloating', 'Bloating', '🎈'], ['acne', 'Acne', '🔴'], ['hairfall', 'Hair fall', '💇‍♀️'], ['cravings', 'Cravings', '🍫'], ['nausea', 'Nausea', '🤢'], ['discharge', 'Discharge', '💧']],
};
export const label = (group, id) => (OPTS[group].find(o => o[0] === id) || [id, id])[1];
export const ENERGY_SCORE = { exhausted: 20, low: 42, okay: 66, high: 90 };
export const MOOD_DELTA = { happy: 6, calm: 5, energetic: 6, sensitive: -2, sad: -6, anxious: -6, irritable: -4, swings: -4, stressed: -5, low: -6 };

export const PHASES = {
  menstrual: {
    name: 'Menstrual', short: 'Rest & restore', color: 'menstrual',
    line: 'Energy often dips while you bleed — warmth, iron and gentle movement help.',
    cravings: 'Cravings can run higher. Warm, filling meals with protein and iron are your friends.',
    move: 'Go by feel: walking, yoga or an easy elliptical session. Rest days count.',
    sleep: 'Cramps can break up sleep. A heat pad before bed helps many people.',
  },
  follicular: {
    name: 'Follicular', short: 'Build momentum', color: 'follicular',
    line: 'Energy is usually on your side right now — a lovely window for more active days.',
    cravings: 'Cravings are usually quieter now — a nice window to enjoy meals without much planning.',
    move: 'Energy is climbing — a good window for heavier lifting, pole practice or a longer session.',
    sleep: 'Sleep often feels easier in this phase.',
  },
  ovulatory: {
    name: 'Ovulatory', short: 'Peak energy', color: 'ovulatory',
    line: 'Many people feel most social and strong around now. Enjoy it.',
    cravings: 'Appetite is often at its lowest — keep protein up so energy stays steady.',
    move: 'Peak strength window for many: heavy lifting, intervals, new pole tricks.',
    sleep: 'Nothing special needed — keep your usual rhythm.',
  },
  luteal: {
    name: 'Luteal', short: 'Wind down & nourish', color: 'luteal',
    line: 'Wind down and turn inward — nourish and restore.',
    cravings: 'Hunger often rises in the days before a period. Regular meals beat white-knuckling it.',
    move: 'Moderate movement suits most: steady elliptical, lighter lifting, yoga.',
    sleep: 'Body temperature runs higher after ovulation — a cooler bedroom can help.',
  },
  unknown: {
    name: 'Your rhythm', short: 'Follow your body', color: 'unknown',
    line: "Your cycles vary, so instead of guessing a phase, Cycle follows what you log.",
    cravings: 'Notice your hunger pattern this week — log cravings and Cycle will look for links.',
    move: 'Let your energy and last night\'s sleep decide today\'s intensity.',
    sleep: 'Steady wake times help when everything else varies.',
  },
};

export const MOVE = {
  menstrual: [['Gentle walk', 'Low impact · Outdoors · Mood support', 25, 'Easy'], ['Restorative yoga', 'Hips & lower back · Nervous system support', 20, 'Easy'], ['Easy elliptical', 'Steady, conversational pace', 25, 'Easy']],
  follicular: [['Strength session', 'Progressive lifting · Lower body focus', 45, 'Moderate–hard'], ['Pole practice', 'Spins, climbs and conditioning', 45, 'Moderate'], ['Elliptical intervals', '6 × 1 min hard / 2 min easy', 30, 'Moderate–hard']],
  ovulatory: [['Heavy lifting', 'Compound lifts · Go for a top set', 50, 'Hard'], ['Pole: new tricks', 'Try the move you\'ve been working up to', 45, 'Hard'], ['Elliptical intervals', '8 × 1 min hard / 1 min easy', 30, 'Hard']],
  luteal: [['Steady elliptical', 'Moderate, even pace', 35, 'Moderate'], ['Light lifting', 'Moderate weights · Steady pace', 35, 'Moderate'], ['Yoga flow', 'Wind down · Mobility', 30, 'Easy']],
  unknown: [['Strength session', 'Lifting helps insulin sensitivity', 40, 'Moderate'], ['Elliptical', 'Pick the pace your energy allows', 30, 'Any'], ['Pole or yoga', 'Whatever feels good today', 30, 'Any']],
};

export const NOURISH = {
  menstrual: ['Iron-rich foods (red meat, lentils, spinach) with vitamin C to absorb them', 'Warm, salty broths and soups if you feel drained', 'Dark chocolate counts as a treat, not a failure'],
  follicular: ['Protein at every meal keeps energy steady', 'Fermented foods and lots of plants for variety', 'A good time to try new recipes'],
  ovulatory: ['Fibre-rich veg and wholegrains', 'Keep protein up — appetite can dip', 'Plenty of water around harder sessions'],
  luteal: ['Magnesium-rich foods: nuts, seeds, beans, dark chocolate', 'Complex carbs in the evening can help sleep', 'Eat regularly to blunt late-day cravings'],
  unknown: ['Protein + fibre at each meal for steadier blood sugar', 'Regular meal times help when cycles don\'t', 'Notice patterns: log cravings and bloating'],
};

export const RITUALS = [
  { id: 'winddown', name: 'Evening wind-down', min: 10, when: ['luteal', 'menstrual', 'unknown', 'lowsleep'], steps: ['Dim the lights and put your phone across the room', 'Warm shower or wash your face slowly', 'Write tomorrow\'s top 3 so your brain can let go', 'Five slow breaths, longer out than in'] },
  { id: 'box', name: 'Box breathing', min: 4, when: ['anxious', 'luteal', 'unknown'], steps: ['Breathe in for 4', 'Hold for 4', 'Out for 4', 'Hold for 4 — repeat for 4 minutes'] },
  { id: 'heat', name: 'Heat & stretch', min: 10, when: ['menstrual'], steps: ['Heat pad on your lower belly or back', 'Child\'s pose, 1 minute', 'Reclined butterfly, 2 minutes', 'Knees-to-chest rocking, 1 minute'] },
  { id: 'light', name: 'Morning light walk', min: 10, when: ['follicular', 'ovulatory', 'lowsleep', 'unknown'], steps: ['Get outside within an hour of waking', 'No sunglasses if it\'s safe and comfortable', 'Walk at an easy pace for 10 minutes'] },
  { id: 'legs', name: 'Legs up the wall', min: 5, when: ['luteal', 'menstrual'], steps: ['Lie down with your legs resting up a wall', 'Arms out, palms up', 'Stay for 5 minutes, breathing slowly'] },
];

export const LEARN = [
  {
    id: 'pmos', title: 'What is PMOS (formerly PCOS)?', tag: 'Featured', mins: 3,
    body: [
      'In 2026 an international expert consensus published in The Lancet renamed polycystic ovary syndrome (PCOS) to polyendocrine metabolic ovarian syndrome (PMOS). The condition is the same — the name now describes it more accurately.',
      '"Polycystic" was misleading: what shows on ultrasound are usually many small, immature follicles, not true cysts. The new name puts the focus where it belongs — several hormone systems (polyendocrine), metabolism (insulin resistance, long-term diabetes and heart risk) and the ovaries.',
      'Common features include irregular or absent ovulation (long or unpredictable cycles), signs of higher androgens (acne, unwanted hair growth, scalp hair thinning) and metabolic changes. Not everyone has all of them.',
      'What helps is the same as before the rename: managing symptoms, looking after metabolic health (movement, sleep, food that keeps blood sugar steady), and support for fertility when it matters to you.',
    ], source: 'The Lancet renaming consensus (2026); International Evidence-based PCOS Guideline (2023).',
  },
  {
    id: 'normal', title: 'What counts as a "typical" cycle?', tag: 'Cycles', mins: 2,
    body: [
      'Clinicians use the FIGO 2018 definitions for adults: a cycle (first day of one period to the first day of the next) of 24–38 days, bleeding that lasts up to 8 days, and a difference of no more than about 7–9 days between your shortest and longest cycle.',
      'Outside those ranges isn\'t automatically a problem, but it\'s useful information for a doctor — which is exactly what the Insights tab collects for you.',
      'Cycle counts from the first day of real bleeding. Spotting before a period doesn\'t start a new cycle.',
    ], source: 'FIGO AUB System 1, 2018 revision.',
  },
  {
    id: 'predict', title: 'Why Cycle doesn\'t always guess a date', tag: 'Cycles', mins: 2,
    body: [
      'Most apps quietly assume a 28-day cycle and show a confident date. When cycles vary a lot, that date is mostly fiction — and a wrong "late" date causes needless worry.',
      'Cycle only shows a predicted date when your recent cycles are consistent (they vary by 7 days or less). Otherwise it counts days since your last period and, if you ask, shows the range between your shortest and longest recent cycle.',
      'Ovulation and fertile-window estimates are hidden by default when cycles vary, because a calendar estimate of ovulation is unreliable when ovulation timing changes. Never use these estimates as contraception.',
    ], source: '',
  },
  {
    id: 'pill', title: 'Coming off the pill', tag: 'Cycles', mins: 3,
    body: [
      'The bleed you get on the pill — and the first one after stopping — is a withdrawal bleed: it\'s caused by the drop in pill hormones, not by your own ovulation. Log it as "Withdrawal bleed" so it doesn\'t skew your cycle statistics.',
      'Most people get a natural period within 1–3 months of stopping. The first few cycles are often irregular while your own hormone rhythm takes over.',
      'The pill can mask an underlying pattern (like PMOS) that was there before. If you have no period by 3 months after stopping, and you\'re not pregnant, it\'s worth seeing a doctor — Cycle will flag this for you.',
    ], source: 'NHS; ACOG patient guidance.',
  },
  {
    id: 'bleeds', title: 'Period, spotting, breakthrough, withdrawal', tag: 'Basics', mins: 2,
    body: [
      'Period: your own menstrual bleed — flow you\'d need a pad, tampon or cup for. This starts a new cycle.',
      'Spotting: a few drops or light brown discharge, often around ovulation or just before a period.',
      'Breakthrough bleed: unexpected bleeding while on hormonal contraception.',
      'Withdrawal bleed: bleeding caused by stopping hormones, like the pill-free week or after quitting the pill.',
    ], source: '',
  },
  {
    id: 'doctor', title: 'When to talk to a clinician', tag: 'Basics', mins: 2,
    body: [
      'Book an appointment if you have: no period for 3 months (and you\'re not pregnant), bleeding between periods or after sex, periods longer than 8 days, cycles regularly shorter than 24 or longer than 38 days, pain that stops you from doing normal things, or a big change from your usual pattern.',
      'Get urgent care for very heavy bleeding (soaking a pad or tampon every hour for several hours), bleeding with dizziness or fainting, or severe sudden pelvic pain — especially if you could be pregnant.',
      'Tip: use "Add to doctor questions" on any pattern note, then show the list (or export it) at your appointment.',
    ], source: '',
  },
  {
    id: 'sleep', title: 'Sleep and your cycle', tag: 'Sleep', mins: 2,
    body: [
      'After ovulation, progesterone nudges your core temperature up a little, and many people sleep more lightly in the days before their period. A cooler room helps.',
      'People with PMOS have a higher rate of sleep problems, including sleep apnoea — loud snoring, gasping or daytime sleepiness despite enough hours is worth mentioning to a doctor.',
      'Wearable sleep data often misreads quiet wakefulness as sleep (or the reverse). That\'s why Cycle lets you correct any night — your edits always win over the Health import.',
    ], source: 'International PCOS Guideline (2023).',
  },
  {
    id: 'move', title: 'Movement, steps and insulin', tag: 'Move', mins: 2,
    body: [
      'Muscles are the biggest user of blood sugar. Both strength training and cardio improve insulin sensitivity, which matters for PMOS.',
      'Guidelines suggest at least 150 minutes of moderate activity a week (or 75 vigorous) plus muscle-strengthening on 2 days. Lifting, pole and the elliptical all count.',
      'Daily steps are a simple anchor: a short walk after meals can blunt blood-sugar spikes.',
    ], source: 'International PCOS Guideline (2023); WHO activity guidelines.',
  },
  {
    id: 'syncing', title: 'Cycle-syncing workouts: what the evidence says', tag: 'Move', mins: 2,
    body: [
      'Phase-based training is popular, but research is limited and mixed: small studies, different methods, and no clear proof that matching workouts to phases beats consistent training.',
      'What does hold up: energy, sleep and symptoms genuinely vary for many people. So treat the phase suggestions in Cycle as ideas — and let how you actually feel (and last night\'s sleep) decide.',
    ], source: 'Systematic reviews on menstrual cycle phase and exercise performance (2020–2024).',
  },
  {
    id: 'supps', title: 'Supplements people with PMOS ask about', tag: 'Nourish', mins: 2,
    body: [
      'Inositol (myo- or D-chiro-): some studies show benefits for cycles and insulin markers, but the 2023 international guideline still calls it experimental — evidence is emerging, not settled.',
      'Vitamin D: worth testing; supplementing helps if you\'re low.',
      'Cycle never suggests supplements or doses — it only reminds you about what you and your doctor have chosen. Add them under Wellness → Medications.',
    ], source: 'International PCOS Guideline (2023).',
  },
];
