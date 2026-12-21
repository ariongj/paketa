import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { Cookie } from 'lucide-react';
import { Checkbox } from '@/components/ui/Field';
import { defineDict, useDict } from '@/i18n';
import { safeStorage } from '@/store/storage';
import { useSettings } from '@/store/hooks';
import { useDb } from '@/store/db';
import { storageKey } from '@/brand';

const D = defineDict({
  sq: {
    title: 'Cookies',
    text: 'Të domosdoshmet mbajnë shportën dhe gjuhën. Të tjerat vetëm nëse i lejoni.',
    more: 'Politika e privatësisë',
    necessary: 'Të domosdoshme',
    analytics: 'Analitikë',
    marketing: 'Marketing',
    only: 'Vetëm të domosdoshmet',
    all: 'Pranoj të gjitha',
    choose: 'Zgjidh',
    save: 'Ruaj zgjedhjen',
  },
  en: {
    title: 'Cookies',
    text: 'The necessary ones keep your cart and language. The others only if you allow them.',
    more: 'Privacy policy',
    necessary: 'Necessary',
    analytics: 'Analytics',
    marketing: 'Marketing',
    only: 'Necessary only',
    all: 'Accept all',
    choose: 'Choose',
    save: 'Save choice',
  },
});

const KEY = storageKey('cookies');

/** Consent card (CMS → Settings → Privacy → Cookie banner). The answer is kept under `<shop>-cookies` for the analytics code to read. */
export function CookieNotice() {
  const t = useDict(D);
  const on = useSettings().privacy?.cookieBanner;
  const page = useDb((s) => s.pages.find((p) => p.published && /privat|privacy/.test(p.slug)));
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const [done, setDone] = useState(() => !!safeStorage.getItem(KEY));
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState({ analytics: false, marketing: false });
  if (!on || done || params.get('preview') === '1' || /^\/(studio-3d|pagesa)/.test(pathname)) return null;

  const save = (v: { analytics: boolean; marketing: boolean }) => {
    safeStorage.setItem(KEY, JSON.stringify({ necessary: true, ...v, at: new Date().toISOString() }));
    setDone(true);
  };
  const btn = 'h-10 rounded-full px-4 text-[13px] font-semibold transition-colors';

  return (
    <section aria-label={t('title')} className="fixed inset-x-3 bottom-3 z-40 rounded-2xl bg-white p-4 text-ink shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] ring-1 ring-line sm:left-auto sm:right-5 sm:bottom-5 sm:w-[372px] sm:p-5">
      <div className="flex items-start gap-3">
        <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
        <p className="text-[13.5px] leading-snug text-ink-soft">
          {t('text')}{' '}
          {page && (
            <Link to={`/faqe/${page.slug}`} className="whitespace-nowrap font-semibold text-ink underline decoration-ink/25 underline-offset-[3px] hover:decoration-ink">
              {t('more')}
            </Link>
          )}
        </p>
      </div>
      {open && (
        <div className="mt-3.5 space-y-2.5 rounded-xl bg-paper p-3.5">
          <Checkbox checked disabled onChange={() => undefined} label={t('necessary')} />
          <Checkbox checked={pick.analytics} onChange={(v) => setPick((p) => ({ ...p, analytics: v }))} label={t('analytics')} />
          <Checkbox checked={pick.marketing} onChange={(v) => setPick((p) => ({ ...p, marketing: v }))} label={t('marketing')} />
        </div>
      )}
      <div className="mt-3.5 flex flex-wrap gap-2">
        <button type="button" onClick={() => save({ analytics: true, marketing: true })} className={`${btn} flex-1 whitespace-nowrap bg-ink text-white hover:bg-ink/85`}>
          {t('all')}
        </button>
        <button type="button" onClick={() => save({ analytics: false, marketing: false })} className={`${btn} flex-1 whitespace-nowrap ring-1 ring-inset ring-ink/15 hover:ring-ink/40`}>
          {t('only')}
        </button>
        <button type="button" onClick={() => (open ? save(pick) : setOpen(true))} className={`${btn} w-full text-muted hover:text-ink`} aria-expanded={open}>
          {open ? t('save') : t('choose')}
        </button>
      </div>
    </section>
  );
}
