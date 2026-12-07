import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { resetDemoData } from '../demo/store';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { BrandMark } from './BrandMark';
import { ConfirmDialog } from './ConfirmDialog';
import { DemoTour } from './DemoTour';

type DemoExperienceProps = {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  panelOpen: boolean;
  onPanelOpenChange: (open: boolean) => void;
};

export const DemoExperience = ({ theme, onToggleTheme, panelOpen, onPanelOpenChange }: DemoExperienceProps) => {
  const { t, locale, setLocale } = useI18n();
  const { canInstall, install } = useInstallPrompt();
  const [tourOpen, setTourOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    let seen = true;
    try {
      seen = Boolean(window.localStorage.getItem('studenthub-tour-seen'));
    } catch {
      // Treat storage failure as a returning visitor.
    }
    if (seen) return;
    const timer = window.setTimeout(() => setTourOpen(true), 1100);
    return () => window.clearTimeout(timer);
  }, []);

  const startTour = () => {
    onPanelOpenChange(false);
    setTourOpen(true);
  };

  return (
    <>
      {panelOpen && (
        <div className="demo-backdrop" onClick={() => onPanelOpenChange(false)}>
          <section className="demo-panel" role="dialog" aria-modal="true" aria-label={t('demo.title')} onClick={(event) => event.stopPropagation()}>
            <div className="demo-panel-head">
              <span className="demo-panel-logo"><BrandMark className="h-6 w-6" /></span>
              <div>
                <h2>{t('demo.title')}</h2>
                <p>{t('demo.description')}</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => onPanelOpenChange(false)} aria-label={t('common.close')}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M6 18 18 6M6 6l12 12" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div className="demo-panel-section">
              <span className="demo-label">{t('demo.language')}</span>
              <div className="demo-language">
                <button type="button" className={`demo-choice ${locale === 'ru' ? 'is-active' : ''}`} onClick={() => setLocale('ru')}>RU</button>
                <button type="button" className={`demo-choice ${locale === 'en' ? 'is-active' : ''}`} onClick={() => setLocale('en')}>EN</button>
              </div>
            </div>

            <div className="demo-panel-section">
              <span className="demo-label">{t('demo.theme')}</span>
              <div className="demo-language">
                <button type="button" className={`demo-choice ${theme === 'light' ? 'is-active' : ''}`} onClick={() => { if (theme !== 'light') onToggleTheme(); }}>{t('demo.light')}</button>
                <button type="button" className={`demo-choice ${theme === 'dark' ? 'is-active' : ''}`} onClick={() => { if (theme !== 'dark') onToggleTheme(); }}>{t('demo.dark')}</button>
              </div>
            </div>

            <div className="demo-panel-actions">
              <button type="button" className="btn btn-primary" onClick={startTour}>{t('demo.tour')}</button>
              <Link to="/admin" className="btn" onClick={() => onPanelOpenChange(false)}>{t('demo.admin')}</Link>
              {canInstall && (
                <button type="button" className="btn" onClick={install}>{t('demo.install')}</button>
              )}
            </div>

            <p className="demo-local">{t('demo.dataLocal')}</p>

            <button type="button" className="btn btn-danger demo-reset" onClick={() => setResetOpen(true)}>
              {t('demo.reset')}
            </button>
          </section>
        </div>
      )}

      <ConfirmDialog
        open={resetOpen}
        title={t('demo.resetTitle')}
        description={t('demo.resetText')}
        confirmLabel={t('common.reset')}
        onConfirm={() => {
          setResetOpen(false);
          resetDemoData(locale);
          window.location.reload();
        }}
        onClose={() => setResetOpen(false)}
      />

      {tourOpen && <DemoTour onClose={() => setTourOpen(false)} />}
    </>
  );
};
