// Offline cache. Bump VERSION when you change any file so phones pick up the update.
const VERSION = 'cycle-v68';
// Pose pictures and voice clips are cached the first time they are used (not all at install, which is heavy on a phone),
// in their own cache that survives app updates. Bump MEDIA when the pictures or clips themselves change.
const MEDIA = 'cycle-media-2';
const isMedia = u => /\/(voice|img\/poses)\//.test(u.pathname);
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/app.js', 'js/store.js', 'js/cycle.js', 'js/health.js', 'js/content.js', 'js/coach.js', 'js/rodie.js', 'js/icons.js', 'js/yoga/figure.js', 'js/yoga/poses.js', 'js/yoga/flows.js', 'js/yoga/ui.js', 'js/yoga/photos.js', 'js/yoga/voiceclips.js', 'js/yoga/breathsound.js', 'js/fit.js',
  'css/workouts.css', 'js/workouts/ui.js', 'js/workouts/plan.js', 'js/workouts/store.js',
  'fonts/instrument-serif-latin-400-normal.woff2', 'fonts/instrument-serif-latin-400-italic.woff2', 'fonts/manrope-latin-wght-normal.woff2',
  'fonts/plus-jakarta-sans-latin-wght-normal.woff2', 'fonts/outfit-latin-wght-normal.woff2', 'fonts/doto-latin-full-normal.woff2', 'img/flower-lotus.webp', 'img/bg-tall.jpg', 'img/bg-wide.jpg',  'img/lilypads.webp', 'img/lotus-leaves.webp', 'img/lotus-bouquet.webp', 'img/wave.webp', 'img/bg-mesh.webp', 'img/lily-lotus.webp', 'img/lotus-stems.webp', 'img/bg-yoga.webp', 'img/flower-lily.webp', 'img/flower-lily-stem.webp', 'img/flower-lily-tall.webp', 'fonts/fraunces-latin-full-normal.woff2', 'fonts/fraunces-latin-full-italic.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== MEDIA).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first (so updates arrive when online), cache fallback (so it always works offline).
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (isMedia(url)) {
    e.respondWith(caches.open(MEDIA).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(res => {
      const copy = res.clone();
      caches.open(VERSION).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
