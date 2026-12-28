// Offline cache. Bump VERSION when you change any file so phones pick up the update.
const VERSION = 'cycle-v45';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/app.js', 'js/store.js', 'js/cycle.js', 'js/health.js', 'js/content.js', 'js/coach.js', 'js/rodie.js', 'js/icons.js', 'js/yoga/figure.js', 'js/yoga/poses.js', 'js/yoga/flows.js', 'js/yoga/ui.js', 'js/yoga/photos.js',
  'css/workouts.css', 'js/workouts/ui.js', 'js/workouts/plan.js', 'js/workouts/store.js',
  'fonts/instrument-serif-latin-400-normal.woff2', 'fonts/instrument-serif-latin-400-italic.woff2', 'fonts/manrope-latin-wght-normal.woff2',
  'fonts/plus-jakarta-sans-latin-wght-normal.woff2', 'fonts/outfit-latin-wght-normal.woff2', 'fonts/doto-latin-full-normal.woff2', 'img/flower-lotus.webp', 'img/lilypads.webp', 'img/lotus-leaves.webp', 'img/lotus-bouquet.webp', 'img/poses/child.webp', 'img/poses/childReach.webp', 'img/poses/tableKnee.webp', 'img/poses/threadNeedle.webp',  'img/poses/airplane.webp', 'img/poses/armsUp.webp', 'img/poses/babyCobra.webp', 'img/poses/birdDog.webp', 'img/poses/boat.webp', 'img/poses/bridge.webp', 'img/poses/cat.webp', 'img/poses/chair.webp', 'img/poses/cobbler.webp', 'img/poses/cow.webp', 'img/poses/dancer.webp', 'img/poses/deadBug.webp', 'img/poses/dogKnee.webp', 'img/poses/downDog.webp', 'img/poses/easySeat.webp', 'img/poses/figureFour.webp', 'img/poses/fold.webp', 'img/poses/halfLift.webp', 'img/poses/halfSplit.webp', 'img/poses/happyBaby.webp', 'img/poses/heels.webp', 'img/poses/highLunge.webp', 'img/poses/kneeHug.webp', 'img/poses/kneeLift.webp', 'img/poses/kneelBack.webp', 'img/poses/kneelPlank.webp', 'img/poses/kneesBent.webp', 'img/poses/kneesChest.webp', 'img/poses/legsUp.webp', 'img/poses/locust.webp', 'img/poses/lowLunge.webp', 'img/poses/lowLungeHands.webp', 'img/poses/lowPush.webp', 'img/poses/mountain.webp', 'img/poses/pelvicTilt.webp', 'img/poses/plank.webp', 'img/poses/prayer.webp', 'img/poses/prone.webp', 'img/poses/pyramid.webp', 'img/poses/ragdoll.webp', 'img/poses/reverseWarrior.webp', 'img/poses/savasana.webp', 'img/poses/seatedFold.webp', 'img/poses/seatedReach.webp', 'img/poses/seatedRoll.webp', 'img/poses/seatedSide.webp', 'img/poses/seatedTwist.webp', 'img/poses/sideAngle.webp', 'img/poses/sideReach.webp', 'img/poses/sphinx.webp', 'img/poses/squat.webp', 'img/poses/staff.webp', 'img/poses/supineTwist.webp', 'img/poses/table.webp', 'img/poses/tallKneel.webp', 'img/poses/threeLegDog.webp', 'img/poses/tree.webp', 'img/poses/warrior1.webp', 'img/poses/warrior2.webp', 'img/poses/warrior3.webp', 'img/flower-lily.webp', 'img/flower-lily-stem.webp', 'img/flower-lily-tall.webp', 'fonts/fraunces-latin-full-normal.woff2', 'fonts/fraunces-latin-full-italic.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first (so updates arrive when online), cache fallback (so it always works offline).
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(res => {
      const copy = res.clone();
      caches.open(VERSION).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
