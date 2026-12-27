# Cycle

A private period, symptom, sleep and steps tracker that runs offline on your phone.
No account and no server. Your data stays on the phone.

**Open it:** https://astratinei.github.io/cycle/

## Install on iPhone
1. Open the link above in **Safari**.
2. Tap **Share → Add to Home Screen**.
3. Open Cycle from the Home Screen icon. After the first launch it works without internet.

> Use the Home Screen app every time, not the Safari tab. They keep separate data.

## What it does
- **Today:** cycle ring, phase, next-period estimate with a confidence range, week strip, last night's sleep, today's steps, your phase explained, suggestions for today, a gentle daily plan, medication reminders and a journal.
- **Honest predictions:** a date appears only when your recent cycles vary by 7 days or less. Otherwise Cycle counts days since your last period and can show your shortest-to-longest range. Fertile-window estimates are hidden by default when cycles vary.
- **Logging:** period, spotting, withdrawal and breakthrough bleeds, flow, pain, mood, energy, body symptoms, intercourse and notes.
- **Calendar:** periods, estimated periods, spotting, logged-symptom dots and a day detail card.
- **Insights:** median cycle, variation, periods per year, a cycle-length chart against the FIGO 24–38 day range, your most-logged symptoms, and "worth mentioning to a clinician" pattern notes.
- **Doctor list:** keep questions for appointments and share a summary.
- **My story:** energy, sleep and steps charts by week, month or 3 months, plus insights that connect them.
- **For today:** a rest, easy, moderate or go-for-it day, worked out from your phase, last night's sleep, recent sleep debt, and the energy and symptoms you logged. Wellness gives matching food ideas and routines with a timer.
- **Workouts (formerly Hourglass):** the training plan with gym day, home sessions, short gym session and second hip thrust days; kg/reps logging with last time filled in, progress prompts, weekly glute sets, a next-morning back check, rest timer, reordering, past-session backlogging and pole/stretching/other activities. It shows Cycle's phase and day verdict, tags sessions with Period or Bad sleep automatically, and workouts appear on the calendar day card. The plan lives in `js/workouts/plan.js`.
- **Wellness:** sleep & steps history and medications by time of day (it never suggests doses).
- **Log this day** also covers libido (low, usual or high), UTI symptoms (with a warning for red-flag signs), drinks or a night out, and hydration. All of these feed into the day's suggestions.
- **Calendar colours:** each day is tinted by cycle phase. Logged and past phases are solid, predicted ones are striped. ♥ marks intercourse, ◆ marks UTI symptoms and ✦ marks drinks or a night out.
- **Backup:** export and restore a JSON file from Profile & settings. Workouts are included.

## Apple Health (steps + sleep)
Apple only lets App Store apps read Health directly. Cycle uses a Shortcut to bring the data in.
The Shortcut brings in steps, sleep, period days (with flow) and spotting. Step-by-step instructions are in the app under **Profile → Health sync setup**. The Shortcut must be named `Cycle Sync`. Period days you log or change in Cycle always win over Health.

To sync:
1. Tap **Sync** in Cycle. The Shortcut runs and copies the data.
2. Come back to Cycle.
3. Tap **Import**.

Sleep you edit in Cycle is marked *edited*, and later syncs never overwrite it. Apple Health's reading still shows beside your edit for comparison.

## Updating the app
After changing any file, bump `VERSION` in `sw.js` (e.g. `cycle-v2`) so installed copies refresh.

## Yoga

Wellness → Yoga has gentle vinyasa flows, built from 40+ flowing pieces into 680 different practices. Pick the time of day, a length (5 to 30 minutes) and a focus (full body, hips, spine & back, core & stabilisers, balance, shoulders & neck, gentle back care), then shuffle. Flows of 15 minutes or more always include core and balance work. Bedtime and back-care flows stay on the floor.

The player shows an animated figure that moves from pose to pose, a breath pacer and the next pose. A voice reads each cue (iPhone's built-in voices; Enhanced/Premium voices sound best). To follow along on a TV, mirror the iPhone screen and turn the phone sideways. Finished flows are saved to Workouts as Yoga.
