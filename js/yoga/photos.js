// Painted pose pictures (img/poses/<key>.webp). Any pose listed here is shown as a picture;
// the rest fall back to the drawn figure. Pictures face right; the player mirrors them for the other side.
export const PHOTOS = new Set([]);
// Poses that share a picture with a near-identical one.
export const ALIAS = { dogPedal: 'downDog', boatHollow: 'boat', deadBugReach: 'deadBug', lungeSway: 'lowLunge', treePrayer: 'tree', chairPrayer: 'chair', birdDogCrunch: 'tableKnee' };
export const photoFor = k => { const key = ALIAS[k] || k; return PHOTOS.has(key) ? `img/poses/${key}.webp` : null; };
