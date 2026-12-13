// EMBERLINE entry point: game loop, actions, event sounds.
import { createGame, updateGame, startDay, beginCharge, releaseCast, strike, reelInEmpty,
  setSpot, setBait, sellAll, buy, PHASE } from './lake.js';
import { drawScene } from './render.js';
import { drawHud, drawRail, drawTitle, drawShop, drawLog, drawResults, drawPause } from './panels.js';
import { bindInput, keys, mouse, reelHeld, leanDir } from './input.js';
import { initAudio, sfx, toggleMute, setReelSound } from './audio.js';
import { stageShot } from './shots.js';
import { clamp } from './rng.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const s = createGame(20261213);
let buttons = [];
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(s, shot);
window.__emberline = s; // for the maker's headless play-test

function pressAction() {
  initAudio();
  const hit = buttons.find(b => mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h);
  if (hit) { doButton(hit); return true; }
  if (s.phase === PHASE.TITLE) { startDay(s); sfx.click(); return true; }
  if (s.phase === PHASE.RESULTS) { startDay(s); return true; }
  if (s.phase === PHASE.BITE) { strike(s); return true; }
  if (s.phase === PHASE.AIM) { beginCharge(s); return true; }
  return false;
}
function doButton(b) {
  initAudio();
  if (b.action === 'start' || b.action === 'restart') { startDay(s); sfx.click(); }
  else if (b.action === 'spot') { if (setSpot(s, b.arg)) sfx.click(); }
  else if (b.action === 'sell') { if (sellAll(s) > 0) sfx.sell(); }
  else if (b.action === 'bait') { setBait(s, b.arg); sfx.click(); }
  else if (b.action === 'buyBait') { if (buy(s, 'bait', b.arg)) sfx.buy(); }
  else if (b.action === 'buyGear') { if (buy(s, 'gear', b.arg)) sfx.buy(); }
}
function keyAction(code) {
  initAudio();
  if (code === 'KeyM') { toggleMute(); return; }
  if (s.phase === PHASE.TITLE && (code === 'Enter' || code === 'Space')) { startDay(s); return; }
  if (s.phase === PHASE.RESULTS && (code === 'Enter' || code === 'Space')) { startDay(s); return; }
  if (code === 'KeyP' || (code === 'Escape' && s.phase === PHASE.PAUSE)) {
    if (s.phase === PHASE.PAUSE) s.phase = s.prevPhase;
    else if (![PHASE.TITLE, PHASE.RESULTS].includes(s.phase)) { s.prevPhase = s.phase; s.phase = PHASE.PAUSE; }
    return;
  }
  if (code === 'Escape' && (s.phase === PHASE.SHOP || s.phase === PHASE.LOG)) { s.phase = PHASE.AIM; return; }
  if (code === 'KeyB' && [PHASE.AIM, PHASE.SHOP].includes(s.phase)) { s.phase = s.phase === PHASE.SHOP ? PHASE.AIM : PHASE.SHOP; sfx.click(); return; }
  if (code === 'KeyL' && [PHASE.AIM, PHASE.LOG].includes(s.phase)) { s.phase = s.phase === PHASE.LOG ? PHASE.AIM : PHASE.LOG; sfx.click(); return; }
  if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(code)) { setSpot(s, Number(code.slice(-1)) - 1); return; }
  if (code === 'KeyR') { reelInEmpty(s); return; }
  if (code === 'Space') {
    if (s.phase === PHASE.BITE) strike(s);
    else if (s.phase === PHASE.AIM) beginCharge(s);
  }
}
bindInput(canvas, (kind, code) => {
  if (kind === 'press') pressAction();
  else if (kind === 'release') { if (s.phase === PHASE.CHARGE) releaseCast(s); }
  else if (kind === 'key') keyAction(code);
  else if (kind === 'keyup' && code === 'Space' && s.phase === PHASE.CHARGE) releaseCast(s);
});

const EVENT_SFX = { cast: 'cast', splash: 'splash', nibble: 'nibble', bite: 'bite', hook: 'hook',
  leap: 'leap', snap: 'snap', miss: 'miss', scare: 'miss', catch: 'catch', sell: 'sell',
  buy: 'buy', contract: 'contract', spot: 'click' };

let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  if (keys.KeyW || keys.ArrowUp) s.aimDepth = clamp(s.aimDepth - dt * 0.55, 0.05, 1);
  if (keys.KeyS || keys.ArrowDown) s.aimDepth = clamp(s.aimDepth + dt * 0.55, 0.05, 1);
  s.lean = leanDir();
  if (shot) s.time += dt; // staged maker shots hold their pose
  const events = shot ? [] : updateGame(s, dt, { reel: reelHeld(), lean: s.lean });
  for (const e of events) { const fn = EVENT_SFX[e.type]; if (fn && sfx[fn]) sfx[fn](); }
  setReelSound(s.phase === PHASE.FIGHT && reelHeld(), s.tension);

  drawScene(ctx, s, mouse);
  buttons = drawHud(ctx, s);
  drawRail(ctx, s);
  if (s.phase === PHASE.TITLE) buttons = buttons.concat(drawTitle(ctx, s));
  else if (s.phase === PHASE.SHOP) buttons = buttons.concat(drawShop(ctx, s));
  else if (s.phase === PHASE.LOG) drawLog(ctx, s);
  else if (s.phase === PHASE.RESULTS) buttons = buttons.concat(drawResults(ctx, s));
  else if (s.phase === PHASE.PAUSE) drawPause(ctx, s);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
