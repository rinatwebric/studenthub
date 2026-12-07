import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { doc, getDoc, onSnapshot, updateDoc } from './demo/store';
import { DEMO_USER_ID } from './demo/seed';
import { useI18n } from './i18n';

export type UserProfile = {
  uid: string;
  name: string;
  email: string;
  role: 'Student' | 'Moderator' | 'Admin';
  group?: string;
  faculty?: string;
  about?: string;
  photoURL?: string;
  hiddenChatIds?: string[];
};

type AuthContextValue = {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (payload: Partial<UserProfile>) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const normalizeRole = (role?: string): UserProfile['role'] => {
  if (role === 'Admin' || role === 'Moderator' || role === 'Student') return role;
  return 'Student';
};

const toProfile = (uid: string, data: Record<string, unknown>): UserProfile => ({
  uid,
  name: String(data.name ?? 'Студент'),
  email: String(data.email ?? ''),
  role: uid === DEMO_USER_ID ? 'Admin' : normalizeRole(typeof data.role === 'string' ? data.role : undefined),
  group: typeof data.group === 'string' ? data.group : undefined,
  faculty: typeof data.faculty === 'string' ? data.faculty : undefined,
  about: typeof data.about === 'string' ? data.about : undefined,
  photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
  hiddenChatIds: Array.isArray(data.hiddenChatIds) ? data.hiddenChatIds.filter((id): id is string => typeof id === 'string') : []
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const profileRef = doc({ __demoDb: true } as const, 'users', DEMO_USER_ID);

    getDoc(profileRef)
      .then((snapshot) => {
        if (!active) return;
        if (snapshot.exists()) {
          setUser(toProfile(snapshot.id, snapshot.data() ?? {}));
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));

    const unsubscribe = onSnapshot(profileRef, (snapshot) => {
      if (!active || !snapshot.exists()) return;
      setUser(toProfile(snapshot.id, snapshot.data() ?? {}));
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // The demo is always signed in. These methods stay in the contract so the
  // existing auth routes still behave if someone opens them directly.
  const login = async () => {
    const snapshot = await getDoc(doc({ __demoDb: true } as const, 'users', DEMO_USER_ID));
    if (snapshot.exists()) setUser(toProfile(snapshot.id, snapshot.data() ?? {}));
  };

  const register = async (_email: string, _password: string, name: string) => {
    await login();
    if (name.trim()) {
      await updateDoc(doc({ __demoDb: true } as const, 'users', DEMO_USER_ID), { name: name.trim() });
    }
  };

  const loginWithGoogle = async () => {
    await login();
  };

  const resetPassword = async () => undefined;

  const logout = async () => {
    setUser(null);
  };

  const updateProfile = async (payload: Partial<UserProfile>) => {
    if (!user) return;
    await updateDoc(doc({ __demoDb: true } as const, 'users', user.uid), payload as Record<string, unknown>);
    setUser((current) => (current ? { ...current, ...payload } : current));
  };

  // The demo owner is always an administrator, including for a session that
  // kept an older stored role after a fast-refresh update.
  const effectiveUser = useMemo(
    () => (user && user.uid === DEMO_USER_ID ? { ...user, role: 'Admin' as const } : user),
    [user]
  );

  const value = useMemo(
    () => ({ user: effectiveUser, loading, login, register, loginWithGoogle, resetPassword, logout, updateProfile }),
    [effectiveUser, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const RequireAuth = ({ children }: { children: JSX.Element }) => {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const location = useLocation();

  if (loading) {
    return <div className="page-loading">{t('auth.loadingProfile')}</div>;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
};

export const RequireRole = ({
  role,
  children
}: {
  role: UserProfile['role'];
  children: JSX.Element;
}) => {
  const { user, loading } = useAuth();
  const { t } = useI18n();

  if (loading) {
    return <div className="page-loading">{t('auth.checkingAccess')}</div>;
  }

  if (!user || user.role !== role) {
    return (
      <div className="access-denied">
        <div className="access-card">
          <span className="access-icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect x="5" y="10" width="14" height="10" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" strokeLinecap="round" />
              <path d="M12 14v2" strokeLinecap="round" />
            </svg>
          </span>
          <h1 className="access-title">{t('auth.noAccessTitle')}</h1>
          <p className="access-text">{t('auth.noAccessText')}</p>
          <div className="access-actions">
            <Link to="/" className="btn btn-primary">{t('auth.goHome')}</Link>
            <Link to="/profile" className="btn">{t('auth.profile')}</Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
};
