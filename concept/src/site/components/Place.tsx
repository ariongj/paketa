// A picture of the packs where they are used. Every pack in it has a point: press it and the product comes up with its price.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, MoveHorizontal, Pointer, X } from 'lucide-react';
import type { Product } from '@/lib/types';
import { Img } from '@/components/ui/misc';
import { PLACES } from '@/data/places';
import { defineDict, useDict, useL } from '@/i18n';
import { useActiveProducts } from '@/store/hooks';
import { cn, wideSet } from '@/lib/utils';
import { Price } from './Price';

const T = defineDict({
  sq: { hint: 'Prekni një produkt në foto', pan: 'Rrëshqitni për të parë gjithçka', close: 'Mbyll', open: 'Shiko produktin' },
  en: { hint: 'Tap a product in the picture', pan: 'Swipe to see everything', close: 'Close', open: 'View product' },
});


export function Place({ image, alt, eager, className }: { image: string; alt: string; eager?: boolean; className?: string }) {
  const t = useDict(T);
  const l = useL();
  const products = useActiveProducts();
  const spots = useMemo(
    () => (PLACES[image] ?? []).map((s) => ({ ...s, item: products.find((p) => p.id === s.product) })).filter((s): s is typeof s & { item: Product } => !!s.item),
    [image, products],
  );
  const [open, setOpen] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const pan = useRef<HTMLDivElement>(null);
  const cur = spots.find((s) => s.product === open);

  // on a phone the picture is wider than the screen: start on its busiest part, not on the left edge
  useLayoutEffect(() => {
    setOpen(null);
    const el = pan.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) * 0.3;
  }, [image]);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(null);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', key);
    };
  }, [open]);

  return (
    <div ref={box} data-place className={cn('relative isolate overflow-hidden rounded-3xl bg-sand', className)}>
      <div ref={pan} className="no-scrollbar aspect-[4/5] overflow-x-auto overflow-y-hidden overscroll-x-contain sm:aspect-[16/10] sm:overflow-hidden">
        <div className="relative aspect-[16/10] h-full" onClick={() => setOpen(null)}>
          <Img src={image} srcSet={wideSet(image)} sizes="(min-width: 1024px) 900px, 160vw" eager={eager} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
          {spots.map((s, i) => {
            const on = open === s.product;
            return (
              <button
                key={s.product}
                type="button"
                aria-label={l(s.item.name)}
                aria-expanded={on}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(on ? null : s.product);
                }}
                className="group/spot absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
                style={{ left: `${Math.min(97, Math.max(3, s.x))}%`, top: `${Math.min(95, s.y)}%` }}
              >
                <span aria-hidden className="absolute h-7 w-7 animate-[spot_2.6s_ease-out_3_both] rounded-full bg-white/70" style={{ animationDelay: `${0.5 + i * 0.12}s` }} />
                <span className={cn('relative grid h-6 w-6 place-items-center rounded-full bg-white shadow-[0_2px_10px_rgb(18_16_20/0.35)] transition-transform duration-300 group-hover/spot:scale-125', on && 'scale-125')}>
                  <span className={cn('h-2.5 w-2.5 rounded-full transition-colors', on ? 'bg-brand-600' : 'bg-ink group-hover/spot:bg-brand-600')} />
                </span>
                {!on && (
                  <span className={cn('pointer-events-none absolute top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-[12.5px] font-semibold text-white opacity-0 transition-opacity duration-200 group-hover/spot:opacity-100 group-focus-visible/spot:opacity-100 sm:block', s.x > 60 ? 'right-10' : 'left-10')}>
                    {l(s.item.name)}
                  </span>
                )}
              </button>
            );
          })}
          {cur && (
            <div
              className="absolute z-10 hidden w-[320px] animate-fade-in sm:block"
              style={{ [cur.x > 55 ? 'right' : 'left']: `calc(${cur.x > 55 ? 100 - Math.min(96, cur.x) : Math.max(4, cur.x)}% + 22px)`, ...(cur.y > 50 ? { bottom: `calc(${100 - Math.min(94, cur.y)}% - 26px)` } : { top: `calc(${cur.y}% - 26px)` }) }}
              onClick={(e) => e.stopPropagation()}
            >
              <Card product={cur.item} />
            </div>
          )}
        </div>
      </div>

      {spots.length > 0 && (
        <span className={cn('pointer-events-none absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-ink/85 px-3 py-1.5 text-[12.5px] font-medium text-white transition-opacity duration-300 sm:left-4 sm:top-4', open && 'opacity-0')}>
          <MoveHorizontal className="h-3.5 w-3.5 sm:hidden" />
          <Pointer className="h-3.5 w-3.5 max-sm:hidden" />
          <span className="sm:hidden">{t('pan')}</span>
          <span className="max-sm:hidden">{t('hint')}</span>
        </span>
      )}
      {/* phones: the card sits at the bottom of the picture, where the thumb is */}
      {cur && (
        <div className="absolute inset-x-3 bottom-3 z-10 animate-fade-up sm:hidden">
          <Card product={cur.item} onClose={() => setOpen(null)} />
        </div>
      )}
    </div>
  );
}

function Card({ product, onClose }: { product: Product; onClose?: () => void }) {
  const t = useDict(T);
  const l = useL();
  return (
    <div className="relative">
      <Link to={`/produkt/${product.slug}`} className="group flex items-center gap-3.5 rounded-2xl bg-white p-2.5 pr-3.5 text-left shadow-[0_24px_60px_-20px_rgb(18_16_20/0.55)]">
        <span className="block h-[76px] w-[76px] shrink-0 overflow-hidden rounded-xl bg-sand">
          <Img src={product.images[0]} small eager alt="" className="h-full w-full object-cover" />
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn('block text-[14.5px] font-semibold leading-snug text-ink', onClose && 'pr-7')}>{l(product.name)}</span>
          <Price product={product} size="sm" vat={false} className="mt-0.5" />
          <span className="mt-1 inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand-700">
            {t('open')} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </span>
      </Link>
      {onClose && (
        <button type="button" onClick={onClose} aria-label={t('close')} className="absolute right-1.5 top-1.5 grid h-9 w-9 place-items-center rounded-full text-muted">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
