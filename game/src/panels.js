// HUD, catch-log rail, title, shop, logbook and end-of-day screens.
import { W, H, RAIL_X, SPOTS, BAITS, GEAR, SPECIES, RARITY_COLOR } from './config.js';
import { PHASE, clockText, creelValue, creelCap, dayWorth, contractProgress, spotUnlocked, rankFor } from './lake.js';
import { panel, text, rr, drawFish } from './render.js';

const SANS = 'Verdana, sans-serif';
export function drawHud(ctx, s) {
  ctx.fillStyle = 'rgba(10,26,36,0.92)'; ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = '#d9a84e'; ctx.fillRect(0, 54, W, 3);
  text(ctx, 'EMBERLINE', 18, 28, 24, '#ffd166', 'left', '900');
  text(ctx, clockText(s) + '  ·  ' + s.weather.name, 196, 28, 18, '#f3ead8', 'left', '700', SANS);
  const item = (x, label, value, color = '#f3ead8') => {
    text(ctx, label, x, 18, 11, '#9fc4bd', 'left', '800', SANS);
    text(ctx, value, x, 39, 19, color, 'left', '800', SANS);
  };
  item(452, 'CAUGHT', String(s.caughtCount), '#8fd0a8');
  item(548, 'CREEL', s.creel.length + '/' + creelCap(s) + ' · ' + creelValue(s) + 'c');
  item(700, 'COINS', String(s.coins), '#ffd166');
  item(800, 'DAY WORTH', dayWorth(s) + 'c', '#ffb84d');
  text(ctx, 'B shop · L log · P pause · M mute', W - 18, 28, 14, '#9fc4bd', 'right', '600', SANS);
  // spot tabs
  const buttons = [];
  SPOTS.forEach((spot, i) => {
    const x = 14 + i * 238, y = H - 46, unlocked = spotUnlocked(s, i), active = s.spot === i;
    ctx.fillStyle = active ? '#d9a84e' : 'rgba(12,30,40,0.88)';
    rr(ctx, x, y, 228, 34, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,150,0.4)'; ctx.lineWidth = 1.4; rr(ctx, x, y, 228, 34, 9); ctx.stroke();
    text(ctx, (i + 1) + '  ' + spot.name + (unlocked ? '' : '  (catch ' + spot.unlock + ')'),
      x + 114, y + 17, 15, active ? '#20303e' : unlocked ? '#f3ead8' : '#7d97a0', 'center', '800', SANS);
    buttons.push({ x, y, w: 228, h: 34, action: 'spot', arg: i });
  });
  return buttons;
}

export function drawRail(ctx, s) {
  const x = RAIL_X;
  ctx.fillStyle = '#10242f'; ctx.fillRect(x, 57, W - x, H - 57);
  ctx.fillStyle = '#d9a84e'; ctx.fillRect(x, 57, 3, H - 57);
  text(ctx, 'CATCH LOG', x + 18, 84, 19, '#ffd166', 'left', '900', SANS);
  text(ctx, s.caughtCount + ' caught', W - 16, 84, 15, '#8fd0a8', 'right', '800', SANS);
  let y = 116;
  if (!s.log.length) {
    text(ctx, 'No fish yet.', x + 18, y + 10, 15, '#9fc4bd', 'left', '600', SANS);
    text(ctx, 'The log fills as you catch.', x + 18, y + 34, 14, '#7d97a0', 'left', '600', SANS);
    y += 62;
  }
  for (const f of s.log.slice(0, 6)) {
    ctx.fillStyle = 'rgba(255,255,255,0.055)'; rr(ctx, x + 12, y, W - x - 24, 52, 9); ctx.fill();
    drawFish(ctx, f.species, x + 52, y + 26, 58, 1, 1.2);
    text(ctx, f.name, x + 92, y + 17, 15, RARITY_COLOR[f.rarity], 'left', '800', SANS);
    text(ctx, f.kg.toFixed(2) + ' kg · ' + f.clock, x + 92, y + 37, 13, '#cfe4dc', 'left', '600', SANS);
    text(ctx, f.value + 'c', W - 18, y + 26, 16, '#ffd166', 'right', '800', SANS);
    y += 60;
  }
  // day contract
  y = Math.max(y + 8, 500);
  const cp = contractProgress(s);
  panel(ctx, x + 12, y, W - x - 24, 118, 'rgba(24,44,54,0.95)');
  text(ctx, 'DAY CONTRACT', x + 26, y + 22, 15, '#ffd166', 'left', '900', SANS);
  const row = (dy, label, cur, goal, unit = '') => {
    text(ctx, label, x + 26, y + dy, 14, '#f3ead8', 'left', '600', SANS);
    text(ctx, cur + unit + ' / ' + goal + unit, W - 26, y + dy, 14, cur >= goal ? '#8fd0a8' : '#cfe4dc', 'right', '800', SANS);
  };
  row(48, 'Species found', cp.species, s.contract.species);
  row(72, 'Rare or better', cp.rare, s.contract.rare);
  row(96, 'Earn from fish', cp.earn, s.contract.earn, 'c');
  text(ctx, s.contractDone ? 'COMPLETE ✓' : '+' + s.contract.bonus + 'c', W - 26, y + 22, 14, s.contractDone ? '#8fd0a8' : '#ffd166', 'right', '900', SANS);
  text(ctx, 'Creel ' + creelValue(s) + 'c · Coins ' + s.coins + 'c', x + 18, H - 22, 15, '#ffb84d', 'left', '800', SANS);
  text(ctx, 'Worth ' + dayWorth(s) + 'c', W - 16, H - 22, 15, '#ffd166', 'right', '900', SANS);
}

function bigButton(ctx, buttons, x, y, w, h, label, action, arg, hot = false) {
  ctx.fillStyle = hot ? '#d94f30' : '#d9a84e'; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,210,0.8)'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 12); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2, 20, hot ? '#fff6e8' : '#20303e', 'center', '900', SANS);
  buttons.push({ x, y, w, h, action, arg });
}

export function drawTitle(ctx, s) {
  ctx.fillStyle = 'rgba(8,20,30,0.42)'; ctx.fillRect(0, 57, RAIL_X, H - 57);
  panel(ctx, 116, 108, 740, 500, 'rgba(13,32,44,0.93)');
  text(ctx, 'EMBERLINE', 486, 168, 74, '#ffd166', 'center', '900');
  text(ctx, 'One Day on Stillwater', 486, 216, 27, '#f3ead8', 'center', '600');
  drawFish(ctx, 'ember', 486, 296, 168, 1, s.time * 5);
  text(ctx, 'Cast at dawn. Read the bobber. Ease off when it runs.', 486, 348, 19, '#cfe4dc', 'center', '600', SANS);
  text(ctx, 'Sell the creel, buy better gear, and chase the Ember Koi before dark.', 486, 376, 19, '#cfe4dc', 'center', '600', SANS);
  const lines = [
    'MOUSE aim · hold SPACE / mouse to charge, release to cast',
    'W / S set lure depth · strike the instant the bobber dives',
    'Hold to reel, let go on a run, A / D lean against a dart',
    '1–4 fishing spots · B shop · L logbook · P pause',
  ];
  lines.forEach((l, i) => text(ctx, l, 486, 420 + i * 27, 16, '#9fc4bd', 'center', '600', SANS));
  const buttons = [];
  bigButton(ctx, buttons, 336, 536, 300, 54, '▶  START THE DAY', 'start', null, true);
  return buttons;
}

export function drawShop(ctx, s) {
  ctx.fillStyle = 'rgba(8,20,30,0.55)'; ctx.fillRect(0, 57, RAIL_X, H - 57);
  panel(ctx, 66, 84, 840, 612, 'rgba(13,32,44,0.96)');
  text(ctx, 'MARA’S TACKLE SHOP', 96, 122, 30, '#ffd166', 'left', '900');
  text(ctx, 'Coins ' + s.coins + 'c   ·   Creel ' + s.creel.length + '/' + creelCap(s) + ' worth ' + creelValue(s) + 'c   ·   Day worth ' + dayWorth(s) + 'c',
    96, 156, 17, '#f3ead8', 'left', '700', SANS);
  const buttons = [];
  bigButton(ctx, buttons, 620, 104, 256, 50, 'SELL CATCH  +' + creelValue(s) + 'c', 'sell', null, s.creel.length > 0);
  text(ctx, 'BAIT  (click owned bait to tie it on)', 96, 196, 16, '#9fc4bd', 'left', '900', SANS);
  BAITS.forEach((b, i) => {
    const x = 96 + i * 196, y = 216, owned = s.ownedBait[b.id], active = s.bait === b.id;
    ctx.fillStyle = active ? 'rgba(217,168,78,0.28)' : 'rgba(255,255,255,0.06)';
    rr(ctx, x, y, 184, 118, 11); ctx.fill();
    ctx.strokeStyle = active ? '#ffd166' : 'rgba(255,214,150,0.3)'; ctx.lineWidth = active ? 2.4 : 1.4;
    rr(ctx, x, y, 184, 118, 11); ctx.stroke();
    text(ctx, b.name, x + 92, y + 26, 16, '#f3ead8', 'center', '800', SANS);
    wrap(ctx, b.note, x + 92, y + 52, 160, 13, '#9fc4bd');
    text(ctx, owned ? (active ? 'ON THE HOOK' : 'OWNED — use') : b.price + ' coins', x + 92, y + 98, 15,
      owned ? '#8fd0a8' : s.coins >= b.price ? '#ffd166' : '#ef8a7a', 'center', '900', SANS);
    buttons.push({ x, y, w: 184, h: 118, action: owned ? 'bait' : 'buyBait', arg: b.id });
  });
  text(ctx, 'GEAR  (permanent, changes the cast and the fight)', 96, 366, 16, '#9fc4bd', 'left', '900', SANS);
  GEAR.forEach((g, i) => {
    const x = 96 + (i % 3) * 262, y = 388 + Math.floor(i / 3) * 116, owned = s.ownedGear[g.id];
    const locked = g.needs && !s.ownedGear[g.needs];
    ctx.fillStyle = owned ? 'rgba(143,208,168,0.14)' : 'rgba(255,255,255,0.06)';
    rr(ctx, x, y, 248, 102, 11); ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,150,0.3)'; ctx.lineWidth = 1.4; rr(ctx, x, y, 248, 102, 11); ctx.stroke();
    text(ctx, g.name, x + 124, y + 24, 16, '#f3ead8', 'center', '800', SANS);
    wrap(ctx, g.note, x + 124, y + 48, 222, 13, '#9fc4bd');
    text(ctx, owned ? 'OWNED ✓' : locked ? 'needs Willow Rod' : g.price + ' coins', x + 124, y + 84, 15,
      owned ? '#8fd0a8' : !locked && s.coins >= g.price ? '#ffd166' : '#ef8a7a', 'center', '900', SANS);
    if (!owned && !locked) buttons.push({ x, y, w: 248, h: 102, action: 'buyGear', arg: g.id });
  });
  text(ctx, 'B / Esc — back to the water. The clock rests while you shop.', 486, 668, 15, '#9fc4bd', 'center', '600', SANS);
  return buttons;
}

export function drawLog(ctx, s) {
  ctx.fillStyle = 'rgba(8,20,30,0.55)'; ctx.fillRect(0, 57, RAIL_X, H - 57);
  panel(ctx, 66, 84, 840, 612, 'rgba(13,32,44,0.96)');
  text(ctx, 'LOGBOOK — WHAT THE DAY WAS WORTH', 96, 122, 28, '#ffd166', 'left', '900');
  text(ctx, s.caughtCount + ' caught · creel ' + creelValue(s) + 'c · coins ' + s.coins + 'c · earned ' + s.earned + 'c · day worth ' + dayWorth(s) + 'c',
    96, 156, 17, '#f3ead8', 'left', '700', SANS);
  let y = 196;
  if (!s.log.length) text(ctx, 'Nothing logged yet. Cast a line!', 96, y + 20, 17, '#9fc4bd', 'left', '600', SANS);
  for (const f of s.log.slice(0, 9)) {
    ctx.fillStyle = 'rgba(255,255,255,0.055)'; rr(ctx, 96, y, 780, 44, 9); ctx.fill();
    drawFish(ctx, f.species, 140, y + 22, 62, 1, 1.2);
    text(ctx, f.name, 188, y + 22, 17, RARITY_COLOR[f.rarity], 'left', '800', SANS);
    text(ctx, f.rarity, 420, y + 22, 14, '#9fc4bd', 'left', '700', SANS);
    text(ctx, f.kg.toFixed(2) + ' kg · ' + f.cm + ' cm', 540, y + 22, 15, '#f3ead8', 'left', '600', SANS);
    text(ctx, f.clock + ' · ' + f.spot, 700, y + 22, 13, '#9fc4bd', 'left', '600', SANS);
    text(ctx, f.value + 'c', 856, y + 22, 16, '#ffd166', 'right', '900', SANS);
    y += 52;
  }
  text(ctx, 'L / Esc — back to the water', 486, 668, 15, '#9fc4bd', 'center', '600', SANS);
  return [];
}

export function drawResults(ctx, s) {
  ctx.fillStyle = 'rgba(8,18,28,0.6)'; ctx.fillRect(0, 57, RAIL_X, H - 57);
  panel(ctx, 116, 92, 740, 560, 'rgba(13,32,44,0.96)');
  text(ctx, 'DUSK ON STILLWATER', 486, 142, 40, '#ffd166', 'center', '900');
  text(ctx, 'The day is done. Here is what it was worth.', 486, 182, 18, '#cfe4dc', 'center', '600', SANS);
  if (s.best) drawFish(ctx, s.best.species, 486, 256, 164, 1, s.time * 5);
  const rows = [
    ['Fish caught', String(s.caughtCount)],
    ['Species found', Object.keys(s.speciesSeen).length + ' / ' + SPECIES.length],
    ['Best fish', s.best ? s.best.name + ' · ' + s.best.kg.toFixed(2) + ' kg · ' + s.best.value + 'c' : '—'],
    ['Creel value', creelValue(s) + ' coins'],
    ['Coins in pocket', s.coins + ' coins'],
    ['Day worth', dayWorth(s) + ' coins'],
    ['Contract', s.contractDone ? 'complete (+' + s.contract.bonus + 'c)' : 'not completed'],
    ['Escaped / snapped', s.escaped + ' / ' + s.snapped],
  ];
  rows.forEach((r, i) => {
    const y = 326 + i * 30;
    text(ctx, r[0], 256, y, 17, '#9fc4bd', 'left', '700', SANS);
    text(ctx, r[1], 716, y, 17, i === 5 ? '#ffd166' : '#f3ead8', 'right', '800', SANS);
  });
  text(ctx, rankFor(s), 486, 584, 27, '#ffb84d', 'center', '900');
  const buttons = [];
  bigButton(ctx, buttons, 336, 606, 300, 40, '▶  FISH ANOTHER DAY', 'restart', null, true);
  return buttons;
}

export function drawPause(ctx, s) {
  ctx.fillStyle = 'rgba(8,20,30,0.55)'; ctx.fillRect(0, 57, RAIL_X, H - 57);
  panel(ctx, 286, 220, 400, 250, 'rgba(13,32,44,0.96)');
  text(ctx, 'PAUSED', 486, 272, 38, '#ffd166', 'center', '900');
  text(ctx, 'P / Esc — resume', 486, 322, 17, '#f3ead8', 'center', '600', SANS);
  text(ctx, 'Aim: mouse · Cast: hold + release SPACE', 486, 356, 15, '#9fc4bd', 'center', '600', SANS);
  text(ctx, 'Depth W/S · Lean A/D · Shop B · Log L', 486, 382, 15, '#9fc4bd', 'center', '600', SANS);
  text(ctx, 'Ease off while a fish runs, or the line snaps.', 486, 416, 15, '#9fc4bd', 'center', '600', SANS);
  return [];
}

function wrap(ctx, str, cx, y, maxW, size, color) {
  ctx.font = '600 ' + size + 'px ' + SANS;
  const words = str.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { text(ctx, line.trim(), cx, yy, size, color, 'center', '600', SANS); line = ''; yy += size + 5; }
    line += w + ' ';
  }
  if (line.trim()) text(ctx, line.trim(), cx, yy, size, color, 'center', '600', SANS);
}
