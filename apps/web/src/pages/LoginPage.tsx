import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../shared/auth';
import { BrandMark } from '../shared/components/BrandMark';
import { useI18n } from '../shared/i18n';

export const LoginPage = () => {
  const { login } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await login('rinat@studenthub.demo', 'demo');
      navigate('/', { replace: true });
    } catch {
      setError(t('login.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-screen">
      <div className="login-card">
        <div className="login-logo">
          <BrandMark className="h-8 w-8" />
        </div>
        <h1 className="login-title">StudentHub</h1>
        <p className="login-text">{t('login.tagline')}</p>

        {error && <div className="notice notice-error" style={{ marginTop: 16 }}>{error}</div>}

        <button type="button" className="btn btn-primary" onClick={handleDemoLogin} disabled={loading}>
          {loading ? t('login.opening') : t('login.submit')}
        </button>

        <p className="login-note">{t('login.note')}</p>
      </div>
    </main>
  );
};
