import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../shared/auth';
import { resetDemoData } from '../shared/demo/store';
import { Avatar } from '../shared/components/Avatar';
import { ConfirmDialog } from '../shared/components/ConfirmDialog';
import { PageHeader } from '../shared/components/PageHeader';
import { useI18n } from '../shared/i18n';

export const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const { t, locale } = useI18n();

  const [name, setName] = useState(user?.name ?? '');
  const [group, setGroup] = useState(user?.group ?? '');
  const [faculty, setFaculty] = useState(user?.faculty ?? '');
  const [about, setAbout] = useState(user?.about ?? '');
  const [message, setMessage] = useState('');
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setGroup(user.group ?? '');
    setFaculty(user.faculty ?? '');
    setAbout(user.about ?? '');
  }, [user?.name, user?.group, user?.faculty, user?.about]);

  useEffect(() => {
    setMessage('');
  }, [locale]);

  if (!user) return null;

  const handleSave = async () => {
    await updateProfile({ name, group, faculty, about });
    setMessage(t('profile.updated'));
  };

  return (
    <>
      <PageHeader title={t('profile.title')} subtitle={t('profile.subtitle')} />

      <div className="profile-layout">
        <aside className="profile-card">
          <Avatar name={name || user.name} size={84} />
          <p className="profile-name">{name || t('profile.userFallback')}</p>
          <p className="profile-line">{group || t('profile.groupMissing')}</p>
          <p className="profile-line">{faculty || t('profile.facultyMissing')}</p>
          <p className="profile-line">{user.email}</p>
          <span className="profile-role">{t(`roles.${user.role.toLowerCase()}`)}</span>
          {about && <p className="profile-line" style={{ marginTop: 12, color: 'var(--ink-2)' }}>{about}</p>}
          {user.role === 'Admin' && (
            <Link to="/admin" className="btn btn-sm" style={{ marginTop: 14 }}>
              {t('common.admin')}
            </Link>
          )}
          <p className="meta" style={{ marginTop: 14 }}>{t('profile.demoMode')}</p>
        </aside>

        <section className="panel panel-pad">
          <h2 className="admin-section-title" style={{ marginBottom: 16 }}>{t('profile.basicInfo')}</h2>

          <div className="form-grid">
            <div className="field">
              <label className="field-label" htmlFor="profile-name">{t('profile.name')}</label>
              <input
                id="profile-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={t('profile.namePlaceholder')}
                className="input"
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="profile-email">{t('profile.email')}</label>
              <input id="profile-email" value={user.email} readOnly className="input" />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="profile-group">{t('profile.group')}</label>
              <input
                id="profile-group"
                value={group}
                onChange={(event) => setGroup(event.target.value)}
                placeholder={t('profile.groupPlaceholder')}
                className="input"
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="profile-faculty">{t('profile.faculty')}</label>
              <input
                id="profile-faculty"
                value={faculty}
                onChange={(event) => setFaculty(event.target.value)}
                placeholder={t('profile.facultyPlaceholder')}
                className="input"
              />
            </div>
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label className="field-label" htmlFor="profile-about">{t('profile.about')}</label>
              <textarea
                id="profile-about"
                value={about}
                onChange={(event) => setAbout(event.target.value)}
                placeholder={t('profile.aboutPlaceholder')}
                rows={4}
                className="textarea"
              />
            </div>
          </div>

          {message && <div className="notice notice-accent" style={{ marginTop: 18 }}>{message}</div>}

          <div className="form-actions">
            <button type="button" className="btn btn-primary" onClick={handleSave}>
              {t('common.save')}
            </button>
            <button type="button" className="btn btn-danger" onClick={() => setResetOpen(true)}>
              {t('profile.reset')}
            </button>
          </div>
        </section>
      </div>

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
    </>
  );
};
