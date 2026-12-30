# Gemini pose sheets (style: @glowing_lilac_aura, 16:9, 4 poses per row)
Prefix for every sheet: "using @glowing_lilac_aura style. A brand-new wide image, 4 yoga poses in a single row, evenly spaced, same woman in every pose, same size and scale as before, full body visible, plain dark plum background, soft pink glow, nothing else in the picture and no text. Show each pose from the angle that shows it most clearly. From left to right:"

1 (done 30 Dec): chaturanga · kneesChestChin · upDog · cobra
2: swanDive (flat-back hinge, arms wide) · standingSideBend (front view) · goddess (cactus arms, front) · triangle (front)
3: halfMoon · humbleWarrior · chairTwist · kneeHold (standing, hugging one knee)
4: treeArms · eagle · standingSplit · skandasana
5: crescentLow (back knee down, arms up) · lowLungeTwist · lizard (forearms inside front foot) · forearmPlank
6: sidePlank · sidePlankKnee · dolphin · hundred
7: rollUp (mid roll-up) · singleLegStretch · doubleLegStretch · scissors
8: crissCross · toeTaps (tabletop legs, one toe to floor) · swimming · sideLyingLift
9: singleLegBridge · pigeon (upright) · sleepingPigeon · gateKneel
10: mermaid · headToKnee · wideFold (seated) · puppy
11 (seated, front view, upper body clear): earToShoulder · chinToChest · halfNeckCircle · lookOverShoulder
12 (seated): shoulderRollUp · shoulderRollBack · eagleArms · cowFaceArms
13: goddessArms (arms overhead) · tabletopLegs (on back, knees 90°) · shoulderTap (plank, one hand to opposite shoulder)

## Status after 30 Dec, ~01:00 (all in Gemini › Images library)
Done: 1, 2, 3, 4, 5, 6, 7, 9, 11
Redo: sheet 3 #2 humble warrior (came out as a plain lunge); sheet 11 #1 ear-to-shoulder tilt is very slight
Not done yet (Gemini errors, probably its safety filter on floor / lying / back-view poses): 8, 10, 12, 13
Ideas for tomorrow: split them into 2-pose images; avoid "back view", "face down", "legs apart"; describe as "softly glowing silhouette".

## Status after 30 Dec, ~03:30 — reference-image method (Andreea's idea)
Method: find a clear reference on Google Images, lay the refs out in a row on a white page, screenshot it,
upload it to a new Gemini chat with the @glowing_lilac_aura chip and ask it to "redraw the poses from the attached diagram in this style".
Rules learned: illustrated refs (Tummee / line drawings) pass; photos of women in sports bras / bare midriffs get refused.
Floor poses work in PAIRS, not fours. Upright poses work four at a time.
New Gemini chats, in the Images library:
- "recreate the four poses…": mermaid · headToKnee · puppy · goddessArms  ✅ (all correct)
- "Pilates Ab Exercises": crissCross · toeTaps  ✅ (criss cross head not curled up much; usable)
- "Pilates Exercise Redraw" (1): swimming · sideLyingLift  ✅
- "Seated Stretch Illustrations": shoulderRollBack (neutral seat) · eagleArms · cowFaceArms (side) · earToShoulder (clear tilt, hand on head)  ✅ — earToShoulder redo done
- "Pilates Exercise Redraw" (2): tabletopLegs · shoulderTap  ✅
- "Glowing Yoga Poses": humbleWarrior ❌ (straight front leg, copied a wrong ref; 2nd version only slightly bent) · shoulderRollUp ❌ (shrug not visible)
Still to do (Gemini hit its daily image limit, "0 remaining"): humbleWarrior (use Tummee ref: bent front knee), shoulderRollUp shrug, wideFold (seated wide-leg fold).

Workflow notes: start each sheet in a NEW Gemini chat (long chats hit Gemini's "tool call limit");
long typing via the extension stalls, so the prompt text is inserted with execCommand('insertText') after picking the @glowing_lilac_aura chip.
