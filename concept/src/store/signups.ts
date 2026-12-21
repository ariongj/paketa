import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Lang } from '@/lib/types';
import { storageKey } from '@/brand';
import { safeStorage } from './storage';

/** Someone who asked for the newsletter in the shop: footer form ("form") or the checkbox at checkout. */
export interface Signup {
  email: string;
  lang: Lang;
  at: string;
  source: 'form' | 'checkout';
}

interface State {
  list: Signup[];
  add: (s: Omit<Signup, 'at'>) => void;
  clear: () => void;
}

/** Waiting line between the shop and the CMS: the customer list picks these up (see useCustomers) and empties it. */
export const useSignups = create<State>()(
  persist(
    (set) => ({
      list: [],
      add: (s) => set((st) => ({ list: [...st.list, { ...s, email: s.email.trim().toLowerCase(), at: new Date().toISOString() }] })),
      clear: () => set({ list: [] }),
    }),
    { name: storageKey('signups'), storage: createJSONStorage(() => safeStorage), partialize: (s) => ({ list: s.list }) },
  ),
);
