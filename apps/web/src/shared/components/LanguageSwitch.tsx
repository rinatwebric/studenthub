import { useI18n, type Locale } from '../i18n';

const options: Array<{ id: Locale; label: string }> = [
  { id: 'ru', label: 'RU' },
  { id: 'en', label: 'EN' }
];

export const LanguageSwitch = () => {
  const { locale, setLocale, t } = useI18n();
  return (
    <div className="lang-switch" role="group" aria-label={t('common.language')}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className={`lang-option ${locale === option.id ? 'is-active' : ''}`}
          aria-pressed={locale === option.id}
          aria-label={option.id === 'ru' ? t('topbar.languageRu') : t('topbar.languageEn')}
          onClick={() => setLocale(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};
