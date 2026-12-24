import type { LucideIcon } from 'lucide-react';
import {
  BadgeCheck,
  Boxes,
  Brush,
  Clock3,
  Cylinder,
  FileCheck,
  FlaskConical,
  Layers,
  Lightbulb,
  PackageCheck,
  PenTool,
  Printer,
  Ruler,
  Scissors,
  ScanEye,
  Sparkles,
  Tags,
  Truck,
  Warehouse,
  Zap,
} from 'lucide-react';
import type { L10n } from '@/lib/types';

const T = (sq: string, en: string): L10n => ({ sq, en });

/* ------------------------------------------------------------------ */
/* Facts band — things the shop itself shows, not a company history    */
/* ------------------------------------------------------------------ */
export const FACTS: { value: string; unit?: string; label: L10n; note: L10n }[] = [
  { value: '24', unit: 'h', label: T('Prova digjitale', 'Digital proof'), note: T('Prodhimi nis vetëm pas aprovimit', 'Production starts only once approved') },
  { value: '100', label: T('Sasia më e vogël', 'Smallest run'), note: T('Copë, në printim digjital', 'Pieces, printed digitally') },
  { value: '6', label: T('Linja produktesh', 'Product lines'), note: T('Nga kutia te etiketa', 'From the box to the label') },
  { value: '3D', label: T('Studio online', 'Online studio'), note: T('Qesja shihet para shtypit', 'See the bag before it is printed') },
];

/** What every order can count on — shown on the About page. */
export const PROMISES: { title: L10n; text: L10n }[] = [
  { title: T('Provë brenda 24 orësh', 'A proof within 24 hours'), text: T('Digjitale, me dieline-in dhe shënimet e prepress-it.', 'Digital, on the dieline, with prepress notes.') },
  { title: T('Asgjë pa aprovimin tuaj', 'Nothing without your approval'), text: T('Makina ndizet kur ju thoni po.', 'The press starts when you say yes.') },
  { title: T('Çmimi shihet menjëherë', 'The price is there at once'), text: T('Për copë dhe gjithsej, për çdo sasi.', 'Per piece and in total, for every quantity.') },
];

/* ------------------------------------------------------------------ */
/* Production technology                                               */
/* ------------------------------------------------------------------ */
export type TechGroup = 'print' | 'convert' | 'finish';

export interface Tech {
  id: string;
  group: TechGroup;
  icon: LucideIcon;
  name: L10n;
  /** Machine / configuration shown as a mono chip */
  machine?: string;
  text: L10n;
  /** What the moving drawing shows, in three steps (see TechScene) */
  steps: [L10n, L10n, L10n];
  bestFor: L10n[];
  /** Indicative run-length span on a 0–4 scale: 0 samples · 1 short · 2 medium · 3–4 long (presses only) */
  runs?: [number, number];
  /** What comes off it: cartons / labels / print */
  output?: L10n;
  /** Catalogue categories this technology produces */
  categories: string[];
}

export const TECH: Tech[] = [
  {
    id: 'offset-b1',
    group: 'print',
    icon: Printer,
    name: T('Printim offset për paketim', 'Offset packaging printing'),
    machine: 'Format B1',
    text: T(
      'Offset me fletë në formatin B1 për kuti kartoni të palosshme dhe paketime për ushqim, farmaci e kozmetikë — me ngjyrë të qëndrueshme nga fleta e parë te e fundit.',
      'Sheet-fed offset in B1 format for folding cartons and food, pharmaceutical and cosmetic packaging — with consistent colour from the first sheet to the last.',
    ),
    steps: [
      T('Katër pllaka, nga një për çdo ngjyrë: cyan, magenta, e verdhë dhe e zezë.', 'Four plates, one for each ink: cyan, magenta, yellow and black.'),
      T('Fleta kalon poshtë secilës dhe merr nga një ngjyrë.', 'The sheet passes under each of them and picks up one ink at a time.'),
      T('Pas së katërtës fotografia është e plotë, njësoj në çdo fletë.', 'After the fourth the picture is complete, the same on every sheet.'),
    ],
    bestFor: [T('Kuti kartoni të palosshme', 'Folding cartons'), T('Paketime ushqimore', 'Food packaging'), T('Kuti farmaceutike & kozmetike', 'Pharma & cosmetic cartons')],
    runs: [1.7, 4],
    output: T('Kuti', 'Cartons'),
    categories: ['cat-kuti-produktesh', 'cat-kuti-ushqimore'],
  },
  {
    id: 'digital-labels',
    group: 'print',
    icon: Tags,
    name: T('Printim digjital i etiketave', 'Digital label printing'),
    machine: 'CMYK + e bardhë',
    text: T(
      'Etiketa digjitale me cilësi premium — pa pllaka printimi, prandaj tirazhet e shkurtra, seritë provë dhe punët me shumë versione janë ekonomike.',
      'Premium-quality digital labels — no printing plates, so short runs, test batches and multi-version jobs stay economical.',
    ),
    steps: [
      T('Nuk ka pllaka: skedari shkon drejt te koka e printimit.', 'There are no plates: the file goes straight to the print head.'),
      T('Çdo etiketë në rrotull mund të jetë ndryshe.', 'Every label on the roll can be different.'),
      T('Prandaj ia vlen edhe për sasi të vogla.', 'That is why it pays off even for small quantities.'),
    ],
    bestFor: [T('Etiketa premium', 'Premium labels'), T('Tirazhe të shkurtra & seri provë', 'Short runs & test batches'), T('Punë me shumë versione', 'Multi-version jobs')],
    runs: [0.2, 2.2],
    output: T('Etiketa', 'Labels'),
    categories: ['cat-etiketa'],
  },
  {
    id: 'flexo-led',
    group: 'print',
    icon: Cylinder,
    name: T('Printim flexo i etiketave', 'Flexo label printing'),
    machine: '8 × LED UV',
    text: T(
      'Makinë etiketash me tetë njësi ngjyre dhe tharje LED UV — për etiketa në tirazhe të mëdha dhe shrink sleeve, me ngjyra që thahen menjëherë.',
      'An eight-colour label press with LED UV curing — for high-volume labels and shrink sleeves, with inks cured instantly.',
    ),
    steps: [
      T('Etiketat shkojnë nga një rrotull në tjetrin, pa ndalur.', 'The labels run from one reel to the other without stopping.'),
      T('Tetë njësi vendosin tetë ngjyra, njëra pas tjetrës.', 'Eight units lay down eight inks, one after the other.'),
      T('Drita LED UV e than ngjyrën menjëherë.', 'The LED UV light cures the ink at once.'),
    ],
    bestFor: [T('Etiketa në tirazhe të mëdha', 'High-volume labels'), T('Shrink sleeve', 'Shrink sleeves'), T('Etiketa për ushqime, pije & detergjentë', 'Food, beverage & household labels')],
    runs: [1.8, 4],
    output: T('Etiketa & sleeve', 'Labels & sleeves'),
    categories: ['cat-etiketa'],
  },
  {
    id: 'digital-cartons',
    group: 'print',
    icon: Zap,
    name: T('Printim digjital i paketimeve', 'Digital packaging printing'),
    machine: 'Nga 1 copë',
    text: T(
      'Makinë digjitale për tirazhe të shkurtra, mostra, maketa dhe punë urgjente — mënyra më e shpejtë për ta parë dizajnin në karton të vërtetë para prodhimit.',
      'A digital press for short runs, samples, mock-ups and urgent jobs — the quickest way to see a design on real board before production.',
    ),
    steps: [
      T('Koka kalon mbi kartonin e sheshtë dhe e printon direkt.', 'The head runs over the flat board and prints straight onto it.'),
      T('Fleta tjetër mund të ketë dizajn tjetër.', 'The next sheet can carry another design.'),
      T('E shihni kutinë tuaj në karton të vërtetë para tirazhit.', 'You see your box on real board before the full run.'),
    ],
    bestFor: [T('Mostra & maketa', 'Samples & mock-ups'), T('Tirazhe të shkurtra', 'Short runs'), T('Punë urgjente & materiale promovuese', 'Urgent jobs & promotional print')],
    runs: [0, 1.4],
    output: T('Kuti & shtyp', 'Cartons & print'),
    categories: ['cat-kuti-produktesh', 'cat-materiale-promovuese'],
  },
  {
    id: 'die-cutting',
    group: 'convert',
    icon: Scissors,
    name: T('Prerje me matricë', 'Die-cutting'),
    text: T(
      'I jep paketimit formën dhe strukturën përfundimtare: prerje, bigim dhe perforim i fletëve të printuara saktësisht sipas dieline-it.',
      'Gives packaging its final shape and structure: cutting, creasing and perforating printed sheets exactly along the dieline.',
    ),
    steps: [
      T('Fleta e printuar vendoset nën matricë.', 'The printed sheet is placed under the die.'),
      T('Tehet presin konturin, vijat e buta shënojnë palosjet.', 'Blades cut the outline, blunt rules press in the folds.'),
      T('Mbetjet hiqen dhe mbetet vetëm kutia e sheshtë.', 'The waste is taken off and only the flat box remains.'),
    ],
    bestFor: [T('Kuti & tabaka', 'Boxes & trays'), T('Mbajtëse & inserte', 'Holders & inserts'), T('Forma të personalizuara', 'Custom shapes')],
    categories: ['cat-kuti-produktesh', 'cat-kuti-ushqimore'],
  },
  {
    id: 'folder-gluing',
    group: 'convert',
    icon: PackageCheck,
    name: T('Ngjitje kutish', 'Folder gluing'),
    text: T(
      'Linja e ngjitjes i kthen fletët e printuara dhe të prera në kuti të gatshme — të palosura, të ngjitura dhe të dorëzuara të sheshta.',
      'The folder-gluing line turns printed, die-cut sheets into finished boxes — folded, glued and delivered flat.',
    ),
    steps: [
      T('Një vijë ngjitësi vihet në skajin e kutisë.', 'A line of glue goes on the edge of the box.'),
      T('Muret palosen dhe mbyllen rreth e qark.', 'The walls fold round and close.'),
      T('Kutia ju vjen e sheshtë dhe hapet me një lëvizje.', 'The box reaches you flat and opens in one movement.'),
    ],
    bestFor: [T('Kuti produktesh të gatshme', 'Ready-to-fill product cartons'), T('Paketime ushqimore', 'Food packaging'), T('Kuti farmaceutike & kozmetike', 'Pharma & cosmetic cartons')],
    categories: ['cat-kuti-produktesh', 'cat-kuti-ushqimore'],
  },
  {
    id: 'uv-coating',
    group: 'finish',
    icon: Sparkles,
    name: T('Llak UV & veshje', 'UV varnish & coating'),
    text: T(
      'Mbrojtje, shkëlqim dhe pamje premium — llak në gjithë sipërfaqen ose UV selektiv që i nxjerr në pah logon dhe detajet.',
      'Protection, shine and a premium look — full-surface varnish or selective spot UV to make logos and details stand out.',
    ),
    steps: [
      T('Llaku vihet vetëm aty ku e kërkon dizajni.', 'The varnish goes only where the design asks for it.'),
      T('Drita UV e forcon në çast.', 'UV light hardens it at once.'),
      T('Pjesa me llak shkëlqen, pjesa tjetër mbetet mat.', 'The varnished part shines, the rest stays matte.'),
    ],
    bestFor: [T('Mbrojtje e sipërfaqes', 'Surface protection'), T('Llak UV selektiv', 'Spot UV'), T('Kuti & materiale premium', 'Premium boxes & print')],
    categories: ['cat-finishing', 'cat-kuti-produktesh'],
  },
  {
    id: 'finishing-qc',
    group: 'finish',
    icon: ScanEye,
    name: T('Finishing & kontroll cilësie', 'Finishing & quality control'),
    text: T(
      'Para çdo dorëzimi kontrollojmë përmasat, ngjyrën, strukturën dhe finishing-un — përfshirë efektet speciale si stampimi me folje dhe relievi.',
      'Before every delivery we check size, colour, structure and finish — including specialty effects such as hot-foil and embossing.',
    ),
    steps: [
      T('Kutitë krahasohen me provën që keni aprovuar.', 'The boxes are compared with the proof you approved.'),
      T('Shihen përmasat, ngjyra, prerja dhe finishimi.', 'Size, colour, cutting and finish are looked at.'),
      T('Ajo që nuk përputhet hiqet para paketimit.', 'Anything that does not match is taken out before packing.'),
    ],
    bestFor: [T('Stampim me folje & reliev', 'Hot-foil & embossing'), T('Kontroll i ngjyrës & përmasave', 'Colour & size checks'), T('Paketim për dërgesë', 'Packing for delivery')],
    categories: ['cat-finishing'],
  },
];

export const techById = (id: string) => TECH.find((t) => t.id === id);

/* ------------------------------------------------------------------ */
/* Services around the presses                                        */
/* ------------------------------------------------------------------ */
export interface ServiceItem {
  id: string;
  icon: LucideIcon;
  title: L10n;
  text: L10n;
  /** Short mono tag, e.g. "€45 / rresht" */
  tag?: L10n;
  href?: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'prepress',
    icon: FileCheck,
    title: T('Prepress & kontroll i skedarëve', 'Prepress & artwork check'),
    text: T(
      'Çdo skedar kontrollohet para shtypit: bleed-i, rezolucioni, ngjyrat, fontet dhe përputhja me dieline-in.',
      'Every file is checked before print: bleed, resolution, colour mode, fonts and fit with the dieline.',
    ),
    tag: T('Përfshirë', 'Included'),
  },
  {
    id: 'structural',
    icon: Ruler,
    title: T('Dizajn strukturor & dieline', 'Structural design & dielines'),
    text: T(
      'Dieline sipas përmasave të produktit tuaj — përshtatim strukturën e kutisë, insertet dhe mbylljet.',
      'Dielines sized to your product — we adapt the box structure, inserts and closures.',
    ),
  },
  {
    id: 'design',
    icon: PenTool,
    title: T('Dizajn profesional', 'Professional design'),
    text: T(
      'Nuk keni ende skedar printimi? Dizajnerët tanë e përgatisin për €45 për rresht porosie te paketimet (çmimi për materialet promovuese shkruhet te produkti).',
      'No print file yet? Our designers prepare it for €45 per order line on packaging (promotional print shows its own price on the product).',
    ),
    tag: T('€45 / rresht · pa TVSH', '€45 / line · excl. VAT'),
  },
  {
    id: 'proof',
    icon: Clock3,
    title: T('Provë digjitale brenda 24 orësh', 'Digital proof in 24 h'),
    text: T(
      'Asgjë nuk shkon në shtyp pa miratimin tuaj: provën digjitale e merrni brenda 24 orësh nga skedarët.',
      'Nothing goes to press without your approval: you receive a digital proof within 24 hours of your files.',
    ),
    tag: T('24 orë', '24 h'),
  },
  {
    id: 'samples',
    icon: FlaskConical,
    title: T('Mostra & kontroll në makinë', 'Samples & press checks'),
    text: T(
      'Paketë mostrash materialesh, maketa fizike në digjital dhe kontroll i ngjyrës në fabrikë për punët ku ngjyra është kritike.',
      'A materials sample kit, digitally printed mock-ups and colour press checks at the factory for colour-critical jobs.',
    ),
    tag: T('Paketë mostrash €19', 'Sample kit €19'),
    href: '/produkt/pakete-mostrash',
  },
  {
    id: 'logistics',
    icon: Warehouse,
    title: T('Magazinim & dërgesa', 'Storage & delivery'),
    text: T(
      'Magazinim për stokun tuaj dhe dërgesë në gjithë Kosovën dhe në rajon.',
      'Storage for your stock and delivery across Kosovo and the region.',
    ),
    tag: T('Kosovë + rajon', 'Kosovo + region'),
  },
];

/* ------------------------------------------------------------------ */
/* Production flow: idea → prepress → print → finishing → QC → delivery */
/* ------------------------------------------------------------------ */
export const FLOW: { icon: LucideIcon; title: L10n; text: L10n }[] = [
  { icon: Lightbulb, title: T('Ideja', 'Idea'), text: T('Produkti, sasia, afati dhe buxheti', 'Product, quantity, deadline and budget') },
  { icon: Brush, title: T('Prepress', 'Prepress'), text: T('Kontroll skedarësh, dieline, provë në 24 h', 'File check, dieline, proof in 24 h') },
  { icon: Printer, title: T('Printimi', 'Print'), text: T('Offset, digjital ose flexo', 'Offset, digital or flexo') },
  { icon: Layers, title: T('Finishing', 'Finishing'), text: T('Llak UV, prerje, ngjitje, folje', 'UV varnish, die-cutting, gluing, foil') },
  { icon: BadgeCheck, title: T('Kontrolli', 'Quality control'), text: T('Përmasa, ngjyrë, strukturë', 'Size, colour, structure') },
  { icon: Truck, title: T('Dorëzimi', 'Delivery'), text: T('Kosovë dhe rajon, nga depo jonë', 'Kosovo and the region, from our warehouse') },
];

/* ------------------------------------------------------------------ */
/* Why order here — four reasons                                       */
/* ------------------------------------------------------------------ */
export const WHY: { icon: LucideIcon; title: L10n; text: L10n }[] = [
  {
    icon: Boxes,
    title: T('Gjithë porosia në një vend', 'The whole order in one place'),
    text: T('Kutia, etiketa dhe qesja dalin nga e njëjta fabrikë, me të njëjtën ngjyrë.', 'The box, the label and the bag come out of the same factory, in the same colour.'),
  },
  {
    icon: BadgeCheck,
    title: T('Skedari kontrollohet nga njerëz', 'People check your file'),
    text: T('Bleed-i, ngjyrat dhe fontet shihen para provës, pa pagesë shtesë.', 'Bleed, colours and fonts are checked before the proof, at no extra cost.'),
  },
  {
    icon: Layers,
    title: T('Pak ose shumë', 'A few or a lot'),
    text: T('100 copë për ta provuar, 100.000 kur shitet. Çmimi për copë shihet për çdo sasi.', '100 pieces to try it, 100,000 once it sells. The unit price is shown for every quantity.'),
  },
  {
    icon: Sparkles,
    title: T('Detaje që ndihen në dorë', 'Details you can feel'),
    text: T('Folje, reliev, soft-touch dhe llak UV selektiv, në të njëjtin tirazh.', 'Foil, embossing, soft-touch and spot UV, in the same run.'),
  },
];

