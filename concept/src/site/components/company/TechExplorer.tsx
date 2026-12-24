// Pick a process, see how it works. Used by the technology page (all details) and by the homepage section (titles and texts from the CMS).
import { useEffect, useRef, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Img } from '@/components/ui/misc';
import { defineDict, useDict } from '@/i18n';
import { cn } from '@/lib/utils';
import { pad2 } from './data';
import { TechScene, hasScene } from './TechScene';

const T = defineDict({
  sq: { list: 'Zgjidhni teknologjinë', prev: 'E mëparshmja', next: 'Tjetra', ok: 'në rregull', bad: 'hiqet', how: 'Si funksionon' },
  en: { list: 'Choose a technology', prev: 'Previous', next: 'Next', ok: 'all good', bad: 'taken out', how: 'How it works' },
});

export interface TechItem {
  key: string;
  title: string;
  text: string;
  /** Shorter name for the chips on a phone */
  short?: string;
  /** Heading above this entry in the list */
  group?: string;
  scene?: string;
  steps?: string[];
  /** Anything else to say under the steps */
  more?: ReactNode;
}

export function TechExplorer({ items, active, onPick, tone = 'light', image }: { items: TechItem[]; active: number; onPick: (i: number) => void; tone?: 'light' | 'dark'; image?: string }) {
  const t = useDict(T);
  const n = items.length;
  const at = Math.min(active, n - 1);
  const cur = items[at];
  const dark = tone === 'dark';
  const chips = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // keep the chosen chip in sight on a phone, without moving the page
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const box = chips.current;
    const el = box?.children[at] as HTMLElement | undefined;
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  }, [at]);

  if (!cur) return null;
  const round = cn('grid h-11 w-11 place-items-center rounded-full border transition', dark ? 'border-white/20 text-white hover:bg-white hover:text-ink' : 'border-ink/15 bg-white text-ink hover:border-ink hover:bg-ink hover:text-white');

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[340px_minmax(0,1fr)] xl:gap-14">
      {/* phones: chips */}
      <div ref={chips} role="group" aria-label={t('list')} className="no-scrollbar relative -mx-4 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:hidden">
        {items.map((x, i) => (
          <button
            key={x.key}
            type="button"
            aria-pressed={i === at}
            onClick={() => onPick(i)}
            className={cn(
              'inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[13.5px] font-semibold transition-colors',
              i === at ? (dark ? 'border-white bg-white text-ink' : 'border-ink bg-ink text-white') : dark ? 'border-white/20 text-white/75' : 'border-line bg-white text-ink-soft',
            )}
          >
            <span className={cn('font-mono text-[11px]', i === at ? 'text-brand-500' : 'opacity-60')}>{pad2(i + 1)}</span>
            {x.short ?? x.title}
          </button>
        ))}
      </div>
      {/* desktop: list */}
      <ul aria-label={t('list')} className="hidden lg:block">
        {items.map((x, i) => (
          <li key={x.key}>
            {x.group && x.group !== items[i - 1]?.group && <div className={cn('pb-2 font-mono text-[10.5px] uppercase tracking-[0.16em]', i > 0 && 'pt-6', dark ? 'text-white/45' : 'text-muted')}>{x.group}</div>}
            <button
              type="button"
              aria-pressed={i === at}
              onClick={() => onPick(i)}
              className={cn(
                'group flex w-full items-baseline gap-4 rounded-xl px-3.5 py-3 text-left text-[16px] font-semibold leading-snug transition-colors',
                i === at ? (dark ? 'bg-white text-ink' : 'bg-ink text-white') : dark ? 'text-white/65 hover:bg-white/8 hover:text-white' : 'text-ink-soft hover:bg-white hover:text-ink',
              )}
            >
              <span className={cn('font-mono text-[11px] font-medium', i === at ? 'text-brand-500' : 'opacity-50')}>{pad2(i + 1)}</span>
              {x.title}
            </button>
          </li>
        ))}
      </ul>

      <div className="min-w-0">
        {hasScene(cur.scene) ? (
          <TechScene id={cur.scene} label={`${t('how')}: ${cur.title}`} words={{ ok: t('ok'), bad: t('bad') }} className="rounded-2xl sm:rounded-3xl" />
        ) : (
          image && (
            <div className="aspect-[640/400] overflow-hidden rounded-2xl bg-sand sm:rounded-3xl">
              <Img src={image} alt="" className="h-full w-full object-cover" />
            </div>
          )
        )}
        <div key={cur.key} className="animate-fade-in pt-6 sm:pt-8">
          <div className="flex items-start justify-between gap-6">
            <h3 className={cn('display text-[26px] leading-[1.08] sm:text-[34px]', dark ? 'text-white' : 'text-ink')}>{cur.title}</h3>
            {n > 1 && (
              <div className="flex shrink-0 gap-2">
                <button type="button" className={round} aria-label={t('prev')} onClick={() => onPick((at - 1 + n) % n)}><ChevronLeft className="h-5 w-5" /></button>
                <button type="button" className={round} aria-label={t('next')} onClick={() => onPick((at + 1) % n)}><ChevronRight className="h-5 w-5" /></button>
              </div>
            )}
          </div>
          {cur.text && <p className={cn('mt-3 max-w-2xl text-[15.5px] leading-relaxed', dark ? 'text-white/65' : 'text-muted')}>{cur.text}</p>}
          {!!cur.steps?.length && (
            <ol className={cn('mt-6 grid gap-x-8 gap-y-4 border-t pt-6 sm:grid-cols-3', dark ? 'border-white/12' : 'border-line')}>
              {cur.steps.map((x, i) => (
                <li key={i} className={cn('flex gap-3.5 text-[14.5px] leading-snug sm:block', dark ? 'text-white/85' : 'text-ink')}>
                  <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-full font-mono text-[11.5px] font-medium sm:mb-3', dark ? 'bg-white/12 text-white' : 'bg-ink text-white')}>{i + 1}</span>
                  <span className="pt-1 sm:pt-0">{x}</span>
                </li>
              ))}
            </ol>
          )}
          {cur.more}
        </div>
      </div>
    </div>
  );
}
