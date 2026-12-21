import { create } from 'zustand';

/**
 * The shop's identity, in one place.
 *
 * These are the starting values of a fresh demo. Name, logo, colour and contact details can all be changed later in the
 * CMS (Konfigurimet and Online Store → Tema), and the whole site follows, the 3D studio included. To start a project for
 * a client, edit this file (or change the settings in the CMS) and replace public/favicon.svg.
 *
 * "Karton" is the everyday word for cardboard: a neutral working name, not a company. The `.example` domain is reserved
 * for documentation, so no address here can belong to anyone.
 */
export const BRAND = {
  name: 'Karton',
  legalName: 'Karton Sh.p.k.',
  /** Buttons, links and accents: a warm letterpress red, dark enough for white text (4.9 : 1) */
  color: '#d23517',
  domain: 'karton.example',
  email: 'hello@karton.example',
  phone: '+383 40 000 000',
  instagram: 'karton.example',
  address: 'Zona Industriale p.n.',
  city: 'Prishtinë',
  orderPrefix: 'KT-',
} as const;

/**
 * The mark: an open carton, front panel and two raised flaps (100 × 100 units). It says "packaging", not a company name,
 * so it still fits after the shop is renamed. Used by the logo and the 3D studio; public/favicon.svg repeats it.
 */
export const MARK_PATH = 'M17 47H83V92H17Z M4 40 20 8H48V40Z M52 40V8H80L96 40Z';

/** Author shown on blog posts and pages written by the shop's own team. */
export const TEAM_AUTHOR = 'Ekipi ynë';

/** Browser storage keys start with this, so several demos on one address (e.g. github.io) never read each other's data. */
export const STORAGE_PREFIX = 'karton';
export const storageKey = (name: string) => `${STORAGE_PREFIX}-${name}`;

/** The logo uploaded in the CMS, if any: `light` for light backgrounds, `dark` for dark ones (optional). */
export interface BrandLogo {
  light: string;
  dark?: string;
  /** width / height */
  ratio: number;
}

interface LiveBrand {
  name: string;
  logo?: BrandLogo;
}

/**
 * The identity currently in use. The database store keeps it in step with the settings (see store/db.ts); it is separate
 * so the dictionaries can fill in `{brand}` without importing the database.
 */
export const useBrand = create<LiveBrand>(() => ({ name: BRAND.name }));

export const brandName = () => useBrand.getState().name;
