import type { Project } from './types';

/** "Prishtinë · 2025" for a finished job; empty for an example, which has neither. */
export const placeOf = (p: Project) => [p.location?.trim(), p.year].filter(Boolean).join(' · ');

/** Entries with a place or a year are finished jobs; the rest are examples of what can be made. */
export const isRealJob = (p: Project) => !!placeOf(p);

/** Chosen ones first, then finished jobs from the newest, then the order of the list. */
export const byShowcase = (a: Project, b: Project) => Number(b.featured) - Number(a.featured) || (b.year ?? 0) - (a.year ?? 0);
