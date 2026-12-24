import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Copy, FileText, Mail, Phone } from 'lucide-react';
import type { HomeSection, Product } from '@/lib/types';
import { Accent, Accordion, Img, Reveal, useCountdown } from '@/components/ui/misc';
import { ButtonLink } from '@/components/ui/Button';
import { InstagramIcon } from '@/components/brand/Social';
import { SectionHeading } from '@/site/components/SectionHeading';
import { ProductCard } from '@/site/components/ProductCard';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { useDb } from '@/store/db';
import { useActiveProducts, useCategories, useSettings } from '@/store/hooks';
import { isOnSale } from '@/lib/pricing';
import { date } from '@/lib/format';
import { byShowcase, isRealJob, placeOf } from '@/lib/projects';
import { cn } from '@/lib/utils';
import { homeIcon } from './icons';
import { DielineTexture, CmykDots, CropMarks, RegMark } from './motifs';

export type DataOf<T extends HomeSection['type']> = Extract<HomeSection, { type: T }>['data'];

export const H = defineDict({
  sq: {
    days: 'ditë',
    hours: 'orë',
    minutes: 'min',
    seconds: 'sek',
    endsIn: 'Oferta përfundon për',
    useCode: 'Kodi',
    copied: 'Kodi u kopjua',
    allProducts: 'Të gjitha produktet',
    productsCount: '{n} produkte',
    tab_bestsellers: 'Më të porositurat',
    tab_sale: 'Në ofertë',
    tab_new: 'Të reja',
    tab_manual: 'Të përzgjedhura',
    allProjects: 'Të gjithë shembujt',
    allPosts: 'Të gjithë artikujt',
    helpTitle: 'Keni një pyetje tjetër?',
    helpText: 'Na shkruani ose na telefononi — përgjigjemi brenda ditës së punës.',
    artworkGuide: 'Udhëzuesi i skedarëve',
    moreQuestions: 'Edhe {n} pyetje',
    follow: 'Na ndiqni',
    learnMore: 'Teknologjia jonë',
    step: 'Hapi',
    allIndustries: 'Të gjitha industritë',
    viewIndustry: 'Shiko industrinë',
    statsEyebrow: '{brand} në shifra',
    vision: 'Vizioni i {brand}',
    quoteBtn: 'Kërko ofertë',
    sampleBtn: 'Porosit paketën e mostrave',
    reply: 'Ofertë brenda 24 orësh',
    prev: 'Para',
    next: 'Pas',
  },
  en: {
    days: 'days',
    hours: 'hrs',
    minutes: 'min',
    seconds: 'sec',
    endsIn: 'Offer ends in',
    useCode: 'Code',
    copied: 'Code copied',
    allProducts: 'All products',
    productsCount: '{n} products',
    tab_bestsellers: 'Most ordered',
    tab_sale: 'On sale',
    tab_new: 'New',
    tab_manual: 'Hand-picked',
    allProjects: 'All examples',
    allPosts: 'All articles',
    helpTitle: 'Another question?',
    helpText: 'Write or call us — we reply within the working day.',
    artworkGuide: 'Artwork guide',
    moreQuestions: '{n} more questions',
    follow: 'Follow us',
    learnMore: 'Our technology',
    step: 'Step',
    allIndustries: 'All industries',
    viewIndustry: 'View industry',
    statsEyebrow: '{brand} in numbers',
    vision: 'The {brand} vision',
    quoteBtn: 'Get a quote',
    sampleBtn: 'Order the sample kit',
    reply: 'Quote within 24 hours',
    prev: 'Previous',
    next: 'Next',
  },
});

export const pad = (n: number) => String(n).padStart(2, '0');

/** Horizontal scroller with external arrow buttons. */
export function useScroller() {
  const ref = useRef<HTMLDivElement>(null);
  const by = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' });
  return { ref, by };
}

export function ScrollArrows({ by, tone = 'dark', className }: { by: (d: number) => void; tone?: 'dark' | 'light'; className?: string }) {
  const h = useDict(H);
  const cls = cn(
    'grid h-11 w-11 place-items-center rounded-full border transition',
    tone === 'light' ? 'border-white/20 text-white hover:bg-white hover:text-ink' : 'border-ink/15 bg-white text-ink hover:border-ink hover:bg-ink hover:text-white',
  );
  return (
    <div className={cn('flex gap-2', className)}>
      <button type="button" onClick={() => by(-1)} className={cls} aria-label={h('prev')}>
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button type="button" onClick={() => by(1)} className={cls} aria-label={h('next')}>
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}

export const trackCls = 'no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:gap-6 lg:px-0';

/* ------------------------------------------------------------------ */
/* Trust / capabilities strip                                          */
/* ------------------------------------------------------------------ */
export function TrustSection({ data }: { data: DataOf<'trust'> }) {
  const l = useL();
  return (
    <section className="relative border-b border-line bg-white">
      <div className="container-x">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-5 py-6 sm:gap-x-8 sm:py-8 lg:grid-cols-4 lg:gap-x-10">
          {data.items.map((it, i) => {
            const Icon = homeIcon(it.icon);
            return (
              <li key={i} className="sm:flex sm:items-start sm:gap-3.5">
                <Icon className="h-6 w-6 shrink-0 text-brand-600" strokeWidth={1.75} />
                <div className="min-w-0 max-sm:mt-2">
                  <div className="text-[14.5px] font-semibold leading-snug text-ink sm:text-[15px]">{l(it.title)}</div>
                  <div className="mt-1 text-[13px] leading-snug text-muted sm:text-[13.5px]">{l(it.text)}</div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */
export function CategoriesSection({ data }: { data: DataOf<'categories'> }) {
  const l = useL();
  const h = useDict(H);
  const cats = useCategories();
  const products = useActiveProducts();
  return (
    <section className="bg-paper py-14 sm:py-24">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow={l(data.eyebrow)}
            title={l(data.title)}
            subtitle={l(data.subtitle)}
            action={
              <ButtonLink to="/produktet" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />}>
                {h('allProducts')}
              </ButtonLink>
            }
          />
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-x-3.5 gap-y-7 sm:mt-12 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-3 lg:gap-x-6">
          {cats.map((c, i) => {
            const n = products.filter((p) => p.categoryId === c.id).length;
            return (
              <Reveal key={c.id} delay={(i % 3) * 80}>
                <Link to={`/produktet/${c.slug}`} className="group block">
                  <div className="relative aspect-square overflow-hidden rounded-2xl bg-sand sm:aspect-[4/3]">
                    <Img src={c.image} alt={l(c.name)} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]" />
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-3 sm:mt-4">
                    <h3 className="text-[16px] font-semibold leading-tight tracking-[-0.01em] text-ink transition-colors group-hover:text-brand-700 sm:text-[21px]">{l(c.name)}</h3>
                    <span className="shrink-0 text-[13px] tabular-nums text-muted max-sm:hidden">{h('productsCount', { n })}</span>
                  </div>
                  <p className="mt-1 text-[13px] leading-snug text-muted sm:text-[14.5px]">{l(c.tagline)}</p>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Featured products                                                   */
/* ------------------------------------------------------------------ */
type FeatMode = DataOf<'featured'>['mode'];

function pickProducts(products: Product[], mode: FeatMode, ids: string[]) {
  switch (mode) {
    case 'sale':
      return products.filter(isOnSale).sort((a, b) => b.sold - a.sold);
    case 'new':
      return [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case 'manual':
      return ids.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[];
    default:
      return [...products].sort((a, b) => b.sold - a.sold);
  }
}

export function FeaturedSection({ data }: { data: DataOf<'featured'> }) {
  const l = useL();
  const h = useDict(H);
  const products = useActiveProducts();
  const [mode, setMode] = useState<FeatMode>(data.mode);
  const { ref, by } = useScroller();
  // Only offer tabs that have something to show
  const tabs = useMemo(() => {
    const all: FeatMode[] = data.mode === 'manual' ? ['manual', 'bestsellers', 'new', 'sale'] : ['bestsellers', 'new', 'sale'];
    return all.filter((m) => m === data.mode || pickProducts(products, m, data.productIds).length > 0);
  }, [products, data.mode, data.productIds]);
  const list = useMemo(() => pickProducts(products, mode, data.productIds).slice(0, 10), [products, mode, data.productIds]);
  return (
    <section className="bg-paper pb-14 sm:pb-24">
      <div className="container-x">
        <div className="border-t border-line pt-14 sm:pt-24">
          <Reveal>
            <SectionHeading eyebrow={l(data.eyebrow)} title={l(data.title)} />
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              {tabs.length > 1 ? (
                <div className="flex gap-1 rounded-full bg-white p-1 ring-1 ring-line" role="tablist">
                  {tabs.map((m) => (
                    <button
                      key={m}
                      role="tab"
                      aria-selected={mode === m}
                      onClick={() => setMode(m)}
                      className={cn('rounded-full px-4 py-2 text-[13.5px] font-semibold transition-colors', mode === m ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink')}
                    >
                      {h(`tab_${m}`)}
                    </button>
                  ))}
                </div>
              ) : (
                <span />
              )}
              <ScrollArrows by={by} className="max-lg:hidden" />
            </div>
          </Reveal>
          <div ref={ref} className={cn(trackCls, 'mt-10')}>
            {list.map((p, i) => (
              <div key={p.id} className="w-[74%] shrink-0 snap-start py-2 sm:w-[44%] lg:w-[calc((100%-72px)/4)]">
                <ProductCard product={p} priority={i < 4} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Seasonal promo with countdown                                       */
/* ------------------------------------------------------------------ */
export function PromoSection({ data }: { data: DataOf<'promo'> }) {
  const l = useL();
  const h = useDict(H);
  const cd = useCountdown(data.endsAt);
  const cells: [number, string][] = [
    [cd.days, h('days')],
    [cd.hours, h('hours')],
    [cd.minutes, h('minutes')],
    [cd.seconds, h('seconds')],
  ];
  return (
    <section className="bg-paper pb-14 sm:pb-24">
      <div className="container-x">
        <Reveal>
          <div className="relative grid overflow-hidden rounded-[32px] bg-ink lg:grid-cols-[0.9fr_1.1fr]">
            <DielineTexture id="shop-promo-dieline" />
            <div className="relative p-6 sm:p-10 lg:p-12">
              <div className="relative mx-auto aspect-square max-w-[460px]">
                <CropMarks tone="light" gap={8} len={14} />
                <div className="h-full w-full overflow-hidden rounded-3xl bg-white">
                  <Img src={data.image} alt="" className="h-full w-full object-cover" />
                </div>
              </div>
            </div>
            <div className="relative flex flex-col justify-center px-6 pb-10 sm:px-10 lg:py-14 lg:pl-4 lg:pr-14">
              <div className="mono flex items-center gap-2 text-[11.5px] uppercase tracking-[0.18em] text-brand-300">
                <RegMark className="h-4 w-4" /> {l(data.eyebrow)}
              </div>
              <h2 className="display mt-4 text-[38px] leading-[1.02] text-white sm:text-[52px]">
                <Accent text={l(data.title)} accentClassName="text-brand-400" />
              </h2>
              <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-white/65">{l(data.text)}</p>
              <div className="mt-8">
                <div className="mono text-[10.5px] uppercase tracking-[0.18em] text-white/45">{h('endsIn')}</div>
                <div className="mt-3 flex gap-2 sm:gap-3">
                  {cells.map(([v, label]) => (
                    <div key={label} className="w-[68px] rounded-2xl bg-white/[0.06] py-3 text-center ring-1 ring-white/10 sm:w-20">
                      <div className="display text-3xl tabular-nums text-white sm:text-4xl">{pad(v)}</div>
                      <div className="mono mt-1 text-[10px] uppercase tracking-[0.14em] text-white/45">{label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <ButtonLink to={data.cta.href} size="lg" iconRight={<ArrowRight className="h-4 w-4" />}>
                  {l(data.cta.label)}
                </ButtonLink>
                {data.code && (
                  <button
                    onClick={() => {
                      void navigator.clipboard?.writeText(data.code);
                      toast.success(h('copied'), { description: data.code });
                    }}
                    className="group inline-flex h-13 items-center gap-3 rounded-full border border-dashed border-white/30 px-5 text-white transition hover:border-white"
                  >
                    <span className="mono text-[10.5px] uppercase tracking-[0.16em] text-white/55">{h('useCode')}</span>
                    <span className="mono text-[15px] font-medium tracking-wider">{data.code}</span>
                    <Copy className="h-4 w-4 opacity-60 group-hover:opacity-100" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Process — four steps, joined by a dashed "die line"                 */
/* ------------------------------------------------------------------ */
export function ProcessSection({ data }: { data: DataOf<'process'> }) {
  const l = useL();
  return (
    <section className="bg-paper py-14 sm:py-24">
      <div className="container-x">
        <Reveal>
          <SectionHeading eyebrow={l(data.eyebrow)} title={l(data.title)} />
        </Reveal>
        <ol className={cn('mt-8 sm:mt-14 sm:grid sm:grid-cols-2 sm:gap-x-10 sm:gap-y-10', data.steps.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3')}>
          {data.steps.map((s, i) => (
            <li key={i} className="relative flex gap-4 pb-7 last:pb-0 sm:block sm:pb-0">
              {/* the line that joins the steps: down on a phone, across on a wide screen */}
              {i < data.steps.length - 1 && <span aria-hidden className="absolute bottom-0 left-[17px] top-9 w-px bg-ink/15 sm:hidden lg:bottom-auto lg:left-[52px] lg:right-[-32px] lg:top-[18px] lg:block lg:h-px lg:w-auto" />}
              <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-[14px] font-semibold tabular-nums text-white">{i + 1}</span>
              <div className="sm:mt-5">
                <h3 className="text-[17px] font-semibold leading-snug text-ink sm:text-[19px]">{l(s.title)}</h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{l(s.text)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Services (hover list with image)                                    */
/* ------------------------------------------------------------------ */
export function ServicesSection({ data }: { data: DataOf<'services'> }) {
  const l = useL();
  const h = useDict(H);
  const [active, setActive] = useState(0);
  const items = data.items;
  return (
    <section className="bg-white py-14 sm:py-24">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow={l(data.eyebrow)}
            title={l(data.title)}
            subtitle={l(data.subtitle)}
            action={
              <ButtonLink to="/teknologjia" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />}>
                {h('learnMore')}
              </ButtonLink>
            }
          />
        </Reveal>
        <div className="mt-14 hidden gap-12 lg:grid lg:grid-cols-[1.05fr_1fr]">
          <ul className="border-t border-line">
            {items.map((it, i) => (
              <li key={i}>
                <button onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)} className="group flex w-full items-start gap-6 border-b border-line py-7 text-left">
                  <span className={cn('mono mt-2 w-8 text-[12px] tabular-nums transition-colors', active === i ? 'text-brand-600' : 'text-muted/60')}>{pad(i + 1)}</span>
                  <span className="flex-1">
                    <span className={cn('display block text-[30px] leading-tight transition-colors', active === i ? 'text-ink' : 'text-ink/40 group-hover:text-ink/70')}>{l(it.title)}</span>
                    <span className={cn('grid transition-all duration-500', active === i ? 'mt-2 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
                      <span className="overflow-hidden text-[15px] leading-relaxed text-muted">{l(it.text)}</span>
                    </span>
                  </span>
                  <ArrowUpRight className={cn('mt-2 h-6 w-6 transition-all', active === i ? 'text-brand-600' : 'text-ink/25')} />
                </button>
              </li>
            ))}
          </ul>
          <div className="relative">
            <div className="sticky top-28 aspect-square overflow-hidden rounded-3xl bg-sand ring-1 ring-line">
              {items.map((it, i) => (
                <Img key={i} src={it.image} alt={l(it.title)} className={cn('absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700', active === i ? 'scale-100 opacity-100!' : 'scale-105 opacity-0!')} />
              ))}
            </div>
          </div>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:hidden">
          {items.map((it, i) => (
            <Reveal key={i} delay={(i % 2) * 80} className="overflow-hidden rounded-2xl bg-white ring-1 ring-line">
              <div className="aspect-[16/10] overflow-hidden bg-sand">
                <Img src={it.image} small alt="" className="h-full w-full object-cover" />
              </div>
              <div className="p-5">
                <div className="mono text-[11px] text-brand-600">{pad(i + 1)}</div>
                <h3 className="mt-1 text-lg font-semibold">{l(it.title)}</h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{l(it.text)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Projects — bento of the featured case studies                       */
/* ------------------------------------------------------------------ */
export function ProjectsSection({ data }: { data: DataOf<'projects'> }) {
  const l = useL();
  const h = useDict(H);
  const all = useDb((s) => s.projects);
  const projects = useMemo(() => [...all].sort(byShowcase).slice(0, 5), [all]);
  const { ref, by } = useScroller();
  if (!projects.length) return null;
  return (
    <section className="bg-paper py-14 sm:py-24">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow={l(data.eyebrow)}
            title={l(data.title)}
            subtitle={l(data.subtitle)}
            action={
              <div className="flex items-center gap-3">
                <ScrollArrows by={by} className="lg:hidden" />
                <ButtonLink to="/projektet" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />} className="max-sm:hidden">
                  {h('allProjects')}
                </ButtonLink>
              </div>
            }
          />
        </Reveal>
        <div ref={ref} className={cn(trackCls, 'mt-12 lg:grid lg:grid-cols-4 lg:grid-rows-2 lg:gap-5 lg:overflow-visible lg:pb-0')}>
          {projects.map((p, i) => (
            <Link
              key={p.id}
              to="/projektet"
              className={cn(
                'group relative block aspect-[4/5] w-[78%] shrink-0 snap-start overflow-hidden rounded-2xl bg-white ring-1 ring-line sm:w-[46%] lg:aspect-auto lg:w-auto',
                i === 0 ? 'lg:col-span-2 lg:row-span-2 lg:min-h-[640px]' : 'lg:min-h-[310px]',
              )}
            >
              <Img src={p.image} alt={l(p.title)} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
              {isRealJob(p) && <span className="mono absolute right-4 top-4 rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] text-ink">{placeOf(p)}</span>}
              <div className={cn('absolute inset-x-0 bottom-0', i === 0 ? 'p-6 sm:p-8' : 'p-5')}>
                <div className="flex flex-wrap gap-1.5">
                  {p.tags.slice(0, 3).map((tg, k) => (
                    <span key={k} className="mono rounded-full bg-white/20 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-white">
                      {l(tg)}
                    </span>
                  ))}
                </div>
                <h3 className={cn('display mt-3 leading-tight text-white', i === 0 ? 'text-[26px] sm:text-[34px]' : 'text-[20px]')}>{l(p.title)}</h3>
                {i === 0 && <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-white/75 max-sm:line-clamp-2">{l(p.summary)}</p>}
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-8 sm:hidden">
          <ButtonLink to="/projektet" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />}>
            {h('allProjects')}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Stats + vision                                                      */
/* ------------------------------------------------------------------ */
export function StatsSection({ data }: { data: DataOf<'stats'> }) {
  const lang = useLang();
  const l = useL();
  const h = useDict(H);
  return (
    <section className="bg-white py-14 sm:py-24">
      <div className="container-x">
        <div className={cn('grid gap-12 lg:items-center lg:gap-16', data.image && 'lg:grid-cols-[1.1fr_1fr]')}>
          <Reveal>
            <div className="eyebrow">{h('statsEyebrow')}</div>
            <blockquote className="display mt-5 text-[30px] leading-[1.12] text-ink sm:text-[40px]">{lang === 'sq' ? '„' : '“'}{l(data.quote)}{lang === 'sq' ? '“' : '”'}</blockquote>
            <div className="mono mt-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-muted">
              <span className="h-px w-8 bg-ink/30" /> {h('vision')}
            </div>
          </Reveal>
          {data.image && (
            <Reveal delay={120} className="relative">
              <div className="relative aspect-[2/1] overflow-hidden rounded-3xl bg-ink">
                <Img src={data.image} alt="" className="h-full w-full object-cover" />
              </div>
            </Reveal>
          )}
        </div>
        <dl className="mt-16 grid grid-cols-2 border-t border-line lg:grid-cols-4">
          {data.items.map((s, i) => (
            <Reveal key={i} delay={i * 80} className={cn('border-line py-8 pr-4 lg:px-8', i % 2 === 1 && 'border-l pl-5 sm:pl-8', i > 1 && 'border-t lg:border-t-0', i >= 2 && i % 2 === 0 && 'lg:border-l', i === 0 && 'lg:pl-0')}>
              <dt className="display whitespace-nowrap text-[40px] leading-none tracking-[-0.045em] text-ink sm:text-[60px] xl:text-[68px]">{s.value}</dt>
              <dd className="mono mt-4 max-w-[22ch] text-[11px] uppercase leading-relaxed tracking-[0.14em] text-muted">{l(s.label)}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Blog                                                                */
/* ------------------------------------------------------------------ */
export function BlogSection({ data }: { data: DataOf<'blog'> }) {
  const l = useL();
  const lang = useLang();
  const h = useDict(H);
  const all = useDb((s) => s.posts);
  const posts = useMemo(() => all.filter((p) => p.published).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3), [all]);
  if (!posts.length) return null;
  return (
    <section className="bg-paper py-14 sm:py-24">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow={l(data.eyebrow)}
            title={l(data.title)}
            action={
              <ButtonLink to="/blog" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />}>
                {h('allPosts')}
              </ButtonLink>
            }
          />
        </Reveal>
        <div className="mt-8 grid gap-5 sm:mt-12 md:grid-cols-3 md:gap-6 lg:gap-8">
          {posts.map((p, i) => (
            <Reveal key={p.id} delay={i * 90}>
              <Link to={`/blog/${p.slug}`} className="group flex items-center gap-4 md:block">
                <div className="aspect-square w-[108px] shrink-0 overflow-hidden rounded-2xl bg-sand md:aspect-[4/3] md:w-full">
                  <Img src={p.cover} small alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <div className="min-w-0 md:mt-5">
                  <div className="text-[13px] text-muted">
                    {l(p.tag)} · {date(p.publishedAt, lang)}
                  </div>
                  <h3 className="mt-1 text-[16px] font-semibold leading-snug tracking-[-0.015em] text-ink transition-colors group-hover:text-brand-700 md:mt-1.5 md:text-[21px]">{l(p.title)}</h3>
                  <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-muted max-md:hidden">{l(p.excerpt)}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */
const FAQ_FIRST = 5;

export function FaqSection({ data }: { data: DataOf<'faq'> }) {
  const l = useL();
  const h = useDict(H);
  const settings = useSettings();
  const [all, setAll] = useState(false);
  const items = all ? data.items : data.items.slice(0, FAQ_FIRST);
  const rest = data.items.length - items.length;
  return (
    <section className="bg-white py-14 sm:py-24">
      <div className="container-x grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <Reveal>
          <SectionHeading eyebrow={l(data.eyebrow)} title={l(data.title)} />
          <div className="mt-8 max-lg:hidden">
            <FaqHelp phone={settings.phone} email={settings.email} />
          </div>
        </Reveal>
        <Reveal delay={120}>
          <Accordion items={items.map((it) => ({ title: l(it.q), content: l(it.a) }))} />
          {rest > 0 && (
            <button type="button" onClick={() => setAll(true)} className="mt-5 inline-flex h-11 items-center rounded-full border border-ink/20 px-5 text-[14.5px] font-semibold text-ink transition-colors hover:border-ink">
              {h('moreQuestions', { n: rest })}
            </button>
          )}
          <div className="mt-8 lg:hidden">
            <FaqHelp phone={settings.phone} email={settings.email} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function FaqHelp({ phone, email }: { phone: string; email: string }) {
  const h = useDict(H);
  const row = 'inline-flex items-center gap-2.5 font-semibold text-ink transition-colors hover:text-brand-700';
  return (
    <div className="border-t-2 border-ink pt-4">
      <h3 className="text-[17px] font-semibold text-ink">{h('helpTitle')}</h3>
      <p className="mt-1 text-[14.5px] leading-relaxed text-muted">{h('helpText')}</p>
      <div className="mt-4 flex flex-col items-start gap-2.5 text-[15px]">
        <a href={`tel:${phone.replace(/\s/g, '')}`} className={row}>
          <Phone className="h-4 w-4 text-brand-600" /> {phone}
        </a>
        <a href={`mailto:${email}`} className={row}>
          <Mail className="h-4 w-4 text-brand-600" /> {email}
        </a>
        <Link to="/faqe/si-te-pergatisni-skedaret" className={row}>
          <FileText className="h-4 w-4 text-brand-600" /> {h('artworkGuide')}
        </Link>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Instagram                                                           */
/* ------------------------------------------------------------------ */
export function InstagramSection({ data }: { data: DataOf<'instagram'> }) {
  const l = useL();
  const h = useDict(H);
  const settings = useSettings();
  const url = `https://www.instagram.com/${settings.instagram}/`;
  return (
    <section className="bg-white py-14 sm:py-24">
      <div className="container-x">
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <a href={url} target="_blank" rel="noreferrer" className="eyebrow inline-flex items-center gap-2">
                <InstagramIcon className="h-4 w-4" /> @{settings.instagram}
              </a>
              <h2 className="display mt-3 text-[34px] leading-tight sm:text-[44px]">
                <Accent text={l(data.title)} />
              </h2>
            </div>
            <a href={url} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 self-start rounded-full bg-ink px-5 text-sm font-semibold text-white transition hover:bg-ink-soft sm:self-auto">
              <InstagramIcon className="h-4 w-4" /> {h('follow')}
            </a>
          </div>
        </Reveal>
        <div className="mt-10 grid grid-cols-3 gap-2 sm:gap-3 md:grid-cols-6">
          {data.images.map((src, i) => (
            <Reveal key={i} delay={i * 60}>
              <a href={url} target="_blank" rel="noreferrer" className="group relative block aspect-square overflow-hidden rounded-2xl bg-sand" aria-label={`Instagram ${i + 1}`}>
                <Img src={src} small alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <span className="absolute inset-0 grid place-items-center bg-ink/0 text-white opacity-0 transition group-hover:bg-ink/35 group-hover:opacity-100">
                  <InstagramIcon className="h-7 w-7" />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Closing CTA — custom packaging → quote request                       */
/* ------------------------------------------------------------------ */
export function CtaSection({ data }: { data: DataOf<'cta'> }) {
  const l = useL();
  const h = useDict(H);
  const settings = useSettings();
  const sampleKit = useDb((s) => s.products.find((p) => p.id === 'p-mostra' && p.status === 'active'));
  return (
    <section id="oferta" className="scroll-mt-28 bg-paper pt-4">
      <div className="container-x">
        <Reveal>
          <div className="relative isolate grid overflow-hidden rounded-3xl bg-ink text-white lg:grid-cols-[1.25fr_1fr]">
            <DielineTexture id="shop-cta-dieline" />
            <div className="pointer-events-none absolute -left-24 -top-24 -z-10 h-[420px] w-[420px] rounded-full bg-brand-600/35 blur-[120px]" />
            <div className="relative flex flex-col justify-center px-6 py-9 sm:px-12 sm:py-16 lg:py-20 lg:pl-16 lg:pr-6">
              <div className="mono flex items-center gap-2.5 text-[11.5px] uppercase tracking-[0.18em] text-white/60">
                <RegMark className="h-[18px] w-[18px] text-brand-400" /> {l(data.eyebrow)}
              </div>
              <h2 className="display mt-5 text-[40px] leading-[0.98] sm:text-[56px] xl:text-[64px]">
                <Accent text={l(data.title)} accentClassName="text-brand-400" />
              </h2>
              <p className="mt-6 max-w-xl text-[16.5px] leading-relaxed text-white/70">{l(data.text)}</p>
              <div className="mt-9 flex flex-wrap gap-3">
                <ButtonLink to="/kerko-oferte" size="lg" iconRight={<ArrowRight className="h-4 w-4" />}>
                  {h('quoteBtn')}
                </ButtonLink>
                {sampleKit && (
                  <ButtonLink to={`/produkt/${sampleKit.slug}`} size="lg" variant="outlineLight">
                    {h('sampleBtn')}
                  </ButtonLink>
                )}
              </div>
              <div className="mono mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-[12.5px] text-white/60">
                <span className="inline-flex items-center gap-2 text-white/80">
                  <CmykDots /> {h('reply')}
                </span>
                <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="hover:text-white">
                  {settings.phone}
                </a>
                <a href={`mailto:${settings.email}`} className="hover:text-white">
                  {settings.email}
                </a>
              </div>
            </div>
            {data.image && (
              <div className="relative px-10 pb-12 sm:px-16 lg:py-16 lg:pl-6 lg:pr-16">
                <div className="relative mx-auto aspect-square w-full max-w-[420px] lg:max-w-none">
                  <CropMarks tone="light" gap={9} len={16} />
                  <div className="h-full w-full overflow-hidden rounded-3xl bg-white shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)]">
                    <Img src={data.image} alt="" className="h-full w-full object-cover" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

