import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const LANGUAGES = [
  { code: 'en', label: 'EN',  flag: '🇬🇧', name: 'English'    },
  { code: 'am', label: 'አማ', flag: '🇪🇹', name: 'አማርኛ'       },
  { code: 'om', label: 'Oro', flag: '🇪🇹', name: 'Oromiffaa'  },
];

export const useLanguageStore = create(
  persist(
    (set) => ({
      lang: 'en',
      setLang: (lang) => set({ lang }),
    }),
    { name: 'gh-lang' }
  )
);
