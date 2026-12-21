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
  ['banner/etiketa.webp', 360, 180, 4186],
  ['banner/kuti-produktesh.webp', 360, 180, 4312],
  ['banner/kuti-ushqimore.webp', 360, 180, 5210],
  ['banner/shrink.webp', 360, 180, 3822],
  ['c/etiketa.webp', 360, 360, 9030],
  ['c/finishing.webp', 360, 360, 5710],
  ['c/kuti-produktesh.webp', 360, 360, 10684],
  ['c/kuti-ushqimore.webp', 360, 360, 11374],
  ['c/materiale-promovuese.webp', 360, 360, 7654],
  ['c/qese-letre.webp', 360, 360, 7574],
  ['misc/production.webp', 324, 576, 15190],
  ['misc/range.webp', 480, 240, 14248],
  ['og.jpg', 360, 189, 13439],
];

/** Product photos are 1200 × 1200 WebP — bytes per file. */
const PRODUCT_BYTES: Record<string, number> = {
  'blloqe-shenimesh': 6004, 'dosje-prezantimi': 4134, 'etiketa-detergjent': 4892, 'etiketa-detergjent-2': 6028, 'etiketa-kozmetike': 3434,
  'etiketa-letra-te-lagura': 3936, 'etiketa-letra-te-lagura-2': 5274, 'etiketa-transparente': 4456, 'etiketa-ushqimore-rrotull': 7222,
  'etiketa-ushqimore-rrotull-2': 6324, 'etiketa-ushqimore-rrotull-3': 6290, 'etiketa-vaj-ulliri': 5518, 'etiketa-vaj-ulliri-2': 4868,
  'etiketa-vere': 5438, fletepalosje: 5838, 'folje-uv': 3596, 'hot-foil': 8386, kartevizita: 5986, katalog: 6044, 'kuti-caji': 8050,
  'kuti-cokollate': 9982, 'kuti-dhurate-gable': 10792, 'kuti-dhurate-mailer': 7864, 'kuti-dhurate-mailer-2': 6112, 'kuti-embelsirash': 6378,
  'kuti-embelsirash-2': 6302, 'kuti-farmaceutike': 7492, 'kuti-hot-dog': 6374, 'kuti-katrore-embelsira': 8864, 'kuti-kozmetike': 4278,
  'kuti-lodrash': 7152, 'kuti-mailer-premium': 7740, 'kuti-makarona': 5138, 'kuti-menu-familjare': 7892, 'kuti-menu-femije': 7142,
  'kuti-pice': 11660, 'kuti-sanduici': 6808, 'kuti-sushi': 7836, 'kuti-takeaway-doreze': 8420, 'kuti-torte-doreze': 5540, 'mbajtese-donuti': 6784,
  'mbajtese-gotash': 6210, 'mbajtese-patatesh': 7732, 'mostra-finishing': 7564, 'mostra-finishing-2': 3056, 'mostra-finishing-3': 4660,
  'qese-blerjesh': 5606, 'qese-kraft': 4626, 'qese-luksoze': 4742, 'qese-ngjyre-plote': 4052, 'qese-pastel': 6476, 'qese-premium-litar': 4932,
  reliev: 2620, 'shrink-sleeve': 7174, 'tabaka-doreze': 8496,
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
