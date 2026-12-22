// How the bag is made: the same bag as in the studio, as one printed sheet that folds up, and in parts with a label on each.
// The homepage plays it with the scroll position (bagStudio.setStory); the studio uses the last part of it for its "Parts" view.
//
// The sheet is a real net: [glue flap][left gusset][front][right gusset][back], with the turn-in above and the base flaps below.
// Walls turn about their creases as rigid panels. In the base each corner has four creases, which leaves one freedom: when the
// front flap has turned by b, the gusset flap has turned by a with cos a = tan(45° - b / 2). So the paper never stretches.
import * as THREE from 'three';

const TXT = {
  sq: {
    handle: 'Doreza', through: 'kalon në vrima, me nyje brenda', glued: 'e ngjitur brenda, nën një shirit letre',
    top: 'Buza e sipërme', top_s: 'e kthyer brenda, letër e dyfishtë', foil: 'Folja metalike', foil_s: 'stampohet me nxehtësi', ink: 'Printimi', ink_s: 'logo, tekst dhe motiv',
    film_s: 'mbron printimin', paper_s: 'një fletë e vetme, e palosur', board: 'Baza prej kartoni', board_s: 'mban fundin të sheshtë', base: 'Fundi', base_s: 'i palosur dhe i ngjitur',
  },
  en: {
    handle: 'Handle', through: 'threaded through holes, knotted inside', glued: 'glued inside, under a paper strip',
    top: 'Top edge', top_s: 'turned in, two layers of paper', foil: 'Metallic foil', foil_s: 'stamped with heat', ink: 'Print', ink_s: 'logo, text and pattern',
    film_s: 'protects the print', paper_s: 'one single sheet, folded', board: 'Board base', board_s: 'keeps the bottom flat', base: 'Base', base_s: 'folded and glued',
  },
};

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x, a, b) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;
const RAD = Math.PI / 180;

/** Part of the frame kept free for the bag, as fractions of its width and height; the page puts its text in the rest. */
const FRAME = { l: 0, t: 0, r: 0, b: 0 };
export const LAST = 6.35;   // from here on the bag is finished and turns by itself

export function createMaking(ctx) {
  const { CM, PAPER_TILE, state, bag, camera, controls, stage, straps, patches, vnoise, profile, panelZ, cuff, hd, handleSpan, handleDrop, holeDrop } = ctx;
  const root = new THREE.Group(); root.visible = false; bag.add(root);

  // ---------------- meshes ----------------
  const skinGeo = new THREE.BufferGeometry();
  const skin = new THREE.Mesh(skinGeo, ctx.outerMat), lining = new THREE.Mesh(skinGeo, ctx.innerMat);
  skin.castShadow = skin.receiveShadow = lining.receiveShadow = true;
  skin.userData.cut = lining.userData.cut = true;
  skin.customDepthMaterial = ctx.depthMat;
  // the print as its own layer: front and back
  const prints = ['front', 'back'].map(key => {
    const c = { map: document.createElement('canvas'), mask: document.createElement('canvas'), shine: document.createElement('canvas') };
    const tx = Object.fromEntries(Object.entries(c).map(([k, v]) => [k, new THREE.CanvasTexture(v)]));
    tx.map.colorSpace = THREE.SRGBColorSpace; tx.map.anisotropy = tx.mask.anisotropy = 8;
    const mat = new THREE.MeshPhysicalMaterial({ map: tx.map, alphaMap: tx.mask, roughnessMap: tx.shine, metalnessMap: tx.shine, roughness: 1, metalness: 1,
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    mat.onBeforeCompile = ctx.foilShader; mat.customProgramCacheKey = () => 'bag-print';
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); mesh.renderOrder = 4; mesh.userData.noAO = true; mesh.receiveShadow = true;
    return { key, c, tx, mat, mesh, gap: 0 };
  });
  // laminate: a clear film with a bright cut edge
  const filmMat = new THREE.MeshPhysicalMaterial({ color: 0x93a6b0, transparent: true, opacity: 0.2, roughness: 0.4, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.1 });
  const film = new THREE.Mesh(new THREE.BufferGeometry(), filmMat); film.renderOrder = 2; film.userData.noAO = true;
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0xaebfc9, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });
  const edge = new THREE.Mesh(new THREE.BufferGeometry(), edgeMat); edge.renderOrder = 3; edge.userData.noAO = true;
  // cutting lines (solid) and fold lines (dashed)
  const cutMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }), foldMat = cutMat.clone();
  const cuts = new THREE.Mesh(new THREE.BufferGeometry(), cutMat), folds = new THREE.Mesh(new THREE.BufferGeometry(), foldMat);
  for (const m of [cuts, folds]) { m.renderOrder = 5; m.userData.noAO = true; }
  const board = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: 0xc9bfae, roughness: 0.95, normalMap: ctx.paperN0, normalScale: new THREE.Vector2(0.6, 0.6) }));
  board.castShadow = board.receiveShadow = true;
  root.add(skin, lining, ...prints.map(p => p.mesh), film, edge, cuts, folds, board);
  const knots = straps.map(s => { const g = new THREE.Group(); s.add(g); return g; });

  // ---------------- the net ----------------
  let W = 24, H = 32, D = 10, g = 5, C = 4, B = 6.6, G = 1.7, pieces = [], total = 0, frontIdx = 0, wallIdx = 0;
  const pose = { press: 1, wide: 0, ink: 0, film: 0, marks: 0, marksOn: 0, top: 1, wrap: 1, base: 1, board: 1, strap: 1, apart: 0, tilt: 0, hover: 0 };
  let aR = 90, aL = 90, aB = 90, aG = 90, curl = 0, body = 1, bendB = 0;   // wall angles (deg) and how far the sheet has become the finished bag
  const o = [0, 0, 0, 0, 0], q = [0, 0, 0, 0, 0];   // x, y, z and the outward normal (x, z)

  // Position along the net (cm from the front panel's left edge) in plan view, plus the wall's outward normal.
  function plan(s, r) {
    if (s >= 0 && s <= W) { r[0] = s - W / 2; r[2] = g; r[3] = 0; r[4] = 1; return; }
    if (s > W) {
      const a = aR * RAD, d = Math.min(s - W, D);
      r[0] = W / 2 + Math.cos(a) * d; r[2] = g - Math.sin(a) * d; r[3] = Math.sin(a); r[4] = Math.cos(a);
      if (s > W + D) {
        const f = (aR + aB) * RAD, e = s - W - D, k = bendB;   // the free panel bends a little while it swings
        if (Math.abs(k) < 1e-5) { r[0] += Math.cos(f) * e; r[2] -= Math.sin(f) * e; r[3] = Math.sin(f); r[4] = Math.cos(f); }
        else { const h = f + k * e; r[0] += (Math.sin(h) - Math.sin(f)) / k; r[2] += (Math.cos(h) - Math.cos(f)) / k; r[3] = Math.sin(h); r[4] = Math.cos(h); }
      }
      return;
    }
    const a = aL * RAD, d = Math.min(-s, D);
    r[0] = -W / 2 - Math.cos(a) * d; r[2] = g - Math.sin(a) * d; r[3] = -Math.sin(a); r[4] = Math.cos(a);
    if (s < -D) { const f = (aL + aG) * RAD, e = -s - D; r[0] -= Math.cos(f) * e; r[2] -= Math.sin(f) * e; r[3] = -Math.sin(f); r[4] = Math.cos(f); }
  }
  // The same point on the finished bag (the studio's own body, see buildBody).
  function stand(s, y, r) {
    shape(s, y, r); if (pose.wide <= 0) return;   // held wide open: the side folds are not tucked in yet
    const { d, s: tuck } = profile(y), k = pose.wide * (g - d);
    if ((s >= 0 && s <= W) || s > W + D || s < -D) { r[2] += Math.sign(r[2]) * k; return; }
    const e = s > W ? s - W : -s, u = e <= g ? e / g : (D - e) / g;
    r[0] += Math.sign(r[0]) * tuck * u * pose.wide; r[2] += Math.sign(r[2]) * k * (1 - u);
  }
  function shape(s, y, r) {
    if (s >= 0 && s <= W) { r[0] = s - W / 2; r[2] = panelZ(r[0], y, 1); return; }
    if (s > W + D) { r[0] = W / 2 - (s - W - D); r[2] = -panelZ(r[0], y, 2); return; }
    if (s < -D) { r[0] = -W / 2 - s - D; r[2] = -panelZ(r[0], y, 2) + 0.05; return; }
    const sx = s > W ? 1 : -1, e = sx > 0 ? s - W : -s, u = e <= g ? e / g : (D - e) / g, { d, s: tuck } = profile(y);
    r[0] = sx * (W / 2 - tuck * u + 0.06 * Math.sin(Math.PI * u) * ease(y, 0, 2.5)); r[2] = (e <= g ? d : -d) * (1 - u);
  }
  const bodyPt = [0, 0, 0];
  function wall(s, y, r) {
    plan(s, r); r[1] = y;
    if (body < 1 && curl > 0) {
      const far = s - (W + D) / 2, w = curl * (-0.0011 * far * far + 0.5 * vnoise(s * 0.05 + 3, y * 0.06, 41));
      r[0] += r[3] * w; r[2] += r[4] * w;
    }
    if (body > 0) { stand(s, y, bodyPt); r[0] = mix(r[0], bodyPt[0], body); r[2] = mix(r[2], bodyPt[2], body); }
  }
  // the turned-in top
  function turnIn(s, t, r) {
    const a = Math.PI * pose.top, k = ease(pose.top, 0.9, 1);
    wall(s, H, r);
    const lay = 0.06 * pose.top * Math.min(1, t * 34), inw = t * Math.sin(a) + lay;
    r[0] -= r[3] * inw; r[2] -= r[4] * inw; r[1] = H + t * Math.cos(a);
    if (k > 0) { wall(s, H - t, q); for (let i = 0; i < 3; i += 2) r[i] = mix(r[i], q[i] - q[i === 0 ? 3 : 4] * lay, k); r[1] = mix(r[1], H - t, k); }
  }
  // turned in, it lies just inside the wall, so at a corner of the bag it stops a hair short
  const corner = s => s === 0 || s === W || s === W + D || s === -D || s === 2 * W + D;
  const tuckIn = ([a, b], s, t) => pose.top * Math.min(1, t * 34) * 0.062 * (s === a && corner(a) ? 1 : s === b && corner(b) ? -1 : 0);
  // the base flaps; bf and bb are how far the front and the back flap have turned (0–90°)
  let bf = 90, bb = 90;
  function flap(s, t, r) {
    if (pose.base <= 0) { wall(s, 0, r); r[1] = -t; return; }
    const F = bf * RAD, K = bb * RAD, soft = Math.min(1, t * 2);
    if (s >= 0 && s <= W) { r[0] = s - W / 2; r[1] = -t * Math.cos(F) - 0.05 * soft * Math.sin(F); r[2] = g - t * Math.sin(F); return; }
    if (s >= W + D) { r[0] = W / 2 - (s - W - D); r[1] = -t * Math.cos(K) - 0.09 * soft * Math.sin(K); r[2] = -g + t * Math.sin(K); return; }
    const sx = s > W ? 1 : -1, e = sx > 0 ? s - W : -s, lead = Math.max(F, K);
    const ca = clamp(Math.tan(Math.PI / 4 - lead / 2)), sa = Math.sqrt(1 - ca * ca);   // the gusset flap's own turn
    const side = (u, front, m) => {   // the corner that travels with the front (or back) flap: u from the corner, m its depth
      const A = front ? F : K, z = front ? 1 : -1;
      m[0] = sx * (W / 2 - sa * u); m[1] = -ca * u - (t - u) * Math.cos(A) - 0.025 * soft * Math.sin(A); m[2] = z * (g - u - (t - u) * Math.sin(A));
    };
    const near = Math.min(e, D - e);
    if (t <= near) { r[0] = sx * (W / 2 - sa * t); r[1] = -ca * t; r[2] = g - e; return; }
    if (near <= D - t) { side(near, e <= g, r); return; }
    side(D - t, true, r); side(D - t, false, q);
    const k = clamp((e - (D - t)) / Math.max(1e-3, 2 * t - D)); for (let i = 0; i < 3; i++) r[i] = mix(r[i], q[i], k);
  }

  function net() {
    ({ W, H, D } = state); g = D / 2; C = cuff(); B = ctx.baseFlap();
    pieces = []; total = 0;
    const add = (kind, nu, nv, at) => { pieces.push({ kind, nu, nv, at, from: total }); total += (nu + 1) * (nv + 1); };
    const walls = [[0, W, 24], [W, W + g, 4], [W + g, W + D, 4], [W + D, W + D + W, 24], [-g, 0, 4], [-D, -g, 4]];
    for (const [a, b, n] of walls) add('wall', n, 32, (u, v) => [mix(a, b, u), v * H]);
    add('wall', 2, 32, (u, v) => [mix(-D - G, -D, u), mix(mix(1.4, 0, u), H - C - 0.2 - mix(1.4, 0, u), v)]);   // glue flap, its corners cut back
    for (const [a, b, n] of walls) { add('top', n, 5, (u, v) => [mix(a, b, u), v < 0.1 ? 0 : v < 0.3 ? 0.03 : mix(0.03, C, (v - 0.2) / 0.8)]); pieces[pieces.length - 1].ends = [a, b]; }
    for (const [a, b] of [[0, W], [W + D, 2 * W + D]]) add('base', 24, 8, (u, v) => [mix(a, b, u), v < 0.5 ? mix(B, g, v * 2) : mix(g, 0, v * 2 - 1)]);   // rows as in the gusset flaps next to it
    for (const a of [W, -D]) {   // the gusset flap between its two diagonal creases: four pieces that meet at the crossing
      add('base', 8, 4, (u, v) => { const t = (1 - v) * g; return [a + mix(t, D - t, u), t]; });
      for (const far of [0, 1]) for (const [t0, t1] of [[0, g], [g, B]]) add('base', 3, 4, (u, v) => {
        const t = mix(t1, t0, v), n = Math.min(t, D - t), e = far ? 1 - u : u; return [a + (far ? D - e * n : e * n), t];
      });
      add('base', 4, 4, (u, v) => { const t = mix(B, g, v); return [a + mix(D - t, t, u), t]; });
    }
    const L = ctx.layout(), uv = new Float32Array(total * 2), uv1 = new Float32Array(total * 2), idx = [];
    for (const p of pieces) {
      p.pts = new Float32Array((p.nu + 1) * (p.nv + 1) * 2); p.dim = new Float32Array((p.nu + 1) * (p.nv + 1));
      const mid = p.at(0.5, 0.5)[0], [R, s0] = mid < 0 ? [L.left, -D] : mid < W ? [L.front, 0] : mid < W + D ? [L.right, W] : [L.back, W + D];
      for (let j = 0, k = 0; j <= p.nv; j++) for (let i = 0; i <= p.nu; i++, k++) {
        const [s, y] = p.at(i / p.nu, j / p.nv), n = (p.from + k) * 2;
        p.pts[k * 2] = s; p.pts[k * 2 + 1] = y; p.dim[k] = 0.45 + 0.55 * Math.pow(p.kind === 'wall' ? clamp(y / H) : 0, 0.7);
        const ax = R[0] + s - s0, ay = R[1] + (p.kind === 'wall' ? H - y : p.kind === 'top' ? -y : H + y);
        uv[n] = ax / L.AW; uv[n + 1] = 1 - ay / L.AH; uv1[n] = ax / PAPER_TILE; uv1[n + 1] = -ay / PAPER_TILE;
        if (i < p.nu && j < p.nv) { const a = p.from + k, c = a + p.nu + 1; idx.push(a, a + 1, c + 1, a, c + 1, c); }
      }
      if (p.from === 0) frontIdx = idx.length;
    }
    wallIdx = idx.length;
    skinGeo.dispose();
    skinGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(total * 3), 3).setUsage(THREE.DynamicDrawUsage));
    skinGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(total * 3), 3).setUsage(THREE.DynamicDrawUsage));
    skinGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(total * 3), 3).setUsage(THREE.DynamicDrawUsage)); done = {};
    skinGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); skinGeo.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2)); skinGeo.setIndex(idx);
    film.geometry.dispose(); film.geometry = new THREE.BufferGeometry();
    film.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(total * 3), 3).setUsage(THREE.DynamicDrawUsage)); film.geometry.setAttribute('normal', skinGeo.getAttribute('normal')); film.geometry.setIndex(idx);
    prints.forEach((pr, i) => {
      const p = pieces[i ? 3 : 0], n = (p.nu + 1) * (p.nv + 1), geo = new THREE.BufferGeometry(), pu = new Float32Array(n * 2), pi = [];
      for (let j = 0, k = 0; j <= p.nv; j++) for (let x = 0; x <= p.nu; x++, k++) {
        pu[k * 2] = x / p.nu; pu[k * 2 + 1] = j / p.nv;
        if (x < p.nu && j < p.nv) { const c = k + p.nu + 1; pi.push(k, k + 1, c + 1, k, c + 1, c); }
      }
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('uv', new THREE.BufferAttribute(pu, 2)); geo.setIndex(pi);
      pr.mesh.geometry.dispose(); pr.mesh.geometry = geo; pr.piece = p;
    });
    for (const m of [skin, lining, film, edge, cuts, folds, ...prints.map(p => p.mesh)]) m.frustumCulled = false;
    board.geometry.dispose(); board.geometry = new THREE.BoxGeometry((W - 0.6) * CM, 0.16 * CM, (D - 0.6) * CM);
    marks();
  }

  // The die: solid where the sheet is cut, dashed where it folds. Flat quads that lie on the sheet.
  function marks() {
    const keep = { ...pose }; Object.assign(pose, { top: 0, wrap: 0, base: 0 }); angles();
    const strip = (list, wd, dash) => {
      const pos = [], idx = [], a = [], b = [];
      const quad = (s0, y0, s1, y1) => {
        const l = Math.hypot(s1 - s0, y1 - y0) || 1, nx = -(y1 - y0) / l * wd / 2, ny = (s1 - s0) / l * wd / 2, n = pos.length / 3;
        for (const [s, y] of [[s0 + nx, y0 + ny], [s0 - nx, y0 - ny], [s1 - nx, y1 - ny], [s1 + nx, y1 + ny]]) { sheet(s, y, a); pos.push((a[0] + a[3] * 0.07) * CM, a[1] * CM, (a[2] + a[4] * 0.07) * CM); }
        idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
      };
      for (const [s0, y0, s1, y1] of list) {
        const len = Math.hypot(s1 - s0, y1 - y0), n = Math.max(1, Math.round(len / (dash ? 1.7 : 2)));
        for (let i = 0; i < n; i++) { const k0 = i / n, k1 = (i + (dash ? 0.62 : 1.02)) / n; quad(mix(s0, s1, k0), mix(y0, y1, k0), mix(s0, s1, k1), mix(y0, y1, k1)); }
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); b.length = 0;
      return geo;
    };
    const l = -D, r = 2 * W + D, up = H + C, dn = -B, cut = [
      [l, up, r, up], [r, up, r, dn], [r, dn, l, dn], [l, dn, l, 0], [l, 0, l - G, 1.4], [l - G, 1.4, l - G, H - C - 1.6], [l - G, H - C - 1.6, l, H - C - 0.2], [l, H - C - 0.2, l, up],
    ];
    if (hd().through) for (const c of [W / 2, W + D + W / 2]) for (const sx of [-1, 1]) for (const y of [H - holeDrop(), H + holeDrop()]) {
      const x = c + sx * handleSpan(), a = hd().round ? hd().r + 0.1 : ctx.handleW() / 2 + 0.12, b = hd().round ? a : 0.2;
      for (let i = 0; i < 12; i++) { const p = i / 12 * 2 * Math.PI, n = (i + 1) / 12 * 2 * Math.PI; cut.push([x + a * Math.cos(p), y + b * Math.sin(p), x + a * Math.cos(n), y + b * Math.sin(n)]); }
    }
    const fold = [[l, H, r, H], [l, 0, r, 0]];
    for (const s of [-g, 0, W, W + g, W + D]) fold.push([s, up, s, s === -g || s === W + g ? 0 : dn]);
    fold.push([l, H - C - 0.2, l, 0]);
    const ay = Math.min(g, H * 0.45);   // the last ones let the finished bag fold flat for delivery
    for (const a of [-D, W]) fold.push([a, 0, a + B, dn], [a + D, 0, a + D - B, dn], [a, 0, a + g, ay], [a + D, 0, a + g, ay], [a, ay, a + D, ay]);
    fold.push([W + D, ay, r, ay]);
    for (const [m, list, w, dash] of [[cuts, cut, 0.17, false], [folds, fold, 0.13, true]]) { m.geometry.dispose(); m.geometry = strip(list, w, dash); m.userData.n = m.geometry.index.count; }
    Object.assign(pose, keep); angles();
  }
  // any point of the net while it is flat
  function sheet(s, y, r) { if (y > H) turnIn(s, y - H, r); else if (y < 0) flap(s, -y, r); else wall(s, y, r); }

  function angles() {
    const w = pose.wrap;
    aR = 90 * ease(w, 0, 0.42); aL = 90 * ease(w, 0.08, 0.5); aG = 90 * ease(w, 0.2, 0.52); aB = 90 * ease(w, 0.36, 0.9);
    curl = 1 - ease(w, 0, 0.1); body = ease(w, 0.86, 1); bendB = 0.5 / W * Math.sin(Math.PI * clamp((w - 0.36) / 0.54));
    const open = pose.apart * (ctx.hasBoard() ? 0.72 : 0.5);   // in parts, the base opens to show how it is folded
    const b = pose.base * (1 - open); bf = 90 * ease(b, 0, 0.86); bb = 90 * ease(b, 0.1, 1);
  }

  // Smooth normals of one piece, from its own grid.
  function normals(p, A, N) {
    const w = p.nu + 1, f = p.from * 3, n = (p.nv + 1) * w * 3; N.fill(0, f, f + n);
    for (let j = 0; j < p.nv; j++) for (let i = 0; i < p.nu; i++) {
      const a = f + (j * w + i) * 3, b = a + 3, c = a + w * 3, d = c + 3;
      for (const [q0, q1, q2] of [[a, b, d], [a, d, c]]) {
        const ux = A[q1] - A[q0], uy = A[q1 + 1] - A[q0 + 1], uz = A[q1 + 2] - A[q0 + 2], vx = A[q2] - A[q0], vy = A[q2 + 1] - A[q0 + 1], vz = A[q2 + 2] - A[q0 + 2];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
        N[q0] += x; N[q0 + 1] += y; N[q0 + 2] += z; N[q1] += x; N[q1 + 1] += y; N[q1 + 2] += z; N[q2] += x; N[q2 + 1] += y; N[q2 + 2] += z;
      }
    }
    for (let k = f; k < f + n; k += 3) { const l = Math.hypot(N[k], N[k + 1], N[k + 2]) || 1; N[k] /= l; N[k + 1] /= l; N[k + 2] /= l; }
  }

  // ---------------- one pose ----------------
  let done = {};
  const live = { film: 1, gapF: 0, gapB: 0, gapFilm: 0 };
  let low = 0;
  function apply() {
    angles();
    const P = skinGeo.getAttribute('position'), A = P.array, col = skinGeo.getAttribute('color'), K = col.array, shade = ease(pose.wrap, 0.3, 1), NA = skinGeo.getAttribute('normal'), N = NA.array, x = pose.apart;
    // only the pieces that move are worked out again: walls, turned-in top and base each have their own state
    const sw = `${pose.wrap}|${pose.wide}`, now = { wall: sw, top: `${sw}|${pose.top}`, base: `${sw}|${pose.base > 0}|${bf}|${bb}` };
    for (const p of pieces) {
      if (done[p.kind] === now[p.kind]) continue;
      for (let k = 0, n = p.pts.length / 2; k < n; k++) {
        const s = p.pts[k * 2], y = p.pts[k * 2 + 1], v = (p.from + k) * 3;
        if (p.kind === 'wall') wall(s, y, o); else if (p.kind === 'top') turnIn(s + tuckIn(p.ends, s, y), y, o); else flap(s, y, o);
        A[v] = o[0] * CM; A[v + 1] = o[1] * CM; A[v + 2] = o[2] * CM;
        K[v] = K[v + 1] = K[v + 2] = p.kind === 'top' ? 1 : mix(1, p.dim[k], shade);   // the inside of the standing bag gets darker toward the bottom
      }
      normals(p, A, N); P.needsUpdate = col.needsUpdate = NA.needsUpdate = true;
    }
    done = now;
    const ct = Math.cos(pose.tilt * RAD) / CM, st = Math.sin(pose.tilt * RAD) / CM; low = Infinity;
    for (let v = 0; v < A.length; v += 3) { const y = A[v + 1] * ct - A[v + 2] * st; if (y < low) low = y; }

    // layers in front of the paper
    const art = state.paper === 'art';
    live.gapFilm = art ? pose.film * 7 + x * 0.27 * W : 0;
    live.gapF = (art ? 0.03 : 0.02) + pose.ink * (art ? 15 : 11) + x * (art ? 0.54 : 0.36) * W; live.gapB = 0.03 + pose.ink * (art ? 15 : 11);
    prints.forEach((pr, i) => {
      const at = pr.mesh.geometry.getAttribute('position'), an = pr.mesh.geometry.getAttribute('normal'), n0 = pr.piece.from * 3, gap = i ? live.gapB : live.gapF;
      plan(i ? W + D + W / 2 : W / 2, o); const nx = o[3] * gap * CM, nz = o[4] * gap * CM;
      for (let k = 0; k < at.array.length; k += 3) { at.array[k] = A[n0 + k] + nx; at.array[k + 1] = A[n0 + k + 1]; at.array[k + 2] = A[n0 + k + 2] + nz; }
      an.array.set(N.subarray(n0, n0 + an.array.length)); at.needsUpdate = an.needsUpdate = true;
      pr.mesh.visible = pr.any;
    });
    const showFilm = art && live.gapFilm > 0.05, whole = x < 0.01; film.visible = edge.visible = showFilm;
    if (showFilm) {
      const F = film.geometry.getAttribute('position').array, gap = live.gapFilm * CM;
      for (let k = 0; k < F.length; k += 3) { F[k] = A[k]; F[k + 1] = A[k + 1]; F[k + 2] = A[k + 2] + gap; }
      film.geometry.getAttribute('position').needsUpdate = true;
      film.geometry.setDrawRange(0, whole ? wallIdx : frontIdx);
      rim(whole ? [[-D, -B], [2 * W + D, -B], [2 * W + D, H + C], [-D, H + C]] : [[0, 0], [W, 0], [W, H], [0, H]], live.gapFilm);
      const near = ease(live.gapFilm, 0.05, 2.5); filmMat.opacity = live.film * near; edgeMat.opacity = 0.85 * near;
    }

    ctx.outerMat.bumpScale = ctx.relief() * pose.press; ctx.creaseK.value = (state.paper === 'art' ? 0.34 : 0.6) * pose.press;   // the creases show once they have been pressed in
    cuts.visible = folds.visible = pose.marksOn > 0.01 && pose.marks > 0;
    if (cuts.visible) {
      const part = (m, a, b) => m.geometry.setDrawRange(0, Math.round(m.userData.n / 6 * clamp((pose.marks - a) / (b - a))) * 6);
      part(cuts, 0, 0.6); part(folds, 0.35, 1); cutMat.opacity = foldMat.opacity = pose.marksOn;
    }

    // handles: threaded handles come in from the front and go through their holes; glued ones slide down inside
    const h = hd(), k = pose.strap, fall = 1 - ease(k, 0, 0.62), push = 1 - ease(k, 0.6, 0.92);
    straps.forEach((m, i) => {
      const sgn = i ? -1 : 1, out = h.through ? push * 9 + x * 0.3 * W : 0, up = fall * 2.2 * H + (h.through ? x * 0.2 * H : x * 0.42 * H);
      m.visible = k > 0; m.position.set(0, up * CM, sgn * out * CM);
      knots[i].children.forEach(c => c.scale.setScalar(Math.max(1e-3, ease(k, 0.9, 1)))); knots[i].visible = h.through && k > 0.9;
      const p = patches[i], late = 1 - ease(k, 0.55, 1); p.visible = !h.through && k > 0.5; p.position.set(0, (late * 1.6 * H + x * 0.2 * H) * CM, -sgn * x * 0.12 * D * CM);
    });
    board.visible = ctx.hasBoard() && pose.board > 0;
    board.position.set(0, (0.12 + (1 - ease(pose.board, 0, 1)) * 2.4 * H - x * (B * 0.8 + 6)) * CM, 0);
    if (board.visible) low = Math.min(low, board.position.y / CM - 0.1);

    bag.rotation.x = pose.tilt * RAD;
    bag.position.y = (pose.hover - low) * CM + 0.0004;
    bag.updateMatrixWorld(true);
    ctx.contact.material.opacity = 0.85 * ease(pose.base, 0.9, 1) * (1 - ease(pose.hover, 0, 1.6)) * (Math.abs(pose.tilt) < 0.5 ? 1 : 0);
    ctx.shadow(shadowParts());
  }
  const shadowParts = () => [skin, ...straps.filter(s => s.visible && s.position.y < H * CM), ...(board.visible && board.position.y < H * CM ? [board] : [])];

  // a thin bright rim around the film
  function rim(corners, gap) {
    const pos = [], idx = [], wd = 0.16, a = [];
    corners.forEach(([s0, y0], i) => {
      const [s1, y1] = corners[(i + 1) % 4], n = 24, inS = y0 === y1 ? 0 : Math.sign((corners[0][0] + corners[1][0]) / 2 - s0) * wd, inY = y0 === y1 ? Math.sign((corners[0][1] + corners[2][1]) / 2 - y0) * wd : 0, base = pos.length / 3;
      for (let j = 0; j <= n; j++) for (const e of [0, 1]) {
        const s = mix(s0, s1, j / n) + inS * e, y = mix(y0, y1, j / n) + inY * e;
        sheet(clamp(s, -D, 2 * W + D), y, a); pos.push((a[0] + a[3] * gap) * CM, a[1] * CM, (a[2] + a[4] * gap) * CM);
        if (j < n && e) { const b = base + j * 2; idx.push(b, b + 1, b + 3, b, b + 3, b + 2); }
      }
    });
    const ge = edge.geometry;
    if (ge.getAttribute('position')?.count * 3 === pos.length) { ge.getAttribute('position').array.set(pos); ge.getAttribute('position').needsUpdate = true; }
    else { edge.geometry.dispose(); edge.geometry = new THREE.BufferGeometry(); edge.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); edge.geometry.setIndex(idx); }
  }

  // ---------------- the story, by step (0–7) ----------------
  function poseAt(T) {
    Object.assign(pose, {
      film: 1 - ease(T, 0.1, 0.5), ink: 1 - ease(T, 0.32, 0.8),
      press: ease(T, 1.2, 1.6), marks: clamp((T - 1.02) / 0.55), marksOn: 1 - ease(T, 1.92, 2.05),
      top: ease(T, 2.04, 2.36), wrap: clamp((T - 2.34) / 0.56), base: clamp((T - 3.14) / 0.52),
      board: clamp((T - 4) / 0.34), strap: clamp((T - (ctx.hasBoard() ? 4.24 : 4.05)) / (ctx.hasBoard() ? 0.56 : 0.7)),
      wide: 1 - ease(T, 4.3, 4.62),
      apart: ease(T, 5.04, 5.5) * (1 - ease(T, 5.94, 6.3)),
      tilt: -34 * (1 - ease(T, 0.75, 1.05)) - 74 * (ease(T, 2.92, 3.14) - ease(T, 3.68, 3.95)),
      hover: (mix(9, 5, ease(T, 0.7, 1.1)) - 4.6 * (ease(T, 2.3, 2.5) - ease(T, 2.9, 3.14))) * (1 - ease(T, 3.72, 3.97)) + 3 * ease(T, 5.04, 5.4) * (1 - ease(T, 5.96, 6.3)),
    });
  }
  // The camera at a few moments: turn and height in degrees. Where it looks and how far it stands is measured from the bag.
  const SHOTS = [
    [0, 16, 24], [0.85, 7, 20], [1.15, 0, 5], [1.95, 0, 5], [2.3, 30, 24], [2.62, 34, 40], [2.95, 30, 20], [3.2, 26, 16], [3.62, 22, 16], [3.98, 30, 20],
    [4.3, 30, 30], [4.86, 26, 14], [5.04, 22, 12], [5.5, -40, 13], [5.94, -45, 13], [6.35, -30, 15],
  ];
  let shots = [];
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z), tmp = v3(0, 0, 0);
  function points() {
    const out = [], P = skinGeo.getAttribute('position');
    const push = (at, m, step) => { for (let i = 0; i < at.count; i += step) out.push(v3(0, 0, 0).fromBufferAttribute(at, i).applyMatrix4(m)); };
    push(P, skin.matrixWorld, 7);
    for (const pr of prints) if (pr.any) push(pr.mesh.geometry.getAttribute('position'), pr.mesh.matrixWorld, 11);
    for (const s of straps) if (s.visible && pose.strap === 1) push(s.geometry.getAttribute('position'), s.matrixWorld, 23);
    if (board.visible && pose.board === 1) push(board.geometry.getAttribute('position'), board.matrixWorld, 1);
    return out;
  }
  // The camera path in two halves. `outline`: how far the bag reaches at one moment, seen from one side; needs the bag folded
  // into that pose, so it is done once per bag. `aim`: the distance that fits it into the free part of the picture; quick, so
  // it can follow every change of size.
  function outline(az, el, spin) {
    const a = az * RAD, e = el * RAD, dir = v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), right = v3(Math.cos(a), 0, -Math.sin(a)), up = v3(0, 0, 0).crossVectors(dir, right);
    const pts = points(), n = pts.length * (spin ? 2 : 1), at = new Float32Array(n * 3); let k = 0;
    for (const p of pts) if (spin) {
      const r = Math.hypot(p.x, p.z), y = p.y * Math.cos(e);
      at[k++] = r; at[k++] = y + r * 0.2; at[k++] = r; at[k++] = -r; at[k++] = y - r * 0.2; at[k++] = r;
    } else { at[k++] = p.dot(right); at[k++] = p.dot(up); at[k++] = p.dot(dir); }
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < at.length; i += 3) { x0 = Math.min(x0, at[i]); x1 = Math.max(x1, at[i]); y0 = Math.min(y0, at[i + 1]); y1 = Math.max(y1, at[i + 1]); }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return { az, el, pts: at, cx, cy, at: spin ? v3(0, cy / Math.cos(e), 0) : right.multiplyScalar(cx).addScaledVector(up, cy) };
  }
  function aim(o, roomX = 1.08, roomY = 1.08) {
    const tan = Math.tan(camera.fov / 2 * RAD), ky = roomY / (tan * (1 - FRAME.t - FRAME.b)), kx = roomX / (tan * camera.aspect * (1 - FRAME.l - FRAME.r)), q = o.pts; let d = 0;
    for (let i = 0; i < q.length; i += 3) d = Math.max(d, q[i + 2] + Math.max(Math.abs(q[i] - o.cx) * kx, Math.abs(q[i + 1] - o.cy) * ky));
    return { az: o.az, el: o.el, d, at: o.at };
  }
  // with the labels on, the bag leaves room for them on both sides
  const rooms = () => { const w = stage.clientWidth * (1 - FRAME.l - FRAME.r); return labelsWide() ? [w / Math.max(w * 0.4, w - 430), 1.12] : [1.55, 1.12]; };
  let outlines = null;
  function* measure() {
    const keep = { ...pose }, list = [];
    try {
      for (const [T, az, el] of SHOTS) { poseAt(T); apply(); list.push({ T, o: outline(az, el, T >= LAST) }); yield; }
      outlines = list;
    } finally { Object.assign(pose, keep); apply(); }
  }
  function direct() {
    if (!outlines) for (const _ of measure());
    shots = outlines.map(({ T, o }) => ({ T, ...aim(o, ...(T > 5.1 && T < 6 ? rooms() : [])) }));
  }
  function shotAt(T) {
    let i = 0; while (i < shots.length - 2 && T > shots[i + 1].T) i++;
    const a = shots[i], b = shots[i + 1], k = ease(T, a.T, b.T);
    return { az: mix(a.az, b.az, k), el: mix(a.el, b.el, k), d: mix(a.d, b.d, k), at: tmp.copy(a.at).lerp(b.at, k).clone() };
  }
  function shoot(s) {
    const a = s.az * RAD, e = s.el * RAD;
    controls.target.copy(s.at); camera.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(s.d).add(s.at); camera.lookAt(s.at);
  }

  // ---------------- labels on the parts ----------------
  const box = document.createElement('div'); box.id = 'parts'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<svg></svg>'; stage.appendChild(box);
  const svg = box.firstChild, NS = 'http://www.w3.org/2000/svg';
  let chips = [], wasSmall = false;
  const labelsWide = () => stage.clientWidth * (1 - FRAME.l - FRAME.r) > 620;
  function label() {
    const t = TXT[ctx.lang()], P = ctx.name, h = hd(), art = state.paper === 'art', foil = ctx.hasFoil();
    const el = ctx.design.front[0], ex = el ? el.x - W / 2 : 0, ey = el ? H - el.y : H / 2;
    const parts = [
      { id: 'handle', b: P(h.name), s: h.through ? t.through : t.glued, at: () => [handleSpan() * 0.8, H + handleDrop() * 0.82, 0, straps[0]] },
      { id: 'top', b: t.top, s: t.top_s, at: () => [-W * 0.32, H - 0.4, panelZ(-W * 0.32, H, 1), skin] },
      el && { id: 'print', b: foil ? t.foil : t.ink, s: foil ? t.foil_s : t.ink_s, at: () => [ex + el.w * 0.3, ey, g + live.gapF, skin] },
      art && { id: 'film', b: P(ctx.finish().name), s: t.film_s, at: () => [W * 0.42, H * 0.2, g + live.gapFilm, skin] },
      { id: 'paper', b: P(ctx.paper().name), s: t.paper_s, at: () => [-W / 2 + 0.2, H * 0.42, 0, skin] },
      ctx.hasBoard() ? { id: 'base', b: t.board, s: t.board_s, at: () => [-W * 0.36, 0, D * 0.3, board] } : { id: 'base', b: t.base, s: t.base_s, at: () => [-W * 0.2, -B * 0.5, g - B * 0.2, skin] },
    ].filter(Boolean);
    box.querySelectorAll('.chip').forEach(c => c.remove()); svg.innerHTML = '';
    chips = parts.map(p => {
      const c = document.createElement('div'); c.className = 'chip'; c.dataset.part = p.id;
      const b = document.createElement('b'), s = document.createElement('small'); b.textContent = p.b; s.textContent = p.s; c.append(b, s); box.appendChild(c);
      const line = document.createElementNS(NS, 'polyline'), dot = document.createElementNS(NS, 'circle'); dot.setAttribute('r', 3.5); svg.append(line, dot);
      return { ...p, c, line, dot };
    });
  }
  function pin() {
    const k = ease(pose.apart, 0.72, 1); box.style.opacity = k; box.style.visibility = k > 0.01 ? 'visible' : 'hidden'; if (k <= 0.01) return;
    const w = stage.clientWidth, h = stage.clientHeight, x0 = FRAME.l * w, x1 = (1 - FRAME.r) * w, y0 = FRAME.t * h, y1 = (1 - FRAME.b) * h, wide = labelsWide();
    if (box.classList.toggle('small', !wide) !== wasSmall) { wasSmall = !wide; for (const c of chips) c.w = 0; }
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    for (const c of chips) {
      const [x, y, z, m] = c.at(); tmp.set(x * CM, y * CM, z * CM).applyMatrix4(m.matrixWorld).project(camera);
      c.x = (tmp.x + 1) / 2 * w; c.y = (1 - tmp.y) / 2 * h; if (!c.w) { c.w = c.c.offsetWidth; c.h = c.c.offsetHeight; }   // asking for sizes makes the browser lay out the page: once is enough
    }
    // three on each side, in the order they come from top to bottom, never on top of each other
    const byX = [...chips].sort((a, b) => a.x - b.x), half = Math.floor(byX.length / 2);
    [byX.slice(0, half), byX.slice(half)].forEach((side, right) => {
      side.sort((a, b) => a.y - b.y); const gap = wide ? 14 : 8; let floor = y0 + 6;
      side.forEach(c => { c.ty = Math.max(floor, c.y - c.h / 2); floor = c.ty + c.h + gap; });
      let ceil = y1 - 6; [...side].reverse().forEach(c => { c.ty = Math.min(c.ty, ceil - c.h); ceil = c.ty - gap; });
      for (const c of side) {
        const pad = wide ? Math.max(12, (x1 - x0) * 0.03) : 10, tx = right ? x1 - pad - c.w : x0 + pad, jx = right ? tx : tx + c.w, jy = c.ty + c.h / 2;
        c.c.style.transform = `translate(${tx.toFixed(1)}px, ${c.ty.toFixed(1)}px)`;
        const bend = right ? Math.max(c.x, jx - 22) : Math.min(c.x, jx + 22);
        c.line.setAttribute('points', `${jx.toFixed(1)},${jy.toFixed(1)} ${bend.toFixed(1)},${jy.toFixed(1)} ${c.x.toFixed(1)},${c.y.toFixed(1)}`);
        c.dot.setAttribute('cx', c.x.toFixed(1)); c.dot.setAttribute('cy', c.y.toFixed(1));
      }
    });
  }

  // ---------------- the print layer and the look ----------------
  function paint() {
    ({ W, H, D } = state);
    for (const pr of prints) {
      const items = ctx.design[pr.key], PX = ctx.printPx, PB = ctx.px(), w = Math.max(1, Math.round(W * PX)), h = Math.max(1, Math.round(H * PX)), hw = Math.ceil(w / 2), hh = Math.ceil(h / 2);
      pr.any = items.length > 0; if (!pr.any) continue;
      if (pr.c.map.width !== w || pr.c.map.height !== h) for (const x of Object.values(pr.tx)) x.dispose();
      pr.c.map.width = pr.c.mask.width = w; pr.c.map.height = pr.c.mask.height = h; pr.c.shine.width = hw; pr.c.shine.height = hh;
      const L = ctx.layout(), R = L[pr.key], m = pr.c.map.getContext('2d'), k = pr.c.mask.getContext('2d'), r = pr.c.shine.getContext('2d');
      m.drawImage(ctx.basePaper, R[0] * PB, R[1] * PB, W * PB, H * PB, 0, 0, w, h); for (let i = 0; i < 3; i++) ctx.drawSide(m, PX, 0, 0, items);   // three times: solid ink right up to its edge, the mask does the softening
      k.fillStyle = '#000'; k.fillRect(0, 0, w, h); ctx.drawSide(k, PX, 0, 0, items, () => '#fff'); if (state.paper !== 'art') ctx.soak(k, PX, w, h);
      r.fillStyle = ctx.shine(null); r.fillRect(0, 0, hw, hh); ctx.drawSide(r, PX / 2, 0, 0, items, ctx.shine);
      for (const x of Object.values(pr.tx)) x.needsUpdate = true;
    }
  }
  function look() {
    const o2 = ctx.outerMat;
    for (const pr of prints) { pr.mat.clearcoat = o2.clearcoat; pr.mat.clearcoatRoughness = o2.clearcoatRoughness; pr.mat.sheen = o2.sheen; pr.mat.sheenColor.copy(o2.sheenColor); pr.mat.sheenRoughness = 0.5; }
    const F = state.finish, dark = ctx.isDark();
    live.film = F === 'gloss' ? 0.07 : 0.09; filmMat.roughness = F === 'gloss' ? 0.06 : 0.42; filmMat.clearcoat = F === 'gloss' ? 1 : 0;
    foldMat.color.set(dark ? '#ffffff' : '#131315'); cutMat.color.set(ctx.cutColour());
  }

  // ---------------- in use ----------------
  let on = false, wantT = 0, T = 0, held = false, mode = 'story', wantX = 0, dirtyShots = true;
  function dress() {   // the handles without their knots, which appear once the handle is through
    straps.forEach((s, i) => {
      const { loop, knots: ends } = ctx.handleParts(i === 0 ? 1 : -1); s.geometry.dispose(); s.geometry = loop;
      knots[i].children.slice().forEach(c => { c.geometry.dispose(); knots[i].remove(c); });
      for (const e of ends) { const m = new THREE.Mesh(e.geometry, s.material); m.position.copy(e.at); m.castShadow = true; knots[i].add(m); }
    });
  }
  const api = {
    get on() { return on; }, get T() { return T; }, get mode() { return mode; }, get closed() { return mode === 'parts' && wantX === 0 && this.x === 0; }, pose,
    /** The bag, its size or its handle changed. */
    rebuild() { if (!on) return; net(); dress(); apply(); label(); outlines = null; dirtyShots = true; },
    /** Works out the camera path ahead of time, one moment per step. */
    *prepare() { if (on && mode === 'story' && !outlines) yield* measure(); },
    paint() { if (on) { paint(); } }, look() { if (on) { look(); knots.forEach((k, i) => k.children.forEach(m => { m.material = straps[i].material; })); } },
    relabel() { if (on) label(); },
    enter(as) { on = true; mode = as; root.visible = true; if (as === 'parts') { Object.assign(pose, { press: 1, wide: 0, ink: 0, film: 0, marks: 0, marksOn: 0, top: 1, wrap: 1, base: 1, board: 1, strap: 1, apart: 0, tilt: 0, hover: 0 }); wantX = 1; this.x = 0; } else poseAt(T); },
    leave() {
      on = false; root.visible = false; box.style.visibility = 'hidden';
      for (const m of [...straps, ...patches]) m.position.set(0, 0, 0);
      knots.forEach(k => { k.children.slice().forEach(c => { c.geometry.dispose(); k.remove(c); }); });
      bag.rotation.x = 0; bag.position.y = 0.0004; ctx.contact.material.opacity = 0.85; straps.forEach(s => { s.visible = true; });
    },
    /** Free part of the frame (fractions from each side). */
    /** The part of the picture to stay inside; false when it is the same as before. */
    frame(f) { if (Object.keys(f).every(k => Math.abs(f[k] - FRAME[k]) < 1e-3)) return false; Object.assign(FRAME, f); dirtyShots = true; return true; },
    offset(w, h) { return [-(FRAME.l - FRAME.r) / 2 * w, -(FRAME.t - FRAME.b) / 2 * h]; },
    /** Where the story should be, 0–7; `now` skips the glide. */
    seek(t, now) { wantT = clamp(t, 0, 7); if (now) T = wantT + 1e-6; if (now || Math.abs(wantT - T) > 1e-4) held = false; dirtyShots = dirtyShots || !shots.length; if (now) { poseAt(T); this.fresh = true; } },
    parts(open) { wantX = open ? 1 : 0; }, get goal() { return wantX; },
    hold() { held = true; },
    resized() { dirtyShots = true; for (const c of chips) c.w = 0; },
    view() { const x = pose.apart; pose.apart = 1; pose.hover = 3; apply(); const s = aim(outline(-42, 13, false), ...rooms()); pose.apart = x; pose.hover = 3 * x; apply(); return s; },
    /** Moves on by dt seconds; true while something on screen changes. */
    step(dt) {
      if (!on) return false;
      if (mode === 'parts') {
        if (Math.abs(wantX - this.x) < 1e-4) return false;
        const v = dt / 0.9; this.x = wantX > this.x ? Math.min(wantX, this.x + v) : Math.max(wantX, this.x - v);
        pose.apart = ease(this.x, 0, 1); pose.hover = 3 * pose.apart; apply(); return true;
      }
      let changed = false;
      if (dirtyShots) { dirtyShots = false; direct(); changed = true; }
      const was = T; T += (wantT - T) * (1 - Math.exp(-dt / 0.14)); if (Math.abs(wantT - T) < 4e-4) T = wantT;
      if (T !== was || this.fresh || changed) { this.fresh = false; poseAt(T); apply(); changed = true; }
      if (T < LAST && !held) {   // the story holds the camera until the bag is finished
        const s = shotAt(T), c = this.cam; this.gliding = false;
        if (c) {   // it follows a little behind, and stops for good once the rest cannot be seen
          const turn = ((s.az - c.az) % 360 + 540) % 360 - 180, k = 1 - Math.exp(-dt / 0.12);
          if (Math.abs(turn) > 0.06 || Math.abs(s.el - c.el) > 0.06 || Math.abs(s.d - c.d) > 1e-3 || s.at.distanceTo(c.at) > 6e-4) {
            this.gliding = true; s.az = c.az + turn * k; s.el = mix(c.el, s.el, k); s.d = mix(c.d, s.d, k); s.at.lerpVectors(c.at, s.at, k);
          }
        }
        this.cam = s; shoot(s);
      } else {   // the visitor (or the slow turn) moves it: remember where it is, so the story can pick it up from there
        this.gliding = false;
        const d = camera.position.clone().sub(controls.target), l = d.length();
        this.cam = { az: Math.atan2(d.x, d.z) / RAD, el: Math.asin(d.y / l) / RAD, d: l, at: controls.target.clone() };
        if (T >= LAST && !held) { const s = shots[shots.length - 1], k = 1 - Math.exp(-dt / 0.3); if (Math.abs(s.d - l) > 1e-3 || s.at.distanceTo(controls.target) > 1e-3) { controls.target.lerp(s.at, k); camera.position.copy(controls.target).add(d.multiplyScalar(mix(l, s.d, k) / l)); changed = true; } }
      }
      return changed || this.gliding;
    },
    /** After the camera has moved: the labels follow. */
    pin() { if (on) pin(); }, free: () => mode === 'parts' || T >= LAST,
    x: 0, cam: null, fresh: false, gliding: false,
  };
  return api;
}
