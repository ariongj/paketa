import { useEffect, type ReactNode } from 'react';
import { Mail, Phone, Wrench } from 'lucide-react';
import { DENSITY_SPACING, FONT_PAIRS, readTheme } from '@/admin/components/store/theme';
import { Logo, LogoMark } from '@/components/brand/Logo';
import { LangSwitcher } from '@/components/LangSwitcher';
import { defineDict, useDict, useL } from '@/i18n';
import { useSettings } from '@/store/hooks';
import { useUi } from '@/store/ui';
import { cn } from '@/lib/utils';
import { DielineTexture } from '@/site/components/company/Print';

/** Online Store → Tema: the choices that shape the public site. */
export const useSiteTheme = () => readTheme(useSettings());

/** Headings and labels in the chosen type style (`.display` and `.eyebrow` in index.css read these variables). */
export function useThemeFonts() {
  const { font } = useSiteTheme();
  useEffect(() => {
    const root = document.documentElement;
    const { heading, eyebrow } = FONT_PAIRS[font];
    const vars: Record<string, string> = {
      '--display-weight': String(heading.fontWeight), '--display-tracking': String(heading.letterSpacing),
      '--eyebrow-font': String(eyebrow.fontFamily), '--eyebrow-weight': String(eyebrow.fontWeight ?? 500),
    };
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
    return () => Object.keys(vars).forEach((k) => root.style.removeProperty(k));
  }, [font]);
}

/** Page content with the chosen spacing: every Tailwind distance inside follows `--spacing`. */
export function ThemedMain({ children }: { children: ReactNode }) {
  const { density } = useSiteTheme();
  const spacing = DENSITY_SPACING[density];
  return (
    <main className="flex-1 overflow-x-clip" style={spacing ? ({ '--spacing': spacing } as React.CSSProperties) : undefined}>
      {children}
    </main>
  );
}

/** Header logo in the chosen version and height (a touch smaller on phones). */
export function SiteLogo({ tone }: { tone: 'dark' | 'light' }) {
  const { logo, logoSize } = useSiteTheme();
  const style = { '--logo-h': `${logoSize}px` } as React.CSSProperties;
  const cls = 'h-[min(28px,var(--logo-h))] xl:h-[var(--logo-h)]';
  if (logo === 'mark') return <span className="block" style={style}><LogoMark tone={tone} className={cls} /></span>;
  return <span className="block" style={style}><Logo tone={logo === 'mono' ? (tone === 'light' ? 'mono-light' : 'mono-dark') : tone} className={cls} /></span>;
}

const M = defineDict({
  sq: { closed: 'Kthehemi së shpejti', staff: 'Modaliteti i mirëmbajtjes është aktiv: vizitorët shohin faqen e mirëmbajtjes, ju e shihni dyqanin sepse jeni të kyçur.' },
  en: { closed: 'Back soon', staff: 'Maintenance mode is on: visitors see the maintenance page. You can see the store because you are signed in.' },
});

/** Maintenance mode: visitors get the message from the CMS, signed-in staff the shop with a reminder on top. */
export function MaintenanceGate({ children }: { children: ReactNode }) {
  const { maintenance } = useSiteTheme();
  const staff = useUi((s) => s.adminAuthed);
  const t = useDict(M);
  const l = useL();
  const s = useSettings();
  if (!maintenance.on) return <>{children}</>;
  if (staff)
    return (
      <>
        <div className="flex items-center justify-center gap-2 bg-amber-100 px-4 py-2 text-center text-[13px] font-medium text-amber-900">
          <Wrench className="h-4 w-4 shrink-0" /> {t('staff')}
        </div>
        {children}
      </>
    );
  return (
    <main className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink px-5 py-16 text-center text-white">
      <DielineTexture className="-z-10" />
      <div className="absolute right-5 top-5"><LangSwitcher tone="light" /></div>
      <Logo tone="light" className="h-9" />
      <h1 className="display mt-10 text-[44px] leading-none sm:text-[64px]">{t('closed')}</h1>
      <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-white/70">{l(maintenance.message)}</p>
      <div className={cn('mt-9 flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-[13px] text-white/80')}>
        <a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-2 hover:text-white"><Phone className="h-4 w-4" /> {s.phone}</a>
        <a href={`mailto:${s.email}`} className="inline-flex items-center gap-2 hover:text-white"><Mail className="h-4 w-4" /> {s.email}</a>
      </div>
    </main>
  );
}
