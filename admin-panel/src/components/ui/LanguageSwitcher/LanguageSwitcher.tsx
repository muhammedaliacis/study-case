import { useTranslation } from 'react-i18next';
import styles from './LanguageSwitcher.module.scss';

const LANGS = [
  { code: 'tr', label: 'TR' },
  { code: 'en', label: 'EN' },
] as const;

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  return (
    <div className={styles.switcher} role="group" aria-label="Language / Dil">
      {LANGS.map(({ code, label }) => (
        <button
          key={code}
          className={`${styles.btn} ${i18n.language === code ? styles.active : ''}`}
          onClick={() => i18n.changeLanguage(code)}
          aria-pressed={i18n.language === code}
          aria-label={label}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
