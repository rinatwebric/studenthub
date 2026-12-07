export type Locale = 'ru' | 'en';

const LOCALE_KEY = 'studenthub-locale';

const isLocale = (value: string | null): value is Locale => value === 'ru' || value === 'en';

export const getInitialLocale = (): Locale => {
  if (typeof window === 'undefined') return 'ru';

  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (isLocale(fromUrl)) return fromUrl;

  try {
    const saved = window.localStorage.getItem(LOCALE_KEY);
    if (isLocale(saved)) return saved;
  } catch {
    // localStorage may be unavailable in private mode.
  }

  return window.navigator.language.toLowerCase().startsWith('ru') ? 'ru' : 'en';
};

export const persistLocale = (locale: Locale) => {
  try {
    window.localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    // The UI still works for this session.
  }
};

export const updateLocaleInUrl = (locale: Locale) => {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (locale === 'en') url.searchParams.set('lang', 'en');
  else url.searchParams.delete('lang');
  window.history.replaceState(window.history.state, '', url);
};

export const localeCode = (locale: Locale) => (locale === 'ru' ? 'ru-RU' : 'en-GB');

export { LOCALE_KEY };
