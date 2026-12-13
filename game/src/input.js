// Keyboard + mouse state, translated into game controls.
export const keys = {};
export const mouse = { x: 620, y: 420, down: false, clicked: false };
export function bindInput(canvas, onAction) {
  const toGame = e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  };
  canvas.addEventListener('mousemove', toGame);
  canvas.addEventListener('mousedown', e => { toGame(e); mouse.down = true; mouse.clicked = true; onAction('press'); });
  window.addEventListener('mouseup', () => { if (mouse.down) onAction('release'); mouse.down = false; });
  window.addEventListener('keydown', e => {
    if (e.repeat) return;
    keys[e.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    onAction('key', e.code);
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; onAction('keyup', e.code); });
}
export const reelHeld = () => !!(keys.Space || mouse.down);
export const leanDir = () => (keys.KeyA || keys.ArrowLeft ? -1 : 0) + (keys.KeyD || keys.ArrowRight ? 1 : 0);
