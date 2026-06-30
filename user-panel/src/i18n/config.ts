import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import tr from './locales/tr.json';
import en from './locales/en.json';

const STORAGE_KEY = 'lang';
const DEFAULT_LANG = 'tr';

const savedLang = localStorage.getItem(STORAGE_KEY) ?? DEFAULT_LANG;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(i18n as any)
  .use(initReactI18next)
  .init({
    resources: {
      tr: { translation: tr },
      en: { translation: en },
    },
    lng: savedLang,
    fallbackLng: DEFAULT_LANG,
    interpolation: {
      escapeValue: false,
    },
  });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(i18n as any).on('languageChanged', (lng: string) => {
  localStorage.setItem(STORAGE_KEY, lng);
});

export default i18n;
