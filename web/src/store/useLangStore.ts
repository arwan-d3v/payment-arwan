import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Language = 'id' | 'en';

interface LangStore {
  lang: Language;
  setLang: (lang: Language) => void;
}

export const useLangStore = create<LangStore>()(
  persist(
    (set) => ({
      lang: 'id', // Default language is ID
      setLang: (lang) => set({ lang }),
    }),
    {
      name: 'language-storage',
    }
  )
);
