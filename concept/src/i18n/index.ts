import { useCallback } from 'react';
import { brandName, useBrand } from '@/brand';
import { useUi } from '@/store/ui';
import type { L10n, Lang } from '@/lib/types';

export const LANGS: { code: Lang; label: string; short: string; htmlLang: string }[] = [
  { code: 'sq', label: 'Shqip', short: 'SQ', htmlLang: 'sq' },
  { code: 'en', label: 'English', short: 'EN', htmlLang: 'en' },
];

export type Scope = 'site' | 'admin';

type Vars = Record<string, string | number>;

/**
 * Define a typed dictionary. `sq` (Albanian) is the source of truth; TypeScript enforces
 * that `en` provides exactly the same keys.
 *
 *   const dict = defineDict({ sq: { hello: 'Përshëndetje {name}' }, en: { hello: 'Hello {name}' } });
 *   const t = useDict(dict);   t('hello', { name: 'Ana' })
 */
export function defineDict<T extends Record<string, string>>(d: { sq: T; en: NoInfer<Record<keyof T, string>> }) {
  return d as { sq: T; en: Record<keyof T, string> };
}

/** Fills `{name}` placeholders. `{brand}` is always available: the shop's current name (see src/brand.ts). */
export function interpolate(s: string, vars?: Vars) {
  if (!s.includes('{')) return s;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars?.[k] !== undefined ? String(vars[k]) : k === 'brand' ? brandName() : `{${k}}`));
}

export function useLang(scope: Scope = 'site'): Lang {
  return useUi((s) => (scope === 'admin' ? s.adminLang : s.lang));
}

export function useDict<T extends Record<string, string>>(dict: { sq: T; en: Record<keyof T, string> }, scope: Scope = 'site') {
  const lang = useLang(scope);
  const brand = useBrand((s) => s.name); // re-render when the shop is renamed
  return useCallback(
    (key: keyof T & string, vars?: Vars) => interpolate((dict[lang][key] ?? dict.sq[key] ?? key) as string, { brand, ...vars }),
    [dict, lang, brand],
  );
}

/** Pick the right language from a localized value (falls back to Albanian). */
export function lt(v: L10n | null | undefined, lang: Lang): string {
  if (!v) return '';
  const s = v[lang]?.trim() ? v[lang] : v.sq;
  return s.includes('{brand}') ? s.replaceAll('{brand}', brandName()) : s;
}

export function useL(scope: Scope = 'site') {
  const lang = useLang(scope);
  const brand = useBrand((s) => s.name);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `brand` re-renders the texts that name the shop
  return useCallback((v: L10n | null | undefined) => lt(v, lang), [lang, brand]);
}

export const emptyL10n = (): L10n => ({ sq: '', en: '' });
export const l10n = (sq: string, en: string): L10n => ({ sq, en });
