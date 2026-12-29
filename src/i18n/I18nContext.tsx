import React, { createContext, useContext } from 'react';
import { TRANSLATIONS, type Lang, type Translations } from './translations';

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Translations;
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'en',
  setLang: () => {},
  t: TRANSLATIONS.en,
});

export const I18nProvider: React.FC<{
  lang: Lang;
  setLang: (lang: Lang) => void;
  children: React.ReactNode;
}> = ({ lang, setLang, children }) => (
  <I18nContext.Provider value={{ lang, setLang, t: TRANSLATIONS[lang] }}>
    {children}
  </I18nContext.Provider>
);

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
