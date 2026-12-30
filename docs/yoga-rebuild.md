# Yoga rebuild — plan (started 29 Dec, finish 30 Dec)

## What Andreea asked for
- Lengths: 15, 30, 45 min (no 5/10/20). Done in v62 preview.
- Focus options: Full body mobility, Full body strength, Hips mobility, Spine & back mobility,
  Core & stabilisers (Pilates + yoga + vinyasa blend), Balance, Shoulders & neck (pain relief + mobility).
  Gentle back care removed. Done in the picker; the new options borrow old material until the library is rebuilt.
- Flows must feel like vinyasa / a dance: every movement leads into the next, real vinyasas, not too fast.
- The picture must always show what the voice is saying.

## Why today's flows feel disjointed (measured)
- 15-min mobility flow: 119 steps, 79 of them only 4.5 s long; voice lines run up to 4.4 s (90th pct) plus extra detail lines,
  so the voice queues up and falls behind the pictures.
- Only ~67 pose pictures: many cues ("ear to your shoulder", "roll your shoulders") reuse a picture that doesn't show that move.
- Flows are random segments joined by position "bridges" (table → down dog → walk to fold), so there is no designed sequencing
  and no vinyasa (plank → chaturanga / knees-chest-chin → cobra / up dog → down dog).

## New design
1. Choreographed sequences instead of random chaining: sun salutation A/B, moon salutation, warrior dance, low-lunge waves,
   Pilates core series, balance flow, neck & shoulder release, hip opener flow, strength holds. Each one is a continuous chain
   and they link with a vinyasa.
2. Breath-locked pace: one movement per inhale or exhale (slower at bedtime), holds of 3–5 breaths.
   Moving cues are short ("Inhale, reach up"); longer guidance only during holds.
3. Timing follows the voice: each picture changes exactly when its line starts and stays at least as long as the line,
   so voice and picture cannot drift apart.
4. One picture per cue: new pose list (~100, incl. transition shapes), generated in Gemini sheets in the same style.
5. New narration script: every line listed once, recorded in one ElevenLabs session, cut per line by forced alignment.

## Decisions from Andreea (29 Dec, 23:49)
- Vinyasa setting with two choices: knees-chest-chin (knees down) or full chaturanga. Every vinyasa uses whichever is chosen.
- Pictures: generate with her saved Nano Banana style in Gemini (via Claude in Chrome on her laptop). Halos/glow can be added.
  Animation is a later idea; in the app we can already crossfade between pictures so moves read as one motion.

## Vinyasa (the link between sequences)
plank → [kneesChestChin | chaturanga] → [babyCobra | upDog] → downDog   (knees option uses babyCobra; full uses upDog)

## Sequence library (each is one continuous chain; picture per line)
- Sun A: mountain → armsUp → fold → halfLift → fold → step back to plank → VINYASA → downDog (5 breaths) → step forward → halfLift → fold → rise armsUp → prayer
- Sun B: chair → fold → halfLift → plank → VINYASA → warrior1 R → VINYASA → warrior1 L → VINYASA → downDog → step forward → chair → mountain
- Moon salutation (side-body, evening): mountain → standingSideBend R/L → goddess → triangle R → pyramid R → lowLunge R → skandasana → lowLunge L → pyramid L → triangle L → goddess → mountain
- Warrior dance (strength): warrior2 → reverseWarrior → sideAngle → warrior2, flowing on each breath ×3, then humbleWarrior hold → cartwheel hands down → VINYASA
- Lunge waves (hips): lowLungeHands → crescentLow (arms up) → halfSplit → lowLungeHands ×3 → lizard hold → lowLungeTwist → VINYASA
- Pilates core series (core): tableTop legs → hundred → rollUp ×5 → singleLegStretch → doubleLegStretch → scissors → crissCross → toeTaps → bridge → childsPose
- Balance flow: mountain → kneeHold → tree → treeArms → eagle → warrior3 → standingSplitPrep → mountain (both sides)
- Neck & shoulder release (pain relief): easySeat → earToShoulder → chinToChest → halfNeckCircle → lookOverShoulder → shoulderRollUp → shoulderRollBack → eagleArms → cowFaceArms → threadNeedle → puppy
- Spine waves: table → cat → cow ×5 → tableCircles → threadNeedle → childReach → sphinx → cobra waves → childsPose
- Hip openers (floor): figureFour → pigeon → sleepingPigeon → gateKneel → mermaid → cobbler → happyBaby
- Strength holds: chair → chairTwist → goddess pulses → plank → sidePlank (knee or full) → forearmPlank → boat → locust → bridge single-leg
- Cool-down: seatedFold → headToKnee → supineTwist → legsUp → savasana

## New pictures needed (existing 67 stay; one picture per pose, mirrored for the other side)
Vinyasa: chaturanga, kneesChestChin, upDog, cobra, swanDive, stepBackLunge
Standing: standingSideBend, goddess, goddessArms, triangle, halfMoon, humbleWarrior, chairTwist, kneeHold, treeArms, eagle, standingSplit, skandasana, crescentLow, lowLungeTwist, lizard
Strength/core: forearmPlank, sidePlank, sidePlankKnee, dolphin, hundred, rollUp, singleLegStretch, doubleLegStretch, scissors, crissCross, toeTaps, swimming, sideLyingLift, singleLegBridge
Hips/floor: pigeon, sleepingPigeon, gateKneel, mermaid, headToKnee, wideFold, puppy, sphinxTwist
Neck & shoulders: earToShoulder, chinToChest, halfNeckCircle, lookOverShoulder, shoulderRollUp, shoulderRollBack, eagleArms, cowFaceArms
= 55 new pictures → 4 Gemini sheets of 16 (last sheet has room to redo any old pose that looked off).


## Andreea's choices (30 Dec, 08:55)
- Chaturanga default: **full** (plank → chaturanga → upward dog); knees-chest-chin → baby cobra stays available as a setting.
- Vinyasa: **lots**, a proper vinyasa-class feel, mornings, middays and evenings too.
- Pace: **dance-like during the day** (mostly continuous movement, few holds, arm waves); **slower dance-like at morning and bedtime**.
- Never: **headstand / inversions**.
