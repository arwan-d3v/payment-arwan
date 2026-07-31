import { useLangStore } from '@/store/useLangStore';
import { dictionary } from '@/lib/i18n/dictionaries';
import { useEffect, useState } from 'react';

type DictionaryKey = keyof typeof dictionary.id;

export function useTranslation() {
  const { lang } = useLangStore();
  
  // To prevent hydration mismatch when reading from local storage,
  // we could just track if mounted, but for simplicity we rely on standard approach.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const currentLang = mounted ? lang : 'id';
  const dict = dictionary[currentLang];

  const t = (key: DictionaryKey, params?: Record<string, string | number>) => {
    let text = dict[key] || dictionary['id'][key] || key;
    
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        text = text.replace(new RegExp(`{${k}}`, 'g'), String(v));
      });
    }
    
    return text;
  };

  return { t, lang: currentLang };
}
