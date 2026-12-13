// Scene rendering: sky, shore, dock, angler, water, fish, line and bobber.
import { W, H, SURFACE_Y, DOCK_X, RAIL_X, SPOTS, speciesById, RARITY_COLOR } from './config.js';
import { PHASE, timeOfDay, depthY, maxCastX } from './lake.js';
import { clamp, lerp } from './rng.js';

const SKY = [ // [top, horizon, sun] dawn -> noon -> gold -> dusk
  ['#2c4a72', '#f2b879', '#ffd9a0'], ['#3f7fb8', '#bfe0ea', '#fff3c4'],
  ['#4a6fa5', '#f7c873', '#ffe3a1'], ['#2e3358', '#e07a5f', '#ffb37a'],
];
function skyAt(t) {
  const seg = clamp(t, 0, 0.999) * 3, i = Math.floor(seg), f = seg - i;
  const mix = (a, b) => {
    const pa = [1, 3, 5].map(k => parseInt(a.slice(k, k + 2), 16));
    const pb = [1, 3, 5].map(k => parseInt(b.slice(k, k + 2), 16));
    return 'rgb(' + pa.map((v, k) => Math.round(lerp(v, pb[k], f))).join(',') + ')';
  };
  return SKY[i].map((c, k) => mix(c, SKY[i + 1][k]));
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export { rr };
export function panel(ctx, x, y, w, h, fill = 'rgba(16,34,44,0.88)') {
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, x + 3, y + 5, w, h, 14); ctx.fill();
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.35)'; ctx.lineWidth = 1.5; rr(ctx, x, y, w, h, 14); ctx.stroke();
}
export function text(ctx, str, x, y, size = 16, color = '#f3ead8', align = 'left', weight = '600', font = 'Georgia, serif') {
  ctx.fillStyle = color; ctx.font = weight + ' ' + size + 'px ' + font;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y);
}

function drawSky(ctx, s) {
  const t = timeOfDay(s), [top, horizon, sun] = skyAt(t);
  const g = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  g.addColorStop(0, top); g.addColorStop(1, horizon);
  ctx.fillStyle = g; ctx.fillRect(0, 0, RAIL_X, SURFACE_Y);
  const sx = 130 + t * 720, sy = 250 - Math.sin(t * Math.PI) * 165;
  const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 130);
  glow.addColorStop(0, sun); glow.addColorStop(0.25, sun.replace('rgb(', 'rgba(').replace(')', ',0.8)')); glow.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, 130, 0, 6.29); ctx.fill();
  ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(sx, sy, 26, 0, 6.29); ctx.fill();
  // clouds drifting with the day
  ctx.fillStyle = 'rgba(255,250,240,0.75)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 230 + s.time * (4 + i)) % 1150) - 90, cy = 42 + (i % 3) * 38, sc = 0.7 + (i % 4) * 0.22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58 * sc, 15 * sc, 0, 0, 6.29);
    ctx.ellipse(cx + 34 * sc, cy + 5, 42 * sc, 12 * sc, 0, 0, 6.29);
    ctx.ellipse(cx - 38 * sc, cy + 6, 38 * sc, 11 * sc, 0, 0, 6.29);
    ctx.fill();
  }
  // far ridge + pine shore
  ctx.fillStyle = 'rgba(38,66,84,0.75)';
  ctx.beginPath(); ctx.moveTo(0, SURFACE_Y);
  const peaks = [0, 210, 150, 235, 120, 205, 165, 240, 140, 215, 190, 250];
  peaks.forEach((p, i) => ctx.lineTo(i * 92, SURFACE_Y - p + 60));
  ctx.lineTo(RAIL_X, SURFACE_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#22483c';
  ctx.beginPath(); ctx.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= RAIL_X; x += 46) ctx.lineTo(x, SURFACE_Y - 26 - 16 * Math.abs(Math.sin(x * 0.021)));
  ctx.lineTo(RAIL_X, SURFACE_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#17352b';
  for (let i = 0; i < 26; i++) {
    const x = 18 + i * 38 + (i % 3) * 7, hgt = 44 + (i * 37 % 40), base = SURFACE_Y - 8;
    ctx.beginPath();
    ctx.moveTo(x, base - hgt); ctx.lineTo(x - 13, base); ctx.lineTo(x + 13, base); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, base - hgt - 16); ctx.lineTo(x - 9, base - hgt * 0.45); ctx.lineTo(x + 9, base - hgt * 0.45); ctx.closePath(); ctx.fill();
  }
  // birds
  ctx.strokeStyle = 'rgba(30,40,55,0.8)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 310 + s.time * 17) % 1100) - 60, by = 66 + i * 24 + Math.sin(s.time * 2 + i) * 5, flap = Math.sin(s.time * 7 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by - flap); ctx.quadraticCurveTo(bx, by + 4, bx + 1, by);
    ctx.quadraticCurveTo(bx + 3, by + 4, bx + 13, by - flap); ctx.stroke();
  }
}

function drawWater(ctx, s) {
  const spot = SPOTS[s.spot];
  const g = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  g.addColorStop(0, spot.tint); g.addColorStop(0.45, '#1b4a5e'); g.addColorStop(1, '#0d2c3d');
  ctx.fillStyle = g; ctx.fillRect(0, SURFACE_Y, RAIL_X, H - SURFACE_Y);
  // light rays
  ctx.fillStyle = 'rgba(255,230,170,0.07)';
  for (let i = 0; i < 5; i++) {
    const x = 320 + i * 150 + Math.sin(s.time * 0.4 + i) * 18;
    ctx.beginPath(); ctx.moveTo(x, SURFACE_Y); ctx.lineTo(x + 46, SURFACE_Y);
    ctx.lineTo(x + 130, H); ctx.lineTo(x + 40, H); ctx.closePath(); ctx.fill();
  }
  // sun glitter path
  const t = timeOfDay(s), sx = 130 + t * 720;
  for (let i = 0; i < 42; i++) {
    const y = SURFACE_Y + 6 + (i * 53 % 150);
    const wob = Math.sin(s.time * 2.4 + i * 1.7) * (10 + (y - SURFACE_Y) * 0.16);
    ctx.fillStyle = 'rgba(255,224,160,' + (0.34 - (y - SURFACE_Y) / 620) + ')';
    ctx.fillRect(sx + wob - 16 - (i % 5) * 7, y, 32 + (i % 5) * 14, 2.4);
  }
  // surface wave line
  ctx.strokeStyle = 'rgba(220,245,245,0.85)'; ctx.lineWidth = 2.4; ctx.beginPath();
  for (let x = 0; x <= RAIL_X; x += 14) {
    const y = SURFACE_Y + Math.sin(x * 0.045 + s.time * 2.6) * 2.6;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  // lake bed, rocks, weeds, spot dressing
  ctx.fillStyle = '#12333d';
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= RAIL_X; x += 60) ctx.lineTo(x, H - 26 - 20 * Math.abs(Math.sin(x * 0.013 + s.spot)));
  ctx.lineTo(RAIL_X, H); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 14; i++) {
    const x = 280 + i * 52 + (i * 29 % 23), base = H - 18 - (i * 17 % 26);
    ctx.strokeStyle = i % 3 ? '#2f7d5e' : '#3f9d72'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let b = -1; b <= 1; b++) {
      ctx.beginPath(); ctx.moveTo(x + b * 7, base);
      ctx.quadraticCurveTo(x + b * 12 + Math.sin(s.time * 1.3 + i + b) * 9, base - 46, x + b * 16 + Math.sin(s.time + i) * 14, base - 82 - (i % 4) * 13);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#33525c';
  for (let i = 0; i < 8; i++) {
    const x = 300 + i * 92 + (i * 41 % 30);
    ctx.beginPath(); ctx.ellipse(x, H - 24 - (i % 3) * 8, 34 + (i % 4) * 9, 15 + (i % 3) * 5, 0, 0, 6.29); ctx.fill();
  }
  if (s.spot === 1) { // sunken orchard branches
    ctx.strokeStyle = '#3a2c20'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(520, H - 30); ctx.quadraticCurveTo(600, 560, 700, 500); ctx.stroke();
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(612, 552); ctx.quadraticCurveTo(660, 500, 640, 448); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(652, 528); ctx.quadraticCurveTo(730, 500, 770, 452); ctx.stroke();
    ctx.fillStyle = '#c65b3a';
    [[640, 448], [700, 500], [770, 452], [612, 540]].forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 9, 0, 6.29); ctx.fill(); });
  }
  if (s.spot === 3) { // ember channel glow cracks
    ctx.strokeStyle = 'rgba(255,140,60,0.55)'; ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      let x = 380 + i * 130, y = H - 34;
      ctx.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += 22; y -= 12 + (k % 2) * 14; ctx.lineTo(x, y); }
      ctx.stroke();
    }
  }
  // rising bubbles
  ctx.strokeStyle = 'rgba(210,240,245,0.5)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 18; i++) {
    const x = 300 + (i * 173 % 640), y = H - ((s.time * (16 + i % 5 * 6) + i * 97) % 380);
    ctx.beginPath(); ctx.arc(x + Math.sin(s.time * 2 + i) * 4, y, 2 + (i % 3), 0, 6.29); ctx.stroke();
  }
  if (s.weather.id === 'rain') {
    ctx.strokeStyle = 'rgba(200,225,240,0.55)'; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let i = 0; i < 70; i++) {
      const x = (i * 137 + s.time * 260) % RAIL_X, y = (i * 89 + s.time * 520) % SURFACE_Y;
      ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17);
    }
    ctx.stroke();
  }
}

// One fish, drawn from its species colours and body shape. dir = facing.
export function drawFish(ctx, spId, x, y, len, dir, phase, alpha = 1, leapTilt = 0) {
  const sp = speciesById(spId);
  const hgt = len * ({ slim: 0.34, deep: 0.52, round: 0.5, long: 0.3, eel: 0.2 }[sp.shape]);
  ctx.save(); ctx.translate(x, y); ctx.rotate(leapTilt); ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  const wag = Math.sin(phase) * len * 0.09;
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.66, -hgt * 0.75 + wag, -len * 0.72, -hgt * 0.62 + wag);
  ctx.quadraticCurveTo(-len * 0.6, wag * 0.4, -len * 0.72, hgt * 0.62 + wag);
  ctx.quadraticCurveTo(-len * 0.66, hgt * 0.75 + wag, -len * 0.42, 0);
  ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  g.addColorStop(0, sp.body); g.addColorStop(0.62, sp.body); g.addColorStop(1, sp.belly);
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.28, -hgt * 0.58, -len * 0.12, -hgt * 0.5);
  ctx.quadraticCurveTo(-len * 0.42, -hgt * 0.34, -len * 0.46, 0);
  ctx.quadraticCurveTo(-len * 0.42, hgt * 0.34, -len * 0.12, hgt * 0.5);
  ctx.quadraticCurveTo(len * 0.28, hgt * 0.58, len * 0.5, 0);
  ctx.fill();
  // markings: stripes or koi blotches
  ctx.save(); ctx.clip();
  if (sp.id === 'ember') {
    ctx.fillStyle = sp.stripe;
    [[0.16, -0.18, 0.11], [-0.1, 0.16, 0.13], [-0.32, -0.08, 0.09]].forEach(b => {
      ctx.beginPath(); ctx.ellipse(len * b[0], hgt * b[1], len * b[2], hgt * 0.27, 0.4, 0, 6.29); ctx.fill();
    });
  } else {
    ctx.fillStyle = sp.stripe; ctx.globalAlpha = alpha * 0.55;
    for (let i = 0; i < 4; i++) ctx.fillRect(len * (0.24 - i * 0.17), -hgt * 0.55, len * 0.055, hgt * 1.1);
    ctx.globalAlpha = alpha;
  }
  ctx.restore();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, -hgt * 0.46);
  ctx.quadraticCurveTo(-len * 0.05, -hgt * 0.92, -len * 0.3, -hgt * 0.42);
  ctx.quadraticCurveTo(-len * 0.05, -hgt * 0.34, len * 0.16, -hgt * 0.46); ctx.fill();
  ctx.beginPath();
  ctx.ellipse(len * 0.12, hgt * 0.3, len * 0.13, hgt * 0.2, 0.7 + Math.sin(phase * 1.4) * 0.25, 0, 6.29); ctx.fill();
  if (sp.id === 'bramble') { // whiskers
    ctx.strokeStyle = sp.belly; ctx.lineWidth = Math.max(1.6, len * 0.022); ctx.lineCap = 'round';
    [[0.5, 0.1, 0.78, 0.34], [0.5, -0.02, 0.8, -0.2]].forEach(w => {
      ctx.beginPath(); ctx.moveTo(len * w[0], hgt * w[1]);
      ctx.quadraticCurveTo(len * 0.66, hgt * w[3], len * w[2], hgt * w[3] * 1.25); ctx.stroke();
    });
  }
  // eye + gill
  ctx.fillStyle = '#10202a';
  ctx.beginPath(); ctx.arc(len * 0.34, -hgt * 0.12, Math.max(2.2, len * 0.045), 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.355, -hgt * 0.16, Math.max(0.9, len * 0.016), 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(10,25,35,0.45)'; ctx.lineWidth = Math.max(1.4, len * 0.02);
  ctx.beginPath(); ctx.arc(len * 0.22, 0, hgt * 0.34, -1.1, 1.1); ctx.stroke();
  ctx.restore();
}

function drawDockAndAngler(ctx, s, rodTip) {
  // dock planks + posts
  ctx.fillStyle = '#6d4c33';
  ctx.fillRect(0, SURFACE_Y - 8, 268, 13);
  ctx.fillStyle = '#7d5a3c';
  for (let x = 4; x < 262; x += 34) ctx.fillRect(x, SURFACE_Y - 8, 29, 13);
  ctx.fillStyle = '#54391f';
  [26, 128, 238].forEach(x => ctx.fillRect(x, SURFACE_Y + 4, 13, 96));
  // lantern post, lit towards dusk
  ctx.fillStyle = '#3c2a1a'; ctx.fillRect(52, SURFACE_Y - 118, 7, 112);
  ctx.fillRect(38, SURFACE_Y - 126, 36, 7);
  const lit = timeOfDay(s) > 0.62 || timeOfDay(s) < 0.08;
  if (lit) {
    const gl = ctx.createRadialGradient(56, SURFACE_Y - 104, 2, 56, SURFACE_Y - 104, 74);
    gl.addColorStop(0, 'rgba(255,190,90,0.85)'); gl.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(56, SURFACE_Y - 104, 74, 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = lit ? '#ffca7a' : '#c9d4d2';
  rr(ctx, 47, SURFACE_Y - 116, 18, 24, 4); ctx.fill();
  ctx.strokeStyle = '#3c2a1a'; ctx.lineWidth = 2.4; rr(ctx, 47, SURFACE_Y - 116, 18, 24, 4); ctx.stroke();
  // creel basket + tackle box on the dock
  ctx.fillStyle = '#a87c4f'; rr(ctx, 96, SURFACE_Y - 42, 52, 36, 7); ctx.fill();
  ctx.strokeStyle = '#7c5836'; ctx.lineWidth = 2.4;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(96, SURFACE_Y - 42 + i * 9); ctx.lineTo(148, SURFACE_Y - 42 + i * 9); ctx.stroke(); }
  ctx.fillStyle = '#31566b'; rr(ctx, 154, SURFACE_Y - 30, 40, 24, 4); ctx.fill();
  ctx.fillStyle = '#d9a84e'; ctx.fillRect(168, SURFACE_Y - 22, 12, 6);
  // angler: seated, hat, scarf, holding the rod
  const ax = DOCK_X, ay = SURFACE_Y - 10, lean = (s.lean || 0) * 7 + (s.phase === PHASE.FIGHT ? Math.sin(s.time * 9) * 2 : 0);
  ctx.strokeStyle = '#2e4356'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax - 4, ay - 34); ctx.lineTo(ax + 26, ay - 26); ctx.lineTo(ax + 34, ay + 8); ctx.stroke(); // leg
  ctx.beginPath(); ctx.moveTo(ax - 12, ay - 32); ctx.lineTo(ax + 8, ay - 18); ctx.lineTo(ax + 12, ay + 10); ctx.stroke();
  ctx.fillStyle = '#20303e'; // boots
  ctx.fillRect(ax + 26, ay + 4, 20, 9); ctx.fillRect(ax + 4, ay + 6, 20, 9);
  ctx.strokeStyle = '#b5533c'; ctx.lineWidth = 21; // coat torso
  ctx.beginPath(); ctx.moveTo(ax - 8, ay - 36); ctx.lineTo(ax - 2 + lean, ay - 82); ctx.stroke();
  ctx.fillStyle = '#e8b48c'; // head
  ctx.beginPath(); ctx.arc(ax + 1 + lean, ay - 98, 14, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#31566b'; // hat
  ctx.beginPath(); ctx.ellipse(ax + 1 + lean, ay - 108, 24, 6, -0.08, 0, 6.29); ctx.fill();
  rr(ctx, ax - 12 + lean, ay - 126, 27, 19, 7); ctx.fill();
  ctx.fillStyle = '#e0a83c'; // scarf tail in the breeze
  ctx.beginPath();
  ctx.moveTo(ax - 8 + lean, ay - 88);
  ctx.quadraticCurveTo(ax - 34 + lean + Math.sin(s.time * 3) * 5, ay - 80, ax - 42 + lean, ay - 62 + Math.sin(s.time * 4) * 4);
  ctx.quadraticCurveTo(ax - 24 + lean, ay - 66, ax - 4 + lean, ay - 76);
  ctx.closePath(); ctx.fill();
  const hand = { x: ax + 34 + lean, y: ay - 74 };
  ctx.strokeStyle = '#b5533c'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(ax - 1 + lean, ay - 78); ctx.lineTo(hand.x, hand.y); ctx.stroke();
  ctx.strokeStyle = '#8a4a34'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(ax - 4 + lean, ay - 66); ctx.lineTo(hand.x - 8, hand.y + 12); ctx.stroke();
  // rod, bending with tension
  const bend = s.phase === PHASE.FIGHT ? s.tension / 100 * 52 : s.phase === PHASE.CHARGE ? s.power * 30 : 8;
  rodTip.x = hand.x + 118 - bend * 0.55; rodTip.y = hand.y - 96 + bend;
  ctx.strokeStyle = '#4a3421'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hand.x - 16, hand.y + 14);
  ctx.quadraticCurveTo(hand.x + 62, hand.y - 66, rodTip.x, rodTip.y); ctx.stroke();
  ctx.strokeStyle = '#d9a84e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(hand.x + 4, hand.y + 10, 9, 0, 6.29); ctx.stroke();
  return hand;
}

export function drawScene(ctx, s, mouse) {
  drawSky(ctx, s);
  drawWater(ctx, s);
  // ambient fish under the surface
  for (const f of s.fish) {
    const len = 44 * f.size + (speciesById(f.sp).kg[1] > 3 ? 26 : 0);
    drawFish(ctx, f.sp, f.x, f.y, len, f.dir, f.phase, 0.92);
  }
  const rodTip = { x: 0, y: 0 };
  drawDockAndAngler(ctx, s, rodTip);

  const lineTo = (x, y, sag, color, width = 1.8) => {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath();
    ctx.moveTo(rodTip.x, rodTip.y);
    ctx.quadraticCurveTo((rodTip.x + x) / 2, Math.max(rodTip.y, y) + sag, x, y);
    ctx.stroke();
  };

  if (s.phase === PHASE.AIM || s.phase === PHASE.CHARGE) {
    const tx = clamp(mouse.x, 300, maxCastX(s));
    s.aimX = tx;
    const ty = depthY(s.aimDepth);
    ctx.strokeStyle = 'rgba(255,230,170,0.9)'; ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.arc(tx, SURFACE_Y, 26 + Math.sin(s.time * 4) * 3, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx, SURFACE_Y + 8); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(tx, ty, 5, 0, 6.29); ctx.fill();
    text(ctx, 'depth ' + Math.round(s.aimDepth * 100) + '%  (W/S)', tx, ty + 24, 14, '#ffe9bd', 'center', '600', 'Verdana, sans-serif');
    lineTo(rodTip.x + 26, SURFACE_Y - 30, 16, 'rgba(240,240,230,0.75)');
    if (s.phase === PHASE.CHARGE) {
      const bx = DOCK_X - 30, by = SURFACE_Y - 208;
      panel(ctx, bx, by, 270, 52);
      text(ctx, 'CAST POWER', bx + 16, by + 17, 14, '#ffd98a', 'left', '700', 'Verdana, sans-serif');
      ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(ctx, bx + 16, by + 30, 238, 12, 6); ctx.fill();
      const g = ctx.createLinearGradient(bx, 0, bx + 270, 0);
      g.addColorStop(0, '#7fd08a'); g.addColorStop(0.65, '#ffd166'); g.addColorStop(1, '#ef6f4c');
      ctx.fillStyle = g; rr(ctx, bx + 16, by + 30, 238 * s.power, 12, 6); ctx.fill();
    }
  }

  if (s.bobber && (s.phase === PHASE.FLY)) {
    lineTo(s.bobber.x, s.bobber.y, 26, 'rgba(240,240,230,0.9)');
    drawBobber(ctx, s.bobber.x, s.bobber.y, 0);
  }
  if (s.bobber && (s.phase === PHASE.WAIT || s.phase === PHASE.BITE)) {
    const dip = s.phase === PHASE.BITE ? 13 : Math.sin(s.time * 3.2) * 3;
    lineTo(s.bobber.x, SURFACE_Y + dip, 30, 'rgba(240,240,230,0.9)');
    // line down to the bait at depth
    ctx.strokeStyle = 'rgba(230,245,245,0.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(s.bobber.x, SURFACE_Y + dip); ctx.lineTo(s.bobber.x, depthY(s.bobber.depth)); ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(s.bobber.x, depthY(s.bobber.depth), 4.5, 0, 6.29); ctx.fill();
    // ripples
    ctx.strokeStyle = 'rgba(220,245,245,0.65)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const r = 12 + ((s.time * 26 + i * 17) % 46);
      ctx.globalAlpha = 0.65 - r / 90;
      ctx.beginPath(); ctx.ellipse(s.bobber.x, SURFACE_Y + 3, r, r * 0.26, 0, 0, 6.29); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    drawBobber(ctx, s.bobber.x, SURFACE_Y + dip, s.phase === PHASE.BITE ? 0.5 : 0);
    if (s.phase === PHASE.BITE) {
      ctx.fillStyle = '#ef6f4c';
      ctx.beginPath(); ctx.arc(s.bobber.x, SURFACE_Y - 58, 23, 0, 6.29); ctx.fill();
      ctx.strokeStyle = '#fff2d8'; ctx.lineWidth = 3; ctx.stroke();
      text(ctx, '!', s.bobber.x, SURFACE_Y - 57, 34, '#fff', 'center', '900', 'Verdana, sans-serif');
      text(ctx, 'STRIKE!  SPACE / CLICK', s.bobber.x, SURFACE_Y - 96, 19, '#ffe9bd', 'center', '800', 'Verdana, sans-serif');
    } else {
      text(ctx, 'watch the bobber…  R reels in', s.bobber.x, SURFACE_Y - 42, 15, 'rgba(255,240,210,0.95)', 'center', '600', 'Verdana, sans-serif');
    }
  }

  if (s.phase === PHASE.FIGHT && s.hooked) {
    const f = s.hooked;
    const leapY = f.leap > 0 ? Math.sin((1 - f.leap) * Math.PI) * 74 : 0;
    const fy = f.leap > 0 ? SURFACE_Y - leapY : f.y;
    const sp = speciesById(f.species);
    const len = 70 + Math.min(68, f.kg * 11);
    const tilt = f.leap > 0 ? -0.7 + (1 - f.leap) * 1.3 : Math.sin(f.phase) * 0.14;
    drawFish(ctx, f.species, f.x, fy, len, -1, f.phase * 2.2, 1, tilt);
    const tensionColor = s.tension > 78 ? '#ef5340' : s.tension > 52 ? '#ffb84d' : '#bfe8d8';
    lineTo(f.x - len * 0.44, fy - 4, Math.max(2, 42 - s.tension * 0.42), tensionColor, 2.4);
    // name plate over the fight
    const label = f.name + '  ·  ' + f.kg.toFixed(2) + ' kg  ·  ' + f.rarity;
    ctx.font = '700 17px Verdana, sans-serif';
    const tw = ctx.measureText(label).width + 34;
    panel(ctx, clamp(f.x - tw / 2, 270, RAIL_X - tw - 8), Math.max(64, fy - 92), tw, 36, 'rgba(14,30,40,0.9)');
    text(ctx, label, clamp(f.x, 270 + tw / 2, RAIL_X - tw / 2 - 8), Math.max(82, fy - 74), 17, RARITY_COLOR[f.rarity], 'center', '700', 'Verdana, sans-serif');
    // tension gauge
    const gx = 300, gy = H - 104, gw = 620;
    panel(ctx, gx - 14, gy - 34, gw + 28, 76);
    text(ctx, 'LINE TENSION', gx, gy - 16, 14, '#ffd98a', 'left', '800', 'Verdana, sans-serif');
    text(ctx, f.mode === 'run' ? 'IT RUNS — ease off!' : f.mode === 'dart' ? 'IT DARTS ' + (f.dart < 0 ? 'LEFT — lean D' : 'RIGHT — lean A') : 'It rests — REEL! (hold SPACE)', gx + gw, gy - 16, 15, '#ffe9bd', 'right', '700', 'Verdana, sans-serif');
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; rr(ctx, gx, gy, gw, 17, 8); ctx.fill();
    ctx.fillStyle = 'rgba(239,83,64,0.4)'; rr(ctx, gx + gw * 0.8, gy, gw * 0.2, 17, 8); ctx.fill();
    const tg = ctx.createLinearGradient(gx, 0, gx + gw, 0);
    tg.addColorStop(0, '#7fd08a'); tg.addColorStop(0.55, '#ffd166'); tg.addColorStop(1, '#ef5340');
    ctx.fillStyle = tg; rr(ctx, gx, gy, gw * s.tension / 100, 17, 8); ctx.fill();
    text(ctx, 'distance to net  ' + Math.max(0, Math.round(f.dist / 9)) + ' m', gx, gy + 30, 14, '#cfe4dc', 'left', '600', 'Verdana, sans-serif');
    text(ctx, 'hold SPACE / mouse to reel · A/D lean', gx + gw, gy + 30, 14, '#cfe4dc', 'right', '600', 'Verdana, sans-serif');
  }

  if (s.phase === PHASE.CAUGHT && s.lastCatch) {
    const f = s.lastCatch, pop = clamp(s.caughtT * 3.2, 0, 1);
    const cx = 586, cy = 250 - (1 - pop) * 40;
    panel(ctx, cx - 240, cy - 118, 480, 238, 'rgba(18,38,48,0.94)');
    text(ctx, 'CAUGHT!  #' + s.caughtCount, cx, cy - 88, 26, '#ffd166', 'center', '900', 'Verdana, sans-serif');
    drawFish(ctx, f.species, cx, cy - 22, 190, 1, s.time * 6);
    text(ctx, f.name + '  ·  ' + f.rarity, cx, cy + 42, 25, RARITY_COLOR[f.rarity], 'center', '800');
    text(ctx, f.kg.toFixed(2) + ' kg   ·   ' + f.cm + ' cm   ·   worth ' + f.value + ' coins' + (f.kept ? '' : ' (sold at once — creel full)'), cx, cy + 76, 18, '#f3ead8', 'center', '600', 'Verdana, sans-serif');
  }

  // splash particles
  ctx.fillStyle = 'rgba(225,248,250,0.9)';
  for (const p of s.splash) { ctx.beginPath(); ctx.arc(p.x, p.y, 3.4, 0, 6.29); ctx.fill(); }

  if (s.messageT > 0 && s.message) {
    ctx.font = '600 18px Verdana, sans-serif';
    const tw = Math.min(700, ctx.measureText(s.message).width + 44);
    panel(ctx, 486 - tw / 2, 66, tw, 42, 'rgba(14,30,40,0.88)');
    text(ctx, s.message, 486, 87, 18, '#ffe9bd', 'center', '600', 'Verdana, sans-serif');
  }
}
function drawBobber(ctx, x, y, tilt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  ctx.fillStyle = '#e8e2d4'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#d94f30'; ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, 6.29); ctx.fill();
  ctx.fillRect(-1.6, -24, 3.2, 15);
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, -25, 4, 0, 6.29); ctx.fill();
  ctx.restore();
}
