// How each of the eight processes works, as a moving drawing (640 × 400 units). One scene is mounted at a time.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import './tech-scenes.css';

const W = 640;
const H = 400;
const C = { cyan: '#00a3e0', magenta: '#e6007e', yellow: '#ffe500', key: '#1b1a1c', red: '#d23517', butter: '#f2c14b', green: '#1d4b39', mint: '#bfe0cf', cobalt: '#2846c4', sky: '#aed0e6', pink: '#f2b9b0', plum: '#5b2333', paper: '#fbfaf7', metal: '#3a3a3f' };
const pc = (v: number, of: number) => `${(v / of) * 100}%`;
const vars = (v: Record<string, string>) => v as CSSProperties;

/** A drawing over the whole stage. */
const Draw = ({ children, className }: { children: ReactNode; className?: string }) => (
  <svg viewBox={`0 0 ${W} ${H}`} className={cn('absolute inset-0 h-full w-full overflow-visible', className)} aria-hidden>
    {children}
  </svg>
);
/** A box placed in stage units. */
const Part = ({ x, y, w, h, className, style, children }: { x: number; y: number; w: number; h: number; className?: string; style?: CSSProperties; children?: ReactNode }) => (
  <div className={cn('absolute', className)} style={{ left: pc(x, W), top: pc(y, H), width: pc(w, W), height: pc(h, H), ...style }}>
    {children}
  </div>
);
/** A window onto the stage: what is inside keeps the stage's units, only the strip between x and x + w shows. */
const Zone = ({ x, w, children }: { x: number; w: number; children: ReactNode }) => (
  <div className="absolute inset-y-0 overflow-hidden" style={{ left: pc(x, W), width: pc(w, W) }}>
    <div className="absolute inset-y-0" style={{ left: pc(-x, w), width: pc(W, w) }}>
      {children}
    </div>
  </div>
);
/** Something that moves over the whole stage. */
const Move = ({ name, t, d, ease, className, style, children }: { name: string; t: number; d?: number; ease?: string; className?: string; style?: CSSProperties; children: ReactNode }) => (
  <div className={cn('ts-a absolute inset-0', className)} style={{ ...vars({ '--n': `ts-${name}`, '--t': `${t}s`, ...(d ? { '--d': `${d}s` } : {}), ...(ease ? { '--e': ease } : {}) }), ...style }}>
    {children}
  </div>
);
/** An endless belt: the same piece every `period` units, moving to the right. */
const Flow = ({ period, t, children }: { period: number; t: number; children: (i: number) => ReactNode }) => {
  const n = Math.ceil(W / period) + 1;
  return (
    <Move name="flow" t={t} style={vars({ '--p': pc(period, W) })}>
      <Draw>
        {Array.from({ length: n + 1 }, (_, i) => (
          <g key={i} transform={`translate(${(i - 1) * period} 0)`}>
            {children(i)}
          </g>
        ))}
      </Draw>
    </Move>
  );
};
const shade = (c: string) => `linear-gradient(90deg, rgb(0 0 0 / 0.45), rgb(255 255 255 / 0.05) 22%, rgb(255 255 255 / 0.55) 38%, rgb(255 255 255 / 0.05) 58%, rgb(0 0 0 / 0.5)), ${c}`;
const Roller = ({ x, w, y = 60, h = 280, color, label }: { x: number; w: number; y?: number; h?: number; color: string; label?: string }) => (
  <>
    <Part x={x + w * 0.32} y={y - 16} w={w * 0.36} h={h + 32} style={{ background: shade('#8d8f94') }} className="rounded-[2px]" />
    <Part x={x} y={y} w={w} h={h} className="ts-roller" style={{ background: shade(color) }}>
      {label && <span className="absolute inset-x-0 bottom-[6%] text-center font-mono font-medium text-white" style={{ fontSize: '2.3cqw' }}>{label}</span>}
    </Part>
  </>
);
const multiply: CSSProperties = { mixBlendMode: 'multiply' };

/* 1 ------------------------------------------------------------------ offset: four plates, one ink each */
const Apple = ({ inks }: { inks: number }) => (
  <g transform="translate(20 105)" style={{ isolation: 'isolate' }}>
    <rect width="150" height="190" rx="2" fill={C.paper} />
    {inks > 0 && (
      <g fill={C.cyan} style={multiply}>
        <rect x="8" y="16" width="134" height="104" opacity=".22" /><path d="M78 46c4-18 20-26 38-24-2 18-18 28-38 24z" /><rect x="10" y="5" width="9" height="7" />
      </g>
    )}
    {inks > 1 && (
      <g fill={C.magenta} style={multiply}>
        <path d="M75 50c-9-8-38-6-38 24 0 22 16 36 26 36 6 0 8-2 12-2s6 2 12 2c10 0 26-14 26-36 0-30-29-32-38-24z" /><rect x="8" y="120" width="134" height="62" opacity=".32" /><rect x="22" y="5" width="9" height="7" />
      </g>
    )}
    {inks > 2 && (
      <g fill={C.yellow} style={multiply}>
        <path d="M75 50c-9-8-38-6-38 24 0 22 16 36 26 36 6 0 8-2 12-2s6 2 12 2c10 0 26-14 26-36 0-30-29-32-38-24z" /><path d="M78 46c4-18 20-26 38-24-2 18-18 28-38 24z" /><rect x="8" y="120" width="134" height="62" /><rect x="34" y="5" width="9" height="7" />
      </g>
    )}
    {inks > 3 && (
      <g fill={C.key} style={multiply}>
        <path d="M75 52c0-10 1-16 5-24" stroke={C.key} strokeWidth="4" fill="none" strokeLinecap="round" /><text x="75" y="161" textAnchor="middle" fontSize="33" fontWeight="700" letterSpacing="-1.5">mollë</text><rect x="46" y="5" width="9" height="7" />
      </g>
    )}
  </g>
);
function Offset() {
  const at = [120, 250, 380, 510];
  const cut = [0, 142, 272, 402, 532, W];
  return (
    <>
      {cut.slice(0, -1).map((x, i) => (
        <Zone key={x} x={x} w={cut[i + 1] - x}>
          <Flow period={230} t={4.4}>{() => <Apple inks={i} />}</Flow>
        </Zone>
      ))}
      {[C.cyan, C.magenta, C.yellow, C.key].map((c, i) => <Roller key={c} x={at[i]} w={44} color={c} label={'CMYK'[i]} />)}
    </>
  );
}

/* 2 ------------------------------------------------------------------ digital labels: every label can be different */
const FLAVOURS = [
  { name: 'mjedër', bg: C.pink, fg: C.red },
  { name: 'limon', bg: C.butter, fg: C.green },
  { name: 'mente', bg: C.mint, fg: C.green },
  { name: 'boronicë', bg: C.sky, fg: C.cobalt },
];
const Web = ({ y, h }: { y: number; h: number }) => <Part x={0} y={y} w={W} h={h} style={{ background: 'linear-gradient(#efe4cb, #f7efdc 12%, #f2e8d1 88%, #dccfb1)' }} className="shadow-[0_14px_24px_-14px_rgb(18_16_20/0.5)]" />;
function DigitalLabels() {
  const label = (k: number, printed: boolean) => {
    const f = FLAVOURS[k];
    return (
      <g key={k} transform={`translate(${k * 116 + 10} 143)`}>
        <rect width="96" height="114" rx="9" fill={printed ? f.bg : '#fffdf8'} />
        {printed && (
          <>
            <circle cx="48" cy="44" r="25" fill={f.fg} /><circle cx="40" cy="36" r="6" fill="#fff" opacity=".35" />
            <text x="48" y="92" textAnchor="middle" fontSize="19" fontWeight="700" letterSpacing="-.8" fill={f.fg}>{f.name}</text>
            <text x="48" y="105" textAnchor="middle" fontSize="8" className="font-mono" fill={f.fg}>nr. 0{k + 1}</text>
          </>
        )}
      </g>
    );
  };
  return (
    <>
      <Web y={128} h={144} />
      {[false, true].map((on) => (
        <Zone key={String(on)} x={on ? 320 : 0} w={320}>
          <Flow period={464} t={8.5}>{() => FLAVOURS.map((_, k) => label(k, on))}</Flow>
        </Zone>
      ))}
      <Part x={268} y={74} w={104} h={252} className="rounded-[1.6cqw] shadow-[0_24px_40px_-18px_rgb(18_16_20/0.7)]" style={{ background: 'linear-gradient(90deg,#1b1a1c,#3b3b41 45%,#232226)' }}>
        <div className="absolute inset-x-[14%] top-[7%] flex justify-between">
          {[C.cyan, C.magenta, C.yellow, '#0b0b0c', '#fff'].map((c) => <span key={c} className="aspect-[2/5] w-[14%] rounded-[0.5cqw] ring-1 ring-white/15" style={{ background: c }} />)}
        </div>
        <div className="ts-a absolute inset-x-[12%] bottom-[8%] h-[1.4%] rounded-full bg-[#7ff0c4]" style={vars({ '--n': 'ts-pulse', '--t': '1.1s' })} />
      </Part>
    </>
  );
}

/* 3 ------------------------------------------------------------------ flexo: reel to reel, eight inks, UV light */
const FlexoLabel = ({ n }: { n: number }) => (
  <g transform="translate(9 150)">
    <rect width="82" height="100" rx="8" fill="#fffdf8" />
    <g clipPath="url(#ts-fl)">
      {n > 0 && <rect width="82" height="100" fill={C.sky} />}
      {n > 1 && <circle cx="41" cy="44" r="27" fill={C.cobalt} />}
      {n > 2 && <circle cx="60" cy="27" r="11" fill={C.butter} />}
      {n > 3 && <path d="M0 72c14-9 27-9 41 0s27 9 41 0v28H0z" fill={C.red} />}
      {n > 4 && <path d="M0 82c14-9 27-9 41 0s27 9 41 0v18H0z" fill={C.plum} />}
      {n > 5 && <text x="41" y="50" textAnchor="middle" fontSize="17" fontWeight="700" letterSpacing="-.8" fill="#fff">pastër</text>}
      {n > 6 && <text x="41" y="96" textAnchor="middle" fontSize="8" fill="#fff" className="font-mono">1 L</text>}
      {n > 7 && <path d="M-6 62 46-8h20L-6 88z" fill="#fff" opacity=".28" />}
    </g>
  </g>
);
function Flexo() {
  const inks = [C.cyan, C.cobalt, C.butter, C.red, C.plum, '#f4f2ec', '#e9e6df', '#cfd6da'];
  const x = (i: number) => 100 + i * 41;
  const cut = [0, ...inks.map((_, i) => x(i) + 11), W];
  const reel = (left: number, w: number) => (
    <Part x={left} y={124} w={w} h={152} className="overflow-hidden rounded-[0.8cqw] shadow-[0_18px_30px_-14px_rgb(18_16_20/0.6)]" style={{ background: shade('#eadfc6') }}>
      <span className="absolute inset-x-0 top-1/2 h-[24%] -translate-y-1/2 bg-ink/10" />
    </Part>
  );
  return (
    <>
      <Web y={136} h={128} />
      <svg width="0" height="0" className="absolute" aria-hidden><clipPath id="ts-fl"><rect width="82" height="100" rx="8" /></clipPath></svg>
      {cut.slice(0, -1).map((a, i) => (
        <Zone key={a} x={a} w={cut[i + 1] - a}>
          <Flow period={100} t={1.5}>{() => <FlexoLabel n={i} />}</Flow>
        </Zone>
      ))}
      {inks.map((c, i) => <Roller key={i} x={x(i)} w={22} y={96} h={208} color={c} />)}
      <Part x={452} y={92} w={66} h={216} className="rounded-[1.2cqw] shadow-[0_20px_34px_-16px_rgb(18_16_20/0.7)]" style={{ background: 'linear-gradient(90deg,#1b1a1c,#3b3b41 45%,#232226)' }}>
        <span className="absolute inset-x-0 top-[7%] text-center font-mono text-white" style={{ fontSize: '2.1cqw' }}>UV</span>
      </Part>
      <Part x={438} y={136} w={94} h={128} className="ts-a rounded-full" style={{ background: 'radial-gradient(closest-side, rgb(170 120 255 / 0.95), rgb(140 90 255 / 0.35) 55%, transparent)', ...vars({ '--n': 'ts-pulse', '--t': '0.9s' }) }}><i /></Part>
      {reel(-16, 74)}
      {reel(566, 92)}
    </>
  );
}

/* a flat carton: four walls, a glue flap, lids and floors */
const WALLS = [[146, 92], [238, 62], [300, 92], [392, 62]];
const OUTLINE = (() => {
  const top = WALLS.map(([x, w], i) => (i % 2 ? `L${x + 4} 130 L${x + 9} 96 H${x + w - 9} L${x + w - 4} 130` : `L${x} 130 V78 H${x + w} V130`)).join(' ');
  const bottom = [...WALLS].reverse().map(([x, w], i) => (i % 2 ? `L${x + w} 270 V322 H${x} V270` : `L${x + w - 4} 270 L${x + w - 9} 304 H${x + 9} L${x + 4} 270`)).join(' ');
  return `M146 130 ${top} L454 130 L472 142 V258 L454 270 ${bottom} Z`;
})();
const CREASES = 'M146 130H454M146 270H454M238 130V270M300 130V270M392 130V270M454 130V270';
const Blank = ({ design, id }: { design?: 0 | 1 | 2; id: string }) => {
  const d = [
    { bg: C.red, fg: C.butter, name: 'versioni A' },
    { bg: C.cobalt, fg: C.sky, name: 'versioni B' },
    { bg: C.green, fg: C.mint, name: 'versioni C' },
  ][design ?? 0];
  return (
    <g>
      <clipPath id={id}><path d={OUTLINE} /></clipPath>
      <path d={OUTLINE} fill={C.paper} />
      {design !== undefined && (
        <g clipPath={`url(#${id})`}>
          <rect x="120" y="60" width="380" height="280" fill={d.bg} />
          {design === 0 && [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <path key={i} d={`M${100 + i * 46} 340 l110 -290 h18 l-110 290z`} fill={d.fg} opacity=".9" />)}
          {design === 1 && Array.from({ length: 66 }, (_, i) => <circle key={i} cx={132 + (i % 11) * 33 + (Math.floor(i / 11) % 2) * 16} cy={84 + Math.floor(i / 11) * 45} r="8.5" fill={d.fg} />)}
          {design === 2 && [0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M120 ${92 + i * 44}q24 -22 48 0t48 0t48 0t48 0t48 0t48 0t48 0t48 0`} stroke={d.fg} strokeWidth="9" fill="none" />)}
          {[146, 300].map((x) => (
            <g key={x}>
              <rect x={x + 10} y="172" width="72" height="56" rx="5" fill={C.paper} /><text x={x + 46} y="205" textAnchor="middle" fontSize="13.5" fontWeight="700" letterSpacing="-.4" fill={d.bg}>{d.name}</text>
            </g>
          ))}
        </g>
      )}
      <path d={CREASES} stroke={design === undefined ? '#cfc9bd' : 'rgb(0 0 0 / 0.22)'} strokeWidth="1.6" strokeDasharray="5 4" fill="none" />
    </g>
  );
};

/* 4 ------------------------------------------------------------------ digital print on board: a new design on every sheet */
function DigitalCartons() {
  return (
    <>
      <Draw className="drop-shadow-[0_16px_20px_rgb(18_16_20/0.28)]"><Blank id="ts-b0" /></Draw>
      {([0, 1, 2] as const).map((k) => (
        <div key={k} className="absolute inset-y-0 overflow-hidden" style={{ left: pc(126, W), width: pc(390, W) }}>
          <Move name="show" t={10.5} d={k * 3.5 - 10.5} className="overflow-hidden">
            <Move name="show-in" t={10.5} d={k * 3.5 - 10.5}>
              <div className="absolute inset-y-0" style={{ left: pc(-126, 390), width: pc(W, 390) }}>
                <Draw><Blank id={`ts-b${k + 1}`} design={k} /></Draw>
              </div>
            </Move>
          </Move>
        </div>
      ))}
      <Part x={40} y={34} w={560} h={16} className="rounded-full" style={{ background: 'linear-gradient(#9a9ca1,#dcdde0 45%,#85878c)' }} />
      <Move name="head" t={3.5}>
        <Part x={98} y={22} w={56} h={330} className="rounded-[1.3cqw] shadow-[0_22px_36px_-16px_rgb(18_16_20/0.75)]" style={{ background: 'linear-gradient(90deg,#1b1a1c,#3f3f45 45%,#232226)' }}>
          <div className="absolute inset-x-0 top-[34%] flex flex-col items-center gap-[1.4cqw]">
            {[C.cyan, C.magenta, C.yellow, '#0b0b0c'].map((c) => <span key={c} className="h-[2.6cqw] w-[2.6cqw] rounded-full ring-1 ring-white/20" style={{ background: c }} />)}
          </div>
        </Part>
      </Move>
    </>
  );
}

/* 5 ------------------------------------------------------------------ die-cutting */
function DieCut() {
  return (
    <>
      <Move name="sheet" t={6.6} ease="cubic-bezier(.6,0,.3,1)">
        <Draw className="drop-shadow-[0_14px_18px_rgb(18_16_20/0.25)]"><Blank id="ts-d1" design={0} /></Draw>
        <Move name="waste" t={6.6}>
          <Draw>
            <path fillRule="evenodd" fill="#f3eee4" d={`M96 50H522V350H96Z ${OUTLINE}`} />
            {[[104, 58], [508, 58], [104, 336], [508, 336]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y + 3}h6m-3 -3v6`} stroke={C.key} strokeWidth="1" />)}
          </Draw>
        </Move>
      </Move>
      <Move name="die" t={6.6} ease="ease-in-out">
        <Draw className="drop-shadow-[0_30px_26px_rgb(18_16_20/0.35)]">
          <rect x="86" y="40" width="446" height="320" rx="6" fill="#d8b685" /><rect x="86" y="40" width="446" height="320" rx="6" fill="none" stroke="#a9835a" strokeWidth="3" />
          {[72, 128, 186, 240, 296, 334].map((y) => <path key={y} d={`M92 ${y}c90 -7 150 7 240 0s120 5 194 -1`} stroke="#b98f5f" strokeWidth="1.2" fill="none" opacity=".6" />)}
          <path d={OUTLINE} fill="none" stroke="#4a4c52" strokeWidth="5" strokeLinejoin="round" /><path d={OUTLINE} fill="none" stroke="#eceef0" strokeWidth="1.8" strokeLinejoin="round" />
          <path d={CREASES} stroke="#4a4c52" strokeWidth="3" strokeDasharray="9 5" fill="none" />
          {[[104, 58], [514, 58], [104, 342], [514, 342]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill="#4a4c52" />)}
        </Draw>
      </Move>
    </>
  );
}

/* 6 ------------------------------------------------------------------ folding and gluing, in real space */
const u = (n: number) => `calc(${n} * 100cqw / ${W})`;
function Wall({ w, art, children, first }: { w: number; art: ReactNode; children?: ReactNode; first?: boolean }) {
  const face = 'absolute inset-0 overflow-hidden [backface-visibility:hidden]';
  return (
    <div className={cn('absolute top-0 h-full origin-left [transform-style:preserve-3d]', !first && 'ts-a left-full')} style={{ width: u(w), ...(first ? { left: 0 } : vars({ '--n': 'ts-fold', '--t': '7.5s', '--e': 'cubic-bezier(.5,0,.3,1)' })) }}>
      <div className={face} style={{ background: C.red }}>{art}</div>
      <div className={cn(face, '[transform:rotateY(180deg)]')} style={{ background: 'linear-gradient(90deg,#efe9dc,#f8f5ee)' }} />
      {children}
    </div>
  );
}
function Glue() {
  const front = (
    <svg viewBox="0 0 118 160" className="h-full w-full">
      <circle cx="59" cy="62" r="34" fill={C.butter} /><circle cx="59" cy="62" r="18" fill={C.red} /><text x="59" y="130" textAnchor="middle" fontSize="25" fontWeight="700" letterSpacing="-1" fill="#fff">ëmbël</text>
    </svg>
  );
  const side = (
    <svg viewBox="0 0 70 160" className="h-full w-full">
      <rect width="70" height="160" fill="#b62c12" />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx="35" cy={20 + i * 30} r="6" fill={C.butter} />)}
    </svg>
  );
  return (
    <div className="ts-a absolute inset-0 [perspective:210cqw]" style={vars({ '--n': 'ts-turn', '--t': '7.5s' })}>
      <Move name="box" t={7.5} ease="cubic-bezier(.5,0,.3,1)" className="[transform-style:preserve-3d]">
        <div className="absolute [transform-style:preserve-3d]" style={{ left: pc(320, W), top: pc(112, H), height: u(160), width: 0 }}>
          <Wall w={118} art={front} first>
            <Wall w={70} art={side}>
              <Wall w={118} art={front}>
                <Wall w={70} art={side}>
                  <div className="absolute left-full top-[4%] h-[92%]" style={{ width: u(16), background: '#f3eee4' }}>
                    <div className="ts-a absolute inset-x-[25%] inset-y-[4%] origin-top rounded-full bg-[#7fd0f0]" style={vars({ '--n': 'ts-glue', '--t': '7.5s' })} />
                  </div>
                </Wall>
              </Wall>
            </Wall>
          </Wall>
        </div>
      </Move>
    </div>
  );
}

/* 7 ------------------------------------------------------------------ varnish */
const GLOSS = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 270"><g transform="translate(118 118)">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-46" rx="24" ry="40" transform="rotate(${a})"/>`).join('')}<circle r="14"/></g><text x="214" y="148" font-family="DM Sans Variable,Arial,sans-serif" font-size="66" font-weight="700" letter-spacing="-3">lule</text><rect x="218" y="170" width="150" height="7" rx="3.5"/></svg>`;
const mask = `url("data:image/svg+xml,${encodeURIComponent(GLOSS)}") center / 100% 100% no-repeat`;
function Varnish() {
  return (
    <>
      <Part x={100} y={65} w={440} h={270} className="overflow-hidden rounded-[1.4cqw] shadow-[0_30px_44px_-22px_rgb(18_16_20/0.7)]" style={{ background: '#28305c' }}>
        <div className="absolute inset-0" style={{ background: '#323b6d', mask, WebkitMask: mask }} />
        <div className="absolute inset-0" style={{ mask, WebkitMask: mask }}>
          <Move name="coat" t={7} className="overflow-hidden">
            <Move name="coat-in" t={7}>
              <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg,#9da8ea 0%,#6b79c9 30%,#5563b4 62%,#8794dd 100%)' }} />
            </Move>
          </Move>
          <Move name="glint" t={7} ease="ease-in-out">
            <div className="absolute inset-y-0 left-0 w-[46%] -skew-x-12" style={{ background: 'linear-gradient(90deg,transparent,rgb(255 255 255 / 0.95) 50%,transparent)' }} />
          </Move>
        </div>
        <Move name="lamp" t={7}>
          <div className="absolute inset-y-0 left-0 w-[11%]" style={{ background: 'linear-gradient(90deg,transparent,rgb(190 160 255 / 0.85) 45%,#fff 50%,rgb(190 160 255 / 0.85) 55%,transparent)' }} />
        </Move>
      </Part>
    </>
  );
}

/* 8 ------------------------------------------------------------------ checking every box */
function Check8({ bad, ok }: { bad: string; ok: string }) {
  const T = 9;
  const box = (wrong?: boolean) => (
    <g transform="translate(0 134)">
      <rect width="104" height="132" rx="3" fill={C.butter} />
      <g transform={wrong ? 'translate(13 -9) rotate(7 52 60)' : undefined}>
        <circle cx="52" cy="48" r="27" fill={wrong ? '#b98a86' : C.red} /><path d="M52 32c9 9 9 22 0 32-9-10-9-23 0-32z" fill={C.paper} /><text x="52" y="106" textAnchor="middle" fontSize="25" fontWeight="700" letterSpacing="-1" fill={C.key}>çaj</text>
      </g>
      <rect width="104" height="132" rx="3" fill="none" stroke="rgb(0 0 0 / 0.16)" />
    </g>
  );
  const frame = (color: string) => (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
      <path d="M2 18V2h14M84 2h14v16M98 82v16H84M16 98H2V82" fill="none" stroke={color} strokeWidth="5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
  const chip = 'absolute left-1/2 top-[-22%] inline-flex -translate-x-1/2 items-center whitespace-nowrap rounded-full font-semibold text-white shadow-lg';
  const chipStyle = { fontSize: '2.3cqw', padding: '0.9cqw 1.8cqw', gap: '0.9cqw' };
  return (
    <>
      <Part x={0} y={258} w={W} h={34} style={{ background: 'linear-gradient(#5b5d63,#2f3035 40%,#232327)' }} />
      <Move name="flow" t={T} style={vars({ '--p': pc(600, W) })}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
          const x = -600 + 48 + i * 150;
          if (i === 7) return null; // the wrong box of the round before has already left the belt
          return i === 3 ? (
            <Move key={i} name="reject" t={T}><Draw><g transform={`translate(${x} 0)`}>{box(true)}</g></Draw></Move>
          ) : (
            <Draw key={i}><g transform={`translate(${x} 0)`}>{box()}</g></Draw>
          );
        })}
      </Move>
      <Part x={246} y={114} w={148} h={172}>
        {frame('rgb(18 16 20 / 0.35)')}
        <div className="absolute inset-0 overflow-hidden"><Move name="scan" t={2.25} ease="ease-in-out"><div className="absolute inset-x-[4%] top-1/2 h-[1.2cqw] -translate-y-1/2 rounded-full" style={{ background: 'linear-gradient(transparent,rgb(210 53 23 / 0.75),transparent)' }} /></Move></div>
        <div className="ts-a absolute inset-0" style={vars({ '--n': 'ts-okrow', '--t': `${T}s` })}>
          <Move name="ok" t={T / 4} d={(-T / 4) * 0.783}>
            {frame('#1f8a5b')}<span className={cn(chip, 'bg-[#1f8a5b]')} style={chipStyle}><Check style={{ width: '2.4cqw', height: '2.4cqw' }} strokeWidth={3} /> {ok}</span>
          </Move>
        </div>
        <Move name="bad" t={T}>
          {frame(C.red)}<span className={cn(chip, 'bg-brand-600')} style={chipStyle}><X style={{ width: '2.4cqw', height: '2.4cqw' }} strokeWidth={3} /> {bad}</span>
        </Move>
      </Part>
    </>
  );
}

const SCENES: Record<string, { bg: string; still: string; draw: (w: { bad: string; ok: string }) => ReactNode }> = {
  'offset-b1': { bg: '#e4dccf', still: '1.6s', draw: () => <Offset /> },
  'digital-labels': { bg: '#c5dacd', still: '2s', draw: () => <div className="absolute inset-0 scale-[1.28]"><DigitalLabels /></div> },
  'flexo-led': { bg: '#b9cfdd', still: '.7s', draw: () => <Flexo /> },
  'digital-cartons': { bg: '#e9c3b9', still: '1.2s', draw: () => <DigitalCartons /> },
  'die-cutting': { bg: '#cfc5dd', still: '3.3s', draw: () => <DieCut /> },
  'folder-gluing': { bg: '#ecd9a0', still: '3.1s', draw: () => <Glue /> },
  'uv-coating': { bg: '#dcdad6', still: '4s', draw: () => <Varnish /> },
  'finishing-qc': { bg: '#c5dacd', still: '6.4s', draw: (w) => <div className="absolute inset-0 origin-[50%_54%] scale-[1.32]"><Check8 {...w} /></div> },
};
export const hasScene = (id: string | undefined): id is string => !!id && id in SCENES;

export function TechScene({ id, label, words, className }: { id: string; label: string; words: { bad: string; ok: string }; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const s = SCENES[id];
  if (!s) return null;
  return (
    <div ref={ref} role="img" aria-label={label} data-run={run} className={cn('ts', className)} style={{ background: s.bg, ...vars({ '--still': s.still }) }}>
      <div key={id} className="absolute inset-0 animate-fade-in">{s.draw(words)}</div>
    </div>
  );
}
