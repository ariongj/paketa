import { useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { ArrowUpRight, FileText, Heart, Plus } from 'lucide-react';
import type { Product } from '@/lib/types';
import { Badge, Img } from '@/components/ui/misc';
import { Price } from './Price';
import { useDict, useL, useLang } from '@/i18n';
import { site } from '@/i18n/site';
import { common } from '@/i18n/common';
import { useUi } from '@/store/ui';
import { useSettings } from '@/store/hooks';
import { defaultOptions, discountPct } from '@/lib/pricing';
import { cn } from '@/lib/utils';
import { isRun, qtyRules, qtyText } from './product/print';

export function ProductBadges({ product, max = 3, className }: { product: Product; /** the most important ones first */ max?: number; className?: string }) {
  const tc = useDict(common);
  const pct = discountPct(product);
  const has = (b: Product['badges'][number]) => product.badges.includes(b);
  const list = [
    pct > 0 && <Badge key="pct" tone="brand">−{pct}%</Badge>,
    has('new') && <Badge key="new" tone="dark">{tc('badge_new')}</Badge>,
    has('bestseller') && <Badge key="best" tone="light" className="ring-1 ring-ink/10">{tc('badge_bestseller')}</Badge>,
    has('premium') && !has('new') && (
      <Badge key="premium" tone="light" className="text-brand-700 ring-1 ring-brand-200">
        {tc('badge_premium')}
      </Badge>
    ),
  ].filter(Boolean);
  return <div className={cn('flex flex-wrap gap-1.5', className)}>{list.slice(0, max)}</div>;
}

export function ProductCard({ product, className, priority }: { product: Product; className?: string; priority?: boolean }) {
  const t = useDict(site);
  const l = useL();
  const lang = useLang();
  const net = useSettings().pricesIncludeVat === false;
  const wish = useUi((s) => s.wishlist.includes(product.id));
  const toggleWishlist = useUi((s) => s.toggleWishlist);
  const addToCart = useUi((s) => s.addToCart);
  const setCartOpen = useUi((s) => s.setCartOpen);
  const href = `/produkt/${product.slug}`;
  const run = isRun(product);
  // Sample kits and other simple items go straight to the cart; print runs open the configurator.
  const simple = !product.quoteOnly && !run && !product.artwork && product.options.length === 0;
  const min = qtyRules(product).min;
  const meta = [
    !product.quoteOnly && net && t('exclVatShort'),
    (run || product.quoteOnly) && min > 1 && t('moq', { n: qtyText(min, lang) }),
  ].filter(Boolean);

  // the second picture is only fetched once a mouse arrives: phones never show it
  const [peek, setPeek] = useState(false);

  const quickAdd = () => {
    addToCart({ productId: product.id, qty: 1, options: defaultOptions(product), installation: false });
    toast.success(t('added'), { description: l(product.name), action: { label: t('viewCart'), onClick: () => setCartOpen(true) } });
  };

  const cta = 'flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white/95 text-[13.5px] font-semibold text-ink shadow-[0_10px_30px_-12px_rgb(18_16_20/0.45)] ring-1 ring-ink/5 transition-colors hover:bg-ink hover:text-white';

  return (
    <article className={cn('group relative flex flex-col', className)} onPointerEnter={(e) => e.pointerType === 'mouse' && setPeek(true)}>
      <div className="relative">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-white ring-1 ring-line transition-shadow duration-500 group-hover:shadow-[0_28px_60px_-34px_rgb(18_16_20/0.45)]">
          <Link to={href} aria-label={l(product.name)} className="absolute inset-0">
            <Img
              src={product.images[0]}
              small
              eager={priority}
              alt={l(product.name)}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]"
            />
            {peek && product.images[1] && <Img src={product.images[1]} small alt="" className="absolute inset-0 h-full w-full object-cover opacity-0! transition-opacity duration-700 group-hover:opacity-100!" />}
          </Link>
          <ProductBadges product={product} max={1} className="pointer-events-none absolute left-3 top-3" />
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={t('wishlist')}
            aria-pressed={wish}
            className={cn(
              'absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-sm ring-1 ring-ink/5 transition-all hover:scale-105',
              wish ? 'text-brand-600' : 'text-ink/60 hover:text-ink',
            )}
          >
            <Heart className={cn('h-4 w-4', wish && 'fill-current')} />
          </button>
          <div className="pointer-events-none absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 max-md:hidden">
            {simple ? (
              <button type="button" onClick={quickAdd} className={cta}>
                <Plus className="h-4 w-4" /> {t('addToCart')}
              </button>
            ) : (
              <Link to={href} className={cta}>
                {product.quoteOnly ? <FileText className="h-4 w-4" /> : null}
                {product.quoteOnly ? t('requestQuote') : t('chooseOptions')}
                {!product.quoteOnly && <ArrowUpRight className="h-4 w-4" />}
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-3.5">
        <h3 className="text-[15.5px] font-semibold leading-snug text-ink">
          <Link to={href} className="link-u">
            {l(product.name)}
          </Link>
        </h3>
        {l(product.short) && <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-muted max-sm:hidden">{l(product.short)}</p>}
        <div className="mt-auto pt-2.5">
          <Price product={product} size="sm" vat={false} />
          {meta.length > 0 && <p className="mt-1 text-[12.5px] leading-snug text-muted">{meta.join(' · ')}</p>}
        </div>
      </div>
    </article>
  );
}
