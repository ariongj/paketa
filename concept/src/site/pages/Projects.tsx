import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowRight, FolderOpen } from 'lucide-react';
import type { Product, Project } from '@/lib/types';
import { Accent, EmptyState, Img, Reveal } from '@/components/ui/misc';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Breadcrumbs } from '@/site/components/SectionHeading';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { C, CtaBand } from '@/site/components/company/Blocks';
import { ProjectLightbox } from '@/site/components/company/ProjectLightbox';
import { CmykBar, Eyebrow } from '@/site/components/company/Print';
import { QUOTE_HREF } from '@/site/components/company/data';
import { Price } from '@/site/components/Price';
import { defineDict, useDict, useL } from '@/i18n';
import { site } from '@/i18n/site';
import { useDb } from '@/store/db';
import { useActiveProducts } from '@/store/hooks';
import { byShowcase, placeOf } from '@/lib/projects';
import { cn, slugify } from '@/lib/utils';

const T = defineDict({
  sq: {
    eyebrow: 'Shembuj',
    title: 'Zgjidhni një *pikënisje*',
    lead: 'Shembuj me materialin, printimin dhe mbarimin e secilit. Hapni njërin, shihni çmimin dhe ndryshojeni me dizajnin tuaj.',
    filter: 'Filtro sipas llojit të punës',
    all: 'Të gjitha',
    showing: '{n} nga {total}',
    view: 'Hap',
    emptyTitle: 'Ende nuk ka shembuj',
    emptyText: 'Na tregoni produktin tuaj dhe ju dërgojmë mostra të ngjashme.',
    emptyTagTitle: 'Asgjë me këtë etiketë',
    emptyTagText: 'Zgjidhni një etiketë tjetër ose shihni të gjithë shembujt.',
    showAll: 'Shfaq të gjitha',
  },
  en: {
    eyebrow: 'Examples',
    title: 'Pick a *starting point*',
    lead: 'Examples with the material, printing and finish of each one. Open one, see the price and change it to your own design.',
    filter: 'Filter by type of work',
    all: 'All',
    showing: '{n} of {total}',
    view: 'Open',
    emptyTitle: 'No examples yet',
    emptyText: 'Tell us about your product and we will send similar samples.',
    emptyTagTitle: 'Nothing with this tag',
    emptyTagText: 'Choose another tag or see all the examples.',
    showAll: 'Show all',
  },
});

const tagKey = (tg: { sq: string }) => slugify(tg.sq);

function ProjectTile({ p, big, product, onOpen }: { p: Project; big?: boolean; product?: Product; onOpen: () => void }) {
  const t = useDict(T);
  const l = useL();
  const place = placeOf(p);
  return (
    <button type="button" onClick={onOpen} className="group flex h-full w-full flex-col text-left" aria-label={`${t('view')}: ${l(p.title)}`}>
      <span className={cn('relative block w-full overflow-hidden rounded-2xl bg-sand', big ? 'aspect-square lg:aspect-auto lg:flex-1' : 'aspect-square')}>
        <Img src={p.image} small={!big} alt={l(p.title)} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]" />
      </span>
      <span className="block pt-3.5">
        <span className={cn('block font-semibold leading-snug text-ink transition-colors group-hover:text-brand-700', big ? 'text-[15.5px] sm:text-[17px] lg:text-[24px]' : 'text-[15.5px] sm:text-[17px]')}>{l(p.title)}</span>
        {place ? <span className="mt-1 block text-[13.5px] text-muted">{place}</span> : product && <Price product={product} size="sm" vat={false} className="mt-0.5" />}
      </span>
    </button>
  );
}

export default function Projects() {
  const ts = useDict(site);
  const t = useDict(T);
  const tc = useDict(C);
  const l = useL();
  const raw = useDb((s) => s.projects);
  const products = useActiveProducts();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState<number | null>(null);
  usePageTitle(ts('nav_projects'));

  const projects = useMemo(() => [...raw].sort(byShowcase), [raw]);

  const tags = useMemo(() => {
    const map = new Map<string, { key: string; label: Project['tags'][number]; n: number }>();
    for (const p of projects)
      for (const tg of p.tags) {
        const k = tagKey(tg);
        const cur = map.get(k);
        if (cur) cur.n++;
        else map.set(k, { key: k, label: tg, n: 1 });
      }
    return [...map.values()].sort((a, b) => b.n - a.n);
  }, [projects]);

  const active = tags.some((x) => x.key === params.get('tag')) ? (params.get('tag') as string) : '';
  const list = useMemo(() => (active ? projects.filter((p) => p.tags.some((tg) => tagKey(tg) === active)) : projects), [projects, active]);
  const select = (key: string) => setParams(key ? { tag: key } : {}, { replace: true, preventScrollReset: true });
  const bigFirst = !active && list.length >= 5;

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-paper">
        <div className="container-x pb-10 pt-8 sm:pb-14 sm:pt-12">
          <Breadcrumbs items={[{ label: ts('nav_projects') }]} />
          <div className="mt-8">
            <div className="animate-fade-up">
              <Eyebrow>{t('eyebrow')}</Eyebrow>
              <h1 className="display mt-5 text-[44px] leading-[1.0] text-ink sm:text-[66px]">
                <Accent text={t('title')} />
              </h1>
              <p className="mt-6 max-w-xl text-[17px] leading-[1.7] text-ink-soft">{t('lead')}</p>
            </div>
          </div>
        </div>
        <CmykBar className="absolute inset-x-0 bottom-0" />
      </section>

      <section className="py-8 sm:py-12">
        <div className="container-x">
          {tags.length > 1 && (
            <div className="flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-center md:justify-between">
              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0" role="tablist" aria-label={t('filter')}>
                {[{ key: '', label: t('all'), n: projects.length }, ...tags.map((x) => ({ key: x.key, label: l(x.label), n: x.n }))].map((chip) => (
                  <button
                    key={chip.key || 'all'}
                    type="button"
                    role="tab"
                    aria-selected={active === chip.key}
                    onClick={() => select(chip.key)}
                    className={cn(
                      'inline-flex h-10 shrink-0 items-center gap-2 rounded-full border pl-4 pr-2 text-[13.5px] font-semibold transition-colors',
                      active === chip.key ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-soft hover:border-ink/30 hover:text-ink',
                    )}
                  >
                    {chip.label}
                    <span className={cn('grid h-6 min-w-6 place-items-center rounded-full px-1.5 font-mono text-[10.5px]', active === chip.key ? 'bg-white/15 text-white' : 'bg-sand text-ink-soft')}>{chip.n}</span>
                  </button>
                ))}
              </div>
              <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{t('showing', { n: list.length, total: projects.length })}</span>
            </div>
          )}

          {!projects.length ? (
            <EmptyState
              className="mt-8 rounded-2xl bg-white ring-1 ring-line"
              icon={<FolderOpen className="h-6 w-6" />}
              title={t('emptyTitle')}
              text={t('emptyText')}
              action={
                <ButtonLink to={QUOTE_HREF} variant="dark" iconRight={<ArrowRight className="h-4 w-4" />}>
                  {tc('quote')}
                </ButtonLink>
              }
            />
          ) : !list.length ? (
            <EmptyState
              className="mt-8 rounded-2xl bg-white ring-1 ring-line"
              icon={<FolderOpen className="h-6 w-6" />}
              title={t('emptyTagTitle')}
              text={t('emptyTagText')}
              action={
                <Button variant="dark" onClick={() => select('')}>
                  {t('showAll')}
                </Button>
              }
            />
          ) : (
            <div key={active || 'all'} className="mt-10 grid animate-fade-up grid-cols-2 gap-x-3.5 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-3">
              {list.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 70} className={cn('h-full', bigFirst && i === 0 && 'lg:col-span-2 lg:row-span-2')}>
                  <ProjectTile p={p} big={bigFirst && i === 0} product={products.find((x) => x.id === p.productId)} onOpen={() => setOpen(i)} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <ProjectLightbox projects={list} index={open ?? 0} open={open !== null} onClose={() => setOpen(null)} onIndex={setOpen} />

      <CtaBand image="/images/vend/banjo.webp" />
    </>
  );
}
