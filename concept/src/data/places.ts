/** Where each pack stands in the pictures of the settings, in percent of the picture. Written by tools/images/publish.py. */
export interface PlaceSpot {
  product: string;
  x: number;
  y: number;
}

export const PLACES: Record<string, PlaceSpot[]> = {
  '/images/vend/ushqim.webp': [
    { product: 'p-qese-kraft', x: 13.77, y: 53.45 },
    { product: 'p-kuti-pice', x: 44.62, y: 63.81 },
    { product: 'p-kuti-takeaway', x: 22.02, y: 67.12 },
    { product: 'p-mbajtese-patatesh', x: 40.07, y: 78.1 },
    { product: 'p-mbajtese-gotash', x: 67.69, y: 50.17 },
    { product: 'p-kuti-embelsirash', x: 85.54, y: 76.56 },
    { product: 'p-mbajtese-donuti', x: 61.35, y: 80.64 },
  ],
  '/images/vend/raft.webp': [
    { product: 'p-qese-blerjesh', x: 18.98, y: 64.66 },
    { product: 'p-kuti-lodrash', x: 54.32, y: 74.71 },
    { product: 'p-kuti-mailer', x: 85.85, y: 89.38 },
    { product: 'p-kuti-cokollate', x: 43.74, y: 92.91 },
    { product: 'p-kuti-caji', x: 21.03, y: 26.09 },
    { product: 'p-etiketa-ushqimore', x: 47.15, y: 27.49 },
    { product: 'p-shrink-sleeve', x: 68.3, y: 21.89 },
    { product: 'p-etiketa-vaj', x: 82.15, y: 20.16 },
  ],
  '/images/vend/banjo.webp': [
    { product: 'p-kuti-kozmetike', x: 36.37, y: 65.39 },
    { product: 'p-etiketa-kozmetike', x: 54.65, y: 64.73 },
    { product: 'p-etiketa-transparente', x: 71.67, y: 66.89 },
    { product: 'p-qese-luksoze', x: 88.72, y: 47.69 },
    { product: 'p-kuti-dhurate', x: 15.9, y: 82.4 },
  ],
  '/images/vend/lavanderi.webp': [
    { product: 'p-etiketa-detergjent', x: 37.42, y: 63.74 },
    { product: 'p-etiketa-letra-lagura', x: 66.5, y: 78.82 },
    { product: 'p-etiketa-kozmetike', x: 70.71, y: 63.52 },
    { product: 'p-kuti-mailer', x: 90.01, y: 68.8 },
  ],
  '/images/vend/tavoline.webp': [
    { product: 'p-katalog', x: 56.32, y: 67.91 },
    { product: 'p-dosje', x: 81.87, y: 64.26 },
    { product: 'p-blloqe', x: 19.96, y: 92.45 },
    { product: 'p-kartevizita', x: 61.5, y: 82.95 },
    { product: 'p-fletepalosje', x: 41.84, y: 19.3 },
  ],
};
