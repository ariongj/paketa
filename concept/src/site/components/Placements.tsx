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

function Banner({ p, wide }: { p: PlacementX; wide?: boolean }) {
  const l = useL();
  const body = (
    <>
      <Img src={p.image} alt={l(p.alt)} style={{ objectPosition: objectPos(p.focal) }} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
      {/* the overlay strength chosen in the CMS, densest behind the text */}
      <span aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(90deg, rgb(19 19 21 / ${Math.min(0.92, p.overlay / 100 + 0.42)}) 0%, rgb(19 19 21 / ${p.overlay / 100 + 0.12}) 55%, rgb(19 19 21 / ${p.overlay / 160}) 100%)` }} />
      <span className={cn('relative flex h-full max-w-[34rem] flex-col justify-center p-6 text-white sm:p-8', wide && 'sm:p-12')}>
        {l(p.eyebrow) && <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/75">{l(p.eyebrow)}</span>}
        <span className={cn('display mt-2 leading-[1.05]', wide ? 'text-[32px] sm:text-[46px]' : 'text-[24px] sm:text-[27px]')}><Accent text={l(p.title)} accentClassName="text-white" /></span>
        {l(p.subtitle) && <span className={cn('mt-2.5 leading-snug text-white/80', wide ? 'text-[16px]' : 'text-[13.5px]')}>{l(p.subtitle)}</span>}
        {l(p.cta.label) && <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold">{l(p.cta.label)} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>}
      </span>
    </>
  );
  const cls = cn('group relative isolate block overflow-hidden rounded-[22px] bg-ink', wide ? 'min-h-[260px] sm:rounded-[32px]' : 'min-h-[190px]');
  return isExternal(p.cta.href) ? <a href={p.cta.href} className={cls}>{body}</a> : <Link to={p.cta.href || '/produktet'} className={cls}>{body}</Link>;
}

/** Live banners of a position (Online Store → Slideshow & banners): one wide banner on the homepage, up to three cards in the catalogue. */
export function PlacementBanners({ position, className }: { position: Exclude<PlacementPosition, 'home-hero' | 'bar'>; className?: string }) {
  const list = (usePlacements(position) as PlacementX[]).filter((p) => p.image).slice(0, position === 'catalog' ? 3 : 1);
  if (!list.length) return null;
  return (
    <section className={cn('container-x', className)}>
      <div className={cn('grid gap-3 sm:gap-4', list.length === 2 && 'md:grid-cols-2', list.length === 3 && 'md:grid-cols-2 xl:grid-cols-3')}>
        {list.map((p) => <Banner key={p.id} p={p} wide={list.length === 1} />)}
      </div>
    </section>
  );
}
