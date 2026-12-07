import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
  where,
  normalizeCategory
} from '../shared/demo/store';
import { db } from '../shared/firebase';
import { useAuth } from '../shared/auth';
import { Avatar } from '../shared/components/Avatar';
import { PageHeader } from '../shared/components/PageHeader';
import { useI18n } from '../shared/i18n';

type PublicUser = {
  id: string;
  name: string;
  email: string;
  role: 'Student' | 'Moderator' | 'Admin';
  group?: string;
  faculty?: string;
  about?: string;
};

type UserPost = {
  id: string;
  text: string;
  category?: string;
  createdAt?: Date;
};


export const UserProfilePage = () => {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const { t, formatDate } = useI18n();
  const [profile, setProfile] = useState<PublicUser | null>(null);
  const [posts, setPosts] = useState<UserPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    const unsubscribe = onSnapshot(doc(db, 'users', userId), (snapshot) => {
      if (!active) return;
      if (!snapshot.exists()) {
        setProfile(null);
        setLoading(false);
        return;
      }
      const data = snapshot.data() as Omit<PublicUser, 'id'>;
      setProfile({ ...data, id: snapshot.id });
      setLoading(false);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    setPosts([]);
    const postsQuery = query(
      collection(db, 'posts'),
      where('authorId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(4)
    );
    return onSnapshot(postsQuery, (snapshot) => {
      setPosts(
        snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as Omit<UserPost, 'id'> & { createdAt?: Timestamp };
          return {
            id: docSnap.id,
            ...data,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : undefined
          };
        })
      );
    });
  }, [userId]);

  if (loading) {
    return <div className="page-loading">{t('profile.loading')}</div>;
  }

  if (!profile) {
    return (
      <>
        <PageHeader title={t('profile.title')} subtitle={t('profile.studentNotFound')} />
        <div className="empty-state">
          <strong>{t('profile.notFound')}</strong>
          {t('profile.notFoundText')}
          <div style={{ marginTop: 14 }}>
            <Link to="/" className="btn btn-primary">{t('profile.feed')}</Link>
          </div>
        </div>
      </>
    );
  }

  const isSelf = currentUser?.uid === profile.id;

  return (
    <>
      <PageHeader
        title={isSelf ? t('profile.myTitle') : t('profile.otherTitle')}
        subtitle={isSelf ? t('profile.mySubtitle') : t('profile.otherSubtitle')}
        actions={<Link to="/" className="btn">{t('profile.feed')}</Link>}
      />

      <div className="profile-layout">
        <aside className="profile-card">
          <Avatar name={profile.name} size={84} />
          <p className="profile-name">{profile.name}</p>
          <p className="profile-line">{profile.group || t('profile.groupMissing')}</p>
          <p className="profile-line">{profile.faculty || t('profile.facultyMissing')}</p>
          <p className="profile-line">{profile.email}</p>
          <span className="profile-role">{t(`roles.${profile.role.toLowerCase()}`)}</span>
          {profile.about && (
            <p className="profile-line" style={{ marginTop: 12, color: 'var(--ink-2)' }}>{profile.about}</p>
          )}

          <div className="user-profile-actions">
            {isSelf ? (
              <Link to="/profile" className="btn btn-primary">{t('profile.edit')}</Link>
            ) : (
              <Link to={`/chats?user=${profile.id}`} className="btn btn-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M4 5.5h16v11H9l-5 3v-14Z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t('profile.message')}
              </Link>
            )}
            <Link to="/events" className="btn">{t('profile.campusEvents')}</Link>
          </div>
        </aside>

        <section className="panel panel-pad">
          <div className="admin-section-head" style={{ marginBottom: 8 }}>
            <h2 className="admin-section-title">{t('profile.recentPosts')}</h2>
            <span className="admin-count">{posts.length}</span>
          </div>

          {posts.length === 0 && <p className="meta">{t('profile.noPosts')}</p>}

          {posts.map((post) => (
            <article key={post.id} className="user-profile-post">
              <div className="user-profile-post-head">
                <span className="post-category">{t(`categories.${normalizeCategory(post.category)}`)}</span>
                <time>{post.createdAt ? formatDate(post.createdAt, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}</time>
              </div>
              <p>{post.text}</p>
            </article>
          ))}
        </section>
      </div>
    </>
  );
};
