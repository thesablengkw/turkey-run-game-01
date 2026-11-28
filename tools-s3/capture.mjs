// capture.mjs — serve repo-s3/game locally and capture the 4 staged shots.
// Uses playwright-core vendored in the work dir's tools/ node_modules.
// Run: node tools-s3/capture.mjs [quality]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const gameRoot = join(here, '..', 'game');
const shotsDir = join(here, '..', 'screenshots');
const require2 = createRequire(join(here, '..', '..', 'tools', 'package.json'));
const { chromium } = require2('playwright-core');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = createServer((req, res) => {
  let p = decodeURIComponent((req.url || '/').split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = normalize(join(gameRoot, p));
  if (!f.startsWith(gameRoot) || !existsSync(f) || !statSync(f).isFile()) { res.writeHead(404); res.end('nf'); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise((r) => server.listen(5191, r));

const quality = Number(process.argv[2] || 82);
const shots = [
  ['cover', '1-cover.jpg'], ['title', '2-title.jpg'],
  ['search', '3-search.jpg'], ['end', '4-end.jpg'],
];
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => console.log('PAGEERROR', String(e).slice(0, 300)));
page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)); });
const requests = [];
page.on('request', (r) => requests.push(r.url()));
for (const [shot, file] of shots) {
  requests.length = 0;
  await page.goto('http://127.0.0.1:5191/index.html?shot=' + shot + '&seed=7', { waitUntil: 'load' });
  await page.waitForTimeout(2600);
  const buf = await page.screenshot({ type: 'jpeg', quality });
  writeFileSync(join(shotsDir, file), buf);
  const external = requests.filter((u) => !u.startsWith('http://127.0.0.1:5191'));
  console.log(file, buf.length, 'bytes; requests:', requests.length, 'external:', external.length);
}
await browser.close();
server.close();
