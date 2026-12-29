// Flow library: short flowing segments that chain into whole practices.
// A step is [pose, cue, breaths, detail?, mirror?]. 0.5 breath = one inhale or one exhale.
// {side}/{other} are filled in for one-sided segments, which run right then left.
// Positions: S standing, D down dog, T tabletop, R on your belly, Q seated, U on your back.

const st = (p, c, b = 0.5, d = '', m = 0) => ({ p, c, b, d, m });
const wave = (n, ...steps) => Array.from({ length: n }, () => steps).flat();

export const TIMES = [['morning', 'Morning', 'sun-horizon'], ['midday', 'Midday', 'sun'], ['evening', 'Evening', 'cloud-moon'], ['bedtime', 'Bedtime', 'moon-stars']];
export const LENGTHS = [15, 30, 45];
export const FOCUS = [
  ['mobility', 'Full body mobility', 'Mobility, balance and core in one flowing practice'],
  ['strength', 'Full body strength', 'Slow, strong holds and flowing strength work, head to toe'],
  ['hips', 'Hips mobility', 'Lunges, squats and openers for tight hips'],
  ['spine', 'Spine & back mobility', 'Waves, twists and gentle extension for a supple spine'],
  ['core', 'Core & stabilisers', 'Pilates, yoga and vinyasa blended: slow, controlled deep-core work'],
  ['balance', 'Balance', 'Wobbly, mindful one-legged work'],
  ['shoulders', 'Shoulders & neck', 'Pain relief and mobility for desk shoulders and a tight neck'],
];
// Until the new flow library is built, the new options borrow from the closest existing material.
const LIB_FOCUS = { mobility: 'full', strength: 'core' };

const SEG = [
  // ── arriving ──
  { id: 'arriveSeat', name: 'Arrive', from: 'Q', to: 'Q', tags: ['arrive'], lvl: 1, steps: [
    st('easySeat', 'Find a comfortable seat and close your eyes.', 2, 'Sit on a cushion if your hips like it. Breathe in through your nose, and let the breath out be long and slow.'),
    st('seatedReach', 'Inhale, float your arms up.'), st('easySeat', 'Exhale, hands come down to your knees.') ] },
  { id: 'arriveStand', name: 'Arrive', from: 'S', to: 'S', tags: ['arrive'], lvl: 1, steps: [
    st('mountain', 'Stand tall at the top of your mat, feet hip width apart.', 2, 'Soften your knees. Feel your weight spread through both feet, heels and toes. Let your shoulders drop away from your ears.'),
    st('prayer', 'Bring your hands to your heart.', 1) ] },
  { id: 'arriveBack', name: 'Arrive', from: 'U', to: 'U', tags: ['arrive'], lvl: 1, steps: [
    st('kneesBent', 'Lie on your back, knees bent, feet on the floor.', 2.5, 'One hand on your belly, one on your chest. Let the breath sink into the belly hand. Your lower back can soften towards the mat.') ] },

  // ── standing ──
  { id: 'sunBreath', name: 'Sun breaths', from: 'S', to: 'S', tags: ['warm', 'shoulders', 'energy'], lvl: 1, steps: [
    ...wave(3, st('armsUp', 'Inhale, sweep your arms up.'), st('prayer', 'Exhale, hands through your heart.')) ] },
  { id: 'sideReach', name: 'Standing side reach', from: 'S', to: 'S', tags: ['warm', 'spine', 'shoulders'], lvl: 1, sided: 1, steps: [
    st('armsUp', 'Inhale, arms up.'), st('sideReach', 'Exhale, lean to the {side}, long through your waist.', 1.5, 'Ribs lift away from your hips. Keep both feet heavy.'), st('armsUp', 'Inhale, back to centre.'), st('mountain', 'Exhale, arms float down.') ] },
  { id: 'halfSalute', name: 'Half sun salutation', from: 'S', to: 'S', tags: ['warm', 'spine', 'energy'], lvl: 1, steps: [
    ...wave(2, st('armsUp', 'Inhale, arms up.'), st('fold', 'Exhale, soft knees, fold.'), st('halfLift', 'Inhale, lengthen halfway.'), st('fold', 'Exhale, fold.')),
    st('ragdoll', 'Hold your elbows and sway, ragdoll.', 1.5, 'Let your head hang heavy. Knees as bent as you like.'),
    st('armsUp', 'Inhale, roll up slowly, arms high.', 1), st('prayer', 'Exhale, hands to heart.') ] },
  { id: 'chairFlow', name: 'Chair waves', from: 'S', to: 'S', tags: ['core', 'hips', 'energy'], lvl: 2, steps: [
    st('armsUp', 'Inhale, arms up.'), st('chair', 'Exhale, sit back into chair.', 1.5, 'Weight in your heels, knees tracking over your toes, ribs soft.'),
    ...wave(2, st('armsUp', 'Inhale, rise up.'), st('chair', 'Exhale, sink back down.')),
    st('chair', 'Hold, and breathe.', 1.5), st('mountain', 'Exhale, stand and shake it out.') ] },
  { id: 'chairTwist', name: 'Chair twist', from: 'S', to: 'S', tags: ['spine', 'core'], lvl: 2, sided: 1, steps: [
    st('chair', 'Inhale, sit back into chair.'), st('chairPrayer', 'Exhale, hands to heart, twist to the {side}.', 2, 'Knees stay level. Turn from your ribs, not your lower back.'),
    st('chair', 'Inhale, back to centre.'), st('mountain', 'Exhale, stand tall.') ] },
  { id: 'kneeBalance', name: 'Knee lift balance', from: 'S', to: 'S', tags: ['balance', 'core'], lvl: 1, sided: 1, steps: [
    st('kneeHug', 'Hug your {side} knee in.', 1), st('kneeLift', 'Inhale, arms up, knee stays lifted.', 1.5, 'Press down through your standing foot. The tiny wobbles in your ankle are the point: that is your balance learning.'),
    ...wave(2, st('kneeHug', 'Exhale, hug it in.'), st('kneeLift', 'Inhale, reach up.')),
    st('mountain', 'Exhale, slowly lower your foot.') ] },
  { id: 'treeFlow', name: 'Tree', from: 'S', to: 'S', tags: ['balance', 'hips'], lvl: 1, sided: 1, steps: [
    st('treePrayer', 'Bring your {side} foot to your calf or inner thigh, hands to heart.', 1.5, 'Avoid pressing into the side of the knee. Hips stay level.'),
    st('tree', 'Inhale, grow your branches up.', 2, 'Soft gaze on one still point. If you wobble, smile and come back.'),
    st('treePrayer', 'Exhale, hands to heart.'), st('mountain', 'Lower the foot.') ] },
  { id: 'dancerFlow', name: 'Dancer', from: 'S', to: 'S', tags: ['balance', 'shoulders', 'hips'], lvl: 2, sided: 1, steps: [
    st('mountain', 'Shift your weight onto your {other} foot.'), st('dancer', 'Catch your {side} foot and kick back into dancer.', 2.5, 'Kick into your hand instead of pulling. Keep it small and steady, no need to tip far.'),
    st('kneeHug', 'Release and hug the knee in.'), st('mountain', 'Stand tall.') ] },
  { id: 'warrior3Flow', name: 'Airplane to warrior three', from: 'S', to: 'S', tags: ['balance', 'core'], lvl: 2, sided: 1, steps: [
    st('mountain', 'Weight onto your {other} foot.'),
    st('airplane', 'Hinge forward, your {side} leg floats back, arms like wings.', 1.5, 'Hips square to the floor. Standing knee soft.'),
    st('warrior3', 'Reach your arms forward, warrior three.', 1.5, 'Long line from fingertips to heel. Breathe into the wobble.'),
    st('airplane', 'Arms back to wings.'), st('kneeHug', 'Draw the knee in and rise.'), st('mountain', 'Lower down.') ] },
  { id: 'squatFlow', name: 'Squat waves', from: 'S', to: 'S', tags: ['hips', 'back'], lvl: 1, steps: [
    st('fold', 'Exhale, soft fold.'), st('squat', 'Bend your knees into a low squat, hands to heart.', 2, 'Heels can lift, or sit on a block. Elbows gently press your knees open.'),
    ...wave(2, st('fold', 'Inhale, straighten your legs.'), st('squat', 'Exhale, sink back down.')),
    st('fold', 'Inhale, lift your hips.'), st('halfLift', 'Lengthen halfway.'), st('armsUp', 'Rise all the way up.', 1), st('prayer', 'Hands to heart.') ] },

  // ── from down dog, back to down dog ──
  { id: 'dogWaves', name: 'Down dog waves', from: 'D', to: 'D', tags: ['warm', 'shoulders', 'spine'], lvl: 1, steps: [
    st('downDog', 'Settle into down dog. Bend your knees as much as you like.', 1), st('dogPedal', 'Pedal your feet, one heel then the other.', 2),
    ...wave(2, st('plank', 'Inhale, shift forward to plank.'), st('downDog', 'Exhale, press back to down dog.'))] },
  { id: 'lungeWave', name: 'Low lunge waves', from: 'D', to: 'D', tags: ['hips', 'back'], lvl: 1, sided: 1, steps: [
    st('lowLungeHands', 'Step your {side} foot forward and lower your back knee.', 1),
    st('lowLunge', 'Inhale, rise up, arms high.'),
    ...wave(2, st('lungeSway', 'Exhale, glide your hips forward.'), st('lowLunge', 'Inhale, draw back.')),
    st('halfSplit', 'Exhale, shift back to half split, flex your front foot.', 2, 'Hips over your back knee. Soft bend in the front knee is perfect.'),
    st('lowLungeHands', 'Inhale, glide forward.'), st('downDog', 'Exhale, step back to down dog.', 1) ] },
  { id: 'warriorDance', name: 'Warrior dance', from: 'D', to: 'D', tags: ['hips', 'shoulders', 'energy'], lvl: 2, sided: 1, steps: [
    st('lowLungeHands', 'Step your {side} foot forward.'), st('warrior1', 'Spin your back heel down, rise to warrior one.', 1),
    st('warrior2', 'Exhale, open to warrior two.', 1),
    ...wave(2, st('reverseWarrior', 'Inhale, reverse warrior.'), st('sideAngle', 'Exhale, forearm to thigh, side angle.')),
    st('warrior2', 'Inhale, warrior two.'), st('lowLungeHands', 'Exhale, windmill your hands down.'), st('downDog', 'Step back to down dog.', 1) ] },
  { id: 'crescentFlow', name: 'Crescent to warrior three', from: 'D', to: 'D', tags: ['balance', 'core', 'energy'], lvl: 3, sided: 1, steps: [
    st('lowLungeHands', 'Step your {side} foot forward.'), st('highLunge', 'Inhale, rise to high lunge.', 1),
    st('warrior3', 'Shift forward and float your back leg into warrior three.', 1.5, 'Arms can go forward or back like wings. Standing knee soft.'),
    st('highLunge', 'Exhale, step back to high lunge.'), st('highLunge', 'Hold, belly gently drawn in.', 1.5),
    st('lowLungeHands', 'Hands down.'), st('downDog', 'Step back to down dog.', 1) ] },
  { id: 'pyramidFlow', name: 'Pyramid', from: 'D', to: 'D', tags: ['hips', 'spine'], lvl: 2, sided: 1, steps: [
    st('lowLungeHands', 'Step your {side} foot forward.'), st('pyramid', 'Straighten your front leg and fold into pyramid.', 2.5, 'Back heel down, hips square. A small bend in the front knee keeps your hamstring happy.'),
    st('lowLungeHands', 'Bend the front knee.'), st('downDog', 'Step back to down dog.', 1) ] },
  { id: 'threeLegCore', name: 'Three-legged dog crunches', from: 'D', to: 'D', tags: ['core'], lvl: 2, sided: 1, steps: [
    st('threeLegDog', 'Inhale, lift your {side} leg.'),
    ...wave(3, st('dogKnee', 'Exhale, knee to nose, round your back.'), st('threeLegDog', 'Inhale, reach the leg long.')),
    st('dogKnee', 'Hold, and press the floor away.', 1.5), st('downDog', 'Step back to down dog.', 1) ] },
  { id: 'kneeCore', name: 'Plank knee to nose', from: 'D', to: 'D', tags: ['core'], lvl: 2, sided: 1, steps: [
    st('plank', 'Inhale, shift forward to plank.'),
    ...wave(3, st('tableKnee', 'Exhale, {side} knee to nose, round your back.'), st('plank', 'Inhale, step it back to plank.')),
    st('tableKnee', 'Hold the knee in, press the floor away.', 1.5), st('downDog', 'Exhale, lift back to down dog.', 1) ] },
  { id: 'kneesVinyasa', name: 'Gentle vinyasa', from: 'D', to: 'D', tags: ['core', 'shoulders', 'energy'], lvl: 2, steps: [
    st('plank', 'Inhale, shift forward to plank.'), st('kneelPlank', 'Lower your knees.'),
    st('lowPush', 'Exhale, lower halfway, elbows hugging in.'), st('babyCobra', 'Inhale, baby cobra.'),
    st('table', 'Exhale, press back to tabletop.'), st('downDog', 'Tuck your toes and lift to down dog.', 1) ] },

  // ── tabletop ──
  { id: 'catCow', name: 'Cat cow', from: 'T', to: 'T', tags: ['warm', 'spine', 'back'], lvl: 1, steps: [
    ...wave(4, st('cow', 'Inhale, cow, heart forward.'), st('cat', 'Exhale, cat, round up.')), st('table', 'Back to neutral.') ] },
  { id: 'tableCircles', name: 'Tabletop circles', from: 'T', to: 'T', tags: ['warm', 'hips', 'spine', 'back'], lvl: 1, steps: [
    ...wave(3, st('child', 'Circle your hips back.'), st('cow', 'Around and forward.'), st('table', 'And through the middle.')), st('table', 'Now circle the other way.', 1),
    ...wave(2, st('cat', 'Round.'), st('child', 'Back.'), st('table', 'Forward.')) ] },
  { id: 'birdDogFlow', name: 'Bird dog', from: 'T', to: 'T', tags: ['core', 'balance', 'back'], lvl: 1, sided: 1, steps: [
    st('birdDog', 'Inhale, reach your {other} arm and {side} leg long.', 1),
    ...wave(2, st('birdDogCrunch', 'Exhale, elbow to knee.'), st('birdDog', 'Inhale, reach long.')),
    st('birdDog', 'Hold, long and steady.', 2, 'Belly gently drawn in, hips level. Imagine a cup of tea balanced on your lower back.'),
    st('table', 'Exhale, return to tabletop.') ] },
  { id: 'threadNeedle', name: 'Thread the needle', from: 'T', to: 'T', tags: ['shoulders', 'spine', 'cool'], lvl: 1, sided: 1, steps: [
    st('table', 'Inhale, reach your {side} arm up to the sky.'), st('threadNeedle', 'Exhale, thread it under, shoulder to the floor.', 3, 'Let your upper back melt. Hips stay over your knees.'),
    st('table', 'Unwind back to tabletop.') ] },
  { id: 'childFlow', name: "Child's pose", from: 'T', to: 'T', tags: ['back', 'calm', 'cool'], lvl: 1, steps: [
    st('child', 'Sink back into child\'s pose.', 3, 'Knees wide if that is kinder on your back. Breathe into the back of your ribs.'),
    st('childReach', 'Walk your hands to the right.', 1.5), st('childReach', 'Now walk them to the left.', 1.5, '', 1),
    st('table', 'Come back to tabletop.') ] },
  { id: 'kneelFlow', name: 'Kneeling waves', from: 'T', to: 'T', tags: ['core', 'hips'], lvl: 1, steps: [
    st('heels', 'Sit back on your heels.'),
    ...wave(3, st('tallKneel', 'Inhale, rise to a tall kneel, arms up.'), st('heels', 'Exhale, sit back down.')),
    st('kneelBack', 'Lean back an inch, glutes on, chin tucked.', 1.5, 'Only as far as your core can hold you. Your lower back stays long.'),
    st('table', 'Come forward to tabletop.') ] },

  // ── on your belly ──
  { id: 'cobraWaves', name: 'Cobra waves', from: 'R', to: 'R', tags: ['spine', 'shoulders'], lvl: 1, steps: [
    ...wave(3, st('babyCobra', 'Inhale, baby cobra, chest lifts a little.'), st('prone', 'Exhale, lower down.')),
    st('sphinx', 'Come onto your forearms, sphinx.', 3, 'Elbows under shoulders. Draw your belly gently in and lengthen your tailbone back.'),
    st('prone', 'Lower down and turn your head.', 1) ] },
  { id: 'locustFlow', name: 'Gentle locust', from: 'R', to: 'R', tags: ['core', 'back', 'shoulders'], lvl: 2, steps: [
    ...wave(3, st('locust', 'Inhale, float your chest, arms and legs.'), st('prone', 'Exhale, release.')),
    st('locust', 'Hold, gaze down, neck long.', 1.5), st('prone', 'Rest your cheek on your hands.', 1) ] },

  // ── seated ──
  { id: 'seatedWaves', name: 'Seated waves', from: 'Q', to: 'Q', tags: ['warm', 'spine', 'back'], lvl: 1, steps: [
    ...wave(3, st('seatedReach', 'Inhale, arms up.'), st('seatedRoll', 'Exhale, round your spine, hands to your knees.')),
    st('seatedSide', 'Inhale, lean to the right.', 1.5), st('seatedSide', 'Now lean to the left.', 1.5, '', 1), st('easySeat', 'Back to centre.') ] },
  { id: 'neckRelease', name: 'Neck and shoulder release', from: 'Q', to: 'Q', tags: ['shoulders', 'calm', 'warm'], lvl: 1, steps: [
    st('easySeat', 'Drop your right ear towards your right shoulder.', 2, 'Let the weight of your head do the work.'), st('easySeat', 'Now your left ear to your left shoulder.', 2, '', 1),
    ...wave(2, st('seatedRoll', 'Roll your shoulders up and back.'), st('easySeat', 'And down.')), st('easySeat', 'Chin to chest, breathe into the back of your neck.', 1.5) ] },
  { id: 'seatedTwist', name: 'Seated twist', from: 'Q', to: 'Q', tags: ['spine', 'back', 'cool'], lvl: 1, sided: 1, steps: [
    st('staff', 'Extend your legs.'), st('seatedTwist', 'Bend your {side} knee and twist towards it.', 3, 'Inhale to sit taller, exhale to twist a little further. Turn from your ribs, not your lower back.'),
    st('staff', 'Unwind.') ] },
  { id: 'foldFlow', name: 'Seated fold', from: 'Q', to: 'Q', tags: ['hips', 'calm', 'cool'], lvl: 1, steps: [
    st('staff', 'Legs long in front of you.'), st('seatedReach', 'Inhale, reach up.'), st('seatedFold', 'Exhale, fold forward with soft knees.', 3, 'Round as much as you like. This is a rest, not a reach.'),
    st('staff', 'Roll up slowly.', 1) ] },
  { id: 'butterfly', name: 'Butterfly', from: 'Q', to: 'Q', tags: ['hips', 'calm', 'cool'], lvl: 1, steps: [
    st('cobbler', 'Bring the soles of your feet together, knees heavy.', 3, 'Fold only as much as feels like a sigh.'), st('easySeat', 'Come back up.') ] },
  { id: 'boatCore', name: 'Boat rocks', from: 'Q', to: 'Q', tags: ['core'], lvl: 2, steps: [
    st('staff', 'Sit tall.'), st('boat', 'Lean back and lift your shins into boat.', 1.5, 'Lift your chest, hold behind your thighs if you need.'),
    ...wave(3, st('boatHollow', 'Exhale, rock back, legs long.'), st('boat', 'Inhale, come back.')),
    st('easySeat', 'Rest.', 1) ] },

  // ── on your back ──
  { id: 'pelvicTilts', name: 'Pelvic tilts', from: 'U', to: 'U', tags: ['back', 'core', 'warm', 'calm'], lvl: 1, steps: [
    ...wave(4, st('pelvicTilt', 'Exhale, gently flatten your low back.'), st('kneesBent', 'Inhale, release.')) ] },
  { id: 'bridgeWaves', name: 'Bridge waves', from: 'U', to: 'U', tags: ['back', 'hips', 'core'], lvl: 1, steps: [
    ...wave(3, st('bridge', 'Inhale, peel up into bridge.'), st('kneesBent', 'Exhale, roll down one bone at a time.')),
    st('bridge', 'Hold, press through your heels.', 2, 'Glutes doing the work, not your lower back. Knees stay hip width.'), st('kneesBent', 'Roll down.') ] },
  { id: 'deadBug', name: 'Dead bug', from: 'U', to: 'U', tags: ['core', 'back'], lvl: 1, steps: [
    st('deadBug', 'Lift your legs to tabletop, arms to the ceiling.', 1, 'Lower back heavy on the mat the whole time.'),
    ...wave(2, st('deadBugReach', 'Exhale, reach opposite arm and leg long.'), st('deadBug', 'Inhale, back.'), st('deadBugReach', 'Exhale, other side.', 0.5, '', 1), st('deadBug', 'Inhale, back.')),
    st('kneesChest', 'Hug your knees in.', 1) ] },
  { id: 'supineTwist', name: 'Supine twist', from: 'U', to: 'U', tags: ['spine', 'back', 'cool', 'calm'], lvl: 1, sided: 1, steps: [
    st('kneesBent', 'Knees bent, arms wide.'), st('supineTwist', 'Drop your knees to the {side}, look the other way.', 4, 'Let gravity do it. Keep the opposite shoulder heavy.'),
    st('kneesBent', 'Bring them back to centre.') ] },
  { id: 'figureFour', name: 'Reclined figure four', from: 'U', to: 'U', tags: ['hips', 'back', 'cool'], lvl: 1, sided: 1, steps: [
    st('kneesBent', 'Feet on the floor.'), st('figureFour', 'Cross your {side} ankle over your knee and draw your legs in.', 4, 'Flex the crossed foot to protect your knee. Head stays down.'),
    st('kneesBent', 'Release the foot.') ] },
  { id: 'kneesRock', name: 'Knees to chest', from: 'U', to: 'U', tags: ['back', 'calm', 'cool'], lvl: 1, steps: [
    st('kneesChest', 'Hug your knees in and rock gently side to side.', 3, 'A little massage for your lower back.'),
    st('happyBaby', 'Hold the outsides of your feet, happy baby.', 2), st('kneesChest', 'Hug in again.') ] },
  { id: 'legsUp', name: 'Legs up', from: 'U', to: 'U', tags: ['calm', 'cool'], lvl: 1, steps: [
    st('legsUp', 'Lift your legs up, or rest them on a wall.', 5, 'Let your legs be completely heavy. Breathe slow and low.'), st('kneesChest', 'Bend your knees in.') ] },
];

// How to get from one position to another, smoothly.
const BRIDGE = {
  'S>D': [st('fold', 'Exhale, fold, soft knees.'), st('plank', 'Plant your hands and step back to plank.', 1), st('downDog', 'Lift your hips to down dog.', 1)],
  'D>S': [st('fold', 'Walk your feet up to your hands.', 1), st('halfLift', 'Inhale, halfway lift.'), st('fold', 'Exhale, fold.'), st('armsUp', 'Inhale, roll all the way up, arms high.', 1), st('mountain', 'Exhale, arms down.')],
  'D>T': [st('table', 'Lower your knees to tabletop.', 1)],
  'T>D': [st('downDog', 'Tuck your toes and lift your hips to down dog.', 1)],
  'T>R': [st('kneelPlank', 'Walk your hands forward, knees down.'), st('lowPush', 'Exhale, lower halfway.'), st('prone', 'Lower all the way onto your belly.', 1)],
  'R>T': [st('child', 'Press back through child\'s pose.', 1), st('table', 'Come forward to tabletop.')],
  'T>Q': [st('heels', 'Sit back onto your heels.'), st('easySeat', 'Swing your legs around and come to sit.', 1)],
  'Q>T': [st('table', 'Come onto your hands and knees.', 1)],
  'Q>U': [st('kneesBent', 'Roll down slowly onto your back, knees bent.', 1.5)],
  'U>Q': [st('easySeat', 'Roll to one side and press up to sit.', 1.5)],
  'S>Q': [st('fold', 'Fold, soft knees.'), st('squat', 'Bend deep into a squat.', 1), st('easySeat', 'Lower your hips and come to sit.', 1)],
  'R>D': [st('table', 'Press up to tabletop.'), st('downDog', 'Lift to down dog.', 1)],
};
function route(a, b) {
  if (a === b) return [];
  const prev = { [a]: null }, q = [a];
  while (q.length) {
    const x = q.shift(); if (x === b) break;
    for (const k of Object.keys(BRIDGE)) { const [f, t] = k.split('>'); if (f === x && !(t in prev)) { prev[t] = x; q.push(t); } }
  }
  const path = []; for (let x = b; prev[x] != null; x = prev[x]) path.unshift(`${prev[x]}>${x}`);
  return path.flatMap(k => BRIDGE[k]);
}

const RANK = { S: 6, D: 5, T: 4, R: 3, Q: 2, U: 1 };
export const BREATH = 9; // seconds per full breath at the default pace

function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function hash(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
const secs = steps => steps.reduce((n, s) => n + s.b * BREATH, 0);
const segSecs = s => secs(s.steps) * (s.sided ? 2 : 1);

function expand(seg) {
  const fill = (s, side, other, m) => ({ ...s, c: s.c.replaceAll('{side}', side).replaceAll('{other}', other), d: s.d.replaceAll('{side}', side).replaceAll('{other}', other), m: m ^ s.m, seg: seg.name });
  if (!seg.sided) return seg.steps.map(s => fill(s, '', '', 0));
  return [...seg.steps.map(s => fill(s, 'right', 'left', 0)), ...seg.steps.map(s => fill(s, 'left', 'right', 1))];
}

const NAMES = {
  time: { morning: ['Sunrise', 'Early light', 'Wake-up', 'Dawn', 'Fresh start'], midday: ['Midday', 'Lunchtime', 'Desk-break', 'Bright', 'Recharge'], evening: ['Golden hour', 'Unwind', 'Dusk', 'After-work', 'Sunset'], bedtime: ['Moonlit', 'Lullaby', 'Pillow', 'Starlight', 'Night-time'] },
  focus: { full: ['flow', 'river', 'dance', 'tide', 'wave'], hips: ['hip release', 'hip waves', 'open hips', 'hip tide', 'hip melt'], spine: ['spine waves', 'spiral', 'unwind', 'backbone flow', 'ripple'], core: ['core glow', 'steady centre', 'deep core', 'stabiliser flow', 'strong middle'], balance: ['balance', 'wobble & steady', 'tightrope', 'flamingo', 'still point'], shoulders: ['shoulder melt', 'neck unknot', 'open heart', 'desk reset', 'soft shoulders'], back: ['back care', 'kind back', 'back soother', 'easy spine', 'low-back hug'] },
};

export const VARIANTS = 5;
export function makeFlow(time, minutes, focusKey, variant = 0) {
  const focus = LIB_FOCUS[focusKey] || focusKey;
  const r = rng(hash(`${time}|${minutes}|${focus}|${variant}`));
  const target = minutes * 60;
  const bed = time === 'bedtime', gentle = focus === 'back';
  const maxLvl = gentle || bed ? 1 : { morning: 2, midday: 3, evening: 2 }[time];
  const okPos = p => (bed || gentle ? !['S', 'D'].includes(p) : true);
  const usable = s => s.lvl <= maxLvl && okPos(s.from) && okPos(s.to) && !s.tags.includes('arrive');
  const pick = (list, score) => list.map(s => ({ s, k: score(s) + r() * 2 })).sort((a, b) => b.k - a.k).map(x => x.s);

  // arrive
  const arriveId = (bed ? (r() < 0.6 ? 'arriveBack' : 'arriveSeat') : gentle ? (r() < 0.5 ? 'arriveBack' : 'arriveSeat') : time === 'morning' || time === 'midday' ? (r() < 0.55 ? 'arriveStand' : 'arriveSeat') : (r() < 0.7 ? 'arriveSeat' : 'arriveStand'));
  const arrive = SEG.find(s => s.id === arriveId);
  const savasana = Math.max(30, Math.min(240, Math.round(target * 0.09 / BREATH) * BREATH));
  let budget = target - savasana - segSecs(arrive);
  const chosen = [], used = new Set([arrive.id]);
  const add = s => { chosen.push(s); used.add(s.id); budget -= segSecs(s) + 12; };

  // warm-up near where you arrived
  const warmFrom = { S: ['S', 'D'], Q: ['Q', 'T'], U: ['U', 'Q', 'T'] }[arrive.from];
  const warm = pick(SEG.filter(s => usable(s) && s.tags.includes('warm') && (s.from === arrive.from || (minutes >= 15 && warmFrom.includes(s.from)))), s => (s.from === arrive.from ? 3 : 0) + (s.tags.includes(focus) ? 2 : 0));
  for (const s of warm.slice(0, minutes >= 20 ? 2 : 1)) if (segSecs(s) < budget * 0.6) add(s);

  // the guaranteed blocks: core + balance for anything 15 min+ that isn't purely restful
  const needs = [];
  if (minutes >= 15 && !bed) needs.push('core');
  if (minutes >= 15 && !bed && !gentle) needs.push('balance');
  if (focus !== 'full' && !needs.includes(focus)) needs.unshift(focus);
  for (const n of needs) {
    const c = pick(SEG.filter(s => usable(s) && !used.has(s.id) && s.tags.includes(n) && !s.tags.includes('cool')), s => (s.tags.includes(focus) ? 2 : 0));
    const s = c.find(x => segSecs(x) <= budget); if (s) add(s);
  }

  // cool-down reserve
  const cools = pick(SEG.filter(s => usable(s) && !used.has(s.id) && s.tags.includes('cool')), s => (s.tags.includes(focus) ? 3 : 0) + (s.from === 'U' ? 1 : 0) + (bed && s.tags.includes('calm') ? 2 : 0));
  const coolN = minutes >= 20 ? 2 : 1;
  const coolPick = []; let coolBudget = 0;
  for (const s of cools) { if (coolPick.length >= coolN) break; if (segSecs(s) <= Math.max(60, budget * 0.35)) { coolPick.push(s); used.add(s.id); coolBudget += segSecs(s) + 12; } }
  budget -= coolBudget;

  // main: fill the rest
  const energyBias = s => (time === 'morning' || time === 'midday' ? (s.tags.includes('energy') ? 1 : 0) : (s.tags.includes('calm') ? 1 : 0));
  const main = pick(SEG.filter(s => usable(s) && !used.has(s.id) && !s.tags.includes('cool')), s => (focus === 'full' ? 1.5 : s.tags.includes(focus) ? 4 : 0) + energyBias(s) + (s.tags.includes('warm') ? -1.5 : 0));
  for (const s of main) { if (budget < 30) break; if (segSecs(s) <= budget + 20) add(s); }
  // short on material (bedtime, back care): bring in more of the slow floor pieces
  for (const s of pick(SEG.filter(x => usable(x) && !used.has(x.id)), x => (x.tags.includes(focus) ? 2 : 0) + (x.tags.includes('calm') ? 1 : 0))) { if (budget < 30) break; if (segSecs(s) <= budget + 20) { add(s); coolPick.push(chosen.pop()); } }

  // order: arrive, then everything from standing down to the floor
  const warmIds = new Set(warm.map(s => s.id));
  const w = chosen.filter(s => warmIds.has(s.id)).sort((a, b) => (arrive.from === 'S' ? RANK[b.from] - RANK[a.from] : RANK[a.from] - RANK[b.from]));
  const m = chosen.filter(s => !warmIds.has(s.id)).sort((a, b) => RANK[b.from] - RANK[a.from] || r() - 0.5);
  const c = coolPick.sort((a, b) => RANK[b.from] - RANK[a.from]);
  const segs = [arrive, ...w, ...m, ...c];
  const steps = []; let pos = arrive.from;
  for (const s of segs) { steps.push(...route(pos, s.from).map(x => ({ ...x, seg: 'Transition', bridge: 1 }))); steps.push(...expand(s)); pos = s.to; }
  steps.push(...route(pos, 'U').map(x => ({ ...x, seg: 'Transition', bridge: 1 })));
  // still short? Linger longer in the holds.
  const holdSecs = secs(steps.filter(x => x.b >= 1.5));
  const short = target - savasana - secs(steps);
  if (short > 30 && holdSecs) { const f = Math.min(2.2, 1 + short / holdSecs); for (const x of steps) if (x.b >= 1.5) x.b = Math.round(x.b * f * 2) / 2; }
  // savasana absorbs the difference so the flow lands on time
  let rest = target - secs(steps);
  rest = Math.max(30, Math.min(rest, 300));
  const rb = Math.round(rest / BREATH * 2) / 2;
  steps.push({ p: 'savasana', c: 'Lie all the way down and rest.', b: Math.max(2, rb - 2), d: 'Let your whole body go heavy. Nothing to do now. Just breathe.', m: 0, seg: 'Rest' });
  steps.push({ p: 'kneesBent', c: 'Wiggle your fingers and toes. Roll to your side when you are ready.', b: 2, d: '', m: 0, seg: 'Rest' });

  const nm = NAMES.time[time][variant % 5] + ' ' + NAMES.focus[focus][(variant * 3 + minutes) % 5];
  return { id: `${time}-${minutes}-${focusKey}-${variant}`, name: nm[0].toUpperCase() + nm.slice(1), time, minutes, focus: focusKey, steps, secs: secs(steps), segs: segs.map(s => s.name).concat('Rest') };
}

export function catalog() {
  const all = [], seen = new Set();
  for (const [t] of TIMES) for (const m of LENGTHS) for (const [f] of FOCUS) for (let v = 0; v < VARIANTS; v++) {
    const fl = makeFlow(t, m, f, v), sig = fl.steps.map(s => s.p + s.m).join(',');
    if (seen.has(sig)) continue; seen.add(sig); all.push({ id: fl.id, time: t, minutes: m, focus: f, variant: v, name: fl.name });
  }
  return all;
}
