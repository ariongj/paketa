import type { Product } from '@/lib/types';
import { defineDict } from '@/i18n';
import { defaultOptions } from '@/lib/pricing';

/** Storefront route of the 3D bag studio. */
export const STUDIO_PATH = '/studio-3d';
/** Products the studio can design: everything in the paper-bag category. */
export const BAG_CATEGORY = 'cat-qese-letre';

/** What the studio page (studio.html) reports through postMessage — see getConfig() in src/studio/studio.js. */
export interface StudioConfig {
  paper: 'art' | 'kraft-brown' | 'kraft-white';
  size: 'S' | 'M' | 'L' | 'XL';
  width: number;
  depth: number;
  height: number;
  /** Paper / flood colour (hex) */
  colour: string;
  /** Lamination — art paper only */
  finish: 'matte' | 'gloss' | 'softtouch' | null;
  handle: 'rope' | 'twisted' | 'flat' | 'ribbon';
  handleColour: string;
  /** All-over print: none, chevron, dots, stripes, top or bottom colour block */
  motif: string;
  /** Catalogue product id the chosen example stands for, if any */
  product: string | null;
  /** The design uses hot-foil ink */
  foil: boolean;
  /** The bag has a board base (some catalogue bags do) */
  board: boolean;
  items: { front: number; back: number };
  /** Plain-text description of the design for prepress */
  spec: string;
}

/** Functions the studio page exposes on its window (same origin). */
export interface StudioApi {
  getConfig: () => StudioConfig;
  /** Square JPEG data URL of the bag as designed */
  snapshot: (size?: number) => string;
  setLang: (lang: 'sq' | 'en') => void;
  /** Show one of the studio's examples by id */
  loadSample: (id: string) => void;
  /** Pause / resume drawing (the homepage pauses the bag while it is off screen) */
  setActive: (on: boolean) => void;
  /** ?story=1 only: how far the making of the bag is, 0 (printed sheet) to 7 (finished bag); `now` jumps there */
  setStory: (at: number, now?: boolean) => void;
  /** The part of the picture kept free for the bag, as fractions from each side */
  setFrame: (free: { l: number; t: number; r: number; b: number }) => void;
}

export const studioApi = (frame: HTMLIFrameElement | null): StudioApi | undefined =>
  (frame?.contentWindow as (Window & { bagStudio?: StudioApi }) | null | undefined)?.bagStudio;

export const isBag = (p: Product) => p.categoryId === BAG_CATEGORY && !p.quoteOnly && p.status === 'active';

const has = (p: Product, optionId: string, valueId: string) => p.options.some((o) => o.id === optionId && o.values.some((v) => v.id === valueId));
const hasOption = (p: Product, optionId: string) => p.options.some((o) => o.id === optionId);

/**
 * The catalogue product a studio design is ordered as, with its options set to match the design.
 * Kraft designs go to the kraft bag, the XL size to the large shopping bag (the one bag without a size option)
 * and everything else to the premium rope-handle bag. Products come from the CMS, so the match is made on what
 * each product actually offers; `null` means no active product fits and the design goes to a quote.
 */
export function matchProduct(cfg: StudioConfig, products: Product[]): { product: Product; options: Record<string, string> } | null {
  const size = cfg.size.toLowerCase();
  const kraft = cfg.paper !== 'art';
  const preferred = kraft ? 'p-qese-kraft' : cfg.size === 'XL' ? 'p-qese-blerjesh' : 'p-qese-premium';
  let best: { product: Product; score: number } | null = null;
  for (const p of products) {
    if (!isBag(p)) continue;
    // paper and size must fit; handle and finish only rank the candidates
    if (kraft ? !has(p, 'paper', cfg.paper) : hasOption(p, 'paper') && !has(p, 'paper', 'art')) continue;
    if (cfg.size === 'XL' ? hasOption(p, 'size') : !has(p, 'size', size)) continue;
    // an example taken from the catalogue is ordered as that product for as long as it still fits
    let score = p.id === cfg.product ? 6 : p.id === preferred ? 3 : 0;
    if (has(p, 'handle', cfg.handle)) score += 2;
    if (cfg.finish && has(p, 'finish', cfg.finish)) score += 1;
    if (cfg.foil && has(p, 'finish', 'foil')) score += 1;
    if (!best || score > best.score) best = { product: p, score };
  }
  if (!best) return null;
  const product = best.product;
  const options = defaultOptions(product);
  const set = (id: string, v: string) => {
    if (has(product, id, v)) options[id] = v;
  };
  set('size', size);
  set('paper', cfg.paper);
  set('handle', cfg.handle);
  if (cfg.finish) {
    set('finish', cfg.finish);
    // the catalogue sells foil as "matte + gold foil"; a gloss bag keeps its gloss and the foil goes in the prepress note
    if (cfg.foil && cfg.finish !== 'gloss') set('finish', 'foil');
  }
  return { product, options };
}

/** Link that opens the studio on this bag with the options chosen on its product page. */
export function studioHref(p: Product, options: Record<string, string>): string {
  const q = new URLSearchParams();
  q.set('paper', options.paper ?? 'art');
  // the large shopping bag has one fixed size, which the studio calls XL
  q.set('size', options.size ? options.size.toUpperCase() : hasOption(p, 'size') ? 'M' : 'XL');
  if (options.handle) q.set('handle', options.handle);
  if (options.finish && ['matte', 'gloss', 'softtouch'].includes(options.finish)) q.set('finish', options.finish);
  return `${STUDIO_PATH}?${q.toString()}`;
}

export const SD = defineDict({
  sq: {
    nav: 'Studio 3D',
    new: 'E re',
    title: 'Dizajnoni qesen tuaj në 3D',
    sub: 'Zgjidhni letrën, madhësinë dhe dorezën, shtoni logon, tekstin ose një kod QR në të dyja anët dhe shiheni qesen ashtu siç do të dalë nga shtypi.',
    loading: 'Po hapet studioja 3D…',
    frameTitle: 'Studio 3D — dizajnoni qesen',
    orderedAs: 'Porositet si',
    qty: 'Sasia',
    perPiece: '/ copë',
    pieces: 'copë',
    total: 'Gjithsej',
    add: 'Shto në shportë',
    quote: 'Kërko ofertë',
    quoteOnly: 'Ky kombinim bëhet me ofertë. Na dërgoni kërkesën dhe ju përgjigjemi brenda 24 orësh.',
    proofNote: 'Dizajni ruhet me porosinë. Para shtypit ju dërgojmë provën për aprovim brenda 24 orësh.',
    notReady: 'Studioja ende po hapet — provoni përsëri pas pak.',
    fileName: 'dizajn-3d-qese',
    step1: 'Zgjidhni qesen',
    step1Text: 'Kraft ose art letër, katër madhësi dhe katër lloje dorezash — litar, letër e përdredhur, letër e sheshtë ose shirit saten.',
    step2: 'Shtoni dizajnin',
    step2Text: 'Logo, tekst dhe kod QR në të dyja anët, në çdo ngjyrë — edhe me folje ari ose argjendi.',
    step3: 'Porositni',
    step3Text: 'Çmimi llogaritet menjëherë sipas sasisë. Dizajni shkon te prepress-i dhe prova ju vjen brenda 24 orësh.',
    showSecond: 'Shiko qeset e letrës',
    showPick: 'Shembuj të gatshëm',
    fromPrice: 'nga',
    mkEyebrow: 'Nga fleta te qesja',
    mkFrame: 'Model 3D: si bëhet një qese letre',
    mkAlt: 'Fletë e printuar para se të paloset në qese',
    mkSkip: 'Kalo te fundi',
    mk0: 'Nis si një fletë e sheshtë',
    mk0Foil: 'Dizajni shtypet në art letër. Pastaj vjen laminimi dhe në fund folja metalike.',
    mk0Art: 'Dizajni shtypet në art letër. Pastaj vjen laminimi, që e mbron ngjyrën.',
    mk0Kraft: 'Dizajni shtypet drejt në letrën kraft, pa laminim.',
    mk1: 'Pritet dhe bigohet',
    mk1Text: 'Vijat e plota priten. Vijat e ndërprera shtypen lehtë, që letra të paloset saktë aty.',
    mk2: 'Paloset dhe ngjitet',
    mk2Text: 'Buza e sipërme kthehet brenda dhe bëhet e dyfishtë. Pastaj fleta mbështillet dhe ngjitet në një cep.',
    mk3: 'Fundi mbyllet',
    mk3Text: 'Anët futen brenda, pastaj para dhe prapa palosen mbi to. Tani qesja qëndron vetë.',
    mk4: 'Vjen doreza',
    mk4Board: 'Një bazë kartoni e mban fundin të sheshtë.',
    mk4Through: 'Doreza kalon nëpër vrima dhe lidhet me nyje nga brenda.',
    mk4Glued: 'Skajet e dorezës ngjiten nga brenda, nën një shirit letre.',
    mk5: 'Pjesë për pjesë',
    mk5Art: 'Kaq pjesë ka një qese. Letrën, laminimin, printimin dhe dorezën i zgjidhni vetë.',
    mk5Kraft: 'Kaq pjesë ka një qese. Letrën, printimin dhe dorezën i zgjidhni vetë.',
    mk6: 'Tani bëjeni tuajën',
    mk6Text: 'Vendosni logon, tekstin ose një kod QR, ndryshoni ngjyrën dhe shihni çmimin menjëherë.',
    bandEyebrow: 'E re · Studio 3D',
    bandTitle: 'Shiheni qesen tuaj para se ta porosisni',
    bandText: 'Dizajnoni qesen në 3D: letra, madhësia, doreza, logoja, teksti dhe kodi QR — rrotullojeni dhe shiheni nga çdo anë, pastaj porositeni me një klikim.',
    bandCta: 'Hape Studion 3D',
    bandAlt: 'Tri qese letre të dizajnuara në Studion 3D',
    pdpTitle: 'Shiheni këtë qese në 3D',
    pdpText: 'Vendosni logon tuaj, rrotullojeni qesen dhe porositeni ashtu siç e shihni.',
  },
  en: {
    nav: '3D Studio',
    new: 'New',
    title: 'Design your bag in 3D',
    sub: 'Pick the paper, size and handle, add your logo, text or a QR code on both sides, and see the bag as it will come off the press.',
    loading: 'Opening the 3D studio…',
    frameTitle: '3D Studio — design your bag',
    orderedAs: 'Ordered as',
    qty: 'Quantity',
    perPiece: '/ pc',
    pieces: 'pcs',
    total: 'Total',
    add: 'Add to cart',
    quote: 'Request a quote',
    quoteOnly: 'This combination is made to quote. Send us the request and we reply within 24 hours.',
    proofNote: 'Your design is saved with the order. Before printing we send you a proof to approve within 24 hours.',
    notReady: 'The studio is still opening — try again in a moment.',
    fileName: '3d-bag-design',
    step1: 'Choose the bag',
    step1Text: 'Kraft or art paper, four sizes and four handles — rope, twisted paper, flat paper or satin ribbon.',
    step2: 'Add your design',
    step2Text: 'Logo, text and a QR code on both sides, in any colour — gold or silver foil included.',
    step3: 'Order',
    step3Text: 'The price follows the quantity straight away. Your design goes to prepress and the proof reaches you within 24 hours.',
    showSecond: 'See the paper bags',
    showPick: 'Ready-made examples',
    fromPrice: 'from',
    mkEyebrow: 'From sheet to bag',
    mkFrame: '3D model: how a paper bag is made',
    mkAlt: 'Printed sheet before it is folded into a bag',
    mkSkip: 'Skip to the end',
    mk0: 'It starts as a flat sheet',
    mk0Foil: 'Your design is printed on art paper. Then comes the laminate and, last, the metallic foil.',
    mk0Art: 'Your design is printed on art paper. Then comes the laminate, which protects the colour.',
    mk0Kraft: 'Your design is printed straight onto kraft paper, with no laminate.',
    mk1: 'Cut and creased',
    mk1Text: 'Solid lines are cut. Dashed lines are pressed in, so the paper folds exactly there.',
    mk2: 'Folded and glued',
    mk2Text: 'The top edge is turned in, so it is two layers thick. Then the sheet wraps round and is glued along one corner.',
    mk3: 'The base closes',
    mk3Text: 'The sides fold in, then the front and back close over them. Now the bag stands on its own.',
    mk4: 'The handles go on',
    mk4Board: 'A piece of board keeps the bottom flat.',
    mk4Through: 'The handles go through the holes and are knotted inside.',
    mk4Glued: 'The ends of the handles are glued inside, under a paper strip.',
    mk5: 'Part by part',
    mk5Art: 'This is everything in a bag. You choose the paper, the laminate, the print and the handles.',
    mk5Kraft: 'This is everything in a bag. You choose the paper, the print and the handles.',
    mk6: 'Now make it yours',
    mk6Text: 'Add your logo, text or a QR code, change the colour and see the price at once.',
    bandEyebrow: 'New · 3D Studio',
    bandTitle: 'See your bag before you order it',
    bandText: 'Design the bag in 3D: paper, size, handle, logo, text and QR code — turn it round, see every side, then order it in one click.',
    bandCta: 'Open the 3D Studio',
    bandAlt: 'Three paper bags designed in the 3D Studio',
    pdpTitle: 'See this bag in 3D',
    pdpText: 'Place your logo, turn the bag round and order it exactly as you see it.',
  },
});
