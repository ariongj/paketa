import type { BrandLogo } from '@/brand';

/** Longest side of the stored logo, px: sharp in the header and on the 3D bag, small enough for the browser storage. */
const MAX = 900;

function load(url: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error('not an image'));
    i.src = url;
  });
}

/**
 * Turn whatever the client sends (PNG, SVG, or a JPG on a white page) into a clean logo: a plain background becomes
 * transparent, empty margins are cropped, and the result is a PNG data URL.
 */
export async function readLogo(file: File): Promise<BrandLogo> {
  const url = URL.createObjectURL(file);
  try {
    const img = await load(url);
    // an SVG without width/height reports 0: draw it large
    const w0 = img.naturalWidth || 800;
    const h0 = img.naturalHeight || 800;
    const k = file.type === 'image/svg+xml' ? MAX / Math.max(w0, h0) : Math.min(1, (MAX * 1.6) / Math.max(w0, h0));
    const w = Math.max(1, Math.round(w0 * k));
    const h = Math.max(1, Math.round(h0 * k));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true })!;
    x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h);
    const px = d.data;

    // opaque picture with the same colour in all four corners → that colour is the background
    const at = (cx: number, cy: number) => [0, 1, 2, 3].map((n) => px[(cy * w + cx) * 4 + n]);
    const corners = [at(0, 0), at(w - 1, 0), at(0, h - 1), at(w - 1, h - 1)];
    const bg = corners[0];
    const far = (a: number[], b: number[]) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
    if (corners.every((p) => p[3] > 250 && far(p, bg) < 14)) {
      for (let i = 0; i < px.length; i += 4) {
        const dist = Math.max(Math.abs(px[i] - bg[0]), Math.abs(px[i + 1] - bg[1]), Math.abs(px[i + 2] - bg[2]));
        const a = Math.min(1, Math.max(0, (dist - 10) / 46));
        // take the background's share out of half-covered edge pixels, so no pale fringe is left on dark
        if (a > 0 && a < 1) for (let n = 0; n < 3; n++) px[i + n] = Math.min(255, Math.max(0, (px[i + n] - bg[n] * (1 - a)) / a));
        px[i + 3] = Math.round(a * 255);
      }
      x.putImageData(d, 0, 0);
    }

    let [x0, y0, x1, y1] = [w, h, -1, -1];
    for (let y = 0; y < h; y++)
      for (let q = 0; q < w; q++)
        if (px[(y * w + q) * 4 + 3] > 12) {
          if (q < x0) x0 = q;
          if (q > x1) x1 = q;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    if (x1 < 0) throw new Error('empty image');
    const cw = x1 - x0 + 1;
    const ch = y1 - y0 + 1;
    const s = Math.min(1, MAX / Math.max(cw, ch));
    const o = document.createElement('canvas');
    o.width = Math.max(1, Math.round(cw * s));
    o.height = Math.max(1, Math.round(ch * s));
    const ox = o.getContext('2d')!;
    ox.imageSmoothingQuality = 'high';
    ox.drawImage(c, x0, y0, cw, ch, 0, 0, o.width, o.height);
    return { light: o.toDataURL('image/png'), ratio: Math.round((cw / ch) * 1000) / 1000 };
  } finally {
    URL.revokeObjectURL(url);
  }
}
