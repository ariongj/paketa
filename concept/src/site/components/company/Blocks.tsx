import type { ReactNode } from 'react';
import { ArrowRight, Mail, Phone } from 'lucide-react';
import { Accent, Img, Reveal } from '@/components/ui/misc';
import { ButtonLink } from '@/components/ui/Button';
import { defineDict, useDict } from '@/i18n';
import { useSettings } from '@/store/hooks';
import { cn, wideSet } from '@/lib/utils';
import { QUOTE_HREF, telHref } from './data';
import { Eyebrow } from './Print';

/** Strings shared by the company pages (about, technology, industries, projects). */
export const C = defineDict({
  sq: {
    quote: 'Kërko ofertë',
    products: 'Shiko produktet',
    ctaTitle: 'Le ta printojmë *markën tuaj*.',
    ctaText: 'Na tregoni produktin, sasinë dhe afatin — oferta vjen brenda 24 orësh, prova digjitale para çdo shtypi.',
  },
  en: {
    quote: 'Request a quote',
    products: 'Browse products',
    ctaTitle: 'Let’s print *your brand*.',
    ctaText: 'Tell us the product, quantity and deadline — your quote follows within 24 hours, with a digital proof before anything is printed.',
  },
});

/* ------------------------------------------------------------------ */
/* Section heading with a registration-mark eyebrow                    */
/* ------------------------------------------------------------------ */
export function Heading({
  eyebrow,
  title,
  text,
  action,
  tone = 'dark',
  align = 'left',
  className,
  as: H = 'h2',
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  action?: ReactNode;
  tone?: 'dark' | 'light';
  align?: 'left' | 'center';
  className?: string;
  as?: 'h1' | 'h2';
}) {
  return (
    <div className={cn('flex flex-col gap-6', align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between', className)}>
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <Eyebrow tone={tone} className="mb-4">{eyebrow}</Eyebrow>}
        <H className={cn('display text-[34px] leading-[1.04] sm:text-[48px]', tone === 'light' ? 'text-white' : 'text-ink')}>
          <Accent text={title} accentClassName={tone === 'light' ? 'text-brand-300' : undefined} />
        </H>
        {text && <p className={cn('mt-4 text-[16.5px] leading-relaxed', tone === 'light' ? 'text-white/65' : 'text-muted')}>{text}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Closing call-to-action band                                         */
/* ------------------------------------------------------------------ */
export function CtaBand({ image = '/images/vend/raft.webp', title, text, className }: { image?: string; title?: string; text?: string; className?: string }) {
  const t = useDict(C);
  const settings = useSettings();
  return (
    <section className={cn('pt-4', className)}>
      <div className="container-x">
        <Reveal>
          <div className="relative isolate grid overflow-hidden rounded-3xl bg-ink text-white lg:grid-cols-[1.1fr_1fr]">
            <div className="p-7 sm:p-12 lg:py-16 lg:pr-10 xl:pl-16">
              <h2 className="display text-[34px] leading-[1.02] sm:text-[50px]">
                <Accent text={title ?? t('ctaTitle')} accentClassName="text-brand-300" />
              </h2>
              <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-white/65">{text ?? t('ctaText')}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink to={QUOTE_HREF} size="lg" iconRight={<ArrowRight className="h-4 w-4" />}>
                  {t('quote')}
                </ButtonLink>
                <ButtonLink to="/produktet" size="lg" variant="outlineLight">
                  {t('products')}
                </ButtonLink>
              </div>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-white/70">
                <a href={telHref(settings.phone)} className="inline-flex items-center gap-2 transition-colors hover:text-white">
                  <Phone className="h-4 w-4 text-brand-300" /> {settings.phone}
                </a>
                <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2 transition-colors hover:text-white">
                  <Mail className="h-4 w-4 text-brand-300" /> {settings.email}
                </a>
              </div>
            </div>
            <div className="relative aspect-[16/10] max-lg:-order-1 lg:aspect-auto">
              <Img src={image} srcSet={wideSet(image)} sizes="(min-width: 1024px) 620px, 100vw" alt="" className="absolute inset-0 h-full w-full object-cover" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
