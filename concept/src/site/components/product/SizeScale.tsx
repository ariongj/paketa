// The chosen size drawn to scale next to something everybody knows: a bank card for small things, an A4 sheet for the rest.
import { useMemo } from 'react';
import type { L10n } from '@/lib/types';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { isBag } from '@/site/components/studio/model';
import { useTweenedNumber, type Configurator } from './useConfigurator';

const T = defineDict({
  sq: { card: 'kartelë bankare', a4: 'fletë A4', scale: 'Në të njëjtin shkallëzim', w: 'Gjerësia', d: 'Thellësia', h: 'Lartësia', dia: 'Diametri', label: 'Madhësia {size} pranë: {ref}' },
  en: { card: 'bank card', a4: 'A4 sheet', scale: 'Drawn to the same scale', w: 'Width', d: 'Depth', h: 'Height', dia: 'Diameter', label: 'Size {size} next to: {ref}' },
});

/** Millimetres. `round`: a diameter; no `d`: something flat, such as a label. */
interface Size {
  w: number;
  h: number;
  d: number;
  round: boolean;
}

/** Reads "24 × 10 × 32 cm", "100 × 140 mm" and "Ø 26 cm"; width × depth × height. */
export function readSize(label: L10n): Size | null {
  const s = label.sq.replace(/,/g, '.');
  const mm = (n: string, unit: string) => Number(n) * (unit === 'cm' ? 10 : 1);
  const dia = s.match(/Ø\s*([\d.]+)\s*(cm|mm)/);
  if (dia) return { w: mm(dia[1], dia[2]), h: mm(dia[1], dia[2]), d: 0, round: true };
  const m = s.match(/([\d.]+)\s*×\s*([\d.]+)(?:\s*×\s*([\d.]+))?\s*(cm|mm)/);
  if (!m) return null;
  return m[3] ? { w: mm(m[1], m[4]), d: mm(m[2], m[4]), h: mm(m[3], m[4]), round: false } : { w: mm(m[1], m[4]), h: mm(m[2], m[4]), d: 0, round: false };
}

// how far a depth of 1 goes sideways and up in the drawing
const DX = 0.42;
const DY = 0.26;
const boxW = (s: Size) => s.w + s.d * DX;
const boxH = (s: Size) => s.h + s.d * DY;

export function SizeScale({ cfg }: { cfg: Configurator }) {
  const p = cfg.product;
  const found = useMemo(() => {
    for (const o of p.options) {
      const all = o.values.map((v) => ({ id: v.id, size: readSize(v.label) })).filter((x): x is { id: string; size: Size } => !!x.size);
      const cur = all.find((x) => x.id === cfg.options[o.id]);
      if (cur) return { size: cur.size, all: all.map((x) => x.size) };
    }
    for (const s of p.specs) {
      const size = readSize(s.value);
      if (size) return { size, all: [size] };
    }
    return null;
  }, [p, cfg.options]);
  return found ? <Drawing size={found.size} all={found.all} bag={isBag(p)} /> : null;
}

function Drawing({ size, all, bag }: { size: Size; all: Size[]; bag: boolean }) {
  const t = useDict(T);
  const l = useL();
  const lang = useLang();
  const w = useTweenedNumber(size.w, 0.45);
  const h = useTweenedNumber(size.h, 0.45);
  const d = useTweenedNumber(size.d, 0.45);
  const cur = { w, h, d, round: size.round };

  // one frame for all sizes, so that a bigger size also looks bigger
  const maxW = Math.max(...all.map(boxW));
  const maxH = Math.max(...all.map((s) => boxH(s) + (bag ? s.h * 0.24 : 0)));
  const small = Math.max(maxW, maxH) <= 190;
  const ref = small ? { w: 85.6, h: 54, r: 3.2 } : { w: 210, h: 297, r: 0 };
  const gap = Math.max(maxW, ref.w) * 0.22;
  const W = maxW + gap + ref.w;
  const H = Math.max(maxH, ref.h);
  const x0 = maxW - boxW(cur);
  const px = d * DX;
  const py = d * DY;
  const line = H / 130;

  const cm = (mm: number) => `${(mm / 10).toLocaleString(lang === 'sq' ? 'de-DE' : 'en-GB', { maximumFractionDigits: 1 })} cm`;
  const rows: [string, number][] = size.round ? [[t('dia'), size.w]] : size.d ? [[t('w'), size.w], [t('d'), size.d], [t('h'), size.h]] : [[t('w'), size.w], [t('h'), size.h]];
  const name = l({ sq: rows.map((r) => cm(r[1])).join(' × '), en: rows.map((r) => cm(r[1])).join(' × ') });

  return (
    <figure data-size-scale className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-5 rounded-2xl bg-white p-4 ring-1 ring-line sm:gap-7 sm:p-5">
      <svg viewBox={`${-line} ${-line} ${W + line * 2} ${H + line * 2}`} preserveAspectRatio="xMidYMax meet" className="h-[132px] w-full sm:h-[150px]" role="img" aria-label={t('label', { size: name, ref: t(small ? 'card' : 'a4') })}>
        {/* the other sizes, as outlines behind the chosen one */}
        {all.filter((s) => s !== size).map((s, i) => {
          const sx = maxW - boxW(s);
          const line2 = { fill: 'none', stroke: 'var(--color-ink)', strokeOpacity: 0.3, strokeWidth: line, strokeDasharray: `${line * 3} ${line * 3}` };
          if (s.round) return <circle key={i} cx={sx + s.w / 2} cy={H - s.w / 2} r={s.w / 2} {...line2} />;
          const [ox, oy] = [s.d * DX, s.d * DY];
          return <path key={i} transform={`translate(${sx} ${H - s.h})`} d={`M0 0 L${ox} ${-oy} L${s.w + ox} ${-oy} L${s.w + ox} ${s.h - oy} L${s.w} ${s.h} L0 ${s.h}Z`} {...line2} />;
        })}
        {size.round ? (
          <circle cx={x0 + w / 2} cy={H - w / 2} r={w / 2} fill="var(--color-brand-600)" />
        ) : (
          <g transform={`translate(${x0} ${H - h})`}>
            {bag && (
              <g fill="none" stroke="var(--color-ink)" strokeWidth={line * 1.6} strokeLinecap="round">
                <path d={`M${w * 0.3 + px} ${-py} C${w * 0.3 + px} ${-h * 0.24 - py} ${w * 0.7 + px} ${-h * 0.24 - py} ${w * 0.7 + px} ${-py}`} opacity="0.45" />
              </g>
            )}
            {d > 0.5 && (
              <>
                <path d={`M0 0 L${px} ${-py} L${w + px} ${-py} L${w} 0Z`} fill={bag ? 'var(--color-brand-900)' : 'var(--color-brand-400)'} />
                <path d={`M${w} 0 L${w + px} ${-py} L${w + px} ${h - py} L${w} ${h}Z`} fill="var(--color-brand-800)" />
              </>
            )}
            <rect width={w} height={h} rx={d ? 0 : Math.min(w, h) * 0.05} fill="var(--color-brand-600)" />
            {bag && <path d={`M${w * 0.3} ${h * 0.07} C${w * 0.3} ${-h * 0.2} ${w * 0.7} ${-h * 0.2} ${w * 0.7} ${h * 0.07}`} fill="none" stroke="var(--color-ink)" strokeWidth={line * 1.6} strokeLinecap="round" />}
          </g>
        )}
        <g transform={`translate(${maxW + gap} ${H - ref.h})`}>
          <rect width={ref.w} height={ref.h} rx={ref.r} fill="var(--color-paper)" stroke="var(--color-ink)" strokeOpacity="0.35" strokeWidth={line} />
          {small ? (
            <>
              <rect y="8" width={ref.w} height="10" fill="var(--color-ink)" opacity="0.18" />
              <rect x="7" y="38" width="30" height="5" rx="1" fill="var(--color-ink)" opacity="0.14" />
            </>
          ) : (
            [38, 62, 86, 110, 134].map((y, i) => <rect key={y} x="28" y={y} width={i === 4 ? 90 : 154} height="7" rx="2" fill="var(--color-ink)" opacity="0.12" />)
          )}
        </g>
      </svg>
      <figcaption className="min-w-[104px] text-[13px] leading-snug">
        <dl>
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-4 border-b border-line py-1.5">
              <dt className="text-muted">{k}</dt>
              <dd className="font-semibold tabular-nums text-ink">{cm(v)}</dd>
            </div>
          ))}
        </dl>
        <span className="mt-2.5 block text-[12px] text-muted">
          {t('scale')}
          <br />
          <span className="font-semibold text-ink-soft">{t(small ? 'card' : 'a4')}</span>
        </span>
      </figcaption>
    </figure>
  );
}
