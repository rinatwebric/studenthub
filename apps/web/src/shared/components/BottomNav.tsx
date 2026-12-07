import { NavLink } from 'react-router-dom';
import { useI18n } from '../i18n';

const links = [
  { to: '/', key: 'nav.feed', icon: 'M4 6h16M4 12h16M4 18h10', end: true },
  { to: '/chats', key: 'nav.chats', icon: 'M4 5.5h16v11H9l-5 3v-14Z' },
  { to: '/events', key: 'nav.events', icon: 'M5 7h14v12H5V7Zm3-3v5m8-5v5M5 11h14' },
  { to: '/schedule', key: 'nav.schedule', icon: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z' },
  { to: '/profile', key: 'nav.profile', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8c.8-3.2 3.4-5 7-5s6.2 1.8 7 5' }
];

export const BottomNav = () => {
  const { t } = useI18n();
  return (
  <nav className="bottom-nav" aria-label={t('nav.aria')}>
    <div className="bottom-nav-inner">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) => `bottom-link ${isActive ? 'is-active' : ''}`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d={link.icon} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{t(link.key)}</span>
        </NavLink>
      ))}
    </div>
  </nav>
  );
};
