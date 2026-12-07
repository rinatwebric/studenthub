import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Avatar } from './Avatar';
import { LanguageSwitch } from './LanguageSwitch';
import { NotificationCenter } from './NotificationCenter';
import { BrandMark } from './BrandMark';
import { useI18n } from '../i18n';

type TopBarProps = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  userName?: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenDemo: () => void;
};

export const TopBar = ({ searchQuery, onSearchChange, userName, theme, onToggleTheme, onOpenDemo }: TopBarProps) => {
  const { t } = useI18n();
  const location = useLocation();
  const canSearch = location.pathname === '/';
  const isWide = location.pathname.startsWith('/chats');
  const [isSearchOpen, setIsSearchOpen] = useState(Boolean(searchQuery));
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const update = () => setIsScrolled(window.scrollY > 4);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!canSearch) {
      setIsSearchOpen(false);
      if (searchQuery) onSearchChange('');
    }
  }, [canSearch, searchQuery, onSearchChange]);

  const searchVisible = isSearchOpen && canSearch;

  return (
    <header className={`topbar ${isScrolled ? 'is-scrolled' : ''}`}>
      <div className={`topbar-inner ${isWide ? 'is-wide' : ''}`}>
        <Link to="/" className="topbar-brand" aria-label={t('topbar.brandAria')}>
          <span className="topbar-logo">
            <BrandMark className="h-5 w-5" />
          </span>
          <span className="topbar-wordmark">StudentHub</span>
        </Link>

        <div className="topbar-actions">
          {canSearch && (
            <button
              type="button"
              className="topbar-icon"
              onClick={() => {
                if (isSearchOpen) onSearchChange('');
                setIsSearchOpen((open) => !open);
              }}
              aria-label={searchVisible ? t('topbar.hideSearch') : t('topbar.search')}
              aria-expanded={searchVisible}
            >
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m16 16 5 5" strokeLinecap="round" />
              </svg>
            </button>
          )}

          <button
            type="button"
            className="topbar-icon demo-trigger"
            onClick={onOpenDemo}
            aria-label={t('demo.open')}
            title={t('demo.open')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="12" r="8.5" />
              <path d="M12 10.5v6M12 7.2h.01" strokeLinecap="round" />
            </svg>
          </button>

          <LanguageSwitch />

          <NotificationCenter />

          <button
            type="button"
            className="topbar-icon"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? t('common.darkTheme') : t('common.lightTheme')}
          >
            {theme === 'light' ? (
              <svg className="theme-icon" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M20.4 15.4A9 9 0 0 1 8.6 3.6 9 9 0 1 0 20.4 15.4Z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg className="theme-icon" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeLinecap="round" />
              </svg>
            )}
          </button>

          <Link to="/profile" className="topbar-avatar" aria-label={t('topbar.avatarAria')}>
            <Avatar name={userName ?? '?'} size={30} />
          </Link>
        </div>
      </div>

      {searchVisible && (
        <div className="topbar-search-row">
          <div className="topbar-search-inner">
            <div className="topbar-search-field">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m16 16 5 5" strokeLinecap="round" />
              </svg>
              <input
                autoFocus
                value={searchQuery}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={t('topbar.searchPlaceholder')}
                aria-label={t('topbar.searchAria')}
              />
              {searchQuery && (
                <button type="button" className="icon-btn" style={{ width: 28, height: 28 }} onClick={() => onSearchChange('')} aria-label={t('topbar.clearSearch')}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M6 18 18 6M6 6l12 12" strokeLinecap="round" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
