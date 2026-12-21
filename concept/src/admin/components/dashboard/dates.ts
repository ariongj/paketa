import { date } from '@/lib/format';
import type { Lang } from '@/lib/types';

export const fmtDate = (d: Date, lang: Lang, opts: Intl.DateTimeFormatOptions) => date(d, lang, opts);
