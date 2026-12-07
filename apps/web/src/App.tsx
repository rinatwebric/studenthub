import { useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, RequireRole, useAuth } from './shared/auth';
import { I18nProvider } from './shared/i18n';
import { TopBar } from './shared/components/TopBar';
import { BottomNav } from './shared/components/BottomNav';
import { DemoExperience } from './shared/components/DemoExperience';
import { FeedPage } from './pages/FeedPage';
import { ChatsPage } from './pages/Chats';
import { EventsPage } from './pages/EventsPage';
import { SchedulePage } from './pages/SchedulePage';
import { ProfilePage } from './pages/ProfilePage';
import { UserProfilePage } from './pages/UserProfilePage';
import { AdminPage } from './pages/AdminPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';

export type Theme = 'light' | 'dark';

export const getInitialTheme = (): Theme => {
  const stored = localStorage.getItem('studenthub-theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const AppLayout = () => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const isChats = location.pathname.startsWith('/chats');
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [searchQuery, setSearchQuery] = useState('');
  const [demoOpen, setDemoOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.setAttribute('content', theme === 'dark' ? '#0e1621' : '#f4f4f5');
    });
    localStorage.setItem('studenthub-theme', theme);
  }, [theme]);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const toggleTheme = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    const transitions = document as Document & {
      startViewTransition?: (callback: () => void) => unknown;
    };
    if (!transitions.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTheme(next);
      return;
    }
    try {
      transitions.startViewTransition(() => {
        flushSync(() => setTheme(next));
      });
    } catch {
      setTheme(next);
    }
  };

  if (loading) {
    return (
      <div className="boot-screen">
        <span className="boot-mark">StudentHub</span>
        <span className="boot-line" />
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="app-shell">
      <TopBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        userName={user.name}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenDemo={() => setDemoOpen(true)}
      />

      <main key={location.pathname} className={isChats ? 'app-content app-content-chat' : 'app-content'}>
        <Routes>
          <Route path="/" element={<FeedPage searchQuery={searchQuery} />} />
          <Route path="/chats" element={<ChatsPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/users/:userId" element={<UserProfilePage />} />
          <Route
            path="/admin"
            element={
              <RequireRole role="Admin">
                <AdminPage />
              </RequireRole>
            }
          />
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <BottomNav />
      <DemoExperience theme={theme} onToggleTheme={toggleTheme} panelOpen={demoOpen} onPanelOpenChange={setDemoOpen} />
    </div>
  );
};

export const App = () => (
  <BrowserRouter>
    <I18nProvider>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </I18nProvider>
  </BrowserRouter>
);
