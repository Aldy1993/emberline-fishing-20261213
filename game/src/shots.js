// Screenshot staging: builds real game states through the game's own systems
// (catches logged, creel filled, a fish hooked mid-fight) for the maker shots.
import { PHASE, rollFish, depthY, addSplash } from './lake.js';
import { speciesById } from './config.js';

function seedCatch(s, id, clock, spotName) {
  const f = rollFish(s, speciesById(id));
  s.caughtCount++;
  s.speciesSeen[id] = (s.speciesSeen[id] || 0) + 1;
  if (s.creel.length < 8) s.creel.push(f);
  if (!s.best || f.kg > s.best.kg) s.best = f;
  s.log.unshift({ ...f, clock, spot: spotName });
  return f;
}
function seedDay(s) {
  seedCatch(s, 'perch', '07:12', 'Reed Shallows');
  seedCatch(s, 'dace', '08:03', 'Reed Shallows');
  seedCatch(s, 'sunscale', '09:41', 'Reed Shallows');
  seedCatch(s, 'cinder', '11:18', 'Sunken Orchard');
  seedCatch(s, 'glass', '13:26', 'Glass Deep');
  seedCatch(s, 'velvet', '15:52', 'Sunken Orchard');
  s.coins = 186; s.earned = 240;
}
export function stageShot(s, name) {
  if (name === 'title') { s.phase = PHASE.TITLE; s.clock = 17.4 * 60; return; }
  seedDay(s);
  if (name === 'cover') {
    // golden afternoon, Ember Koi hooked and leaping, tension high
    s.spot = 2; s.clock = 17.55 * 60; s.weather = { id: 'gold', name: 'Golden hour', bite: 1.45 };
    const f = { species: 'ember', name: 'Ember Koi', rarity: 'Legendary', kg: 5.84, cm: 81, value: 238 };
    s.hooked = { ...f, x: 660, y: depthY(0.4), dist: 408, stamina: 0.6, mode: 'run', modeT: 9, dart: 0, phase: 2.2, leap: 0.52 };
    s.bobber = { x: 660, y: 302, depth: 0.4, settled: true };
    s.tension = 71; s.phase = PHASE.FIGHT;
    addSplash(s, 612, 302, 26); addSplash(s, 700, 302, 14);
    s.message = ''; s.messageT = 0;
  } else if (name === 'shop') {
    s.spot = 1; s.clock = 16.2 * 60; s.phase = PHASE.SHOP;
    s.ownedBait.crumb = true; s.ownedBait.minnow = true; s.bait = 'minnow';
    s.ownedGear.rod2 = true;
  } else if (name === 'results') {
    const moon = seedCatch(s, 'moon', '18:07', 'Glass Deep');
    Object.assign(moon, { kg: 1.84, cm: 41, value: 74 });
    Object.assign(s.log[0], moon);
    const ember = seedCatch(s, 'ember', '19:12', 'Glass Deep');
    Object.assign(ember, { kg: 5.21, cm: 79, value: 348 });
    Object.assign(s.log[0], ember); s.best = ember;
    s.coins = 342; s.earned = 618; s.contractDone = true; s.escaped = 2; s.snapped = 1;
    s.clock = 20 * 60; s.phase = PHASE.RESULTS;
  }
}
