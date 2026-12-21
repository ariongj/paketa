import type { Db, MediaItem } from '@/lib/types';
import { CATEGORIES, buildProducts } from './catalog';
import { DEFAULT_SETTINGS, PROJECTS, buildCoupons, buildHome, buildPages, buildPosts } from './content';
import { generateInquiries, generateOrders } from './demo';
import {
  ARCHIVED_PRODUCT, SEGMENTS, SERVICES, STAFF, buildAudit, buildBookings, buildCollections, buildContentModels, buildDiscounts,
  buildDrafts, buildHomeHistory, buildMenus, buildMovements, buildOffers, buildPlacements, buildPurchaseOrders, buildQuotes,
  buildReturns, countDiscountUses, enrichInquiries, enrichProducts,
} from './cms';

/** Bump to force every browser to reload fresh demo data (storage key: see STORAGE_PREFIX in src/brand.ts). */
export const DB_VERSION = 2;

/**
 * Every bundled image (public/images, without the -sm variants), exposed in the CMS media library:
 * [path, width, height, bytes].
 */
const IMAGES: [string, number, number, number][] = [
  ['banner/etiketa.webp', 1200, 600, 21898],
  ['banner/festat.webp', 1200, 600, 26032],
  ['banner/kuti-produktesh.webp', 1200, 600, 21692],
  ['banner/kuti-ushqimore.webp', 1200, 600, 23578],
  ['banner/shrink.webp', 1200, 600, 18292],
  ['c/etiketa.webp', 1200, 1200, 44812],
  ['c/finishing.webp', 1200, 1200, 24688],
  ['c/kuti-produktesh.webp', 1200, 1200, 51878],
  ['c/kuti-ushqimore.webp', 1200, 1200, 54764],
  ['c/materiale-promovuese.webp', 1200, 1200, 35002],
  ['c/qese-letre.webp', 1200, 1200, 35202],
  ['misc/production.webp', 1080, 1920, 62426],
  ['misc/range.webp', 1600, 800, 66538],
  ['og.jpg', 1200, 630, 82598],
];

/** Product photos are 1200 × 1200 WebP — bytes per file. */
const PRODUCT_BYTES: Record<string, number> = {
  'blloqe-shenimesh': 27126, 'dosje-prezantimi': 20840, 'etiketa-detergjent': 22132, 'etiketa-detergjent-2': 30052, 'etiketa-kozmetike': 16150,
  'etiketa-letra-te-lagura': 20432, 'etiketa-letra-te-lagura-2': 24854, 'etiketa-transparente': 26850, 'etiketa-ushqimore-rrotull': 33558,
  'etiketa-ushqimore-rrotull-2': 33426, 'etiketa-ushqimore-rrotull-3': 32100, 'etiketa-vaj-ulliri': 26456, 'etiketa-vaj-ulliri-2': 25464,
  'etiketa-vere': 25856, fletepalosje: 26978, 'folje-uv': 14976, 'hot-foil': 35724, kartevizita: 42462, katalog: 29496, 'kuti-caji': 33984,
  'kuti-cokollate': 49018, 'kuti-dhurate-gable': 47390, 'kuti-dhurate-mailer': 36698, 'kuti-dhurate-mailer-2': 28740, 'kuti-embelsirash': 31322,
  'kuti-embelsirash-2': 33480, 'kuti-farmaceutike': 44270, 'kuti-hot-dog': 28474, 'kuti-katrore-embelsira': 40776, 'kuti-kozmetike': 17722,
  'kuti-lodrash': 28400, 'kuti-mailer-premium': 36246, 'kuti-makarona': 24886, 'kuti-menu-familjare': 32240, 'kuti-menu-femije': 31194,
  'kuti-pice': 55368, 'kuti-sanduici': 35374, 'kuti-sushi': 40672, 'kuti-takeaway-doreze': 35144, 'kuti-torte-doreze': 24476,
  'mbajtese-donuti': 30008, 'mbajtese-gotash': 35290, 'mbajtese-patatesh': 38168, 'mostra-finishing': 32696, 'mostra-finishing-2': 13890,
  'mostra-finishing-3': 18366, 'qese-blerjesh': 24232, 'qese-kraft': 29172, 'qese-luksoze': 22948, 'qese-ngjyre-plote': 18276,
  'qese-pastel': 25636, 'qese-premium-litar': 21220, reliev: 12086, 'shrink-sleeve': 31950, 'tabaka-doreze': 37494,
};

const FOLDER: Record<string, string> = { p: 'Produktet', c: 'Kategoritë', banner: 'Banera', misc: 'Fabrika' };

const ALT: Record<string, string> = {
  'misc/production': 'Fletë të printuara me mostra ngjyrash',
  'misc/range': 'Kuti, qese dhe etiketa nga katalogu',
  og: 'Kuti, qese dhe etiketa me porosi',
};

function buildMedia(productImages: string[], now: Date): MediaItem[] {
  const fixed = IMAGES.map(([path, width, height, size]) => ({ url: `/images/${path}`, width, height, size }));
  const products = productImages.map((url) => ({ url, width: 1200, height: 1200, size: PRODUCT_BYTES[url.split('/').pop()!.replace(/\.webp$/, '')] }));
  const seen = new Set<string>();
  const unique = [...fixed, ...products].filter((m) => (seen.has(m.url) ? false : (seen.add(m.url), true)));
  return unique.map((m, i) => {
    const rel = m.url.replace(/^\/images\//, '');
    const seg = rel.includes('/') ? rel.split('/')[0] : '';
    const file = rel.split('/').pop()!;
    const base = rel.replace(/\.(webp|png|jpe?g)$/, '');
    const pretty = file.replace(/\.(webp|png|jpe?g)$/, '').replace(/-\d$/, '').replace(/-/g, ' ');
    return {
      id: `m_${i + 1}`,
      url: m.url,
      name: file,
      alt: ALT[base] ?? pretty,
      folder: FOLDER[seg] ?? 'Marka',
      uploaded: false,
      createdAt: new Date(now.getTime() - (unique.length - i) * 3600000).toISOString(),
      width: m.width,
      height: m.height,
      ...(m.size ? { size: m.size } : {}),
    };
  });
}

export function createSeed(now = new Date()): Db {
  const catalog = enrichProducts(buildProducts(now), now);
  const settings = structuredClone(DEFAULT_SETTINGS);
  const collections = buildCollections(now);
  const home = buildHome(now);

  // Orders go through the real discount engine (with each order's date), then uses are recounted.
  const generated = generateOrders(catalog, settings, buildDiscounts(now), collections, now);
  const { returns, orders } = buildReturns(now, generated);
  const discounts = countDiscountUses(buildDiscounts(now), orders);
  // keep the settings threshold in sync with the automatic free-delivery rule
  const freeShipping = discounts.find((d) => d.kind === 'shipping' && d.method === 'auto' && d.minimum.type === 'amount');
  if (freeShipping) settings.freeShippingThreshold = freeShipping.minimum.value;

  // The replaced square pizza box: archived after it had sales (orders keep their copy of it).
  const products = catalog.map((p) => (p.id === ARCHIVED_PRODUCT ? { ...p, status: 'archived' as const, featured: false } : p));

  const { bookings, inquiries } = buildBookings(now, enrichInquiries(now, generateInquiries(now)));

  return {
    version: DB_VERSION,
    settings,
    categories: structuredClone(CATEGORIES),
    products,
    orders,
    inquiries,
    coupons: buildCoupons(now),
    pages: buildPages(now),
    posts: buildPosts(now),
    projects: structuredClone(PROJECTS),
    media: buildMedia(products.flatMap((p) => p.images), now),
    home,
    seededAt: now.toISOString(),

    collections,
    discounts,
    offers: buildOffers(now, discounts, orders),
    placements: buildPlacements(),
    staff: structuredClone(STAFF),
    services: structuredClone(SERVICES),
    bookings,
    segments: structuredClone(SEGMENTS),
    movements: buildMovements(now, orders, returns),
    purchaseOrders: buildPurchaseOrders(now),
    drafts: buildDrafts(now, products),
    returns,
    quotes: buildQuotes(now, orders),
    menus: buildMenus(),
    contentModels: buildContentModels(PROJECTS, home, settings.locations.length),
    audit: buildAudit(now, orders),
    homeDraft: null,
    homeHistory: buildHomeHistory(now, home),
  };
}
