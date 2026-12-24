"""Turn finished renders into the site's pictures: WebP at full size plus a 640 px version, and note their weight in the media library.
   Pictures that are not in the folder stay as they are; places.json (from places.py) becomes src/data/places.ts.
   python publish.py <renders folder>   (needs pillow; run from anywhere)"""
import json, os, re, sys
from PIL import Image

SRC = os.path.abspath(sys.argv[1]); ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); OUT = os.path.join(ROOT, 'public', 'images')
sizes = {}
for d, _, fs in os.walk(SRC):
    for f in sorted(fs):
        if not f.endswith('.png'): continue
        rel = os.path.relpath(os.path.join(d, f), SRC)[:-4].replace(os.sep, '/'); im = Image.open(os.path.join(d, f)).convert('RGB'); dst = os.path.join(OUT, rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
        if rel == 'og': im.save(dst + '.jpg', quality=86, optimize=True, progressive=True); ext = '.jpg'
        else:
            im.save(dst + '.webp', quality=80 if rel.startswith('vend/') else 86, method=6); ext = '.webp'; sm = im.copy(); sm.thumbnail((640, 640) if im.width == im.height else (1000, 1000) if rel.startswith('vend/') else (800, 800), Image.LANCZOS); sm.save(dst + '-sm.webp', quality=82, method=6)
        sizes[rel + ext] = (im.width, im.height, os.path.getsize(dst + ext))
p = os.path.join(ROOT, 'src', 'data', 'seed.ts'); s = open(p, encoding='utf-8').read(); done = len(sizes)
# what the media library already lists stays listed
for k, w, h, _ in re.findall(r"^  \['([^']+)', (\d+), (\d+), (\d+)\],", re.search(r'const IMAGES: .*?\n\];', s, re.S)[0], re.M):
    if k not in sizes and os.path.exists(os.path.join(OUT, k)): sizes[k] = (int(w), int(h), os.path.getsize(os.path.join(OUT, k)))
for f in os.listdir(os.path.join(OUT, 'p')):
    if f.endswith('.webp') and not f.endswith('-sm.webp') and 'p/' + f not in sizes: sizes['p/' + f] = (1200, 1200, os.path.getsize(os.path.join(OUT, 'p', f)))
fixed = sorted(k for k in sizes if not k.startswith('p/'))
s = re.sub(r"(const IMAGES: \[string, number, number, number\]\[\] = \[\n).*?\n\];", lambda m: m[1] + ''.join(f"  ['{k}', {sizes[k][0]}, {sizes[k][1]}, {sizes[k][2]}],\n" for k in fixed) + '];', s, flags=re.S)
prod = {k[2:-5]: v[2] for k, v in sizes.items() if k.startswith('p/')}; line, out = '  ', []
for k, v in sorted(prod.items()):
    item = f"{k if re.fullmatch(r'[a-z]+', k) else repr(k)}: {v}, "
    if len(line) + len(item) > 148: out.append(line.rstrip()); line = '  '
    line += item
s = re.sub(r"(const PRODUCT_BYTES: Record<string, number> = \{\n).*?\n\};", lambda m: m[1] + '\n'.join(out + [line.rstrip()]) + '\n};', s, flags=re.S)
open(p, 'w', encoding='utf-8').write(s); print(done, 'pictures published,', len(sizes), 'in all,', round(sum(v[2] for v in sizes.values()) / 1e6, 1), 'MB')

f = os.path.join(SRC, 'places.json')
if os.path.exists(f):
    rows = ''.join(f"  '/images/vend/{k}.webp': [\n" + ''.join(f"    {{ product: '{q}', x: {x}, y: {y} }},\n" for q, x, y in v) + '  ],\n' for k, v in json.load(open(f)).items())
    open(os.path.join(ROOT, 'src', 'data', 'places.ts'), 'w', encoding='utf-8').write(
        '/** Where each pack stands in the pictures of the settings, in percent of the picture. Written by tools/images/publish.py. */\n'
        'export interface PlaceSpot {\n  product: string;\n  x: number;\n  y: number;\n}\n\nexport const PLACES: Record<string, PlaceSpot[]> = {\n' + rows + '};\n')
