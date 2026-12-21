import { useEffect, useState } from 'react';
import { MARK_PATH, useBrand, type BrandLogo } from '@/brand';
import { cn } from '@/lib/utils';

type Tone = 'dark' | 'light' | 'mono-light' | 'mono-dark';

const colours = (tone: Tone) => ({
  mark: tone === 'mono-light' ? '#ffffff' : tone === 'mono-dark' ? 'var(--color-ink)' : tone === 'light' ? 'var(--color-brand-500)' : 'var(--color-brand-600)',
  word: tone === 'light' || tone === 'mono-light' ? '#ffffff' : 'var(--color-ink)',
});

const SIZE = 92;
const FONT = `600 ${SIZE}px "DM Sans Variable", ui-sans-serif, system-ui, sans-serif`;
let ctx: CanvasRenderingContext2D | null | undefined;

/** Width of the wordmark in logo units; measured again once DM Sans has loaded. */
function measure(name: string) {
  ctx ??= typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  if (!ctx) return name.length * SIZE * 0.55;
  ctx.font = FONT;
  return ctx.measureText(name).width - name.length * SIZE * 0.035;
}
function useWordWidth(name: string) {
  const [w, setW] = useState(() => measure(name));
  useEffect(() => {
    let on = true;
    setW(measure(name));
    document.fonts?.load(FONT, name).then(() => on && setW(measure(name)), () => undefined);
    return () => {
      on = false;
    };
  }, [name]);
  return w;
}

/** The uploaded logo when there is one, otherwise mark + shop name. Size it by height (`h-8`). */
export function Logo({ className, tone = 'dark', draft }: { className?: string; tone?: Tone; draft?: { name: string; logo?: BrandLogo } }) {
  const live = useBrand();
  const { name, logo } = draft ?? live; // `draft`: unsaved values, for the CMS preview
  const c = colours(tone);
  const word = useWordWidth(name);
  if (logo) {
    const onDark = tone === 'light' || tone === 'mono-light';
    // without a separate version for dark backgrounds, the logo is shown in white there
    return <img src={onDark ? (logo.dark ?? logo.light) : logo.light} alt={name} className={cn('h-8 w-auto max-w-[220px] object-contain object-left', onDark && !logo.dark && 'brightness-0 invert', className)} />;
  }
  return (
    <svg viewBox={`0 0 ${Math.ceil(118 + word + 4)} 100`} className={cn('h-8 w-auto', className)} role="img" aria-label={name}>
      <path d={MARK_PATH} fill={c.mark} />
      <text x="118" y="83" fill={c.word} style={{ font: FONT, letterSpacing: '-0.035em' }}>
        {name}
      </text>
    </svg>
  );
}

/** The mark on its own (avatars, map pins, small badges); the uploaded logo when there is one. */
export function LogoMark({ className, tone = 'dark', draft }: { className?: string; tone?: Tone; draft?: { name: string; logo?: BrandLogo } }) {
  const live = useBrand((s) => s.logo);
  const logo = draft ? draft.logo : live;
  if (logo) {
    const onDark = tone === 'light' || tone === 'mono-light';
    return <img src={onDark ? (logo.dark ?? logo.light) : logo.light} alt="" className={cn('h-6 w-auto object-contain', onDark && !logo.dark && 'brightness-0 invert', className)} />;
  }
  return (
    <svg viewBox="0 0 100 100" className={cn('h-6 w-auto', className)} aria-hidden>
      <path d={MARK_PATH} fill={colours(tone).mark} />
    </svg>
  );
}
