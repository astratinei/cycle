// Flow library: choreographed sequences that chain into whole practices, linked by vinyasas.
// A step is [pose, cue, breaths, detail?, mirror?]. 0.5 breath = one inhale or one exhale.
// One movement per inhale or exhale, like flowing to a beat; holds are short in the day and longer at morning and bedtime.
// {side}/{other} are filled in for one-sided sequences, which run right then left.
// VIN('cue') is a vinyasa: plank (with that cue) → chaturanga or knees-chest-chin → upward dog or baby cobra → down dog.
// Positions: S standing, D down dog, T tabletop, R on your belly, Q seated, U on your back.

import { clipSecs } from './voiceclips.js';

const st = (p, c, b = 0.5, d = '', m = 0) => ({ p, c, b, d, m });
const wave = (n, ...steps) => Array.from({ length: n }, () => steps).flat();
const VIN = (c = 'Inhale, step back to plank.') => ({ vin: 1, c });

export const TIMES = [['morning', 'Morning', 'sun-horizon'], ['midday', 'Midday', 'sun'], ['evening', 'Evening', 'cloud-moon'], ['bedtime', 'Bedtime', 'moon-stars']];
export const LENGTHS = [15, 30, 45];
export const FOCUS = [
  ['mobility', 'Full body mobility', 'Mobility, balance and core in one flowing practice'],
  ['strength', 'Full body strength', 'Warriors, planks and strong holds, flowing head to toe'],
  ['hips', 'Hips mobility', 'Lunges, squats and openers for tight hips'],
  ['spine', 'Spine & back mobility', 'Waves, twists and gentle extension for a supple spine'],
  ['core', 'Core & stabilisers', 'Pilates, yoga and vinyasa blended: slow, controlled deep-core work'],
  ['balance', 'Balance', 'Wobbly, mindful one-legged work'],
  ['shoulders', 'Shoulders & neck', 'Pain relief and mobility for desk shoulders and a tight neck'],
];
export const VINYASA = [['full', 'Full'], ['knees', 'Knees down']];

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

  // ── warm-ups ──
  { id: 'sunBreath', name: 'Sun breaths', from: 'S', to: 'S', tags: ['warm', 'shoulders'], lvl: 1, steps: [
    ...wave(3, st('armsUp', 'Inhale, sweep your arms up.'), st('prayer', 'Exhale, hands through your heart.')) ] },
  { id: 'sideSway', name: 'Side sways', from: 'S', to: 'S', tags: ['warm', 'spine', 'shoulders'], lvl: 1, steps: [
    ...wave(2, st('armsUp', 'Inhale, arms up.'), st('standingSideBend', 'Exhale, sway to the right.'), st('armsUp', 'Inhale, back to centre.'), st('standingSideBend', 'Exhale, sway to the left.', 0.5, '', 1)),
    st('armsUp', 'Inhale, back to centre.'), st('mountain', 'Exhale, arms float down.') ] },
  { id: 'catCow', name: 'Cat cow', from: 'T', to: 'T', tags: ['warm', 'spine'], lvl: 1, steps: [
    ...wave(4, st('cow', 'Inhale, cow, heart forward.'), st('cat', 'Exhale, cat, round up.')), st('table', 'Back to neutral.') ] },
  { id: 'tableCircles', name: 'Tabletop circles', from: 'T', to: 'T', tags: ['warm', 'hips', 'spine'], lvl: 1, steps: [
    ...wave(3, st('child', 'Circle your hips back.'), st('cow', 'Around and forward.'), st('table', 'And through the middle.')), st('table', 'Now circle the other way.', 1),
    ...wave(2, st('cat', 'Round.'), st('child', 'Back.'), st('table', 'Forward.')) ] },
  { id: 'seatedWaves', name: 'Seated waves', from: 'Q', to: 'Q', tags: ['warm', 'spine'], lvl: 1, steps: [
    ...wave(3, st('seatedReach', 'Inhale, arms up.'), st('seatedRoll', 'Exhale, round your spine, hands to your knees.')),
    st('seatedSide', 'Inhale, lean to the right.', 1.5), st('seatedSide', 'Now lean to the left.', 1.5, '', 1), st('easySeat', 'Back to centre.') ] },
  { id: 'neckRelease', name: 'Neck release', from: 'Q', to: 'Q', tags: ['warm', 'shoulders', 'calm'], lvl: 1, steps: [
    st('earToShoulder', 'Drop your right ear towards your right shoulder.', 2, 'Let the weight of your head do the work.'),
    st('earToShoulder', 'Now your left ear to your left shoulder.', 2, '', 1),
    st('chinToChest', 'Chin to chest, breathe into the back of your neck.', 1.5),
    st('halfNeckCircle', 'Roll your head slowly from shoulder to shoulder, chin low.', 2),
    st('lookOverShoulder', 'Inhale, centre. Exhale, look over your right shoulder.', 1),
    st('lookOverShoulder', 'Inhale, centre. Exhale, look over your left shoulder.', 1, '', 1),
    ...wave(3, st('shoulderRollUp', 'Inhale, shoulders up to your ears.'), st('shoulderRollBack', 'Exhale, roll them back and down.'))] },
  { id: 'pelvicTilts', name: 'Pelvic tilts', from: 'U', to: 'U', tags: ['warm', 'core', 'calm'], lvl: 1, steps: [
    ...wave(4, st('pelvicTilt', 'Exhale, gently flatten your low back.'), st('kneesBent', 'Inhale, release.')) ] },

  // ── sun salutations (vinyasa rounds) ──
  { id: 'sunA', name: 'Sun salutation A', from: 'S', to: 'S', tags: ['sun'], lvl: 1, steps: [
    st('armsUp', 'Inhale, sweep your arms up.'), st('swanDive', 'Exhale, swan dive down.'),
    st('halfLift', 'Inhale, halfway lift.'), st('fold', 'Exhale, fold.'),
    VIN(),
    st('downDog', 'Breathe in down dog, pedal your feet.', 1.5, 'Bend your knees as much as you like. Press the floor away and let your head hang.'),
    st('fold', 'Exhale, step forward to your hands.'), st('halfLift', 'Inhale, halfway lift.'), st('fold', 'Exhale, fold.'),
    st('armsUp', 'Inhale, roll all the way up, arms high.'), st('prayer', 'Exhale, hands through your heart.') ] },
  { id: 'sunB', name: 'Sun salutation B', from: 'S', to: 'S', tags: ['sun', 'strength'], lvl: 2, steps: [
    st('chair', 'Inhale, sink into chair, arms up.'), st('fold', 'Exhale, fold.'), st('halfLift', 'Inhale, halfway lift.'), st('fold', 'Exhale, fold.'),
    VIN(),
    st('warrior1', 'Inhale, right foot forward, warrior one.', 1), st('lowLungeHands', 'Exhale, hands down.'), VIN(),
    st('warrior1', 'Inhale, left foot forward, warrior one.', 1, '', 1), st('lowLungeHands', 'Exhale, hands down.', 0.5, '', 1), VIN(),
    st('downDog', 'Breathe in down dog.', 1.5),
    st('fold', 'Exhale, step forward to your hands.'), st('halfLift', 'Inhale, halfway lift.'), st('fold', 'Exhale, fold.'),
    st('chair', 'Inhale, chair, arms up.'), st('mountain', 'Exhale, stand tall.') ] },
  { id: 'moonFlow', name: 'Moon salutation', from: 'S', to: 'S', tags: ['sun', 'hips', 'spine', 'calm'], lvl: 1, steps: [
    st('armsUp', 'Inhale, arms up.'), st('standingSideBend', 'Exhale, crescent moon to the right.'),
    st('armsUp', 'Inhale, centre.'), st('standingSideBend', 'Exhale, crescent moon to the left.', 0.5, '', 1),
    st('goddess', 'Step wide and sink into goddess.', 1),
    ...wave(2, st('goddessArms', 'Inhale, sweep your arms up.'), st('goddess', 'Exhale, hands to your thighs.')),
    st('triangle', 'Turn your right toes out, triangle.', 1.5, 'Long through both sides of your waist. Your bottom hand can rest on your shin.'),
    st('goddess', 'Back through goddess.'),
    st('triangle', 'Turn your left toes out, triangle.', 1.5, '', 1),
    st('goddess', 'Back to goddess.'), st('mountain', 'Step your feet together and stand tall.') ] },

  // ── standing and down-dog sequences (each ends in a vinyasa) ──
  { id: 'warriorDance', name: 'Warrior dance', from: 'D', to: 'D', tags: ['strength', 'hips', 'mobility'], lvl: 2, sided: 1, steps: [
    st('lowLungeHands', 'Step your {side} foot forward.'), st('warrior1', 'Spin your back heel down, rise to warrior one.'),
    st('warrior2', 'Exhale, open to warrior two.'),
    ...wave(2, st('reverseWarrior', 'Inhale, reverse warrior.'), st('sideAngle', 'Exhale, forearm to thigh, side angle.')),
    st('triangle', 'Inhale, straighten your front leg, triangle.'), st('warrior2', 'Exhale, bend back into warrior two.'),
    st('humbleWarrior', 'Clasp your hands behind you, bow inside your front knee, humble warrior.', 1.5, 'Shoulders melt away from your ears. Let your head be heavy.'),
    st('lowLungeHands', 'Exhale, windmill your hands down.'), VIN() ] },
  { id: 'lungeWaves', name: 'Low lunge waves', from: 'D', to: 'D', tags: ['hips', 'mobility', 'spine'], lvl: 1, sided: 1, steps: [
    st('lowLungeHands', 'Step your {side} foot forward and lower your back knee.'),
    ...wave(2, st('crescentLow', 'Inhale, rise up, arms high.'), st('halfSplit', 'Exhale, shift back to half split.'), st('lowLungeHands', 'Inhale, glide forward.')),
    st('lizard', 'Exhale, both hands inside your front foot, lizard.', 1.5, 'Sink your hips low. Stay on your hands or come down to your forearms.'),
    st('lowLungeTwist', 'Inhale, rise, palms together, twist towards your front knee.', 1),
    st('lowLungeHands', 'Exhale, hands down.'), VIN() ] },
  { id: 'triangleMoon', name: 'Triangle to half moon', from: 'D', to: 'D', tags: ['balance', 'strength'], lvl: 3, sided: 1, steps: [
    st('lowLungeHands', 'Step your {side} foot forward.'), st('warrior2', 'Inhale, rise to warrior two.'),
    st('triangle', 'Exhale, straighten your front leg, triangle.'),
    st('halfMoon', 'Bend the front knee, reach forward and float into half moon.', 1.5, 'Stack your top hip over the bottom one. Your gaze can stay down.'),
    st('triangle', 'Exhale, lower back to triangle.'), st('warrior2', 'Inhale, warrior two.'),
    st('lowLungeHands', 'Exhale, windmill your hands down.'), VIN() ] },
  { id: 'pyramidFlow', name: 'Pyramid', from: 'D', to: 'D', tags: ['hips', 'spine'], lvl: 2, sided: 1, steps: [
    st('lowLungeHands', 'Step your {side} foot forward.'), st('pyramid', 'Straighten your front leg and fold into pyramid.', 2, 'Back heel down, hips square. A small bend in the front knee keeps your hamstring happy.'),
    st('lowLungeHands', 'Bend the front knee.'), VIN() ] },
  { id: 'crescentFlow', name: 'Crescent to warrior three', from: 'D', to: 'D', tags: ['balance', 'core', 'strength'], lvl: 3, sided: 1, steps: [
    st('lowLungeHands', 'Step your {side} foot forward.'), st('highLunge', 'Inhale, rise to high lunge.', 1),
    st('warrior3', 'Shift forward and float your back leg into warrior three.', 1.5, 'Arms can go forward or back like wings. Standing knee soft.'),
    st('highLunge', 'Exhale, step back to high lunge.'),
    st('lowLungeHands', 'Hands down.'), VIN() ] },
  { id: 'pigeonFlow', name: 'Pigeon', from: 'D', to: 'D', tags: ['hips', 'calm'], lvl: 1, sided: 1, steps: [
    st('threeLegDog', 'Inhale, lift your {side} leg.'), st('pigeon', 'Exhale, bring the knee forward behind your wrist, pigeon.', 1),
    st('sleepingPigeon', 'Walk your hands forward and rest, sleeping pigeon.', 3, 'A cushion under your hip helps. Breathe into the outside of your hip.'),
    st('pigeon', 'Walk your hands back up.'), st('downDog', 'Tuck your back toes and step back to down dog.', 1) ] },
  { id: 'plankCore', name: 'Plank flow', from: 'D', to: 'D', tags: ['core', 'strength', 'shoulders'], lvl: 2, steps: [
    st('plank', 'Inhale, shift forward to plank.'),
    ...wave(2, st('shoulderTap', 'Tap your right hand to your left shoulder.'), st('shoulderTap', 'Now the left hand.', 0.5, '', 1)),
    st('forearmPlank', 'Lower to your forearms, forearm plank.', 1.5, 'Belly gently drawn in, long line from heels to head.'),
    ...wave(2, st('dolphin', 'Exhale, lift your hips, dolphin.'), st('forearmPlank', 'Inhale, glide forward.')),
    st('plank', 'Press back up to plank.'), st('downDog', 'Exhale, down dog.', 1) ] },
  { id: 'sidePlankKnee', name: 'Side plank', from: 'D', to: 'D', tags: ['core', 'strength', 'balance'], lvl: 2, sided: 1, steps: [
    st('plank', 'Inhale, plank.'), st('sidePlankKnee', 'Drop your {side} knee, open to a side plank on your {side} hand, top arm high.', 1.5, 'Lift your hips. Bottom hand right under your shoulder.'),
    st('plank', 'Back to plank.'), st('downDog', 'Exhale, down dog.', 1) ] },
  { id: 'sidePlank', name: 'Side plank', from: 'D', to: 'D', tags: ['core', 'strength', 'balance'], lvl: 3, sided: 1, steps: [
    st('plank', 'Inhale, plank.'), st('sidePlank', 'Roll onto your {side} hand and the outside of your foot, side plank, top arm high.', 1.5, 'Lift your hips. Bottom hand right under your shoulder.'),
    st('plank', 'Back to plank.'), st('downDog', 'Exhale, down dog.', 1) ] },
  { id: 'threeLegCore', name: 'Three-legged dog crunches', from: 'D', to: 'D', tags: ['core'], lvl: 2, sided: 1, steps: [
    st('threeLegDog', 'Inhale, lift your {side} leg.'),
    ...wave(3, st('dogKnee', 'Exhale, knee to nose, round your back.'), st('threeLegDog', 'Inhale, reach the leg long.')),
    st('downDog', 'Step back to down dog.', 1) ] },
  { id: 'chairFlow', name: 'Chair waves', from: 'S', to: 'S', tags: ['strength', 'core'], lvl: 2, steps: [
    st('armsUp', 'Inhale, arms up.'), st('chair', 'Exhale, sit back into chair.'),
    ...wave(2, st('armsUp', 'Inhale, rise up.'), st('chair', 'Exhale, sink back down.')),
    st('chairTwist', 'Hands to heart, twist to the right.', 1), st('chair', 'Inhale, back to centre.'),
    st('chairTwist', 'Exhale, twist to the left.', 1, '', 1), st('chair', 'Inhale, back to centre.'),
    st('mountain', 'Exhale, stand and shake it out.') ] },
  { id: 'goddessWaves', name: 'Goddess waves', from: 'S', to: 'S', tags: ['hips', 'strength'], lvl: 1, steps: [
    st('goddess', 'Step your feet wide, toes out, and sink into goddess.', 1),
    ...wave(3, st('goddessArms', 'Inhale, sweep your arms up.'), st('goddess', 'Exhale, hands to your thighs.')),
    st('skandasana', 'Shift your weight into a side squat on the right.', 1), st('goddess', 'Back through the middle.'),
    st('skandasana', 'And over to the left.', 1, '', 1), st('goddess', 'Back to centre.'),
    st('mountain', 'Step your feet together and stand tall.') ] },
  { id: 'squatFlow', name: 'Squat waves', from: 'S', to: 'S', tags: ['hips'], lvl: 1, steps: [
    st('fold', 'Exhale, soft fold.'), st('squat', 'Bend your knees into a low squat, hands to heart.', 1.5, 'Heels can lift, or sit on a block. Elbows gently press your knees open.'),
    ...wave(2, st('fold', 'Inhale, straighten your legs.'), st('squat', 'Exhale, sink back down.')),
    st('fold', 'Inhale, lift your hips.'), st('halfLift', 'Lengthen halfway.'), st('armsUp', 'Rise all the way up.', 1), st('prayer', 'Hands to heart.') ] },
  { id: 'balanceFlow', name: 'Balance flow', from: 'S', to: 'S', tags: ['balance', 'hips'], lvl: 2, sided: 1, steps: [
    st('mountain', 'Shift your weight onto your {other} foot.'), st('kneeHold', 'Hug your {side} knee in.', 1),
    st('tree', 'Open the knee and place your foot on your calf or inner thigh.', 1, 'Avoid pressing into the side of the knee. Hips stay level.'),
    st('treeArms', 'Inhale, grow your branches up.', 1.5, 'Soft gaze on one still point. If you wobble, smile and come back.'),
    st('eagle', 'Exhale, wrap into eagle.', 1.5, 'Sit low, squeeze your thighs together. Wrap just the arms if the legs are too much.'),
    st('warrior3', 'Unwind and float the leg back, warrior three.', 1), st('standingSplit', 'Fold down and lift the leg high, standing split.', 1),
    st('mountain', 'Step down and stand tall.') ] },
  { id: 'kneeBalance', name: 'Knee lift balance', from: 'S', to: 'S', tags: ['balance', 'core'], lvl: 1, sided: 1, steps: [
    st('kneeHug', 'Hug your {side} knee in.', 1), st('kneeLift', 'Inhale, arms up, knee stays lifted.', 1, 'Press down through your standing foot. The tiny wobbles in your ankle are the point: that is your balance learning.'),
    ...wave(2, st('kneeHug', 'Exhale, hug it in.'), st('kneeLift', 'Inhale, reach up.')),
    st('mountain', 'Exhale, slowly lower your foot.') ] },
  { id: 'dancerFlow', name: 'Dancer', from: 'S', to: 'S', tags: ['balance', 'shoulders', 'hips'], lvl: 2, sided: 1, steps: [
    st('mountain', 'Shift your weight onto your {other} foot.'), st('dancer', 'Catch your {side} foot and kick back into dancer.', 2, 'Kick into your hand instead of pulling. Keep it small and steady, no need to tip far.'),
    st('kneeHug', 'Release and hug the knee in.'), st('mountain', 'Stand tall.') ] },

  // ── tabletop and kneeling ──
  { id: 'birdDogFlow', name: 'Bird dog', from: 'T', to: 'T', tags: ['core', 'balance'], lvl: 1, sided: 1, steps: [
    st('birdDog', 'Inhale, reach your {other} arm and {side} leg long.', 1),
    ...wave(2, st('birdDogCrunch', 'Exhale, elbow to knee.'), st('birdDog', 'Inhale, reach long.')),
    st('birdDog', 'Hold, long and steady.', 1.5, 'Belly gently drawn in, hips level. Imagine a cup of tea balanced on your lower back.'),
    st('table', 'Exhale, return to tabletop.') ] },
  { id: 'threadNeedle', name: 'Thread the needle', from: 'T', to: 'T', tags: ['shoulders', 'spine', 'cool'], lvl: 1, sided: 1, steps: [
    st('table', 'Inhale, reach your {side} arm up to the sky.'), st('threadNeedle', 'Exhale, thread it under, shoulder to the floor.', 2.5, 'Let your upper back melt. Hips stay over your knees.'),
    st('table', 'Unwind back to tabletop.') ] },
  { id: 'puppyFlow', name: 'Puppy', from: 'T', to: 'T', tags: ['shoulders', 'spine', 'calm'], lvl: 1, steps: [
    st('puppy', 'Walk your hands forward, hips over knees, melt your chest down, puppy.', 2.5, 'Forehead or chin on the mat. Let your armpits soften towards the floor.'),
    st('child', "Sink back into child's pose.", 1.5), st('table', 'Come back to tabletop.') ] },
  { id: 'childFlow', name: "Child's pose", from: 'T', to: 'T', tags: ['calm', 'cool', 'spine'], lvl: 1, steps: [
    st('child', 'Sink back into child\'s pose.', 2.5, 'Knees wide if that is kinder on your back. Breathe into the back of your ribs.'),
    st('childReach', 'Walk your hands to the right.', 1.5), st('childReach', 'Now walk them to the left.', 1.5, '', 1),
    st('table', 'Come back to tabletop.') ] },
  { id: 'kneelFlow', name: 'Kneeling waves', from: 'T', to: 'T', tags: ['core', 'hips'], lvl: 1, steps: [
    st('heels', 'Sit back on your heels.'),
    ...wave(3, st('tallKneel', 'Inhale, rise to a tall kneel, arms up.'), st('heels', 'Exhale, sit back down.')),
    st('kneelBack', 'Lean back an inch, glutes on, chin tucked.', 1.5, 'Only as far as your core can hold you. Your lower back stays long.'),
    st('table', 'Come forward to tabletop.') ] },
  { id: 'gateFlow', name: 'Gate', from: 'T', to: 'T', tags: ['hips', 'spine', 'mobility'], lvl: 1, sided: 1, steps: [
    st('tallKneel', 'Come up to a tall kneel.'),
    st('gateKneel', 'Step your {side} leg out to the side, reach up and over, gate.', 2, 'Long through the side of your waist. Keep your chest open to the side.'),
    st('tallKneel', 'Back to centre.'), st('table', 'Hands down to tabletop.') ] },

  // ── on your belly ──
  { id: 'cobraWaves', name: 'Cobra waves', from: 'R', to: 'R', tags: ['spine', 'shoulders'], lvl: 1, steps: [
    ...wave(3, st('babyCobra', 'Inhale, baby cobra, chest lifts a little.'), st('prone', 'Exhale, lower down.')),
    st('sphinx', 'Come onto your forearms, sphinx.', 2.5, 'Elbows under shoulders. Draw your belly gently in and lengthen your tailbone back.'),
    st('prone', 'Lower down and turn your head.', 1) ] },
  { id: 'swimFlow', name: 'Swimming', from: 'R', to: 'R', tags: ['core', 'spine', 'strength'], lvl: 2, steps: [
    ...wave(2, st('cobra', 'Inhale, press up into cobra.'), st('prone', 'Exhale, lower down.')),
    st('swimming', 'Reach your arms and legs long and flutter, swimming.', 1.5, 'Small, quick flutters. Gaze down, neck long.'),
    st('prone', 'Rest your cheek on your hands.', 1) ] },
  { id: 'locustFlow', name: 'Gentle locust', from: 'R', to: 'R', tags: ['core', 'shoulders', 'strength'], lvl: 2, steps: [
    ...wave(3, st('locust', 'Inhale, float your chest, arms and legs.'), st('prone', 'Exhale, release.')),
    st('locust', 'Hold, gaze down, neck long.', 1.5), st('prone', 'Rest your cheek on your hands.', 1) ] },

  // ── seated ──
  { id: 'shoulderOpen', name: 'Shoulder openers', from: 'Q', to: 'Q', tags: ['shoulders'], lvl: 1, steps: [
    st('eagleArms', 'Cross your right elbow under your left and wrap your forearms, eagle arms.', 2, 'Lift your elbows to shoulder height and breathe into the space between your shoulder blades.'),
    st('eagleArms', 'Unwind and wrap the other way.', 2, '', 1),
    st('cowFaceArms', 'Right arm up and behind, left arm behind your back, cow face arms.', 2, 'Hold a sleeve or a strap if your hands do not meet.'),
    st('cowFaceArms', 'Swap arms.', 2, '', 1),
    st('easySeat', 'Release and shake out your arms.') ] },
  { id: 'mermaidFlow', name: 'Mermaid', from: 'Q', to: 'Q', tags: ['spine', 'hips'], lvl: 1, sided: 1, steps: [
    st('mermaid', 'Fold your legs to one side, reach your {side} arm up and over, mermaid.', 2, 'Ground through both sit bones as much as you can.'),
    st('easySeat', 'Back to centre.') ] },
  { id: 'seatedTwist', name: 'Seated twist', from: 'Q', to: 'Q', tags: ['spine', 'cool'], lvl: 1, sided: 1, steps: [
    st('staff', 'Extend your legs.'), st('seatedTwist', 'Bend your {side} knee and twist towards it.', 2.5, 'Inhale to sit taller, exhale to twist a little further. Turn from your ribs, not your lower back.'),
    st('staff', 'Unwind.') ] },
  { id: 'headToKnee', name: 'Head to knee', from: 'Q', to: 'Q', tags: ['hips', 'cool', 'calm'], lvl: 1, sided: 1, steps: [
    st('staff', 'Legs long in front of you.'),
    st('headToKnee', 'Bend your {other} knee, sole to your inner thigh, and fold over your {side} leg.', 2.5, 'Round as much as you like. This is a rest, not a reach.'),
    st('staff', 'Roll up slowly.') ] },
  { id: 'wideFold', name: 'Wide-leg fold', from: 'Q', to: 'Q', tags: ['hips', 'cool', 'calm'], lvl: 1, steps: [
    st('wideFold', 'Open your legs wide and walk your hands forward.', 3, 'Knees and toes point up. Bend your knees a little if your back rounds a lot.'),
    st('easySeat', 'Walk your hands back and come to sit.') ] },
  { id: 'butterfly', name: 'Butterfly', from: 'Q', to: 'Q', tags: ['hips', 'calm', 'cool'], lvl: 1, steps: [
    st('cobbler', 'Bring the soles of your feet together, knees heavy.', 2.5, 'Fold only as much as feels like a sigh.'), st('easySeat', 'Come back up.') ] },
  { id: 'boatCore', name: 'Boat', from: 'Q', to: 'Q', tags: ['core', 'strength'], lvl: 2, steps: [
    st('staff', 'Sit tall.'), st('boat', 'Lean back and lift your shins into boat.', 1.5, 'Lift your chest, hold behind your thighs if you need.'),
    ...wave(2, st('rollUp', 'Exhale, sit tall and reach forward.'), st('boat', 'Inhale, lean back and lift.')),
    st('easySeat', 'Rest.', 1) ] },

  // ── on your back ──
  { id: 'pilatesCore', name: 'Pilates core', from: 'U', to: 'U', tags: ['core', 'strength'], lvl: 2, steps: [
    st('tabletopLegs', 'Lift your legs to tabletop.'),
    st('hundred', 'Curl up, arms long, pump your arms, the hundred.', 2, 'Breathe in for five pumps, out for five. Keep your lower back heavy.'),
    ...wave(2, st('singleLegStretch', 'Exhale, single leg stretch, right knee in.'), st('singleLegStretch', 'Switch.', 0.5, '', 1)),
    ...wave(2, st('doubleLegStretch', 'Inhale, reach arms and legs long.'), st('kneesChest', 'Exhale, circle your arms and hug your knees.')),
    ...wave(2, st('scissors', 'Scissor your legs, right leg up.'), st('scissors', 'Switch.', 0.5, '', 1)),
    ...wave(2, st('crissCross', 'Criss cross, elbow to the opposite knee.'), st('crissCross', 'Other side.', 0.5, '', 1)),
    ...wave(2, st('toeTaps', 'Tabletop legs, tap your right toe down.'), st('toeTaps', 'Left toe.', 0.5, '', 1)),
    st('kneesChest', 'Hug your knees in.', 1) ] },
  { id: 'sideSeries', name: 'Side-lying leg lifts', from: 'U', to: 'U', tags: ['core', 'hips', 'strength'], lvl: 1, sided: 1, steps: [
    st('sideLyingLift', 'Roll onto your side, prop your head, and slowly lift and lower your top leg.', 2.5, 'Stack your hips. Lead with your heel, toes pointing forward.'),
    st('kneesBent', 'Roll back onto your back.') ] },
  { id: 'bridgeWaves', name: 'Bridge waves', from: 'U', to: 'U', tags: ['hips', 'core', 'spine'], lvl: 1, steps: [
    ...wave(3, st('bridge', 'Inhale, peel up into bridge.'), st('kneesBent', 'Exhale, roll down one bone at a time.')),
    st('bridge', 'Hold, press through your heels.', 1.5, 'Glutes doing the work, not your lower back. Knees stay hip width.'), st('kneesBent', 'Roll down.') ] },
  { id: 'legBridge', name: 'Single-leg bridge', from: 'U', to: 'U', tags: ['strength', 'core', 'hips'], lvl: 2, sided: 1, steps: [
    st('bridge', 'Inhale, lift into bridge.'), st('singleLegBridge', 'Lift your {side} leg to the sky.', 1.5, 'Hips stay level. Press down through the standing foot.'),
    st('bridge', 'Foot back down.'), st('kneesBent', 'Exhale, roll down.') ] },
  { id: 'supineTwist', name: 'Supine twist', from: 'U', to: 'U', tags: ['spine', 'cool', 'calm'], lvl: 1, sided: 1, steps: [
    st('kneesBent', 'Knees bent, arms wide.'), st('supineTwist', 'Drop your knees to the {side}, look the other way.', 3, 'Let gravity do it. Keep the opposite shoulder heavy.'),
    st('kneesBent', 'Bring them back to centre.') ] },
  { id: 'figureFour', name: 'Reclined figure four', from: 'U', to: 'U', tags: ['hips', 'cool'], lvl: 1, sided: 1, steps: [
    st('kneesBent', 'Feet on the floor.'), st('figureFour', 'Cross your {side} ankle over your knee and draw your legs in.', 3, 'Flex the crossed foot to protect your knee. Head stays down.'),
    st('kneesBent', 'Release the foot.') ] },
  { id: 'kneesRock', name: 'Knees to chest', from: 'U', to: 'U', tags: ['calm', 'cool'], lvl: 1, steps: [
    st('kneesChest', 'Hug your knees in and rock gently side to side.', 2.5, 'A little massage for your lower back.'),
    st('happyBaby', 'Hold the outsides of your feet, happy baby.', 2), st('kneesChest', 'Hug in again.') ] },
  { id: 'legsUp', name: 'Legs up', from: 'U', to: 'U', tags: ['calm', 'cool'], lvl: 1, steps: [
    st('legsUp', 'Lift your legs up, or rest them on a wall.', 4, 'Let your legs be completely heavy. Breathe slow and low.'), st('kneesChest', 'Bend your knees in.') ] },
];

// How to get from one position to another, smoothly. Standing to down dog goes through a vinyasa.
const BRIDGE = {
  'S>D': [st('fold', 'Exhale, fold, soft knees.'), VIN()],
  'D>T': [st('table', 'Lower your knees to tabletop.', 1)],
  'T>D': [st('downDog', 'Tuck your toes and lift your hips to down dog.', 1)],
  'D>R': [st('plank', 'Inhale, shift forward to plank.'), st('prone', 'Exhale, lower all the way to your belly.', 1)],
  'T>R': [st('kneelPlank', 'Walk your hands forward, knees down.'), st('lowPush', 'Exhale, lower halfway.'), st('prone', 'Lower all the way onto your belly.', 1)],
  'R>T': [st('child', 'Press back through child\'s pose.', 1), st('table', 'Come forward to tabletop.')],
  'T>Q': [st('heels', 'Sit back onto your heels.'), st('easySeat', 'Swing your legs around and come to sit.', 1)],
  'Q>T': [st('table', 'Come onto your hands and knees.', 1)],
  'Q>U': [st('kneesBent', 'Roll down slowly onto your back, knees bent.', 1.5)],
  'U>Q': [st('easySeat', 'Roll to one side and press up to sit.', 1.5)],
  'Q>S': [st('squat', 'Cross your ankles, lean forward and come up to a squat.', 1), st('fold', 'Inhale, lift your hips.'), st('armsUp', 'Rise all the way up.', 1), st('mountain', 'Exhale, arms down.')],
  'S>Q': [st('fold', 'Fold, soft knees.'), st('squat', 'Bend deep into a squat.', 1), st('easySeat', 'Lower your hips and come to sit.', 1)],
  'D>S': [st('fold', 'Walk your feet up to your hands.', 1), st('halfLift', 'Inhale, halfway lift.'), st('fold', 'Exhale, fold.'), st('armsUp', 'Inhale, roll all the way up, arms high.', 1), st('mountain', 'Exhale, arms down.')],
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

// How long a line takes to say, so a picture never changes before its line is finished: the recorded clip's real length
// (played at 0.9x speed), or an estimate from the word count for lines without a clip.
const words = t => (t ? t.trim().split(/\s+/).length : 0);
export const talkSecs = t => { if (!t) return 0; const c = clipSecs(t); return c ? c / 0.9 : 0.5 * words(t) + 0.6; };
// Each step lasts its breaths, or as long as its words take if that is longer. The detail line is only spoken in holds.
export function stepSecs(s, pace = BREATH, tempo = 1) {
  const base = s.b * pace * tempo;
  const talk = talkSecs(s.c) + (s.d && base >= 9 ? talkSecs(s.d) + 0.4 : 0) + 0.5;
  return Math.max(base, talk);
}

function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function hash(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }

const VIN_TAIL = {
  full: [st('chaturanga', 'Exhale, lower halfway, elbows hugging in.'), st('upDog', 'Inhale, upward dog.'), st('downDog', 'Exhale, down dog.', 1)],
  knees: [st('kneesChestChin', 'Exhale, knees, chest, chin.'), st('babyCobra', 'Inhale, baby cobra.'), st('downDog', 'Exhale, down dog.', 1)],
};
// Turn VIN tokens into steps for the chosen vinyasa.
const unvin = (steps, vin) => steps.flatMap(s => (s.vin ? [st('plank', s.c), ...VIN_TAIL[vin]] : [s]));

function expand(seg, vin) {
  const steps = unvin(seg.steps, vin);
  const fill = (s, side, other, m) => ({ ...s, c: s.c.replaceAll('{side}', side).replaceAll('{other}', other), d: s.d.replaceAll('{side}', side).replaceAll('{other}', other), m: m ^ s.m, seg: seg.name });
  if (!seg.sided) return steps.map(s => fill(s, '', '', 0));
  return [...steps.map(s => fill(s, 'right', 'left', 0)), ...steps.map(s => fill(s, 'left', 'right', 1))];
}

const NAMES = {
  time: { morning: ['Sunrise', 'Early light', 'Wake-up', 'Dawn', 'Fresh start'], midday: ['Midday', 'Lunchtime', 'Desk-break', 'Bright', 'Recharge'], evening: ['Golden hour', 'Unwind', 'Dusk', 'After-work', 'Sunset'], bedtime: ['Moonlit', 'Lullaby', 'Pillow', 'Starlight', 'Night-time'] },
  focus: { mobility: ['flow', 'river', 'dance', 'tide', 'wave'], strength: ['power flow', 'warrior flow', 'strong tide', 'fire flow', 'steady strength'], hips: ['hip release', 'hip waves', 'open hips', 'hip tide', 'hip melt'], spine: ['spine waves', 'spiral', 'unwind', 'backbone flow', 'ripple'], core: ['core glow', 'steady centre', 'deep core', 'stabiliser flow', 'strong middle'], balance: ['balance', 'wobble & steady', 'tightrope', 'flamingo', 'still point'], shoulders: ['shoulder melt', 'neck unknot', 'open heart', 'desk reset', 'soft shoulders'] },
};

// Morning and bedtime move more slowly and hold longer; midday and evening are the dance-like flows.
export const tempoFor = time => (time === 'morning' || time === 'bedtime' ? 1.25 : 1);
const holdFor = time => (time === 'morning' || time === 'bedtime' ? 1.5 : 1);

export const VARIANTS = 5;
export function makeFlow(time, minutes, focus, variant = 0, opts = {}) {
  const vin = opts.vin === 'knees' ? 'knees' : 'full';
  const r = rng(hash(`${time}|${minutes}|${focus}|${variant}`));
  const target = minutes * 60;
  const bed = time === 'bedtime', tempo = tempoFor(time), hold = holdFor(time);
  const maxLvl = bed ? 1 : time === 'morning' ? 2 : 3;
  const okPos = p => (bed ? !['S', 'D'].includes(p) : true);
  const usable = s => s.lvl <= maxLvl && okPos(s.from) && okPos(s.to) && !s.tags.includes('arrive') && !s.tags.includes('sun');
  const pick = (list, score) => list.map(s => ({ s, k: score(s) + r() * 2 })).sort((a, b) => b.k - a.k).map(x => x.s);
  // timing of whole segments, at this time of day's tempo and hold length
  const lengthen = s => (s.b >= 1 ? { ...s, b: Math.round(s.b * hold * 2) / 2 } : s);
  const secsOf = steps => steps.reduce((n, s) => n + stepSecs(s, BREATH, tempo), 0);
  const segSecs = s => secsOf(expand(s, vin).map(lengthen));
  const byId = id => SEG.find(s => s.id === id);

  // arrive: standing for the vinyasa flows, seated for shoulders and neck, on your back or seated at bedtime
  const arriveId = bed ? (r() < 0.6 ? 'arriveBack' : 'arriveSeat') : focus === 'shoulders' ? 'arriveSeat' : time === 'morning' ? (r() < 0.65 ? 'arriveStand' : 'arriveSeat') : 'arriveStand';
  const arrive = byId(arriveId);
  const savasana = Math.max(30, Math.min(240, Math.round(target * 0.08 / BREATH) * BREATH));
  let budget = target - savasana - segSecs(arrive);
  const plan = { warm: [], sun: [], main: [], cool: [] }, used = new Set([arrive.id]);
  const GROUP = { sidePlank: 'sidePlankKnee', sidePlankKnee: 'sidePlank' };
  const add = (list, s) => { plan[list].push(s); used.add(s.id); if (GROUP[s.id]) used.add(GROUP[s.id]); budget -= segSecs(s) + 10; };

  // warm-up where you arrived
  const warmPos = { S: ['S'], Q: ['Q', 'T'], U: ['U', 'Q'] }[arrive.from];
  const warm = pick(SEG.filter(s => s.tags.includes('warm') && s.lvl <= maxLvl && warmPos.includes(s.from)), s => (s.from === arrive.from ? 3 : 0) + (s.tags.includes(focus) ? 2 : 0));
  for (const s of warm.slice(0, minutes >= 30 ? 2 : 1)) add('warm', s);

  // sun salutations: the vinyasa rounds that set the rhythm (none at bedtime)
  if (!bed) {
    const strong = focus === 'strength' || focus === 'core';
    const gentle = focus === 'shoulders' || focus === 'spine' || focus === 'hips';
    const nA = minutes >= 45 ? 3 : minutes >= 30 ? 2 : 2, nB = time === 'morning' && !strong ? 0 : strong ? (minutes >= 30 ? 2 : 1) : minutes >= 30 && !gentle ? 1 : 0;
    const moon = (time === 'evening' || time === 'morning' || gentle) && minutes >= 30;
    const rounds = [];
    for (let i = 0; i < nA; i++) rounds.push(byId('sunA'));
    if (moon) rounds.push(byId('moonFlow'));
    for (let i = 0; i < nB && maxLvl >= 2; i++) rounds.push(byId('sunB'));
    // keep at least a third of the time for the rest of the flow; drop rounds from the end if needed (always keep one sun A)
    const room = () => budget - rounds.reduce((n, s) => n + segSecs(s) + 6, 0);
    while (rounds.length > 1 && room() < target * 0.33) rounds.pop();
    for (const s of rounds) { plan.sun.push(s); budget -= segSecs(s) + 6; }
    used.add('sunA'); used.add('sunB'); used.add('moonFlow');
  }

  // cool-down reserve: floor pieces near the end
  const cools = pick(SEG.filter(s => usable(s) && !used.has(s.id) && s.tags.includes('cool')), s => (s.tags.includes(focus) ? 3 : 0) + (s.from === 'U' ? 1 : 0) + (bed && s.tags.includes('calm') ? 2 : 0));
  let coolBudget = 0;
  for (const s of cools) { if (plan.cool.length >= (minutes >= 30 ? 2 : 1)) break; if (segSecs(s) <= Math.max(70, budget * 0.3)) { plan.cool.push(s); used.add(s.id); coolBudget += segSecs(s) + 10; } }
  budget -= coolBudget;

  // main: lots of vinyasa in the day (standing and down-dog sequences first), floor work at bedtime.
  // Full body mobility pulls one piece from each family so it really is head to toe.
  const day = !bed;
  const fam = ['hips', 'spine', 'core', 'balance', 'shoulders'];
  const needs = focus === 'mobility' ? pick(fam.map(f => ({ id: f })), () => 0).map(x => x.id) : [focus, focus];
  for (const n of needs) {
    const c = pick(SEG.filter(s => usable(s) && !used.has(s.id) && s.tags.includes(n) && !s.tags.includes('warm')), s => (day && ['S', 'D'].includes(s.from) ? 1.5 : 0) + (s.tags.includes('cool') ? -2 : 0));
    const s = c.find(x => segSecs(x) <= budget); if (s) add('main', s);
  }
  const main = pick(SEG.filter(s => usable(s) && !used.has(s.id) && !s.tags.includes('warm')),
    s => (focus === 'mobility' ? 1 : s.tags.includes(focus) ? 4 : 0) + (day && ['S', 'D'].includes(s.from) ? 2 : 0) + (bed && s.tags.includes('calm') ? 2 : 0) - (s.tags.includes('cool') ? 1.5 : 0));
  for (const s of main) { if (budget < 40) break; if (segSecs(s) <= budget + 15) add('main', s); }

  // order: arrive, warm-up, sun rounds, then from standing down to the floor, then the cool-down.
  // Transitions are only known once everything is in order, so if the flow runs long, drop the last-picked main piece and try again.
  const mark = (list, seg) => list.map(x => ({ ...x, seg }));
  const build = () => {
    const m = [...plan.main].sort((a, b) => RANK[b.from] - RANK[a.from] || hash(a.id + variant) % 7 - hash(b.id + variant) % 7);
    const c = [...plan.cool].sort((a, b) => RANK[b.from] - RANK[a.from]);
    const segs = [arrive, ...plan.warm, ...plan.sun, ...m, ...c];
    const out = []; let pos = arrive.from;
    for (const s of segs) {
      out.push(...mark(unvin(route(pos, s.from), vin), 'Transition').map(x => ({ ...x, bridge: 1 })));
      out.push(...expand(s, vin)); pos = s.to;
    }
    out.push(...mark(unvin(route(pos, 'U'), vin), 'Transition').map(x => ({ ...x, bridge: 1 })));
    return { segs, steps: out.map(lengthen) };
  };
  let built = build();
  while (secsOf(built.steps) > target - 45 && plan.main.length) { plan.main.pop(); built = build(); }
  while (secsOf(built.steps) > target - 45 && plan.sun.length > 1) { plan.sun.pop(); built = build(); }
  let { segs, steps } = built;
  // still short? linger a little longer in the holds (never more than double)
  const holds = steps.filter(x => x.b >= 1), holdSecs = secsOf(holds), short = target - savasana - secsOf(steps);
  if (short > 30 && holdSecs) { const f = Math.min(2, 1 + short / holdSecs); for (const x of steps) if (x.b >= 1) x.b = Math.round(x.b * f * 2) / 2; }
  // savasana absorbs the difference so the flow lands on time
  const rest = Math.max(40, Math.min(target - secsOf(steps), 300));
  const rb = Math.round(rest / (BREATH * tempo) * 2) / 2;
  steps.push({ p: 'savasana', c: 'Lie all the way down and rest.', b: Math.max(2, rb - 2), d: 'Let your whole body go heavy. Nothing to do now. Just breathe.', m: 0, seg: 'Rest' });
  steps.push({ p: 'kneesBent', c: 'Wiggle your fingers and toes. Roll to your side when you are ready.', b: 2, d: '', m: 0, seg: 'Rest' });
  for (const x of steps) x.sec = stepSecs(x, BREATH, tempo);

  const nm = NAMES.time[time][variant % 5] + ' ' + NAMES.focus[focus][(variant * 3 + minutes) % 5];
  return { id: `${time}-${minutes}-${focus}-${variant}-${vin}`, name: nm[0].toUpperCase() + nm.slice(1), time, minutes, focus, vin, tempo, steps, secs: secsOf(steps), segs: segs.map(s => s.name).concat('Rest') };
}

export function catalog() {
  const all = [], seen = new Set();
  for (const [t] of TIMES) for (const m of LENGTHS) for (const [f] of FOCUS) for (let v = 0; v < VARIANTS; v++) {
    const fl = makeFlow(t, m, f, v), sig = fl.steps.map(s => s.p + s.m).join(',');
    if (seen.has(sig)) continue; seen.add(sig); all.push({ id: fl.id, time: t, minutes: m, focus: f, variant: v, name: fl.name });
  }
  return all;
}

// Every line a flow can say, for the narration script.
export function allLines() {
  const out = new Set();
  for (const v of ['full', 'knees']) for (const [t] of TIMES) for (const m of LENGTHS) for (const [f] of FOCUS) for (let i = 0; i < VARIANTS; i++)
    for (const s of makeFlow(t, m, f, i, { vin: v }).steps) { if (s.c) out.add(s.c); if (s.d) out.add(s.d); }
  return [...out];
}
