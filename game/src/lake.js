// EMBERLINE core simulation: casting, bites, the fight, the creel, the shop.
// Pure logic, no DOM, so node tests can play a whole day headlessly.
import { SPECIES, SPOTS, BAITS, GEAR, WEATHERS, speciesById, DAY_START, DAY_END, MIN_PER_SEC, SURFACE_Y, DOCK_X, RAIL_X } from './config.js';
import { nextRand, randRange, clamp } from './rng.js';

export const PHASE = { TITLE:'title', AIM:'aim', CHARGE:'charge', FLY:'fly', WAIT:'wait', BITE:'bite', FIGHT:'fight', CAUGHT:'caught', SHOP:'shop', LOG:'log', PAUSE:'pause', RESULTS:'results' };

export function createGame(seed = 20261213) {
  const s = {
    seed, rngState: seed >>> 0, phase: PHASE.TITLE, prevPhase: PHASE.AIM,
    clock: DAY_START, weather: WEATHERS[0], weatherTimer: 55,
    spot: 0, bait: 'worm', ownedBait: { worm: true }, ownedGear: {},
    coins: 24, earned: 0, spent: 0,
    aimX: 620, aimDepth: 0.45, power: 0, powerDir: 1,
    bobber: null, fish: [], hooked: null, tension: 0, lean: 0,
    creel: [], log: [], caughtCount: 0, escaped: 0, snapped: 0, best: null,
    speciesSeen: {}, contractDone: false, message: '', messageT: 0,
    biteTimer: 0, nibbleT: 0, strikeWindow: 0, waitT: 0, splash: [],
    events: [], dayOver: false, time: 0, castCount: 0,
    contract: { species: 3, rare: 1, earn: 220, bonus: 120 },
  };
  spawnSchool(s);
  return s;
}

export const creelCap = s => s.ownedGear.creel2 ? 14 : 8;
export const creelValue = s => s.creel.reduce((a, f) => a + f.value, 0);
export const dayWorth = s => s.coins + creelValue(s);
export const maxCastX = s => s.ownedGear.rod3 ? 945 : s.ownedGear.rod2 ? 880 : 790;
export const spotUnlocked = (s, i) => s.caughtCount >= SPOTS[i].unlock;
export const clockText = s => {
  const h = Math.floor(s.clock / 60), m = Math.floor(s.clock % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
};
export function timeOfDay(s) { return clamp((s.clock - DAY_START) / (DAY_END - DAY_START), 0, 1); }

function emit(s, type, data = {}) { s.events.push({ type, ...data }); }
export function say(s, text, secs = 3.2) { s.message = text; s.messageT = secs; }

export function rollFish(s, species) {
  const t = Math.pow(nextRand(s), 1.6); // most fish modest, a few heavy
  const kg = +(species.kg[0] + (species.kg[1] - species.kg[0]) * t).toFixed(2);
  const cm = Math.round(species.cm[0] + (species.cm[1] - species.cm[0]) * Math.sqrt(t));
  const value = Math.max(3, Math.round(species.coins * (0.95 + kg / species.kg[1] * 1.55)));
  return { species: species.id, name: species.name, rarity: species.rarity, kg, cm, value };
}

function speciesWeight(s, sp) {
  if (!sp.spots.includes(s.spot)) return 0;
  let w = { Common: 100, Uncommon: 42, Rare: 15, Legendary: 3.2 }[sp.rarity];
  if (sp.bait.includes(s.bait)) w *= 1.9; else w *= 0.35;
  const tod = timeOfDay(s);
  if (sp.id === 'moon' || sp.id === 'storm') w *= 0.35 + tod * 1.5;      // dusk feeders
  if (sp.id === 'sunscale' || sp.id === 'ember') w *= 1.25 - Math.abs(tod - 0.72); // golden light
  if (s.weather.id === 'rain' && (sp.id === 'bramble' || sp.id === 'cinder')) w *= 1.7;
  return w;
}
export function pickSpecies(s) {
  let total = 0; const ws = SPECIES.map(sp => { const w = speciesWeight(s, sp); total += w; return w; });
  let r = nextRand(s) * total;
  for (let i = 0; i < SPECIES.length; i++) { r -= ws[i]; if (r <= 0) return SPECIES[i]; }
  return SPECIES[0];
}

export function spawnSchool(s) {
  s.fish = [];
  for (let i = 0; i < 9; i++) {
    const sp = pickSpecies(s);
    const depth = randRange(s, sp.depth[0], sp.depth[1]);
    s.fish.push({
      sp: sp.id, x: randRange(s, 300, 940), y: depthY(depth), depth,
      dir: nextRand(s) < 0.5 ? -1 : 1, speed: randRange(s, 14, 34),
      phase: randRange(s, 0, 6.28), size: randRange(s, 0.7, 1.25), interest: 0, state: 'swim',
    });
  }
}
export const depthY = d => SURFACE_Y + 46 + d * 330;

export function setSpot(s, i) {
  if (s.phase !== PHASE.AIM && s.phase !== PHASE.SHOP && s.phase !== PHASE.LOG) return false;
  if (!spotUnlocked(s, i)) { say(s, SPOTS[i].name + ' opens after ' + SPOTS[i].unlock + ' catches.'); return false; }
  if (s.spot === i) return true;
  s.spot = i; s.bobber = null; spawnSchool(s);
  say(s, SPOTS[i].name + ' — ' + SPOTS[i].note);
  emit(s, 'spot', { spot: i });
  return true;
}
export function setBait(s, id) {
  if (!s.ownedBait[id]) return false;
  s.bait = id; say(s, 'Bait: ' + BAITS.find(b => b.id === id).name);
  return true;
}

export function beginCharge(s) {
  if (s.phase !== PHASE.AIM) return false;
  s.phase = PHASE.CHARGE; s.power = 0; s.powerDir = 1;
  return true;
}
export function releaseCast(s) {
  if (s.phase !== PHASE.CHARGE) return false;
  const reach = 300 + (maxCastX(s) - 300) * s.power;
  const targetX = clamp(Math.min(s.aimX, reach), 300, maxCastX(s));
  s.bobber = { x: DOCK_X + 66, y: SURFACE_Y - 118, vx: 0, vy: 0, tx: targetX, depth: s.aimDepth, t: 0, settled: false };
  const dx = targetX - s.bobber.x, T = 0.75 + s.power * 0.45;
  s.bobber.vx = dx / T; s.bobber.vy = (SURFACE_Y - s.bobber.y + 0.5 * 900 * T * T) / T * -1 + 0;
  s.bobber.vy = -((0.5 * 900 * T * T - (SURFACE_Y - s.bobber.y)) / T);
  s.phase = PHASE.FLY; s.castCount++;
  emit(s, 'cast', { power: s.power });
  return true;
}

function landBobber(s) {
  const b = s.bobber;
  b.y = SURFACE_Y; b.settled = true;
  s.phase = PHASE.WAIT; s.waitT = 0; s.nibbleT = randRange(s, 1.2, 3.2);
  s.biteTimer = randRange(s, 3.5, 9) / s.weather.bite;
  addSplash(s, b.x, SURFACE_Y, 14);
  emit(s, 'splash');
  // A fish is chosen now; it will drift in and inspect the bait.
  const sp = pickSpecies(s);
  s.incoming = { sp: sp.id, depth: clamp(b.depth + randRange(s, -0.12, 0.12), sp.depth[0], sp.depth[1]) };
}
export function addSplash(s, x, y, n) {
  for (let i = 0; i < n; i++) s.splash.push({ x: x + randRange(s, -8, 8), y: y - randRange(s, 0, 16), vx: randRange(s, -55, 55), vy: randRange(s, -150, -40), life: randRange(s, 0.3, 0.7) });
}

export function strike(s) {
  if (s.phase === PHASE.BITE) {
    const sp = speciesById(s.incoming.sp);
    const f = rollFish(s, sp);
    s.hooked = { ...f, x: s.bobber.x, y: depthY(s.bobber.depth), dist: Math.max(120, s.bobber.x - (DOCK_X + 40)),
      stamina: 1, mode: 'run', modeT: randRange(s, 0.7, 1.4), dart: 0, phase: 0, leap: 0 };
    s.tension = 38; s.phase = PHASE.FIGHT;
    addSplash(s, s.bobber.x, SURFACE_Y, 22);
    say(s, 'Hooked! Something ' + (sp.rarity === 'Legendary' ? 'legendary' : sp.rarity.toLowerCase()) + ' is on the line!', 2.4);
    emit(s, 'hook', { fish: f });
    return true;
  }
  if (s.phase === PHASE.WAIT) { // struck at a nibble: scare it off
    say(s, 'Too soon — that was only a nibble. The fish drifts away.');
    s.bobber = null; s.phase = PHASE.AIM; s.escaped++;
    emit(s, 'scare');
    return true;
  }
  return false;
}
export function reelInEmpty(s) {
  if (s.phase === PHASE.WAIT || s.phase === PHASE.BITE) {
    s.bobber = null; s.phase = PHASE.AIM; say(s, 'Reeled in. Cast again when ready.');
    return true;
  }
  return false;
}

function landCatch(s) {
  const f = s.hooked; s.hooked = null; s.bobber = null;
  s.caughtCount++; s.speciesSeen[f.species] = (s.speciesSeen[f.species] || 0) + 1;
  const kept = s.creel.length < creelCap(s);
  if (kept) s.creel.push(f); else { s.coins += f.value; s.earned += f.value; }
  if (!s.best || f.kg > s.best.kg) s.best = f;
  s.log.unshift({ ...f, clock: clockText(s), spot: SPOTS[s.spot].name });
  if (s.log.length > 24) s.log.pop();
  s.phase = PHASE.CAUGHT; s.caughtT = 0; s.lastCatch = { ...f, kept };
  checkContract(s);
  emit(s, 'catch', { fish: f, kept });
}
function checkContract(s) {
  if (s.contractDone) return;
  const species = Object.keys(s.speciesSeen).length;
  const rare = s.log.filter(f => f.rarity === 'Rare' || f.rarity === 'Legendary').length;
  if (species >= s.contract.species && rare >= s.contract.rare && s.earned + creelValue(s) >= s.contract.earn) {
    s.contractDone = true; s.coins += s.contract.bonus; s.earned += s.contract.bonus;
    say(s, 'Day contract complete! Bonus +' + s.contract.bonus + ' coins.', 4);
    emit(s, 'contract');
  }
}
export function contractProgress(s) {
  return {
    species: Math.min(Object.keys(s.speciesSeen).length, s.contract.species),
    rare: Math.min(s.log.filter(f => f.rarity === 'Rare' || f.rarity === 'Legendary').length, s.contract.rare),
    earn: Math.min(s.earned + creelValue(s), s.contract.earn),
  };
}

export function sellAll(s) {
  if (!s.creel.length) { say(s, 'The creel is empty.'); return 0; }
  const sum = creelValue(s);
  s.coins += sum; s.earned += sum; s.creel = [];
  say(s, 'Sold the catch for ' + sum + ' coins.');
  checkContract(s); emit(s, 'sell', { sum });
  return sum;
}
export function buy(s, kind, id) {
  if (kind === 'bait') {
    const b = BAITS.find(x => x.id === id);
    if (!b || s.ownedBait[id] || s.coins < b.price) return false;
    s.coins -= b.price; s.spent += b.price; s.ownedBait[id] = true; s.bait = id;
    say(s, 'Bought ' + b.name + '. It is on the hook.'); emit(s, 'buy', { id }); return true;
  }
  const g = GEAR.find(x => x.id === id);
  if (!g || s.ownedGear[id] || s.coins < g.price || (g.needs && !s.ownedGear[g.needs])) return false;
  s.coins -= g.price; s.spent += g.price; s.ownedGear[id] = true;
  say(s, 'Bought ' + g.name + '.'); emit(s, 'buy', { id }); return true;
}

export function rankFor(s) {
  const worth = dayWorth(s);
  if (worth >= 780 && s.caughtCount >= 14) return 'S — Emberline Legend';
  if (worth >= 560) return 'A — Stillwater Master';
  if (worth >= 400) return 'B — Seasoned Angler';
  if (worth >= 260) return 'C — Dockside Regular';
  if (worth >= 140) return 'D — Patient Beginner';
  return 'E — The fish won today';
}

function updateFight(s, dt, ctl) {
  const f = s.hooked, sp = speciesById(f.species);
  f.phase += dt * (4 + sp.fight * 2); f.modeT -= dt;
  if (f.modeT <= 0) {
    f.mode = f.mode === 'run' ? (nextRand(s) < 0.55 ? 'rest' : 'dart') : 'run';
    f.modeT = f.mode === 'rest' ? randRange(s, 0.8, 1.6) : randRange(s, 0.6, 1.3);
    if (f.mode === 'dart') f.dart = nextRand(s) < 0.5 ? -1 : 1;
    if (f.mode === 'run' && nextRand(s) < 0.4) { f.leap = 1; addSplash(s, f.x, SURFACE_Y, 16); emit(s, 'leap'); }
  }
  const leanHelp = f.mode === 'dart' ? (ctl.lean === -f.dart ? 1 : ctl.lean === f.dart ? -1 : 0) : 0;
  const reelSpeed = (s.ownedGear.reel2 ? 118 : 88) * (1.15 - sp.fight * 0.16);
  if (ctl.reel) {
    const gain = f.mode === 'run' ? 26 : f.mode === 'dart' ? 34 - leanHelp * 16 : -6;
    s.tension += gain * sp.fight * (s.ownedGear.line2 ? 0.68 : 1) * dt * 2.2;
    f.dist -= reelSpeed * (f.mode === 'rest' ? 1 : 0.42) * dt;
    f.stamina -= dt * 0.05;
  } else {
    s.tension -= 30 * dt;
    if (f.mode === 'run') f.dist += 46 * sp.fight * dt;      // it takes line back
    if (f.mode === 'dart') f.dist += (leanHelp < 0 ? 34 : 12) * dt;
    f.stamina -= dt * 0.012;
  }
  s.tension = clamp(s.tension, 0, 100);
  f.dist = clamp(f.dist, 0, 760);
  f.x = DOCK_X + 40 + f.dist;
  const targetY = depthY(clamp(0.18 + f.dist / 900, 0.12, 0.85)) + Math.sin(f.phase) * 14;
  f.y += (targetY - f.y) * Math.min(1, dt * 3);
  if (f.leap > 0) f.leap = Math.max(0, f.leap - dt * 1.6);
  if (s.tension >= 100) {
    s.snapped++; s.hooked = null; s.bobber = null; s.phase = PHASE.AIM; s.tension = 0;
    say(s, 'The line snapped! Ease off while it runs.', 3.6); emit(s, 'snap'); return;
  }
  if (f.dist <= 6) landCatch(s);
}

export function updateGame(s, dt, ctl = {}) {
  s.events = [];
  if (s.phase === PHASE.TITLE || s.phase === PHASE.PAUSE || s.phase === PHASE.RESULTS) return s.events;
  s.time += dt;
  if (s.messageT > 0) s.messageT -= dt;
  // clock + weather (paused while shopping, so the shop is a breather)
  if (s.phase !== PHASE.SHOP && s.phase !== PHASE.LOG) {
    s.clock += dt * MIN_PER_SEC;
    s.weatherTimer -= dt * MIN_PER_SEC;
    if (s.weatherTimer <= 0) {
      s.weatherTimer = randRange(s, 45, 80);
      const tod = timeOfDay(s);
      s.weather = tod > 0.78 && nextRand(s) < 0.7 ? WEATHERS[3] : WEATHERS[Math.floor(nextRand(s) * 3)];
      say(s, 'Weather: ' + s.weather.name + '.', 2.6); emit(s, 'weather');
    }
    if (s.clock >= DAY_END && !s.dayOver) {
      s.dayOver = true; s.phase = PHASE.RESULTS; s.hooked = null; s.bobber = null;
      emit(s, 'dayover'); return s.events;
    }
  }
  // ambient fish
  for (const f of s.fish) {
    f.phase += dt * 3;
    let tx = null;
    if (s.phase === PHASE.WAIT && s.bobber && f.sp === (s.incoming && s.incoming.sp)) tx = s.bobber.x;
    if (tx !== null) {
      const dx = tx - f.x;
      f.x += clamp(dx, -1, 1) * Math.min(Math.abs(dx), 55 * dt);
      f.dir = dx >= 0 ? 1 : -1;
      f.y += (depthY(s.incoming.depth) - f.y) * Math.min(1, dt * 1.5);
    } else {
      f.x += f.dir * f.speed * dt;
      if (f.x < 285) { f.x = 285; f.dir = 1; }
      if (f.x > RAIL_X - 24) { f.x = RAIL_X - 24; f.dir = -1; }
      f.y += Math.sin(f.phase * 0.7) * 6 * dt;
    }
  }
  for (const p of s.splash) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; p.life -= dt; }
  s.splash = s.splash.filter(p => p.life > 0);

  if (s.phase === PHASE.CHARGE) {
    s.power += s.powerDir * dt * 0.85;
    if (s.power >= 1) { s.power = 1; s.powerDir = -1; }
    if (s.power <= 0) { s.power = 0; s.powerDir = 1; }
  } else if (s.phase === PHASE.FLY && s.bobber) {
    const b = s.bobber; b.t += dt;
    b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * dt;
    if (b.y >= SURFACE_Y && b.vy > 0) landBobber(s);
  } else if (s.phase === PHASE.WAIT) {
    s.waitT += dt; s.biteTimer -= dt; s.nibbleT -= dt;
    if (s.nibbleT <= 0) { s.nibbleT = randRange(s, 1.4, 3.4); emit(s, 'nibble'); addSplash(s, s.bobber.x, SURFACE_Y, 3); }
    if (s.biteTimer <= 0) {
      s.phase = PHASE.BITE; s.strikeWindow = 0.95;
      addSplash(s, s.bobber.x, SURFACE_Y, 12); emit(s, 'bite');
    }
  } else if (s.phase === PHASE.BITE) {
    s.strikeWindow -= dt;
    if (s.strikeWindow <= 0) {
      s.escaped++; s.bobber = null; s.phase = PHASE.AIM;
      say(s, 'It spat the hook. Strike the moment the bobber dives!'); emit(s, 'miss');
    }
  } else if (s.phase === PHASE.FIGHT && s.hooked) {
    updateFight(s, dt, ctl);
  } else if (s.phase === PHASE.CAUGHT) {
    s.caughtT += dt;
    if (s.caughtT > 2.6) s.phase = PHASE.AIM;
  }
  return s.events;
}

export function startDay(s) {
  const fresh = createGame(s.seed);
  Object.assign(s, fresh);
  s.phase = PHASE.AIM;
  say(s, 'Dawn on Stillwater. Aim with the mouse, hold SPACE to cast.', 4.5);
  return s;
}
