import { Link } from 'react-router-dom';
import { useI18n } from '../shared/i18n';

export const NotFoundPage = () => {
  const { t } = useI18n();
  return (
  <section className="empty-state" style={{ padding: '64px 24px' }}>
    <strong>{t('notFound.title')}</strong>
    <p className="meta" style={{ marginTop: 6 }}>{t('notFound.text')}</p>
    <Link to="/" className="btn btn-sm" style={{ marginTop: 18 }}>
      {t('common.home')}
    </Link>
  </section>
  );
};
