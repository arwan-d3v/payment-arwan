'use client';

import { useLangStore } from '@/store/useLangStore';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';

export function LangToggle() {
  const { lang, setLang } = useLangStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <Button variant="outline" size="sm" className="w-12 h-9 font-semibold">&nbsp;</Button>;
  }

  const toggleLang = () => {
    setLang(lang === 'id' ? 'en' : 'id');
  };

  return (
    <Button 
      variant="outline" 
      size="sm" 
      onClick={toggleLang}
      className="w-12 h-9 font-bold font-mono tracking-wider transition-colors"
      title={`Switch to ${lang === 'id' ? 'English' : 'Indonesian'}`}
    >
      {lang.toUpperCase()}
    </Button>
  );
}
