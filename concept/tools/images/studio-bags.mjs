// Three bags rendered by the 3D studio itself → public/images/studio/studio-bags.webp (homepage and paper-bag pages).
// Run it again after changing the bag model or the examples:
//   npm run build && npm run preview npx vite preview --port 4173 &   then   node tools/images/studio-bags.mjs http://localhost:4173   then   node tools/images/studio-bags.mjs http://localhost:3371
// Needs Playwright (global or local) and Python with pillow. The examples used carry no shop name on purpose.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:3371', ids = (process.argv[3] || 'kafe,luksoze,butik').split(','), only = process.argv[4];
const out = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'public', 'images', 'studio');
const tmp = only || mkdtempSync(join(tmpdir(), 'bags-'));
mkdirSync(tmp, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const shoot = async (list) => {
  const page = await browser.newPage({ viewport: { width: only ? 640 : 1240, height: 820 }, deviceScaleFactor: 2 });
  await page.goto(`${base}/studio.html?embed=1&bg=ebebec&lang=sq&sample=${list[0]}`);
  await page.waitForFunction(() => window.__ready);
  for (const id of list) {
    const url = await page.evaluate(async (id) => {
      window.bagStudio.loadSample(id);
      await new Promise((r) => setTimeout(r, 900));
      window.__api.setQuality(0); window.__api.setView('34', false); window.__api.render(); window.__api.render();
      return window.__api.renderer.domElement.toDataURL('image/png');
    }, id);
    writeFileSync(join(tmp, `${id}.png`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await page.close();
};
const half = Math.ceil(ids.length / 2);
await Promise.all([ids.slice(0, half), ids.slice(half)].filter((x) => x.length).map(shoot));
await browser.close();
if (!only) {
  mkdirSync(out, { recursive: true });
  execFileSync('python3', ['-c', `
import sys
from PIL import Image, ImageChops
tmp, out, *ids = sys.argv[1:]
shots = [Image.open(f'{tmp}/{i}.png').convert('RGB') for i in ids]
bg = shots[0].getpixel((4, 4)); boxes = []
for s in shots:   # the bag itself, without its shadow
    d = ImageChops.difference(s, Image.new('RGB', s.size, bg)).convert('L').point(lambda v: 255 if v > 45 else 0); boxes.append(d.getbbox())
step = int(max(b[2] - b[0] for b in boxes) * 1.42); left, top, bottom = 120, 90, 110
h = max(b[3] - b[1] for b in boxes) + top + bottom; w = left + step * (len(ids) - 1) + boxes[-1][2] - boxes[-1][0] + 330
sheet = Image.new('RGB', (w, h), bg)
for n, (s, b) in enumerate(zip(shots, boxes)):   # darker pixel wins, so a shadow can run on behind the next bag
    layer = Image.new('RGB', (w, h), bg); layer.paste(s, (left + step * n - b[0], h - bottom - b[3])); sheet = ImageChops.darker(sheet, layer)
fade = Image.linear_gradient('L').rotate(-90).resize((300, h)); edge = sheet.crop((w - 300, 0, w, h))   # let the last shadow run out softly
sheet.paste(Image.composite(edge, Image.new('RGB', edge.size, bg), fade), (w - 300, 0))
sheet.thumbnail((1800, 1800), Image.LANCZOS); sheet.save(out + '/studio-bags.webp', quality=88, method=6)
sm = sheet.copy(); sm.thumbnail((800, 800), Image.LANCZOS); sm.save(out + '/studio-bags-sm.webp', quality=84, method=6)
print('studio-bags', sheet.size, 'background #%02x%02x%02x' % bg)
`, tmp, out, ...ids], { stdio: 'inherit' });
  rmSync(tmp, { recursive: true });
}
