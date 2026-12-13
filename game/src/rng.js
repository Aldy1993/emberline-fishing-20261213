// Seeded RNG kept inside game state so runs are reproducible.
export function nextRand(state) {
  let t = state.rngState = (state.rngState + 0x6D2B79F5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const randRange = (state, a, b) => a + nextRand(state) * (b - a);
export const randPick = (state, arr) => arr[Math.floor(nextRand(state) * arr.length) % arr.length];
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
