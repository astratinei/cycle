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
