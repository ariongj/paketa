import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Rotate3d } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Img } from '@/components/ui/misc';
import { useDict, useL, useLang } from '@/i18n';
import { cn } from '@/lib/utils';
import { href } from '@/lib/paths';
import { useActiveProducts } from '@/store/hooks';
import { tierRows, unitMoney } from '@/site/components/product/print';
import { matchProduct, SD, STUDIO_PATH, studioApi, type StudioConfig } from './model';

/** Examples to switch between: ids of studio examples (SAMPLES in src/studio/studio.js) and their two colours. */
const PICKS = [
  { id: 'luksoze', sq: 'Me motiv', en: 'Patterned', a: '#1f4d3a', b: '#d6b25a' },
  { id: 'premium', sq: 'Premium', en: 'Premium', a: '#f6f5f2', b: 'var(--color-brand-600)' },
  { id: 'butik', sq: 'Folje ari', en: 'Gold foil', a: '#17171a', b: '#d6b25a' },
  { id: 'kafe', sq: 'Kraft', en: 'Kraft', a: '#b98b5d', b: '#d9a39c' },
  { id: 'ngjyre', sq: 'Ngjyrë e plotë', en: 'Full colour', a: 'var(--color-brand-600)', b: '#f6f5f2' },
];
const STAGE = 'ebebec';
const STEPS = 7;
/** Height of the sticky header; the stage sits right under it. */
const TOP = 72;
/** Where the still version stops: the bag in parts, every part labelled. */
const PARTS = 5.75;

type Look = Pick<StudioConfig, 'paper' | 'handle' | 'foil' | 'board'>;

/** What each step says; it follows the example on show (kraft has no laminate, paper handles are glued, and so on). */
function useSteps(look: Look) {
  const t = useDict(SD);
  return useMemo(() => {
    const art = look.paper === 'art';
    const through = look.handle === 'rope' || look.handle === 'ribbon';
    return [
      { title: t('mk0'), text: art ? (look.foil ? t('mk0Foil') : t('mk0Art')) : t('mk0Kraft') },
      { title: t('mk1'), text: t('mk1Text') },
      { title: t('mk2'), text: t('mk2Text') },
      { title: t('mk3'), text: t('mk3Text') },
      { title: t('mk4'), text: [look.board && t('mk4Board'), through ? t('mk4Through') : t('mk4Glued')].filter(Boolean).join(' ') },
      { title: t('mk5'), text: art ? t('mk5Art') : t('mk5Kraft') },
      { title: t('mk6'), text: t('mk6Text') },
    ];
  }, [t, look]);
}

/** 3D drawn by the processor alone, without a graphics card, would crawl. */
const SOFTWARE_3D = /swiftshader|llvmpipe|softpipe|software|basic render/i;
/** Can this device show the moving version? Otherwise it gets the still one (automated tests are let through). */
const canPlay = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !navigator.webdriver });
    if (!gl) return false;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return navigator.webdriver || !SOFTWARE_3D.test(name);
  } catch {
    return false;
  }
};
/** The visitor asked the browser to save data: the model then waits until the section is close. */
const savesData = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/**
 * Homepage centrepiece, right under the hero: how a paper bag is made. The stage stays in place while the page scrolls;
 * the scroll position turns a flat printed sheet into the finished bag, takes it apart with a label on every part, and
 * ends with a bag the visitor can turn and open in the studio. The model is the studio itself (studio.html in its
 * "story" mode), so what is shown is what can be ordered. three.js loads after the page is up, drawing stops while the
 * section is off screen, and visitors who prefer less motion get the bag in parts beside the same steps as a list.
 */
export function BagStory() {
  const t = useDict(SD);
  const l = useL();
  const lang = useLang();
  const products = useActiveProducts();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const visible = useRef(false);
  const [webgl] = useState(canPlay);
  const [calm] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  const still = calm || !webgl;
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [pick, setPick] = useState(PICKS[0].id);
  const [cfg, setCfg] = useState<StudioConfig | null>(null);
  const [look, setLook] = useState<Look>({ paper: 'art', handle: 'rope', foil: true, board: true });
  const steps = useSteps(look);
  const [src] = useState(() => href(`/studio.html?embed=1&story=1&bg=${STAGE}&sample=${PICKS[0].id}&lang=${lang}`));

  // Load once the page has settled, or as soon as the visitor scrolls toward it; draw only while it is on screen.
  useEffect(() => {
    const el = stage.current;
    if (!el || !webgl) return;
    // not in the middle of a scroll: starting the 3D takes a moment
    let idle = 0;
    let scrolled = 0;
    const onScroll = () => {
      scrolled = performance.now();
    };
    const start = () => {
      if (performance.now() - scrolled < 300) idle = window.setTimeout(start, 200);
      else setLive(true);
    };
    if (!savesData()) idle = window.setTimeout(start, 2500);
    window.addEventListener('scroll', onScroll, { passive: true });
    const near = new IntersectionObserver(([e]) => e.isIntersecting && setLive(true), { rootMargin: '50% 0px' });
    const seen = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
      studioApi(frame.current)?.setActive(e.isIntersecting);
    });
    near.observe(el);
    seen.observe(el);
    return () => {
      window.clearTimeout(idle);
      window.removeEventListener('scroll', onScroll);
      near.disconnect();
      seen.disconnect();
    };
  }, [webgl]);

  /** The part of the stage the text leaves free: beside it on wide screens, above it on narrow ones. */
  const layout = useCallback(() => {
    const box = stage.current?.getBoundingClientRect();
    const text = caption.current?.getBoundingClientRect();
    if (!box || !text || !box.width || !box.height) return;
    const beside = !still && window.innerWidth >= 1024;
    studioApi(frame.current)?.setFrame(
      still
        ? { l: 0.02, r: 0.02, t: 0.03, b: 0.03 }
        : beside
          ? { l: (text.right - box.left + 28) / box.width, r: 0.025, t: 0.045, b: 0.045 }
          : { l: 0.02, r: 0.02, t: 0.025, b: (box.bottom - text.top + 6) / box.height },
    );
  }, [still]);

  /** Tells the model how far the visitor has scrolled through the section. */
  const follow = useCallback(
    (now = false) => {
      const el = section.current;
      const box = stage.current;
      if (!el || !box) return;
      if (still) {
        studioApi(frame.current)?.setStory(PARTS, true);
        return;
      }
      const range = el.offsetHeight - box.offsetHeight;
      const at = range > 0 ? Math.min(1, Math.max(0, (TOP - el.getBoundingClientRect().top) / range)) * STEPS : 0;
      studioApi(frame.current)?.setStory(at, now);
      setStep(Math.min(STEPS - 1, Math.floor(at + 0.02)));
    },
    [still],
  );

  useEffect(() => {
    let queued = 0;
    const onScroll = () => {
      if (queued) return;
      queued = requestAnimationFrame(() => {
        queued = 0;
        follow();
      });
    };
    // a phone also reports a new size when its address bar slides away: only a real change of the stage counts
    let size = '';
    const onResize = () => {
      const now = `${window.innerWidth}|${stage.current?.offsetWidth}|${stage.current?.offsetHeight}`;
      if (now !== size) layout();
      size = now;
      follow();
    };
    follow();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(queued);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [follow, layout]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const d = e.data as { source?: string; type?: string; config?: StudioConfig } | null;
      if (d?.source !== 'shop-studio') return;
      if (d.config) {
        const { paper, handle, foil, board } = d.config;
        setCfg(d.config);
        setLook((o) => (o.paper === paper && o.handle === handle && o.foil === foil && o.board === board ? o : { paper, handle, foil, board }));
      }
      if (d.type !== 'ready') return;
      layout();
      follow(true);
      studioApi(frame.current)?.setActive(visible.current);
      setReady(true);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [follow, layout]);

  useEffect(() => {
    if (!ready) return;
    studioApi(frame.current)?.setLang(lang);
    layout();
  }, [lang, ready, layout]);

  const choose = (id: string) => {
    setPick(id);
    studioApi(frame.current)?.loadSample(id);
  };

  const go = (n: number) => {
    const el = section.current;
    const box = stage.current;
    if (!el || !box) return;
    const range = el.offsetHeight - box.offsetHeight;
    // a little into the step, where its movement has finished
    const to = window.scrollY + el.getBoundingClientRect().top - TOP + (range * (n + (n === 0 ? 0 : 0.8))) / STEPS;
    window.scrollTo({ top: to, behavior: 'smooth' });
  };

  const match = useMemo(() => (cfg ? matchProduct(cfg, products) : null), [cfg, products]);
  const from = useMemo(() => (match ? Math.min(...tierRows(match.product, match.options).map((r) => r.unit)) : 0), [match]);

  const picks = (
    <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 py-1 lg:flex-wrap lg:overflow-visible" role="radiogroup" aria-label={t('showPick')}>
      {PICKS.map((p) => (
        <button
          key={p.id}
          type="button"
          role="radio"
          aria-checked={p.id === pick}
          onClick={() => choose(p.id)}
          className={cn(
            'inline-flex h-9 shrink-0 items-center gap-2 rounded-full pl-2 pr-3.5 text-[12.5px] font-semibold ring-1 transition-colors',
            p.id === pick ? 'bg-ink text-white ring-ink' : 'bg-white/90 text-ink ring-line hover:bg-white',
          )}
        >
          <span className="h-5 w-5 rounded-full ring-1 ring-black/10" style={{ background: `linear-gradient(135deg, ${p.a} 58%, ${p.b} 58%)` }} />
          {p[lang]}
        </button>
      ))}
    </div>
  );
  const actions = (
    <div className="flex flex-wrap items-center gap-2.5">
      <ButtonLink to={`${STUDIO_PATH}?sample=${pick}`} size="lg" className="!px-6 max-sm:h-12" iconRight={<ArrowRight className="h-4 w-4" />}>
        {t('bandCta')}
      </ButtonLink>
      <ButtonLink to="/produktet/qese-letre" size="lg" variant="outline" className="!px-5 max-sm:hidden">
        {t('showSecond')}
      </ButtonLink>
    </div>
  );
  const price = match && from > 0 && (
    <p className="text-[13.5px] text-ink-soft">
      <span className="font-semibold text-ink">{l(match.product.name)}</span> · {t('fromPrice')} <span className="font-mono tabular-nums">{unitMoney(from, lang)}</span> {t('perPiece')}
    </p>
  );
  const eyebrow = (
    <div className="eyebrow flex items-center gap-2 whitespace-nowrap max-[374px]:!tracking-[0.05em]">
      <Rotate3d className="h-4 w-4 shrink-0" /> {t('mkEyebrow')}
    </div>
  );
  const model = (
    <>
      <Img
        src="/images/studio/nga-fleta.webp"
        alt={t('mkAlt')}
        className={cn(
          'absolute object-contain !duration-500',
          still ? 'inset-0 h-full w-full p-6' : 'inset-x-[4%] bottom-[44%] top-[3%] h-[53%] w-[92%] lg:inset-y-[6%] lg:left-[38%] lg:right-[3%] lg:h-[88%] lg:w-[59%]',
          ready && '!opacity-0',
        )}
      />
      {live && (
        <iframe
          ref={frame}
          src={src}
          title={t('mkFrame')}
          tabIndex={-1}
          className={cn('absolute inset-0 h-full w-full border-0 transition-opacity duration-500 [@media(pointer:coarse)]:pointer-events-none', ready ? 'opacity-100' : 'opacity-0')}
        />
      )}
    </>
  );

  if (still)
    return (
      <section ref={section} className="bg-[#ebebec] py-14 sm:py-20" aria-label={t('mkEyebrow')}>
        <div className="container-x grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <div ref={caption}>
            {eyebrow}
            <ol className="mt-5 space-y-5">
              {steps.map((s, i) => (
                <li key={i} className="grid grid-cols-[2rem_1fr]">
                  <span className="pt-1 font-mono text-[12px] text-brand-600">{i + 1}</span>
                  <div>
                    <h2 className="display text-[22px] leading-tight text-ink">{s.title}</h2>
                    <p className="mt-1 text-[14.5px] leading-relaxed text-ink-soft">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-7 space-y-4">
              {webgl && picks}
              {actions}
            </div>
          </div>
          <div ref={stage} className="relative h-[520px] overflow-hidden rounded-[28px] ring-1 ring-line lg:sticky lg:top-24 lg:h-[min(720px,calc(100svh-120px))]">
            {model}
          </div>
        </div>
      </section>
    );

  return (
    <section ref={section} className="relative h-[calc(385svh+100svh)] bg-[#ebebec] lg:h-[calc(455svh+100svh)]" aria-label={t('mkEyebrow')}>
      <div ref={stage} className="sticky overflow-hidden" style={{ top: TOP, height: `calc(100svh - ${TOP}px)` }}>
        {model}
        <div className="pointer-events-none absolute inset-0">
          <div className="container-x flex h-full flex-col justify-end pb-4 sm:pb-6 lg:justify-center lg:pb-0">
            <div ref={caption} className="w-full rounded-[22px] bg-white/95 p-4 ring-1 ring-line sm:p-6 lg:w-[420px] lg:bg-transparent lg:p-0 lg:ring-0">
              <div className="flex items-center justify-between gap-3">
                {eyebrow}
                <button
                  type="button"
                  onClick={() => go(STEPS - 1)}
                  className={cn('pointer-events-auto inline-flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-ink-soft transition-opacity hover:text-ink', step === STEPS - 1 && 'invisible opacity-0')}
                >
                  {t('mkSkip')} <ArrowDown className="h-3.5 w-3.5 max-[374px]:hidden" />
                </button>
              </div>
              <div className="pointer-events-auto mt-1 flex gap-1.5 lg:mt-2.5">
                {steps.map((s, i) => (
                  <button key={i} type="button" onClick={() => go(i)} aria-label={`${i + 1}. ${s.title}`} aria-current={i === step ? 'step' : undefined} className="group flex-1 py-2">
                    <span className={cn('block h-[3px] rounded-full transition-colors duration-300', i <= step ? 'bg-brand-600' : 'bg-ink/15 group-hover:bg-ink/35')} />
                  </button>
                ))}
              </div>
              {/* All steps share one place, so the text never jumps and the model always knows how much room it has. */}
              <ol className="mt-1.5 grid grid-cols-[minmax(0,1fr)] lg:mt-6">
                {steps.map((s, i) => {
                  const on = i === step;
                  return (
                    <li
                      key={i}
                      className={cn(
                        'col-start-1 row-start-1 transition-[opacity,transform,visibility] ease-out',
                        // the old text is gone before the new one comes in, so they never sit on top of each other
                        on ? 'visible opacity-100 delay-100 duration-300' : cn('invisible opacity-0 duration-100', i < step ? '-translate-y-3' : 'translate-y-3'),
                      )}
                    >
                      <h2 className="display text-[25px] leading-[1.08] text-ink sm:text-[34px] lg:text-[46px] lg:leading-[1.02] xl:text-[52px]">{s.title}</h2>
                      <p className={cn('mt-2 text-[14px] leading-relaxed text-ink-soft sm:text-[15.5px] lg:mt-4 lg:text-[17px]', i === STEPS - 1 && 'max-lg:hidden')}>{s.text}</p>
                      {i === STEPS - 1 && (
                        <div className="mt-2.5 space-y-2.5 lg:mt-6 lg:space-y-5">
                          <div className="pointer-events-auto">{picks}</div>
                          <div className="max-sm:hidden">{price}</div>
                          <div className="pointer-events-auto">{actions}</div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
