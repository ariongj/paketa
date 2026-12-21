import { useDb } from './db';
import { useUi } from './ui';
import { useSignups } from './signups';
import { storageKey } from '@/brand';

/**
 * Keep every open tab (storefront, admin, live-preview iframe) in sync:
 * when one tab writes to localStorage, the others rehydrate instantly.
 * This is what makes "place an order in one tab → it pops up in the CMS" work.
 */
export function startCrossTabSync() {
  const onStorage = (e: StorageEvent) => {
    if (e.key === storageKey('db')) void useDb.persist.rehydrate();
    if (e.key === storageKey('ui')) void useUi.persist.rehydrate();
    if (e.key === storageKey('signups')) void useSignups.persist.rehydrate();
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}
