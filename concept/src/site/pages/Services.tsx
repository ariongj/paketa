// Technology & services: how each process works (moving drawings), which press suits which quantity, what else we do.
import { useEffect, useState, type CSSProperties } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { Accent, Reveal } from '@/components/ui/misc';
import { ButtonLink } from '@/components/ui/Button';
import { Breadcrumbs } from '@/site/components/SectionHeading';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { CtaBand, Heading } from '@/site/components/company/Blocks';
import { Eyebrow } from '@/site/components/company/Print';
import { SERVICES, TECH } from '@/site/components/company/tech';
import { TechExplorer, type TechItem } from '@/site/components/company/TechExplorer';
import { scrollToId } from '@/site/components/company/data';
import { qtyText } from '@/site/components/product/print';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { site } from '@/i18n/site';
import { useCategories } from '@/store/hooks';
import { cn } from '@/lib/utils';

const T = defineDict({
  sq: {
    eyebrow: 'Teknologjia & shërbimet',
    title: 'Shihni si *printohet* paketimi juaj',
    lead: 'Katër mënyra printimi, dy hapa që i japin kutisë formën dhe dy që e mbarojnë. Zgjidhni njërën dhe shikoni çfarë i ndodh fletës.',
    g_print: 'Printimi',
    g_convert: 'Forma',
    g_finish: 'Mbarimi',
    s_offset: 'Offset',
    s_labels: 'Etiketa digjitale',
    s_flexo: 'Flexo',
    s_cartons: 'Kuti digjitale',
    s_cut: 'Prerja',
    s_glue: 'Ngjitja',
    s_varnish: 'Llaku UV',
    s_qc: 'Kontrolli',
    bestFor: 'Më e mira për',
    runsEyebrow: 'Sa copë ju duhen?',
    runsTitle: 'Zgjidhni *sasinë*, shihni makinën',
    runsText: 'Udhëzues orientues. Zgjedhjen përfundimtare e bëjmë bashkë sipas produktit, materialit dhe afatit.',
    qty: 'Sasia',
    pcs: '{n} copë',
    fits: 'E përshtatshme',
    r0: 'Mostra',
    r1: 'Pak copë',
    r2: 'Tirazh i mesëm',
    r3: 'Tirazh i madh',
    servicesEyebrow: 'Shërbimet',
    servicesTitle: 'Çfarë bëjmë *rreth printimit*',
    learnMore: 'Më shumë',
    products: 'Produktet',
  },
  en: {
    eyebrow: 'Technology & services',
    title: 'See how your packaging is *printed*',
    lead: 'Four ways to print, two steps that give the box its shape and two that finish it. Pick one and watch what happens to the sheet.',
    g_print: 'Printing',
    g_convert: 'Shaping',
    g_finish: 'Finishing',
    s_offset: 'Offset',
    s_labels: 'Digital labels',
    s_flexo: 'Flexo',
    s_cartons: 'Digital boxes',
    s_cut: 'Die-cutting',
    s_glue: 'Gluing',
    s_varnish: 'UV varnish',
    s_qc: 'Checking',
    bestFor: 'Best for',
    runsEyebrow: 'How many do you need?',
    runsTitle: 'Set the *quantity*, see the press',
    runsText: 'An indicative guide. We make the final choice together, based on product, material and deadline.',
    qty: 'Quantity',
    pcs: '{n} pieces',
    fits: 'A good fit',
    r0: 'Samples',
    r1: 'Short run',
    r2: 'Medium run',
    r3: 'Long run',
    servicesEyebrow: 'Services',
    servicesTitle: 'What we do *around the print*',
    learnMore: 'Learn more',
    products: 'Products',
  },
});

const GROUP_KEY = { print: 'g_print', convert: 'g_convert', finish: 'g_finish' } as const;
const SHORT = {
  'offset-b1': 's_offset',
  'digital-labels': 's_labels',
  'flexo-led': 's_flexo',
  'digital-cartons': 's_cartons',
  'die-cutting': 's_cut',
  'folder-gluing': 's_glue',
  'uv-coating': 's_varnish',
  'finishing-qc': 's_qc',
} as const;

/* ------------------------------------------------------------------ */
/* Which press for how many pieces                                     */
/* ------------------------------------------------------------------ */
/** The scale of `Tech.runs`: 0 = 10 pieces, 1 = 100, 2 = 1,000, 3 = 10,000, 4 = 100,000. */
const piecesAt = (x: number) => {
  const raw = 10 ** (x + 1);
  const step = 10 ** Math.max(0, Math.floor(Math.log10(raw)) - 1);
  return Math.round(raw / step) * step;
};

function RunMap({ onPick }: { onPick: (id: string) => void }) {
  const t = useDict(T);
  const l = useL();
  const lang = useLang();
  const [x, setX] = useState(1.5);
  const presses = TECH.filter((p) => p.runs);
  const cols = [t('r0'), t('r1'), t('r2'), t('r3')];
  const pieces = t('pcs', { n: qtyText(piecesAt(x), lang) });
  return (
    <section className="border-t border-line bg-white py-16 sm:py-24">
      <div className="container-x">
        <Reveal>
          <Heading eyebrow={t('runsEyebrow')} title={t('runsTitle')} text={t('runsText')} />
        </Reveal>
        <Reveal delay={80} className="mt-10">
          <div className="grid gap-x-10 lg:grid-cols-[260px_minmax(0,1fr)]">
            <div className="lg:pt-1">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted">{t('qty')}</div>
              <output htmlFor="run-qty" className="display mt-1.5 block text-[34px] leading-none tabular-nums text-ink sm:text-[40px]">{pieces}</output>
            </div>
            <div className="mt-5 lg:mt-0">
              <input
                id="run-qty"
                type="range"
                min={0}
                max={4}
                step={0.05}
                value={x}
                onChange={(e) => setX(Number(e.target.value))}
                aria-label={t('qty')}
                aria-valuetext={pieces}
                className="range-qty w-full"
                style={{ '--at': `${(x / 4) * 100}%` } as CSSProperties}
              />
              <div className="mt-2 grid grid-cols-4 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">
                {cols.map((c, i) => (
                  <span key={c} className={cn('text-center leading-tight transition-colors', Math.min(3, Math.floor(x)) === i && 'text-ink')}>{c}</span>
                ))}
              </div>
            </div>
          </div>
          <ul className="mt-8 border-t border-line">
            {presses.map((p) => {
              const [a, b] = p.runs!;
              const on = x >= a && x <= b;
              return (
                <li key={p.id} className="grid items-center gap-x-10 gap-y-2 border-b border-line py-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:py-5">
                  <button type="button" onClick={() => onPick(p.id)} className="group flex items-center justify-between gap-3 text-left lg:block">
                    <span className={cn('block text-[16px] font-semibold leading-snug transition-colors group-hover:text-brand-700', on ? 'text-ink' : 'text-muted')}>{l(p.name)}</span>
                    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px] font-semibold text-brand-700 transition-opacity lg:mt-0.5', !on && 'opacity-0')} aria-hidden={!on}>
                      <Check className="h-3.5 w-3.5" strokeWidth={3} /> {t('fits')}
                    </span>
                  </button>
                  <span className="relative block h-3 rounded-full bg-sand">
                    <span className={cn('absolute inset-y-0 rounded-full transition-colors duration-300', on ? 'bg-brand-600' : 'bg-ink/15')} style={{ left: `${(a / 4) * 100}%`, width: `${((b - a) / 4) * 100}%` }} />
                    <span className="absolute -inset-y-1.5 w-[2px] -translate-x-1/2 rounded-full bg-ink" style={{ left: `${(x / 4) * 100}%` }} />
                  </span>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

export default function Services() {
  const ts = useDict(site);
  const t = useDict(T);
  const l = useL();
  const { hash } = useLocation();
  const cats = useCategories();
  const [at, setAt] = useState(() => Math.max(0, TECH.findIndex((x) => `#${x.id}` === hash)));
  usePageTitle(ts('nav_services'));

  // a link such as /teknologjia#flexo-led opens that process
  useEffect(() => {
    const i = TECH.findIndex((x) => `#${x.id}` === hash);
    if (i >= 0) setAt(i);
  }, [hash]);

  const items: TechItem[] = TECH.map((x) => {
    const linked = cats.filter((c) => x.categories.includes(c.id));
    return {
      key: x.id,
      title: l(x.name),
      short: t(SHORT[x.id as keyof typeof SHORT]),
      group: t(GROUP_KEY[x.group]),
      text: l(x.text),
      scene: x.id,
      steps: x.steps.map(l),
      more: (
        <div className="mt-7 flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14.5px] leading-relaxed text-ink-soft">
            <span className="text-muted">{t('bestFor')}: </span>
            {x.bestFor.map(l).join(' · ')}
          </p>
          <div className="flex shrink-0 flex-wrap gap-2">
            {linked.map((c) => (
              <Link key={c.id} to={`/produktet/${c.slug}`} className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3.5 py-2 text-[13px] font-semibold text-ink-soft transition-colors hover:border-ink hover:text-ink">
                {l(c.name)} <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            ))}
          </div>
        </div>
      ),
    };
  });

  return (
    <>
      <section className="bg-paper pb-16 pt-8 sm:pb-24 sm:pt-12">
        <div className="container-x">
          <Breadcrumbs items={[{ label: ts('nav_services') }]} />
          <div className="mt-8 grid animate-fade-up gap-5 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
            <div>
              <Eyebrow>{t('eyebrow')}</Eyebrow>
              <h1 className="display mt-4 text-[40px] leading-[1.0] text-ink sm:text-[62px]">
                <Accent text={t('title')} />
              </h1>
            </div>
            <p className="max-w-xl text-[16.5px] leading-[1.7] text-ink-soft">{t('lead')}</p>
          </div>
          <div id="teknologjite" className="relative mt-10 scroll-mt-28 sm:mt-14">
            {TECH.map((x) => <span key={x.id} id={x.id} className="absolute top-0 scroll-mt-28" />)}
            <TechExplorer items={items} active={at} onPick={setAt} />
          </div>
        </div>
      </section>

      <RunMap
        onPick={(id) => {
          setAt(TECH.findIndex((x) => x.id === id));
          scrollToId('teknologjite');
        }}
      />

      {/* Services */}
      <section className="bg-paper py-16 sm:py-24">
        <div className="container-x">
          <Reveal>
            <Heading
              eyebrow={t('servicesEyebrow')}
              title={t('servicesTitle')}
              action={
                <ButtonLink to="/produktet" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />}>
                  {t('products')}
                </ButtonLink>
              }
            />
          </Reveal>
          <ul className="mt-10 grid border-t border-line md:grid-cols-2 md:gap-x-14">
            {SERVICES.map((s) => {
              const Icon = s.icon;
              return (
                <li key={s.id} className="flex gap-4 border-b border-line py-6 sm:gap-5 sm:py-7">
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-brand-600" strokeWidth={1.75} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="text-[17.5px] font-semibold leading-snug text-ink">{l(s.title)}</h3>
                      {s.tag && <span className="font-mono text-[11.5px] text-brand-700">{l(s.tag)}</span>}
                    </div>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{l(s.text)}</p>
                    {s.href && (
                      <Link to={s.href} className="group mt-2.5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink">
                        <span className="link-u">{t('learnMore')}</span> <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <CtaBand image="/images/vend/raft.webp" className="bg-paper" />
    </>
  );
}
