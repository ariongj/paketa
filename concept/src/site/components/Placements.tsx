import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import type { HeroSlide, Placement, PlacementPosition } from '@/lib/types';
import { objectPos, type PlacementX } from '@/admin/components/store/placements';
import { Accent, Img } from '@/components/ui/misc';
import { useL } from '@/i18n';
import { usePlacements } from '@/store/hooks';
import { cn } from '@/lib/utils';

/** A campaign slide from Slideshow & banners in the shape the hero uses. */
export const toHeroSlide = (p: Placement): HeroSlide => ({ id: p.id, image: p.image, eyebrow: p.eyebrow, title: p.title, subtitle: p.subtitle, primary: p.cta, secondary: p.secondary ?? { label: { sq: '', en: '' }, href: '' } });

const isExternal = (h: string) => /^(https?:|mailto:|tel:)/.test(h);

/** Catalogue card: the words on plain ground, the picture next to them. */
function Card({ p, className }: { p: PlacementX; className: string }) {
  const l = useL();
  const body = (
    <>
      <span className="flex min-w-0 flex-col justify-center py-5 pl-5 pr-3 text-white sm:py-6 sm:pl-6">
        <span className="display text-[20px] leading-[1.1] sm:text-[23px]"><Accent text={l(p.title)} accentClassName="text-white" /></span>
        {l(p.subtitle) && <span className="mt-2 line-clamp-3 text-[13.5px] leading-snug text-white/70">{l(p.subtitle)}</span>}
        {l(p.cta.label) && <span className="mt-3.5 inline-flex items-center gap-1.5 text-[14px] font-semibold">{l(p.cta.label)} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>}
      </span>
      <span className="relative overflow-hidden">
        <Img src={p.image} small alt={l(p.alt)} style={{ objectPosition: objectPos(p.focal) }} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
      </span>
    </>
  );
  const cls = cn('group grid min-h-[176px] w-[86%] shrink-0 snap-start grid-cols-[1.35fr_1fr] overflow-hidden rounded-2xl bg-ink sm:w-[60%]', className);
  return isExternal(p.cta.href) ? <a href={p.cta.href} className={cls}>{body}</a> : <Link to={p.cta.href || '/produktet'} className={cls}>{body}</Link>;
}

function Banner({ p }: { p: PlacementX }) {
  const l = useL();
  const body = (
    <>
      <Img src={p.image} alt={l(p.alt)} style={{ objectPosition: objectPos(p.focal) }} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
      {/* the overlay strength chosen in the CMS, densest behind the text */}
      <span aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(90deg, rgb(19 19 21 / ${Math.min(0.92, p.overlay / 100 + 0.42)}) 0%, rgb(19 19 21 / ${p.overlay / 100 + 0.12}) 55%, rgb(19 19 21 / ${p.overlay / 160}) 100%)` }} />
      <span className="relative flex h-full max-w-[34rem] flex-col justify-center p-6 text-white sm:p-12">
        {l(p.eyebrow) && <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/75">{l(p.eyebrow)}</span>}
        <span className="display mt-2 text-[32px] leading-[1.05] sm:text-[46px]"><Accent text={l(p.title)} accentClassName="text-white" /></span>
        {l(p.subtitle) && <span className="mt-2.5 text-[16px] leading-snug text-white/80">{l(p.subtitle)}</span>}
        {l(p.cta.label) && <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold">{l(p.cta.label)} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>}
      </span>
    </>
  );
  const cls = 'group relative isolate block min-h-[260px] overflow-hidden rounded-[22px] bg-ink sm:rounded-[32px]';
  return isExternal(p.cta.href) ? <a href={p.cta.href} className={cls}>{body}</a> : <Link to={p.cta.href || '/produktet'} className={cls}>{body}</Link>;
}

/** Live banners of a position (Online Store → Slideshow & banners): one wide banner on the homepage, up to three cards in the catalogue. */
export function PlacementBanners({ position, className }: { position: Exclude<PlacementPosition, 'home-hero' | 'bar'>; className?: string }) {
  const list = (usePlacements(position) as PlacementX[]).filter((p) => p.image).slice(0, position === 'catalog' ? 3 : 1);
  if (!list.length) return null;
  if (position === 'catalog' && list.length > 1)
    return (
      <section className={cn('container-x', className)}>
        <div className={cn('no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6', list.length === 2 ? 'md:mx-0 md:grid md:grid-cols-2 md:gap-4 md:px-0' : 'lg:-mx-8 lg:scroll-px-8 lg:px-8 xl:mx-0 xl:grid xl:grid-cols-3 xl:gap-4 xl:px-0')}>
          {list.map((p) => <Card key={p.id} p={p} className={list.length === 2 ? 'md:w-auto' : 'md:w-[44%] xl:w-auto'} />)}
        </div>
      </section>
    );
  return (
    <section className={cn('container-x', className)}>
      {list.map((p) => <Banner key={p.id} p={p} />)}
    </section>
  );
}
