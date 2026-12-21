// Print motifs used sparingly on the storefront: crop marks, registration target, CMYK colour bar and the
// logo-chevron texture for dark sections. Purely decorative — always aria-hidden.
import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';

/**
 * Four corner crop marks drawn OUTSIDE the parent box (parent must be `relative`).
 * `gap` = distance from the corner, `len` = mark length (px).
 */
export function CropMarks({ className, gap = 8, len = 14, tone = 'dark' }: { className?: string; gap?: number; len?: number; tone?: 'dark' | 'light' | 'brand' }) {
  const colour = tone === 'light' ? 'bg-white/45' : tone === 'brand' ? 'bg-brand-600' : 'bg-ink/35';
  const o = gap + len;
  const h = (s: CSSProperties) => <span className={cn('absolute h-px', colour)} style={{ width: len, ...s }} />;
  const v = (s: CSSProperties) => <span className={cn('absolute w-px', colour)} style={{ height: len, ...s }} />;
  return (
    <span aria-hidden className={cn('pointer-events-none absolute inset-0', className)}>
      {h({ top: 0, left: -o })}
      {v({ left: 0, top: -o })}
      {h({ top: 0, right: -o })}
      {v({ right: 0, top: -o })}
      {h({ bottom: 0, left: -o })}
      {v({ left: 0, bottom: -o })}
      {h({ bottom: 0, right: -o })}
      {v({ right: 0, bottom: -o })}
    </span>
  );
}

/** Corner ticks drawn INSIDE a card (hover detail for tiles). */
export function CornerTicks({ className, size = 12 }: { className?: string; size?: number }) {
  const base = 'absolute border-current';
  const s = { width: size, height: size };
  return (
    <span aria-hidden className={cn('pointer-events-none absolute inset-3', className)}>
      <span className={cn(base, 'left-0 top-0 border-l border-t')} style={s} />
      <span className={cn(base, 'right-0 top-0 border-r border-t')} style={s} />
      <span className={cn(base, 'bottom-0 left-0 border-b border-l')} style={s} />
      <span className={cn(base, 'bottom-0 right-0 border-b border-r')} style={s} />
    </span>
  );
}

/** Registration target (⊕ with a centre dot). Inherits `currentColor`. */
export function RegMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn('h-4 w-4', className)} fill="none" stroke="currentColor" strokeWidth={1.25} aria-hidden>
      <circle cx="12" cy="12" r="6.5" />
      <path d="M12 1v22M1 12h22" />
      <circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Thin CMYK colour bar (solids then 50% tints), like the control strip on a press sheet. */
export function ColorBar({ className, tints = true }: { className?: string; tints?: boolean }) {
  const solids = ['bg-cyan', 'bg-magenta', 'bg-yellow', 'bg-key'];
  return (
    <span aria-hidden className={cn('flex h-1.5 overflow-hidden', className)}>
      {solids.map((c) => (
        <span key={c} className={cn('flex-1', c)} />
      ))}
      {tints &&
        solids.map((c) => (
          <span key={`${c}-t`} className={cn('flex-1 opacity-50', c, c === 'bg-key' && 'bg-ink-soft opacity-100')} />
        ))}
    </span>
  );
}

/** Small CMYK swatch row (4 squares) — eyebrow-sized detail. */
export function CmykDots({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('inline-flex gap-[3px]', className)}>
      {['bg-cyan', 'bg-magenta', 'bg-yellow', 'bg-key ring-1 ring-white/25'].map((c) => (
        <span key={c} className={cn('h-1.5 w-1.5 rounded-[1px]', c)} />
      ))}
    </span>
  );
}

/* The flat net of a folding carton: cut lines solid, folds dashed. Tiled as a faint texture on dark sections. */
export function DielineNet() {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
      <path d="M20 60H36V50Q36 40 46 40H74Q84 40 84 50V60H132V34H180V60H204V44Q204 38 210 38H222Q228 38 228 44V60H232V132H228V148Q228 154 222 154H210Q204 154 204 148V132H180V158H132V132H84V142Q84 152 74 152H46Q36 152 36 142V132H20L12 124V68Z" />
      <path strokeDasharray="5 5" d="M20 60V132M36 60H84M36 132H84M84 60V132M132 60V132M132 60H180M132 132H180M180 60V132M204 60H228M204 132H228" />
    </g>
  );
}

/** Faint tiled carton nets for dark sections. Parent must be `relative`. */
export function DielineTexture({ className, id = 'shop-dieline' }: { className?: string; id?: string }) {
  return (
    <svg aria-hidden className={cn('pointer-events-none absolute inset-0 h-full w-full text-white/[0.085] [mask-image:radial-gradient(ellipse_80%_70%_at_85%_10%,black,transparent_75%)]', className)}>
      <defs>
        <pattern id={id} width="300" height="236" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
          <DielineNet />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
