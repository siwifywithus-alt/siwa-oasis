'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { type Lang, type Translations, getStrings } from '@/lib/i18n/vendor';

interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: Translations;
  isRTL: boolean;
}

export const LangContext = createContext<LangContextValue>({
  lang: 'ar',
  setLang: () => {},
  toggleLang: () => {},
  t: getStrings('ar'),
  isRTL: true,
});

export function LangProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const routeLocale: Lang | null =
    pathname === '/en' || pathname?.startsWith('/en/') ? 'en'
      : pathname === '/ar' || pathname?.startsWith('/ar/') ? 'ar'
      : pathname === '/zh' || pathname?.startsWith('/zh/') ? 'zh'
      : null;

  const [lang, setLangState] = useState<Lang>(routeLocale || 'en');

  useEffect(() => {
    if (routeLocale) {
      setLangState(routeLocale);
      return;
    }
    const host = typeof window !== 'undefined' ? window.location.hostname.toLowerCase() : '';
    const hostDefault: Lang =
      host === 'siwafy.com' || host.endsWith('.siwafy.com') || host.endsWith('.workers.dev')
        ? 'ar'
        : 'en';
    try {
      const saved = localStorage.getItem('siwa_lang_pref') as Lang | null;
      if (saved === 'ar' || saved === 'en' || saved === 'zh') {
        setLangState(saved);
      } else {
        setLangState(hostDefault);
      }
    } catch {
      setLangState(hostDefault);
    }
  }, [routeLocale]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem('siwa_lang_pref', l); } catch {}
  }, []);

  const toggleLang = useCallback(() => {
    const order: Lang[] = ['en', 'ar', 'zh'];
    const next = order[(order.indexOf(lang) + 1) % order.length];
    setLangState(next);
    try { localStorage.setItem('siwa_lang_pref', next); } catch {}
  }, [lang]);

  const isRTL = lang === 'ar';
  const t = getStrings(lang);

  return (
    <LangContext.Provider value={{ lang, setLang, toggleLang, t, isRTL }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang(): LangContextValue {
  return useContext(LangContext);
}
