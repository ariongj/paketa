// Artwork printed on the packs in the product pictures: drawn here as SVG, saved as PNG with a transparent background so the
// board or paper underneath stays visible. Generic product words only, never a shop name.
//   node art.mjs <out folder>
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(execSync('npm root -g').toString().trim() + '/playwright')); }

const OUT = process.argv[2] || 'art';
const ONLY = process.argv[3] ? new RegExp(process.argv[3]) : null;
mkdirSync(OUT, { recursive: true });

export const C = { red: '#d23517', ink: '#191817', paper: '#f6f3ed', butter: '#f2c14b', pink: '#f2b9b0', green: '#1d4b39', sky: '#aed0e6', cobalt: '#2846c4', mint: '#bfe0cf', plum: '#5b2333', orange: '#ec6a2c', cream: '#f3e7d0', white: '#ffffff' };
const F = { sans: 'DM Sans Variable', cond: 'Oswald Variable', serif: 'Playfair Display Variable', geo: 'Montserrat Variable', script: 'Dancing Script Variable', mono: 'DM Mono' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** text: centre-anchored unless `a` says otherwise */
const t = (x, y, s, size, o = {}) => `<text x="${x}" y="${y}" font-family="${F[o.f || 'sans']}" font-weight="${o.w || 700}" font-size="${size}" fill="${o.c || C.ink}" text-anchor="${o.a || 'middle'}" letter-spacing="${o.ls ?? (o.f === 'mono' ? 0 : -0.03 * size)}"${o.r ? ` transform="rotate(${o.r} ${x} ${y})"` : ''}${o.i ? ' font-style="italic"' : ''}>${esc(s)}</text>`;
const rect = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const circ = (x, y, r, c, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${o}/>`;
const path = (d, c, o = '') => `<path d="${d}" fill="${c}" ${o}/>`;
const line = (d, c, w = 1, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const g = (x, y, s, inner, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${inner}</g>`;
const rnd = (seed) => { let a = seed; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; };

/* ---- small illustrations, about 100 units wide, centred on 0,0 ---- */
const leaf = (c, v) => path('M0 -50C34 -26 34 22 0 50C-34 22 -34 -26 0 -50Z', c) + (v ? line('M0 -34V46M0 -8L14 -22M0 -8L-14 -22M0 14L16 -2M0 14L-16 -2', v, 3) : '');
const berry = (c, l) => circ(-18, 14, 24, c) + circ(20, 20, 24, c) + circ(2, -14, 24, c) + path('M2 -36C10 -58 34 -58 40 -52C32 -38 16 -32 2 -36Z', l);
const strawberry = (c, l) => path('M0 52C-34 30 -44 0 -38 -18C-32 -34 32 -34 38 -18C44 0 34 30 0 52Z', c) + path('M0 -22L-30 -36L-10 -34L0 -52L10 -34L30 -36Z', l) + [[-16, -4], [12, -8], [-4, 14], [18, 12], [-20, 18], [4, 34]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="4" fill="#fff" opacity=".85"/>`).join('');
const burger = (b, f, l, m) => path('M-50 -8C-50 -44 50 -44 50 -8Z', b) + rect(-54, -4, 108, 10, l, 5) + rect(-50, 9, 100, 14, m, 7) + path('M-50 26H50V32C50 44 40 46 34 46H-34C-40 46 -50 44 -50 32Z', b) + [[-24, -22], [0, -28], [22, -20]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.6" fill="${f}"/>`).join('');
const pizza = (d, c, p, gline) => circ(0, 0, 50, d) + circ(0, 0, 42, c) + [[-16, -18], [16, -22], [24, 8], [-4, 6], [-26, 10], [4, 28]].map(([x, y]) => circ(x, y, 8, p)).join('') + line('M0 -50V50M-43 -25L43 25M-43 25L43 -25', gline, 2.4);
const cake = (a, b, c) => rect(-44, 0, 88, 40, a, 4) + rect(-44, 0, 88, 12, b, 4) + [-33, -11, 11, 33].map((x) => circ(x, 12, 8, b)).join('') + rect(-30, -30, 60, 30, a, 4) + rect(-30, -30, 60, 9, b, 4) + [-20, 0, 20].map((x) => circ(x, -21, 7, b)).join('') + rect(-2, -50, 4, 18, c) + path('M0 -62C5 -56 5 -50 0 -49C-5 -50 -5 -56 0 -62Z', c);
const cup = (a, b) => path('M-26 -30H26L18 48H-18Z', a) + rect(-30, -40, 60, 11, b, 4) + path('M-23.5 -6H23.5L20.5 22H-20.5Z', b);
const sun = (c, n = 12) => circ(0, 0, 24, c) + Array.from({ length: n }, (_, i) => `<rect x="-2.5" y="-50" width="5" height="16" rx="2.5" fill="${c}" transform="rotate(${(360 / n) * i})"/>`).join('');
const star4 = (c) => path('M0 -50C4 -12 12 -4 50 0C12 4 4 12 0 50C-4 12 -12 4 -50 0C-12 -4 -4 -12 0 -50Z', c);
const drop = (c) => path('M0 -50C22 -16 36 4 36 20A36 34 0 0 1 -36 20C-36 4 -22 -16 0 -50Z', c);
const face = (skin, ink) => circ(0, 0, 50, skin) + circ(-17, -8, 6, ink) + circ(17, -8, 6, ink) + line('M-20 14C-10 28 10 28 20 14', ink, 5);
const fish = (c, e) => path('M-46 0C-24 -28 16 -28 34 -4L52 -20V20L34 4C16 28 -24 28 -46 0Z', c) + circ(-24, -5, 4, e);
const olive = (c, s) => `<ellipse rx="20" ry="26" fill="${c}"/>` + `<ellipse cx="-6" cy="-9" rx="5" ry="8" fill="${s}" opacity=".5"/>`;
const branch = (l, o, st) => line('M-90 40C-40 20 30 0 96 -44', st, 4) + [[-62, 30, -40], [-34, 18, 130], [-8, 8, -45], [22, -4, 135], [50, -18, -48], [76, -32, 130]].map(([x, y, r]) => g(x + (r > 0 ? 8 : -6), y + (r > 0 ? 24 : -24), 0.46, leaf(l), r)).join('') + g(-22, 46, 0.62, olive(o, '#fff')) + g(34, 24, 0.62, olive(o, '#fff'), 14);
const grape = (c, l) => [[-24, -10], [0, -14], [24, -10], [-13, 9], [12, 9], [0, 29]].map(([x, y]) => circ(x, y, 13, c)).join('') + path('M0 -26C6 -46 30 -50 38 -40C30 -28 14 -22 0 -26Z', l);
const flower = (p, m) => Array.from({ length: 6 }, (_, i) => `<ellipse cx="0" cy="-27" rx="13" ry="22" fill="${p}" transform="rotate(${i * 60})"/>`).join('') + circ(0, 0, 13, m);
const scatter = (W, H, n, seed, fn) => { const r = rnd(seed); return Array.from({ length: n }, (_, i) => fn(r() * W, r() * H, r, i)).join(''); };
const gridOf = (W, H, step, fn, stagger = true) => { let s = ''; let row = 0; for (let y = step / 2; y < H + step; y += step, row++) for (let x = (stagger && row % 2 ? step : step / 2); x < W + step; x += step) s += fn(x, y, row); return s; };
const barcode = (x, y, w, h, seed = 7) => { const r = rnd(seed); let s = '', X = x; while (X < x + w) { const b = 0.04 * w * (0.25 + r() * 0.55); s += rect(X.toFixed(2), y, Math.min(b, x + w - X).toFixed(2), h, C.ink); X += b * (1.5 + r()); } return s; };

/* ---- artwork: name -> [width cm, height cm, svg(W,H)] ; units are cm * 10 (mm) ---- */
const A = {};
const art = (name, w, h, fn, px = 9) => { A[name] = { w: w * 10, h: h * 10, svg: fn(w * 10, h * 10), px }; };

// food
art('pizza-top', 33, 33, (W, H) => circ(W / 2, H / 2, 142, C.red) + `<defs><path id="pz" d="M ${W / 2 - 112} ${H / 2} A 112 112 0 1 1 ${W / 2 + 112} ${H / 2}"/><path id="pz2" d="M ${W / 2 - 128} ${H / 2} A 128 128 0 0 0 ${W / 2 + 128} ${H / 2}"/></defs>` + g(W / 2, H / 2, 1.62, pizza(C.butter, C.red, C.paper, C.butter)) + `<text font-family="${F.cond}" font-weight="700" font-size="40" fill="${C.paper}" letter-spacing="7"><textPath href="#pz" startOffset="50%" text-anchor="middle">PIZZA · PIZZA</textPath></text><text font-family="${F.cond}" font-weight="600" font-size="24" fill="${C.paper}" letter-spacing="5"><textPath href="#pz2" startOffset="50%" text-anchor="middle">E NXEHTË · E FRESKËT</textPath></text>`, 5);
art('pizza-side', 23, 4.5, (W, H) => rect(0, 0, W, H, C.red) + t(W / 2, H * 0.68, 'PIZZA  ·  33 CM', 22, { f: 'cond', c: C.paper, ls: 2 }), 6);
art('take-front', 17, 11, (W, H) => rect(0, 0, W, H, C.red) + g(W - 34, H * 0.62, 0.52, burger(C.butter, C.paper, C.mint, C.ink)) + t(9, H * 0.42, 'TAKE', 43, { f: 'cond', c: C.paper, a: 'start', ls: -1 }) + t(9, H * 0.81, 'AWAY', 43, { f: 'cond', c: C.butter, a: 'start', ls: -1 }));
art('take-side', 12, 11, (W, H) => rect(0, 0, W, H, C.red) + t(W / 2, 30, 'HAP · HA · RICIKLO', 9, { f: 'cond', c: C.paper, ls: 1 }) + g(W / 2, H * 0.6, 0.8, burger(C.butter, C.paper, C.mint, C.ink)));
art('take-roof', 17, 11, (W, H) => rect(0, 0, W, H, C.red) + gridOf(W, H, 26, (x, y) => circ(x, y, 3.4, C.butter)));
art('kids-front', 21, 12.5, (W, H) => rect(0, 0, W, H, C.sky) + path(`M0 ${H} C40 ${H - 46} 70 ${H - 30} 105 ${H - 40} S 175 ${H - 60} ${W} ${H - 28} V${H}Z`, C.green) + g(42, 74, 0.56, face(C.butter, C.ink)) + g(W - 26, 28, 0.36, sun(C.red)) + g(W * 0.55, 80, 0.46, face(C.pink, C.ink), -8) + g(W - 38, 92, 0.38, face(C.paper, C.ink), 10) + t(16, 36, 'mini menu', 29, { c: C.ink, w: 800, a: 'start' }));
art('kids-side', 13, 12.5, (W, H) => rect(0, 0, W, H, C.butter) + g(W / 2, 54, 0.8, face(C.red, C.paper)) + t(W / 2, 112, 'yum!', 24, { w: 800 }));
art('kids-roof', 21, 11, (W, H) => rect(0, 0, W, H, C.red) + scatter(W, H, 34, 5, (x, y, r) => g(x, y, 0.1 + r() * 0.12, star4(C.butter))));
art('fries', 22, 15, (W, H) => rect(0, 0, W, H, C.red) + Array.from({ length: 11 }, (_, i) => rect(i * 20, 0, 10, H, C.paper)).join('') + g(W / 2, 80, 1, `<g transform="scale(.8 1)">` + circ(0, 0, 38, C.butter) + t(0, 0, 'fries', 26, { w: 900, c: C.red }) + t(0, 16, 'krokante', 11, { w: 700, c: C.ink, ls: 0 }) + '</g>'));
art('hotdog-top', 23, 8, (W, H) => rect(0, 0, W, H, C.butter) + t(W / 2, 53, 'HOT DOG', 46, { f: 'cond', c: C.red, ls: 0 }) + line(`M12 68 q6 -8 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0`, C.red, 3));
art('hotdog-side', 23, 6, (W, H) => rect(0, 0, W, H, C.red) + line('M10 34 q8 -14 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0', C.butter, 5));
art('sushi-sleeve', 11, 10, (W, H) => rect(0, 0, W, H, C.ink) + gridOf(W, H, 24, (x, y) => circ(x, y, 11, 'none', `stroke="${C.red}" stroke-width="1.5"`) + circ(x, y, 7, 'none', `stroke="${C.red}" stroke-width="1.5"`) + circ(x, y, 3, C.red), true) + circ(W / 2, H / 2, 32, C.paper) + g(W / 2, H / 2 - 7, 0.36, fish(C.red, C.paper)) + t(W / 2, H / 2 + 18, 'sushi', 15, { w: 800 }));
art('sushi-side', 11, 4.2, (W, H) => rect(0, 0, W, H, C.ink) + t(W / 2, 26, 'sushi', 17, { w: 800, c: C.paper }));
art('cake-front', 26, 19, (W, H) => rect(0, 0, W, H, C.pink) + g(W / 2, 74, 1.05, cake(C.paper, C.red, C.red)) + t(W / 2, 160, 'për tortën', 31, { f: 'serif', w: 700, i: 1, c: C.red, ls: -0.5 }));
art('cake-side', 26, 19, (W, H) => rect(0, 0, W, H, C.pink) + gridOf(W, H, 44, (x, y) => g(x, y, 0.22, star4(C.red))));
art('pastry-top', 15, 15, (W, H) => rect(0, 0, W, H, C.green) + `<g id="k"></g>`);
art('pastry-top-foil', 15, 15, (W, H) => circ(W / 2, H / 2, 52, 'none', 'stroke="#000" stroke-width="1.6"') + circ(W / 2, H / 2, 48, 'none', 'stroke="#000" stroke-width=".7"') + t(W / 2, H / 2 + 5, 'pâtisserie', 17, { f: 'serif', w: 500, i: 1, ls: 0, c: '#000' }) + t(W / 2, H / 2 + 24, 'EST. ÇDO MËNGJES', 5.6, { f: 'geo', w: 600, ls: 1.4, c: '#000' }) + g(W / 2, H / 2 - 27, 0.2, flower('#000', '#fff')));
art('pastry-side', 15, 7.5, (W, H) => rect(0, 0, W, H, C.green));
art('pastry-side-foil', 15, 7.5, (W) => t(W / 2, 42, 'ëmbëlsira', 14, { f: 'serif', w: 500, i: 1, ls: 0, c: '#000' }));
art('dessert-top', 21, 21, (W, H) => rect(0, 0, W, H, C.pink) + gridOf(W, H, 42, (x, y, r) => [() => g(x, y, 0.2, cake(C.paper, C.red, C.red)), () => circ(x, y, 9, 'none', `stroke="${C.red}" stroke-width="5"`), () => g(x, y, 0.2, strawberry(C.red, C.green))][(Math.round(x / 42) + r) % 3]()) + rect(42, 78, 126, 54, C.red, 27) + t(W / 2, 116, 'ëmbël', 34, { w: 800, c: C.paper }));
art('dessert-side', 21, 8.5, (W, H) => rect(0, 0, W, H, C.red) + t(W / 2, 53, 'ëmbël ëmbël ëmbël', 21, { w: 800, c: C.pink }));
art('macaron-sleeve', 12, 6.4, (W, H) => rect(0, 0, W, H, C.mint) + rect(5, 5, W - 10, H - 10, 'none', 0) + `<rect x="5" y="5" width="${W - 10}" height="${H - 10}" fill="none" stroke="${C.green}" stroke-width="1"/>` + t(W / 2, 37, 'macarons', 21, { f: 'serif', w: 600, i: 1, ls: 0, c: C.green }) + t(W / 2, 48, '6 COPË', 5.5, { f: 'geo', w: 700, ls: 1.6, c: C.green }));
art('family-front', 31, 14, (W, H) => rect(0, 0, W, H, C.green) + t(16, 66, 'menu', 45, { a: 'start', w: 900, c: C.cream }) + t(16, 109, 'familjare', 45, { a: 'start', w: 900, c: C.butter }) + g(W - 40, H / 2 - 12, 0.62, pizza(C.butter, C.red, C.cream, C.green), 15));
art('family-side', 16, 14, (W, H) => rect(0, 0, W, H, C.butter) + g(W / 2, H / 2, 1.05, burger(C.red, C.cream, C.green, C.ink)));
art('family-top', 31, 16, (W, H) => rect(0, 0, W, H, C.green) + gridOf(W, H, 38, (x, y) => circ(x, y, 4, C.butter)));
art('wedge-side', 12.5, 12.5, (W, H) => rect(0, 0, W, H, C.mint) + t(W * 0.63, H - 12, 'sanduiç', 16.5, { w: 800, c: C.green }));
art('wedge-front', 7.4, 17.6, (W, H) => rect(0, 0, W, H, C.green) + t(W / 2, H - 11, 'i freskët sot', 9, { w: 700, c: C.paper, ls: 0 }));
art('tray-side', 27, 9, (W, H) => rect(0, 0, W, H, C.butter) + t(W / 2, 62, 'STREET FOOD', 47, { f: 'cond', c: C.ink, ls: 0 }));
art('tray-end', 18, 19, (W, H) => rect(0, 0, W, H, C.ink) + g(W / 2, 138, 0.72, burger(C.butter, C.ink, C.mint, C.red)));
art('donut', 11, 7, (W, H) => rect(0, 0, W, H, C.sky) + t(W / 2, 47, 'donut', 29, { w: 900, c: C.cobalt }));
art('gable-gift', 18, 11, (W, H) => rect(0, 0, W, H, C.cobalt) + scatter(W, H, 85, 11, (x, y, r, i) => `<rect x="${x}" y="${y}" width="9" height="2.8" rx="1.4" fill="${[C.butter, C.pink, C.paper, C.red][i % 4]}" transform="rotate(${r() * 180} ${x} ${y})"/>`) + rect(38, 34, 104, 42, C.paper, 21) + t(W / 2, 63, 'për ty', 25, { w: 800, c: C.cobalt }));
art('gable-plain', 18, 12, (W, H) => rect(0, 0, W, H, C.cobalt) + scatter(W, H, 90, 23, (x, y, r, i) => `<rect x="${x}" y="${y}" width="9" height="2.8" rx="1.4" fill="${[C.butter, C.pink, C.paper, C.red][i % 4]}" transform="rotate(${r() * 180} ${x} ${y})"/>`));

// product boxes
art('cosm-front', 5.4, 17, (W, H) => rect(0, 0, W, H, '#dfe8e0') + path(`M0 ${H * 0.62} C18 ${H * 0.52} 36 ${H * 0.7} ${W} ${H * 0.58} V${H} H0Z`, '#8fb7a0') + g(W / 2, 128, 0.42, leaf(C.green, '#dfe8e0')) + t(W / 2, 34, 'krem', 15, { w: 600, c: C.green }) + t(W / 2, 48, 'dite', 15, { w: 300, c: C.green }) + t(W / 2, 62, '50 ML', 4.6, { f: 'geo', w: 600, ls: 1, c: C.green }));
art('cosm-side', 5.4, 17, (W, H) => rect(0, 0, W, H, '#8fb7a0') + t(W / 2 + 4, H / 2, 'krem dite', 15, { w: 600, c: C.green, r: -90 }));
art('tube', 13.5, 13, (W, H) => path(`M0 ${H * 0.6} C40 ${H * 0.48} 90 ${H * 0.72} ${W} ${H * 0.58} V${H} H0Z`, '#8fb7a0') + t(W / 2, 34, 'krem', 16, { w: 600, c: C.green }) + t(W / 2, 49, 'dite', 16, { w: 300, c: C.green }) + g(W / 2, 96, 0.34, leaf(C.green, '#dfe8e0')));
const pharma = (a, b, name, dose) => (W, H) => rect(0, 0, W, H, C.white) + path(`M${W} 0 V${H} H${W * 0.5} L${W * 0.72} 0Z`, a) + path(`M${W} ${H * 0.35} V${H} H${W * 0.68} L${W * 0.86} ${H * 0.35}Z`, b) + t(7, 21, name, 10.5, { a: 'start', w: 700 }) + t(7, 30, '20 tableta', 5, { a: 'start', w: 500, ls: 0 }) + t(7, H - 7, dose, 8, { a: 'start', w: 700, c: a });
art('pharma-a', 11, 6, pharma(C.red, C.pink, 'Tableta C', '500 mg'));
art('pharma-b', 11, 6, pharma(C.cobalt, C.sky, 'Tableta D3', '1000 IU'));
art('pharma-side', 11, 2.2, (W, H) => rect(0, 0, W, H, C.white) + rect(W - 34, 0, 34, H, C.red) + t(7, 14, 'Tableta C · 500 mg', 7, { a: 'start', w: 700, ls: 0 }));
art('pharma-side-b', 11, 2.2, (W, H) => rect(0, 0, W, H, C.white) + rect(W - 34, 0, 34, H, C.cobalt) + t(7, 14, 'Tableta D3 · 1000 IU', 7, { a: 'start', w: 700, ls: 0 }));
art('toy-front', 24, 17, (W, H) => rect(0, 0, W, H, C.butter) + rect(20, 88, 60, 60, C.red) + circ(120, 118, 30, C.cobalt) + path('M162 148L194 88L226 148Z', C.green) + t(20, 60, 'blloqe', 50, { a: 'start', w: 900 }) + circ(W - 32, 34, 20, C.ink) + t(W - 32, 41, '3+', 19, { w: 800, c: C.butter }));
art('toy-side', 9, 17, (W, H) => rect(0, 0, W, H, C.red) + t(W / 2 + 15, H / 2, 'blloqe', 44, { w: 900, c: C.butter, r: -90 }));
art('mailer-top-dark', 30, 21, (W, H) => rect(0, 0, W, H, C.ink) + t(18, 192, 'hape', 88, { a: 'start', w: 800, c: C.butter }));
art('mailer-inside-dark', 30, 21, (W, H) => rect(0, 0, W, H, C.butter) + t(W / 2, 92, 'faleminderit', 40, { w: 800 }) + t(W / 2, 122, 'që na zgjodhët', 21, { w: 500 }) + gridOf(W, 40, 24, (x, y) => circ(x, y + 160, 3, C.ink)));
art('mailer-side-dark', 30, 8, (W, H) => rect(0, 0, W, H, C.ink) + t(W / 2, 50, 'një dhuratë për ty', 21, { w: 600, c: C.butter }));
art('mailer-top-red', 26, 19, (W, H) => rect(0, 0, W, H, C.red) + g(W / 2, H / 2, 1.5, flower(C.pink, C.butter)));
art('mailer-inside-red', 26, 19, (W, H) => rect(0, 0, W, H, C.pink) + gridOf(W, H, 40, (x, y) => g(x, y, 0.24, flower(C.red, C.butter))));
art('mailer-side-red', 26, 8, (W, H) => rect(0, 0, W, H, C.red) + t(W / 2, 52, 'surprizë', 32, { w: 800, c: C.pink }));
art('mailer-top-sky', 26, 19, (W, H) => rect(0, 0, W, H, C.sky) + t(W / 2, 112, 'përshëndetje', 40, { w: 800, c: C.cobalt }));
art('mailer-side-sky', 26, 8, (W, H) => rect(0, 0, W, H, C.sky) + t(W / 2, 52, 'përshëndetje', 28, { w: 800, c: C.cobalt }));
art('choc-top', 19, 19, (W, H) => rect(0, 0, W, H, C.plum) + gridOf(W, H, 38, (x, y) => circ(x, y, 17, 'none', `stroke="${C.red}" stroke-width="1.6"`) + g(x, y, 0.3, star4(C.red)), false));
art('choc-top-foil', 19, 19, (W, H) => t(W / 2, 102, 'çokollatë', 23, { f: 'serif', w: 600, ls: 0, c: '#000' }));
art('choc-side', 19, 3.6, (W, H) => rect(0, 0, W, H, C.plum));
const tea = (bg, fg, a, name, sub) => (W, H) => rect(0, 0, W, H, bg) + rect(10, 12, W - 20, H - 24, 'none') + `<rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="4" fill="none" stroke="${fg}" stroke-width="1.2"/>` + g(W / 2, H * 0.35, 0.44, a) + t(W / 2, H * 0.74, name, 20, { f: 'serif', w: 600, ls: 0, c: fg }) + t(W / 2, H * 0.83, sub, 5.8, { f: 'geo', w: 700, ls: 1.4, c: fg });
art('tea-a', 11, 11, tea(C.green, C.cream, leaf(C.mint, C.green), 'mente', '20 QESE ÇAJI'));
art('tea-b', 11, 11, tea(C.butter, C.ink, flower(C.white, C.red), 'kamomil', '20 QESE ÇAJI'));
art('tea-a-side', 6.5, 11, (W, H) => rect(0, 0, W, H, C.green) + gridOf(W, H, 22, (x, y) => g(x, y, 0.14, leaf(C.mint), 30)));
art('tea-b-side', 6.5, 11, (W, H) => rect(0, 0, W, H, C.butter) + gridOf(W, H, 22, (x, y) => g(x, y, 0.16, flower(C.white, C.red))));
art('tea-a-top', 11, 6.5, (W, H) => rect(0, 0, W, H, C.green) + t(W / 2, 38, 'mente', 16, { f: 'serif', w: 600, ls: 0, c: C.cream }));
art('tea-b-top', 11, 6.5, (W, H) => rect(0, 0, W, H, C.butter) + t(W / 2, 38, 'kamomil', 16, { f: 'serif', w: 600, ls: 0 }));
art('carrier', 21, 13, (W, H) => t(W / 2, 118, 'kafe me vete', 21, { w: 800 }));
art('cupwrap', 26, 11, (W, H) => rect(0, 0, W, H, C.red) + [W * 0.25, W * 0.75].map((x) => t(x, 45, 'kafe', 36, { w: 900, c: C.paper })).join(''));
art('cupwrap-b', 26, 11, (W, H) => rect(0, 0, W, H, C.green) + [W * 0.25, W * 0.75].map((x) => t(x, 45, 'kafe', 36, { w: 900, c: C.butter })).join(''));

// labels
art('wine', 9, 11, (W, H) => rect(0, 0, W, H, '#f1ebdd') + t(W / 2, 86, 'Vranac', 17, { f: 'serif', w: 600, ls: 0 }) + t(W / 2, 95, 'I THATË · 2024', 4.4, { f: 'geo', w: 600, ls: 1.2 }) + t(W / 2, 102, '750 ml · 13,5 % vol', 3.6, { f: 'geo', w: 500, ls: 0.3 }) + line('M13 62 q8 -9 16 0 t16 0 t16 0 t16 0', C.plum, 0.9) + line('M13 66 q8 -9 16 0 t16 0 t16 0 t16 0', C.plum, 0.9));
art('wine-foil', 9, 11, (W) => g(W / 2, 34, 0.46, grape('#000', '#000')), 12);
art('shampoo', 13, 11, (W, H) => rect(0, 0, W, H, C.pink) + circ(W * 0.5, 38, 26, C.red) + circ(W * 0.5 + 19, 48, 16, C.butter) + t(W / 2, 86, 'shampo', 19, { w: 800, c: C.red }) + t(W / 2, 97, 'me vaj argani · 300 ml', 6, { w: 500, ls: 0, c: C.red }));
art('clear', 7, 7, (W, H) => `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" fill="none" stroke="#fff" stroke-width="1"/>` + t(W / 2, 36, 'aroma', 15, { f: 'serif', w: 500, i: 1, ls: 0, c: '#fff' }) + t(W / 2, 47, 'EAU DE PARFUM', 3.8, { f: 'geo', w: 600, ls: 1, c: '#fff' }));
art('detergent', 12, 14, (W, H) => rect(0, 0, W, H, C.white, 14) + circ(W / 2, 62, 46, C.cobalt) + circ(W / 2 + 26, 36, 16, C.sky) + circ(W / 2 - 34, 92, 10, C.sky) + t(W / 2, 62, 'super', 24, { w: 900, c: C.white }) + t(W / 2, 80, 'pastër', 24, { w: 900, c: C.butter }) + t(W / 2, 124, 'DETERGJENT · 1 L', 7, { f: 'geo', w: 700, ls: 0.6, c: C.cobalt }), 9);
const jam = (bg, fr, name) => (W, H) => rect(0, 0, W, H, bg, 6) + rect(4, 4, W - 8, H - 8, C.cream, 4) + g(W / 2, 22, 0.28, fr) + t(W / 2, 50, name, 10.6, { f: 'serif', w: 700, i: 1, ls: 0, c: bg }) + t(W / 2, 58, 'REÇEL · 370 G', 4.2, { f: 'geo', w: 700, ls: 1, c: bg });
art('jam-a', 8, 6.6, jam(C.red, strawberry(C.red, C.green), 'luleshtrydhe'), 12);
art('jam-b', 8, 6.6, jam(C.plum, berry(C.plum, C.green), 'fruta pylli'), 12);
art('oil', 8, 13, (W, H) => rect(0, 0, W, H, '#ece4cd') + g(W / 2 - 2, 44, 0.36, branch(C.green, '#3d4a1f', C.green)) + t(W / 2, 90, 'vaj ulliri', 14.5, { f: 'serif', w: 600, ls: 0, c: C.green }) + t(W / 2, 99, 'EKSTRA I VIRGJËR', 4.4, { f: 'geo', w: 700, ls: 1, c: C.green }) + t(W / 2, 120, '500 ml', 5, { f: 'geo', w: 500, ls: 0.4, c: C.green }), 11);
art('wipes', 13, 7, (W, H) => rect(0, 0, W, H, C.sky, 12) + circ(30, 28, 12, C.white) + circ(44, 23, 15, C.white) + circ(58, 29, 11, C.white) + t(W / 2, 54, 'letra të lagura', 15, { w: 800, c: C.cobalt }) + t(W - 14, 20, '72', 11, { w: 800, c: C.cobalt, a: 'end' }), 10);
art('wipes-pack', 24, 13, (W, H) => rect(0, 0, W, H, C.cobalt) + gridOf(W, H, 40, (x, y) => circ(x, y, 9, C.sky) + circ(x + 10, y - 3, 11, C.sky) + circ(x + 20, y + 1, 8, C.sky)));
const yog = (bg, fg, fr, name) => (W, H) => rect(0, 0, W, H, bg) + path(`M0 ${H * 0.78} q ${W / 16} -14 ${W / 8} 0 ${'t ' + W / 8 + ' 0 '.repeat(1)} t ${W / 8} 0 t ${W / 8} 0 t ${W / 8} 0 t ${W / 8} 0 t ${W / 8} 0 t ${W / 8} 0 V${H} H0Z`, C.white) + [0.25, 0.75].map((k) => t(W * k, 78, 'jogurt', 25, { w: 900, c: fg }) + g(W * k, 116, 0.46, fr) + t(W * k, 48, name, 11, { w: 700, ls: 0, c: fg })).join('');
art('yogurt-a', 20, 18, yog(C.pink, C.red, strawberry(C.red, C.green), 'luleshtrydhe'));
art('yogurt-b', 20, 18, yog(C.butter, C.ink, g(0, 0, 1, circ(0, 0, 34, C.orange) + g(16, -36, 0.4, leaf(C.green), 40)), 'pjeshkë'));

// bags (front panels); generic words in the voice of a boutique, a bakery, a florist
art('bag-premium', 32, 22, (W, H) => circ(W * 0.7, H * 0.56, 62, C.red) + t(18, 106, 'butik', 92, { a: 'start', w: 800 }), 7);
art('bag-colour', 24, 32, (W, H) => rect(0, 0, W, H, C.red) + t(W / 2, 178, 'po.', 128, { w: 900, c: C.paper }), 7);
art('bag-kraft', 24, 32, (W, H) => t(W / 2, 146, 'bukë', 66, { f: 'serif', w: 800, ls: -1 }) + t(W / 2, 200, 'e ngrohtë', 38, { f: 'serif', w: 500, i: 1, ls: -0.5 }) + g(W / 2, 252, 0.3, sun(C.ink)), 7);
art('bag-lux', 24, 32, (W, H) => rect(0, 0, W, H, C.green) + gridOf(W, H, 48, (x, y, r) => (r % 2 ? path(`M${x - 24} ${y + 24}V${y - 24}H${x + 24}Z`, '#2c6650') : path(`M${x + 24} ${y - 24}V${y + 24}H${x - 24}Z`, '#2c6650')), false), 7);
art('bag-lux-foil', 24, 32, (W) => t(W / 2, 172, 'maison', 36, { f: 'serif', w: 500, i: 1, ls: 0, c: '#000' }), 9);
art('bag-lux-side', 10, 32, (W, H) => rect(0, 0, W, H, C.green) + gridOf(W, H, 48, (x, y, r) => (r % 2 ? path(`M${x - 24} ${y + 24}V${y - 24}H${x + 24}Z`, '#2c6650') : path(`M${x + 24} ${y - 24}V${y + 24}H${x - 24}Z`, '#2c6650')), false), 7);
const pastel = (bg, fg) => (W, H) => rect(0, 0, W, H, bg) + g(W / 2, 178, 1.15, flower(fg, bg)) + t(W / 2, 282, 'lule', 30, { w: 700, c: fg });
art('bag-pastel-a', 18, 32, (W, H) => pastel('#d9cdea', '#6a4aa8')(W, H), 7);
art('bag-pastel-b', 18, 32, (W, H) => pastel('#c4e2d2', C.green)(W, H), 7);
art('bag-pastel-c', 18, 32, (W, H) => pastel('#f5cfc6', C.red)(W, H), 7);
art('bag-shop', 40, 32, (W, H) => rect(0, 0, W, H, C.butter) + rect(0, 0, W * 0.5, H, C.orange) + t(W / 2, 192, 'shopping', 82, { w: 900 }), 6);

// promotional print
art('card-a', 8.5, 5.5, (W, H) => rect(0, 0, W, H, C.ink) + g(W / 2, H / 2, 0.3, star4(C.red)), 14);
art('card-b', 8.5, 5.5, (W, H) => rect(0, 0, W, H, C.paper) + t(8, 15, 'Emri Mbiemri', 7, { a: 'start', w: 700 }) + t(8, 21, 'Drejtor shitjesh', 3.8, { a: 'start', w: 400, ls: 0 }) + t(8, 42, '+383 40 000 000', 3.6, { a: 'start', f: 'mono', w: 400 }) + t(8, 48, 'emri@shembull.example', 3.6, { a: 'start', f: 'mono', w: 400 }) + g(W - 14, 14, 0.12, star4(C.red)), 16);
const fold = (bg, body) => (W, H) => rect(0, 0, W, H, bg) + body(W, H);
const para = (x, y, w, n, c, gap = 5) => Array.from({ length: n }, (_, i) => rect(x, y + i * gap, i === n - 1 ? w * 0.6 : w, 1.5, c, 0.7)).join('');
art('leaf-1', 9.9, 21, fold(C.cobalt, (W, H) => t(W / 2, 96, 'menu', 32, { w: 800, c: C.butter }) + t(W / 2, 112, 'dimër', 14, { w: 500, c: C.paper }) + circ(W / 2, 168, 22, C.butter)));
art('leaf-2', 9.9, 21, fold(C.paper, (W, H) => t(10, 24, 'Mëngjes', 11, { a: 'start', w: 700, c: C.cobalt }) + para(10, 34, 78, 5, '#b9b6b0') + t(10, 82, 'Drekë', 11, { a: 'start', w: 700, c: C.cobalt }) + para(10, 92, 78, 5, '#b9b6b0') + rect(10, 134, 79, 60, C.sky, 3)));
art('leaf-3', 9.9, 21, fold(C.butter, (W, H) => circ(W / 2, 70, 34, C.red) + t(10, 140, 'Ëmbëlsira', 11, { a: 'start', w: 700 }) + para(10, 150, 78, 7, '#7d6a34')));
art('cata-cover', 21, 27, (W, H) => rect(0, 0, W, H, C.paper) + rect(0, 0, W, H * 0.62, C.red) + circ(W * 0.62, H * 0.42, 62, C.butter) + rect(28, 62, 70, 105, C.ink) + t(16, 212, 'katalogu', 41, { a: 'start', w: 800 }) + t(16, 234, 'vjeshtë · dimër', 14, { a: 'start', w: 400, ls: 0 }), 7);
art('cata-l', 21, 27, (W, H) => rect(0, 0, W, H, C.paper) + rect(0, 0, W, 160, C.sky) + g(W / 2, 84, 1.05, cup(C.red, C.paper)) + t(18, 190, 'Gota & mbajtëse', 15, { a: 'start', w: 700 }) + para(18, 202, 170, 6, '#bdb9b2', 6), 7);
art('cata-r', 21, 27, (W, H) => rect(0, 0, W, H, C.paper) + [0, 1, 2, 3].map((i) => { const x = 18 + (i % 2) * 90, y = 24 + Math.floor(i / 2) * 116; return rect(x, y, 82, 70, [C.butter, C.pink, C.mint, C.cream][i], 3) + g(x + 41, y + 35, 0.5, [burger(C.red, C.paper, C.green, C.ink), cake(C.paper, C.red, C.red), leaf(C.green, C.mint), pizza(C.butter, C.red, C.paper, C.butter)][i]) + para(x, y + 80, 82, 3, '#bdb9b2', 6); }).join(''), 7);
art('folder', 22, 31, (W, H) => rect(0, 0, W, H, C.ink) + circ(W, H, 150, C.red) + t(18, 48, 'prezantim', 31, { a: 'start', w: 700, c: C.paper }), 6);
art('folder-in', 22, 11, (W, H) => rect(0, 0, W, H, C.red), 6);
art('sheet-a4', 20, 28, (W, H) => rect(0, 0, W, H, C.white) + t(16, 34, 'Oferta', 20, { a: 'start', w: 700 }) + para(16, 48, 160, 8, '#c5c2bc', 7) + rect(16, 116, 168, 70, C.cream, 3) + para(16, 200, 160, 9, '#c5c2bc', 7), 7);
art('note-cover', 15, 21, (W, H) => rect(0, 0, W, H, C.butter) + rect(0, 0, 15, H, C.ink) + t(28, 186, 'shënime', 21, { a: 'start', w: 800 }), 8);
art('note-cover-b', 15, 21, (W, H) => rect(0, 0, W, H, C.cobalt) + rect(0, 0, 15, H, C.ink) + t(28, 186, 'shënime', 21, { a: 'start', w: 800, c: C.paper }), 8);
art('note-page', 14.5, 20.6, (W, H) => rect(0, 0, W, H, '#fbfaf6') + gridOf(W, H, 5, (x, y) => (x < W && y < H ? circ(x.toFixed(1), y.toFixed(1), 0.45, '#b5b1a8') : ''), false), 10);

// finishing: masks for foil, embossing and spot UV (black = effect)
art('foil-gold', 16, 10, (W) => t(W / 2, 66, 'folje', 52, { f: 'serif', w: 700, i: 1, ls: 0, c: '#000' }), 12);
art('foil-silver', 16, 10, (W) => t(W / 2, 68, 'metal', 52, { w: 900, c: '#000' }), 12);
art('foil-pattern', 16, 10, (W, H) => gridOf(W, H, 17, (x, y) => g(x, y, 0.13, star4('#000'))), 12);
art('emboss', 20, 20, (W, H) => circ(W / 2, 84, 52, 'none', 'stroke="#000" stroke-width="5"') + g(W / 2, 84, 0.72, flower('#000', '#fff')) + t(W / 2, 172, 'reliev', 34, { f: 'serif', w: 700, i: 1, ls: 0, c: '#000' }), 12);
art('emboss-soft', 20, 20, (W, H) => `<defs><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.3"/></filter></defs><g filter="url(#b)">` + circ(W / 2, 84, 52, 'none', 'stroke="#000" stroke-width="7"') + g(W / 2, 84, 0.72, flower('#000', '#fff')) + t(W / 2, 172, 'reliev', 34, { f: 'serif', w: 800, i: 1, ls: 0, c: '#000' }) + '</g>', 12);
art('uv-big', 20, 20, (W, H) => t(W / 2, 128, 'UV', 142, { w: 900, c: '#000' }), 10);
art('uv-ring', 20, 20, (W, H) => gridOf(W, H, 28, (x, y) => circ(x, y, 9, 'none', 'stroke="#000" stroke-width="3"')), 10);
art('kit-top', 24, 17, (W, H) => rect(0, 0, W, H, C.red) + t(18, 142, 'mostra', 62, { a: 'start', w: 800, c: C.paper }) + [C.butter, C.pink, C.sky, C.green, C.cream].map((c, i) => rect(18 + i * 25, 22, 20, 20, c, 3)).join(''), 7);
art('press-sheet', 100, 70, (W, H) => rect(0, 0, W, H, '#fdfcfa') + [0, 1, 2, 3, 4, 5].map((i) => { const x = 70 + (i % 3) * 300, y = 50 + Math.floor(i / 3) * 300; return rect(x, y, 270, 270, [C.red, C.butter, C.sky, C.green, C.pink, C.cobalt][i]) + g(x + 135, y + 135, 2, [pizza(C.butter, C.red, C.paper, C.butter), burger(C.red, C.cream, C.green, C.ink), face(C.butter, C.ink), leaf(C.mint, C.green), cake(C.paper, C.red, C.red), star4(C.butter)][i]); }).join('') + Array.from({ length: 46 }, (_, i) => rect(20 + i * 21, 660, 19, 24, ['#00a3e0', '#e6007e', '#ffe500', C.ink, '#80d1ef', '#f280bf', '#fff280', '#8c8b8a'][i % 8])).join(''), 2.2);

const css = (await import('node:fs')).readFileSync;
const root = new URL('../../node_modules/', import.meta.url);
const fonts = [['DM Sans Variable', '@fontsource-variable/dm-sans/files/dm-sans-%-wght-normal.woff2'], ['Oswald Variable', '@fontsource-variable/oswald/files/oswald-%-wght-normal.woff2'], ['Montserrat Variable', '@fontsource-variable/montserrat/files/montserrat-%-wght-normal.woff2'], ['Playfair Display Variable', '@fontsource-variable/playfair-display/files/playfair-display-%-wght-normal.woff2'], ['Dancing Script Variable', '@fontsource-variable/dancing-script/files/dancing-script-%-wght-normal.woff2'], ['DM Mono', '@fontsource/dm-mono/files/dm-mono-%-400-normal.woff2']];
const face64 = fonts.flatMap(([n, f]) => ['latin-ext', 'latin'].map((s) => { const b = css(new URL(f.replace('%', s), root)).toString('base64'); return `@font-face{font-family:"${n}";font-weight:100 1000;src:url(data:font/woff2;base64,${b}) format("woff2");unicode-range:${s === 'latin' ? 'U+0000-00FF,U+2000-206F,U+20AC,U+2122' : 'U+0100-02FF,U+1E00-1EFF'}}`; })).join('');

const browser = await chromium.launch();
const names = Object.keys(A).filter((n) => !ONLY || ONLY.test(n));
const pages = await Promise.all([0, 1, 2].map(async () => { const p = await browser.newPage(); await p.setContent(`<style>${face64} html,body{margin:0;background:transparent} svg{display:block}</style><div id="x"></div>`); await p.evaluate((fs) => Promise.all(fs.flatMap((f) => ['400', '700', '900'].map((w) => document.fonts.load(`${w} 20px "${f}"`, 'Aëç')))), Object.values(F)); return p; }));
await Promise.all(pages.map(async (p, k) => {
  for (let i = k; i < names.length; i += pages.length) {
    const a = A[names[i]], w = Math.round(a.w * a.px), h = Math.round(a.h * a.px);
    await p.setViewportSize({ width: w, height: h });
    await p.evaluate(([svg, W, H, pw, ph]) => { document.getElementById('x').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="0 0 ${W} ${H}">${svg}</svg>`; }, [a.svg, a.w, a.h, w, h]);
    await p.screenshot({ path: `${OUT}/${names[i]}.png`, omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
  }
}));
await browser.close();
console.log(names.length, 'artworks');
