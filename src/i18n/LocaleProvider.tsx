import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';

import { notifyChanged } from '@/data/live';

import { applyLanguagePreference, currentLanguage, i18n } from './index';
import type { Language } from './languages';

const LocaleContext = createContext<Language>(currentLanguage());

/**
 * Applies the reader's language preference and shares the current language,
 * so type can adapt to its script (see `Text`). Screens get translations from
 * react-i18next's `useTranslation`, which re-renders them when it changes.
 */
export function LocaleProvider({ preference, children }: { preference: string | undefined; children: ReactNode }) {
  const [language, setLanguage] = useState(currentLanguage);

  useEffect(() => {
    const onChange = () => {
      setLanguage(currentLanguage());
      // Curated paths are translated as they are read, so read them again.
      notifyChanged('paths');
    };
    i18n.on('languageChanged', onChange);
    return () => i18n.off('languageChanged', onChange);
  }, []);

  useEffect(() => {
    applyLanguagePreference(preference);
  }, [preference]);

  return (
    <I18nextProvider i18n={i18n}>
      <LocaleContext.Provider value={language}>{children}</LocaleContext.Provider>
    </I18nextProvider>
  );
}

/** The language on screen now. */
export function useLanguage(): Language {
  return useContext(LocaleContext);
}
