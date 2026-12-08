import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { en } from './en';
import { ru } from './ru';
import { relocalizeDemoData } from '../demo/store';
import {
  getInitialLocale,
  localeCode,
  persistLocale,
  updateLocaleInUrl,
  type Locale
} from './locale';
import { pluralForms } from './plurals';

type TranslationParams = Record<string, string | number>;

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, params?: TranslationParams) => string;
  plural: (key: string, count: number) => string;
  formatDate: (value: Date | number | string, options?: Intl.DateTimeFormatOptions) => string;
  formatTime: (value: Date | number | string) => string;
  formatDateTime: (value: Date | number | string) => string;
  formatRelative: (date: Date) => string;
};

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

const dictionaries: Record<Locale, Record<string, string>> = { ru, en };

const interpolate = (value: string, params?: TranslationParams) =>
  params
    ? value.replace(/\{(\w+)\}/g, (match, key: string) =>
        params[key] === undefined ? match : String(params[key])
      )
    : value;

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

  const t = useCallback(
    (key: string, params?: TranslationParams) => {
      const value = dictionaries[locale][key] ?? ru[key] ?? key;
      return interpolate(value, params);
    },
    [locale]
  );

  const setLocale = useCallback((next: Locale) => {
    relocalizeDemoData(next);
    setLocaleState(next);
    persistLocale(next);
    updateLocaleInUrl(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t('meta.title');
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', t('meta.description'));
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute('content', t('meta.title'));
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute('content', t('meta.description'));
  }, [locale, t]);

  const value = useMemo<I18nContextValue>(() => {
    const code = localeCode(locale);
    const dateFormatter = (options?: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(code, options);

    return {
      locale,
      setLocale,
      t,
      plural: (key, count) => pluralForms(locale, key, count),
      formatDate: (input, options) =>
        dateFormatter(options ?? { day: 'numeric', month: 'short' }).format(new Date(input)),
      formatTime: (input) =>
        dateFormatter({ hour: '2-digit', minute: '2-digit' }).format(new Date(input)),
      formatDateTime: (input) =>
        dateFormatter({
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit'
        }).format(new Date(input)),
      formatRelative: (date) => {
        const diffMs = date.getTime() - Date.now();
        const abs = Math.abs(diffMs);
        const unit: Intl.RelativeTimeFormatUnit =
          abs < 60 * 60_000 ? 'minute' : abs < 24 * 60 * 60_000 ? 'hour' : 'day';
        const divisor = unit === 'minute' ? 60_000 : unit === 'hour' ? 3_600_000 : 86_400_000;
        return new Intl.RelativeTimeFormat(code, { numeric: 'auto' }).format(
          Math.round(diffMs / divisor),
          unit
        );
      }
    };
  }, [locale, setLocale, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
};

export type { Locale };
