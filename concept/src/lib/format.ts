import type { Lang, Unit } from './types';

const LOCALE: Record<Lang, string> = { sq: 'de-DE', en: 'en-IE' };

/** 1.249,00 € (SQ) — €1,249.00 (EN) */
export function money(value: number, lang: Lang = 'sq', opts: { decimals?: boolean } = {}) {
  const decimals = opts.decimals ?? true;
  return new Intl.NumberFormat(LOCALE[lang], {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
  }).format(value);
}

/** Compact money for charts/KPIs: 12,4k € */
export function moneyCompact(value: number, lang: Lang = 'sq') {
  if (Math.abs(value) < 10000) return money(value, lang, { decimals: false });
  return new Intl.NumberFormat(LOCALE[lang], {
    style: 'currency',
    currency: 'EUR',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

export function num(value: number, lang: Lang = 'sq', maxDecimals = 2) {
  return new Intl.NumberFormat(LOCALE[lang], { maximumFractionDigits: maxDecimals }).format(value);
}

/* Browsers ship without Albanian date names (Chrome falls back to the visitor's own language, "12/21/2026"), so they are spelled out here. */
const SQ_MONTHS = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];
const SQ_MONTHS_SHORT = ['jan', 'shk', 'mar', 'pri', 'maj', 'qer', 'korr', 'gush', 'sht', 'tet', 'nën', 'dhj'];
const SQ_DAYS = ['e diel', 'e hënë', 'e martë', 'e mërkurë', 'e enjte', 'e premte', 'e shtunë'];
const SQ_DAYS_SHORT = ['Die', 'Hën', 'Mar', 'Mër', 'Enj', 'Pre', 'Sht'];
const pad2 = (n: number) => String(n).padStart(2, '0');

function sqDate(d: Date, o: Intl.DateTimeFormatOptions) {
  const day = o.day || o.dateStyle, year = o.year || o.dateStyle, month = o.month ?? (o.dateStyle ? 'short' : undefined);
  const m = d.getMonth();
  let dm: string;
  if (month === '2-digit' || month === 'numeric') dm = [day && pad2(d.getDate()), pad2(m + 1), year && d.getFullYear()].filter(Boolean).join('.');
  else dm = [day && d.getDate(), month && (month === 'long' ? SQ_MONTHS[m] : SQ_MONTHS_SHORT[m]), year && d.getFullYear()].filter(Boolean).join(' ');
  const wd = o.weekday ? (o.weekday === 'long' ? SQ_DAYS : SQ_DAYS_SHORT)[d.getDay()] : '';
  const time = o.hour || o.minute || o.timeStyle ? `${pad2(d.getHours())}:${pad2(d.getMinutes())}` : '';
  return [wd, dm, time].filter(Boolean).join(', ');
}

/** 21 dhj 2026 (SQ) — 21 Dec 2026 (EN) */
export function date(iso: string | Date, lang: Lang = 'sq', opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return lang === 'sq' ? sqDate(d, opts) : new Intl.DateTimeFormat('en-GB', opts).format(d);
}

export function dateTime(iso: string, lang: Lang = 'sq') {
  return date(iso, lang, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const REL: Record<Lang, { now: string; min: string; h: string; d: string; ago: (s: string) => string }> = {
  sq: { now: 'tani', min: 'min', h: 'orë', d: 'ditë', ago: (s) => `para ${s}` },
  en: { now: 'just now', min: 'min', h: 'h', d: 'd', ago: (s) => `${s} ago` },
};

export function timeAgo(iso: string, lang: Lang = 'sq') {
  const r = REL[lang];
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return r.now;
  if (diff < 3600) return r.ago(`${Math.floor(diff / 60)} ${r.min}`);
  if (diff < 86400) return r.ago(`${Math.floor(diff / 3600)} ${r.h}`);
  if (diff < 86400 * 30) return r.ago(`${Math.floor(diff / 86400)} ${r.d}`);
  return date(iso, lang);
}

const UNIT_LABEL: Record<Lang, Record<Unit, string>> = {
  sq: { kom: 'copë', m2: 'm²', m: 'm', set: 'set' },
  en: { kom: 'pc', m2: 'm²', m: 'm', set: 'set' },
};

export function unitLabel(unit: Unit, lang: Lang = 'sq') {
  return UNIT_LABEL[lang][unit];
}

/** "/ m²" style suffix for prices */
export function perUnit(unit: Unit, lang: Lang = 'sq') {
  return `/ ${unitLabel(unit, lang)}`;
}
