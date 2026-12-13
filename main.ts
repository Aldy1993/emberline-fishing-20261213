// Emberline hand-in: copy game/ + screenshots/ to the output directory and
// write dossier.json with the kit's buildDossier. Deterministic, stdlib only.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync, chmodSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function clearDir(dir: string): void {
  // Remove only the entries inside dir: the grader's /output is a mount that
  // cannot itself be removed, and a second run must clean the first's files.
  if (!existsSync(dir)) { mkdirSync(dir, { recursive: true }); return; }
  for (const name of readdirSync(dir)) rmSync(join(dir, name), { recursive: true, force: true });
}
function makeWritable(dir: string): void {
  // Files copied from a read-only repository arrive mode 0444; a later run
  // must still be able to replace them.
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { chmodSync(p, 0o755); makeWritable(p); }
    else chmodSync(p, 0o644);
  }
}

clearDir(out);
for (const part of ['game', 'screenshots']) {
  cpSync(join(root, part), join(out, part), { recursive: true });
}
makeWritable(out);
const shots = readdirSync(join(out, 'screenshots')).filter(n => !n.startsWith('.'));
if (shots.length < 3 || shots.length > 4) throw new Error('screenshots/ must hold 3 or 4 images, found ' + shots.length);
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log('emberline: wrote game/, screenshots/ (' + shots.length + ') and dossier.json (' + dossier.length + ' bytes) to ' + out);
