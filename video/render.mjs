// Render frames with headless Chromium and pipe them into ffmpeg.
// node render.mjs [--build build_en --lang en] [--fps 30] [--w 720 --h 1280] [--from s --to s] [--stills 1,5,10] [--low] [--out build/frames.mp4]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => {
  if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
  return a;
}, []));
const fps = +(args.fps || 30), W = +(args.w || 720), H = +(args.h || 1280);
const BUILD = args.build || 'build';
const LANG = args.lang || 'fr';
const timeline = JSON.parse(fs.readFileSync(path.join(here, BUILD, 'timeline.json'), 'utf8'));

const types = { '.hdr': 'application/octet-stream', '.jpg': 'image/jpeg', '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(here, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(here) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${port}/index.html?scene=${args.scene || 'scene'}&lang=${LANG}&w=${W}&h=${H}${args.low ? '&low' : ''}`);
await page.waitForFunction(() => window.ready === true, null, { timeout: 300000 });
await page.evaluate((tl) => window.setup(tl), timeline);
if (args.debugsun) { for (const pr of ['day', 'golden', 'dusk']) { const b = await page.evaluate((pr) => window.debugSun(pr), pr); fs.writeFileSync(path.join(here, BUILD, `sun_${pr}.jpg`), Buffer.from(b.split(',')[1], 'base64')); } }

async function frameAt(t, i) {
  await page.evaluate(([t, i]) => window.renderAt(t, i), [t, i]);
  const url = await page.evaluate(() => window.grab(0.93));
  return Buffer.from(url.split(',')[1], 'base64');
}

if (args.stills) {
  fs.mkdirSync(path.join(here, BUILD, 'stills'), { recursive: true });
  for (const s of String(args.stills).split(',')) {
    const t = +s; const t0 = Date.now();
    const buf = await frameAt(t, Math.round(t * fps));
    const f = path.join(here, `${BUILD}/stills/t${t.toFixed(2)}.jpg`);
    fs.writeFileSync(f, buf);
    console.log(f, `${Date.now() - t0}ms`);
  }
} else {
  const from = +(args.from || 0), to = +(args.to || timeline.duration);
  const out = path.join(here, args.out || `${BUILD}/frames.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n0 = Math.round(from * fps), n1 = Math.round(to * fps);
  const t0 = Date.now();
  for (let i = n0; i < n1; i++) {
    const buf = await frameAt(i / fps, i);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if ((i - n0) % 30 === 0) {
      const el = (Date.now() - t0) / 1000, done = i - n0 + 1;
      console.log(`frame ${i}/${n1} ${(el / done).toFixed(2)}s/f eta ${((n1 - i) * el / done / 60).toFixed(1)}min`);
    }
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log('wrote', out);
}
await browser.close();
server.close();
