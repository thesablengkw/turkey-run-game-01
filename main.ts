// main.ts — hand-in program: copies game/ + screenshots/ beside itself into
// $MAKEFUN_OUTPUT_DIR (or ./output) and writes dossier.json from buildDossier.
// Stdlib only, deterministic, no network.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(here, 'output');
mkdirSync(outDir, { recursive: true });
for (const name of ['game', 'screenshots']) {
  const src = join(here, name);
  if (existsSync(src)) cpSync(src, join(outDir, name), { recursive: true });
}
const bytes = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), bytes);
console.log('wrote', join(outDir, 'dossier.json'), bytes.length, 'bytes');
