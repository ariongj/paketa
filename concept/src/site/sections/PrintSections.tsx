// Print-industry homepage sections: industries served, production technology, partner / equipment logos.
import { useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Accent, Reveal } from '@/components/ui/misc';
import { ButtonLink } from '@/components/ui/Button';
import { SectionHeading } from '@/site/components/SectionHeading';
import { Place } from '@/site/components/Place';
import { TechExplorer } from '@/site/components/company/TechExplorer';
import { useDict, useL } from '@/i18n';
import { cn, thumb } from '@/lib/utils';
import { H, type DataOf } from './HomeSections';
import { RegMark } from './motifs';

/** "points" is stored as one bullet per line. */
const lines = (s: string) =>
  s
    .split('\n')
    .map((x) => x.replace(/^[-•·*]\s*/, '').trim())
    .filter(Boolean);

/* ------------------------------------------------------------------ */
/* Industries                                                          */
/* ------------------------------------------------------------------ */
export function IndustriesSection({ data }: { data: DataOf<'industries'> }) {
  const l = useL();
  const h = useDict(H);
  const [active, setActive] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const items = data.items;
  if (!items.length) return null;
  const idx = Math.min(active, items.length - 1);
  const cur = items[idx];
  const pick = (i: number) => {
    setActive(i);
    const box = tabs.current;
    const el = box?.children[i] as HTMLElement | undefined;
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  };
  // fetch the next picture while the pointer is on its way to the tab
  const warm = (src: string) => {
    const img = new Image();
    img.src = window.innerWidth < 1000 ? thumb(src) : src;
  };

  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow={l(data.eyebrow)}
            title={l(data.title)}
            subtitle={l(data.subtitle)}
            action={
              <ButtonLink to="/industrite" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />} className="max-sm:hidden">
                {h('allIndustries')}
              </ButtonLink>
            }
          />
        </Reveal>
        <div ref={tabs} role="group" aria-label={l(data.eyebrow)} className="no-scrollbar relative -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:mt-10 sm:px-6 lg:mx-0 lg:flex-wrap lg:px-0">
          {items.map((it, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={i === idx}
              onPointerEnter={() => it.image && warm(it.image)}
              onClick={() => pick(i)}
              className={cn(
                'h-11 shrink-0 rounded-full border px-5 text-[14.5px] font-semibold transition-colors',
                i === idx ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-soft hover:border-ink/40 hover:text-ink',
              )}
            >
              {l(it.title)}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-center lg:gap-10 xl:gap-14">
          {cur.image && <Place image={cur.image} alt={l(cur.title)} className="max-sm:rounded-2xl" />}
          <div key={idx} className="animate-fade-in">
            <h3 className="display text-[28px] leading-[1.05] text-ink sm:text-[34px]">{l(cur.title)}</h3>
            <ul className="mt-5 border-t border-line">
              {lines(l(cur.points)).map((p, k) => (
                <li key={k} className={cn('border-b border-line py-2.5 text-[15px] leading-snug text-ink-soft', k > 3 && 'max-lg:hidden')}>
                  {p}
                </li>
              ))}
            </ul>
            {cur.href && (
              <ButtonLink to={cur.href} variant="dark" className="mt-6" iconRight={<ArrowRight className="h-4 w-4" />}>
                {h('viewIndustry')}
              </ButtonLink>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Technology                                                          */
/* ------------------------------------------------------------------ */
export function TechnologySection({ data }: { data: DataOf<'technology'> }) {
  const l = useL();
  const h = useDict(H);
  const [at, setAt] = useState(0);
  if (!data.items.length) return null;
  return (
    <section className="bg-ink py-16 text-white sm:py-24">
      <div className="container-x">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="mono flex items-center gap-2.5 text-[11.5px] uppercase tracking-[0.18em] text-brand-300">
              <RegMark className="h-4 w-4" /> {l(data.eyebrow)}
            </div>
            <h2 className="display mt-4 text-[34px] leading-[1.02] sm:text-[52px]">
              <Accent text={l(data.title)} accentClassName="text-brand-400" />
            </h2>
            {l(data.text) && <p className="mt-4 text-[16px] leading-relaxed text-white/65">{l(data.text)}</p>}
          </div>
          <ButtonLink to="/teknologjia" variant="outlineLight" className="self-start md:self-auto" iconRight={<ArrowRight className="h-4 w-4" />}>
            {h('learnMore')}
          </ButtonLink>
        </Reveal>
        <div className="mt-10 sm:mt-14">
          <TechExplorer
            tone="dark"
            active={at}
            onPick={setAt}
            image={data.image}
            items={data.items.map((it, i) => ({ key: String(i), title: l(it.title), text: l(it.text), scene: it.scene }))}
          />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Partner / equipment logos                                           */
/* ------------------------------------------------------------------ */
export function LogosSection({ data }: { data: DataOf<'logos'> }) {
  const l = useL();
  const logos = data.logos.filter((x) => x.image);
  if (!logos.length) return null;
  return (
    <section className="border-y border-line bg-white">
      <div className="container-x flex flex-col gap-8 py-12 lg:flex-row lg:items-center lg:gap-16 lg:py-14">
        {l(data.title) && <p className="mono max-w-[320px] shrink-0 text-[11px] uppercase leading-relaxed tracking-[0.16em] text-muted">{l(data.title)}</p>}
        <ul className="grid flex-1 grid-cols-3 items-center gap-x-6 gap-y-8 sm:grid-cols-5">
          {logos.map((g, i) => (
            <li key={i} className="flex justify-center">
              <img src={g.image} alt={g.name} title={g.name} loading="lazy" className="h-11 w-auto max-w-full object-contain opacity-60 mix-blend-multiply grayscale transition duration-300 [clip-path:inset(3px)] hover:opacity-100 sm:h-14" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
