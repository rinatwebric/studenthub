import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
  updateDoc
} from '../shared/demo/store';
import { db } from '../shared/firebase';
import { useAuth } from '../shared/auth';
import { PageHeader } from '../shared/components/PageHeader';
import { Avatar } from '../shared/components/Avatar';
import { ConfirmDialog } from '../shared/components/ConfirmDialog';
import { useI18n } from '../shared/i18n';

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: 'Student' | 'Moderator' | 'Admin';
};

type AdminPost = {
  id: string;
  authorName: string;
  authorGroup?: string;
  text: string;
  createdAt?: Date;
  commentsCount?: number;
};

type AdminComment = {
  id: string;
  authorName: string;
  text: string;
  createdAt?: Date;
};

type PendingDelete =
  | { kind: 'user'; id: string; name: string }
  | { kind: 'post'; id: string; author: string }
  | { kind: 'comment'; postId: string; id: string; author: string }
  | { kind: 'event'; id: string; title: string };

type AdminEvent = {
  id: string;
  title: string;
  date: string;
  place: string;
  organizer: string;
  attendees?: string[];
};

const roles = ['Student', 'Moderator', 'Admin'] as const;

export const AdminPage = () => {
  const { user: currentUser } = useAuth();
  const { t, plural, formatDate, formatTime } = useI18n();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [notice, setNotice] = useState('');
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const orderedEvents = [...events].sort((a, b) => a.date.localeCompare(b.date));

  const formatAdminDate = (date?: Date) =>
    date ? `${formatDate(date, { day: 'numeric', month: 'short' })}, ${formatTime(date)}` : '';

  const adminEventParts = (dateString: string) => {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return { day: '—', month: '', time: '', weekday: '' };
    return {
      day: String(date.getDate()),
      month: formatDate(date, { month: 'short' }),
      time: formatTime(date),
      weekday: formatDate(date, { weekday: 'short' })
    };
  };

  useEffect(() => {
    return onSnapshot(collection(db, 'users'), (snapshot) => {
      setUsers(
        snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as UserRow;
          return { ...data, id: docSnap.id };
        })
      );
    });
  }, []);

  useEffect(() => {
    const postsQuery = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(50));
    return onSnapshot(postsQuery, (snapshot) => {
      setPosts(
        snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as Omit<AdminPost, 'id'>;
          return {
            id: docSnap.id,
            ...data,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : undefined
          };
        })
      );
    });
  }, []);

  useEffect(() => {
    const eventsQuery = query(collection(db, 'events'), orderBy('createdAt', 'desc'), limit(50));
    return onSnapshot(eventsQuery, (snapshot) => {
      setEvents(
        snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...(docSnap.data() as Omit<AdminEvent, 'id'>) }))
      );
    });
  }, []);

  useEffect(() => {
    if (!selectedPostId) {
      setComments([]);
      return;
    }
    const commentsQuery = query(
      collection(db, 'posts', selectedPostId, 'comments'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    return onSnapshot(commentsQuery, (snapshot) => {
      setComments(
        snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as Omit<AdminComment, 'id'>;
          return {
            id: docSnap.id,
            ...data,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : undefined
          };
        })
      );
    });
  }, [selectedPostId]);

  const handleRoleChange = async (userId: string, role: UserRow['role']) => {
    if (userId === currentUser?.uid) {
      setNotice(t('admin.demoRoleLocked'));
      return;
    }
    await updateDoc(doc(db, 'users', userId), { role });
    setUsers((current) => current.map((user) => (user.id === userId ? { ...user, role } : user)));
    setNotice(t('admin.roleUpdated'));
  };

  const handleDeleteUser = async (userId: string) => {
    if (userId === currentUser?.uid) {
      setNotice(t('admin.demoDeleteLocked'));
      return;
    }
    await deleteDoc(doc(db, 'users', userId));
    setUsers((current) => current.filter((user) => user.id !== userId));
    setNotice(t('admin.userDeleted'));
  };

  const handleDeletePost = async (postId: string) => {
    const snapshot = await getDocs(collection(db, 'posts', postId, 'comments'));
    await Promise.all(snapshot.docs.map((docSnap) => deleteDoc(docSnap.ref)));
    await deleteDoc(doc(db, 'posts', postId));
    setSelectedPostId((current) => (current === postId ? null : current));
    setNotice(t('admin.postDeleted'));
  };

  const handleDeleteComment = async (postId: string, commentId: string) => {
    await deleteDoc(doc(db, 'posts', postId, 'comments', commentId));
    setNotice(t('admin.commentDeleted'));
  };

  const handleDeleteEvent = async (eventId: string) => {
    await deleteDoc(doc(db, 'events', eventId));
    setNotice(t('admin.eventDeleted'));
  };

  const confirmCopy = (() => {
    if (!pendingDelete) return { title: '', description: '' };
    if (pendingDelete.kind === 'user') {
      return {
        title: t('admin.deleteUserTitle'),
        description: t('admin.deleteUserText', { name: pendingDelete.name })
      };
    }
    if (pendingDelete.kind === 'post') {
      return {
        title: t('admin.deletePostTitle'),
        description: t('admin.deletePostText', { author: pendingDelete.author })
      };
    }
    if (pendingDelete.kind === 'comment') {
      return {
        title: t('admin.deleteCommentTitle'),
        description: t('admin.deleteCommentText', { author: pendingDelete.author })
      };
    }
    return {
      title: t('admin.deleteEventTitle'),
      description: t('admin.deleteEventText', { title: pendingDelete.title })
    };
  })();

  const handleConfirmDelete = async () => {
    const pending = pendingDelete;
    if (!pending) return;
    setPendingDelete(null);
    if (pending.kind === 'user') await handleDeleteUser(pending.id);
    if (pending.kind === 'post') await handleDeletePost(pending.id);
    if (pending.kind === 'comment') await handleDeleteComment(pending.postId, pending.id);
    if (pending.kind === 'event') await handleDeleteEvent(pending.id);
  };

  return (
    <>
      <PageHeader
        title={t('admin.title')}
        subtitle={t('admin.subtitle')}
      />

      {notice && (
        <div className="notice notice-accent" style={{ marginBottom: 18, display: 'flex', justifyContent: 'space-between', gap: 16 }}>
          <span>{notice}</span>
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => setNotice('')}>{t('common.hide')}</button>
        </div>
      )}

      <div className="admin-overview">
        <article className="admin-stat">
          <span className="admin-stat-icon" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M16 19v-1.5c0-2.2-1.8-4-4-4H6c-2.2 0-4 1.8-4 4V19M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 9v-1.5c0-2.2-1.8-4-4-4h-1M16 3a4 4 0 0 1 0 7.5" strokeLinecap="round" />
            </svg>
          </span>
          <div>
            <strong>{users.length}</strong>
            <span>{t('admin.users')}</span>
          </div>
        </article>
        <article className="admin-stat">
          <span className="admin-stat-icon" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M4 6h16M4 12h16M4 18h10" strokeLinecap="round" />
            </svg>
          </span>
          <div>
            <strong>{posts.length}</strong>
            <span>{t('admin.posts')}</span>
          </div>
        </article>
        <article className="admin-stat">
          <span className="admin-stat-icon" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <rect x="4" y="5" width="16" height="15" rx="2" />
              <path d="M8 3v4M16 3v4M4 10h16" strokeLinecap="round" />
            </svg>
          </span>
          <div>
            <strong>{events.length}</strong>
            <span>{t('admin.events')}</span>
          </div>
        </article>
        <article className="admin-stat">
          <span className="admin-stat-icon" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <circle cx="12" cy="8" r="3.2" />
              <path d="M5.5 20c.7-3.3 3.2-5 6.5-5s5.8 1.7 6.5 5" strokeLinecap="round" />
            </svg>
          </span>
          <div>
            <strong>{events.reduce((total, event) => total + (event.attendees?.length ?? 0), 0)}</strong>
            <span>{t('admin.participations')}</span>
          </div>
        </article>
      </div>

      <section className="admin-section">
        <div className="admin-section-head">
          <h2 className="admin-section-title">{t('admin.usersTitle')}</h2>
          <span className="admin-count">{plural('adminUserCount', users.length)}</span>
        </div>
        <div className="panel admin-table-panel">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{t('admin.user')}</th>
                <th>{t('admin.role')}</th>
                <th aria-label={t('admin.actions')} />
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isSelf = user.id === currentUser?.uid;
                const displayRole = isSelf ? currentUser?.role ?? user.role : user.role;
                return (
                  <tr key={user.id} className={isSelf ? 'is-self' : ''}>
                    <td className="cell-user">
                      <div className="admin-user-cell">
                        <Avatar name={user.name} size={30} />
                        <div className="admin-user-main">
                          <Link to={isSelf ? '/profile' : `/users/${user.id}`} className="admin-user-name">
                            {user.name}
                            {isSelf && <span className="admin-self-badge">{t('admin.you')}</span>}
                          </Link>
                          <span className="admin-user-email">{user.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="role-switch" role="group" aria-label={t('admin.roleAria', { name: user.name })}>
                        {roles.map((role) => (
                          <button
                            key={role}
                            type="button"
                            className={displayRole === role ? 'is-active' : ''}
                            onClick={() => handleRoleChange(user.id, role)}
                            disabled={isSelf}
                            title={isSelf ? t('admin.selfRoleTitle') : undefined}
                          >
                            {role === 'Student' ? t('roles.student') : role === 'Moderator' ? t('roles.moderator') : t('roles.adminShort')}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="admin-actions-cell">
                      <button
                        type="button"
                        className="icon-btn admin-delete"
                        onClick={() => setPendingDelete({ kind: 'user', id: user.id, name: user.name })}
                        disabled={isSelf}
                        aria-label={t('admin.deleteUserAria', { name: user.name })}
                        title={isSelf ? t('admin.demoDeleteLocked') : t('admin.deleteUserBtn')}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                          <path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {users.length === 0 && <div className="empty-state" style={{ border: 0, background: 'transparent' }}>{t('admin.noUsers')}</div>}
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <h2 className="admin-section-title">{t('admin.moderation')}</h2>
          <span className="admin-count">{plural('adminPostCount', posts.length)}</span>
        </div>
        <div className="admin-columns">
          <div className="panel" style={{ padding: '4px 16px' }}>
            {posts.length === 0 && <div className="empty-state" style={{ border: 0, background: 'transparent' }}>{t('admin.noPosts')}</div>}
            {posts.map((post) => (
              <div key={post.id} className={`admin-post ${selectedPostId === post.id ? 'is-selected' : ''}`}>
                <div className="admin-post-head">
                  <div>
                    <p style={{ fontSize: 13.5, fontWeight: 600 }}>{post.authorName}</p>
                    <p className="meta">{post.authorGroup ?? t('admin.noGroup')} · {plural('commentCount', post.commentsCount ?? 0)}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${selectedPostId === post.id ? 'btn-primary' : ''}`}
                      onClick={() => setSelectedPostId(post.id)}
                    >
                      {t('admin.commentsButton')}
                    </button>
                    <button type="button" className="btn btn-quiet btn-sm" onClick={() => setPendingDelete({ kind: 'post', id: post.id, author: post.authorName })}>
                      {t('common.delete')}
                    </button>
                  </div>
                </div>
                <p style={{ marginTop: 8, fontSize: 13.5, color: 'var(--ink-2)', whiteSpace: 'pre-wrap', lineHeight: 1.55 }}>
                  {post.text}
                </p>
              </div>
            ))}
          </div>

          <div className="panel panel-pad" style={{ position: 'sticky', top: 24 }}>
            <h3 className="admin-section-title" style={{ marginBottom: 12 }}>{t('admin.comments')}</h3>
            {!selectedPostId && <p className="meta">{t('admin.selectPost')}</p>}
            {selectedPostId && comments.length === 0 && <p className="meta">{t('admin.noComments')}</p>}
            {selectedPostId && comments.map((comment) => (
              <div key={comment.id} className="admin-comment">
                <Avatar name={comment.authorName} size={28} />
                <div className="admin-comment-main">
                  <div className="admin-comment-head">
                    <span>{comment.authorName}</span>
                    <time>{formatAdminDate(comment.createdAt)}</time>
                  </div>
                  <p>{comment.text}</p>
                </div>
                <button
                  type="button"
                  className="icon-btn admin-delete"
                  onClick={() => setPendingDelete({ kind: 'comment', postId: selectedPostId, id: comment.id, author: comment.authorName })}
                  aria-label={t('admin.deleteCommentAria', { name: comment.authorName })}
                  title={t('admin.deleteCommentTitleBtn')}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <h2 className="admin-section-title">{t('admin.events')}</h2>
          <span className="admin-count">{plural('adminEventCount', events.length)}</span>
        </div>
        <div className="panel admin-table-panel">
          {events.length === 0 && <div className="empty-state" style={{ border: 0, background: 'transparent' }}>{t('admin.noEvents')}</div>}
          {orderedEvents.map((event) => {
            const parts = adminEventParts(event.date);
            return (
              <div key={event.id} className="admin-event-row">
                <span className="admin-event-date" aria-hidden="true">
                  <strong>{parts.day}</strong>
                  <small>{parts.month}</small>
                </span>
                <div className="admin-event-main">
                  <p className="admin-event-title">{event.title}</p>
                  <p className="meta">
                    {parts.weekday}, {parts.time} · {event.place} · {plural('attendeeCount', event.attendees?.length ?? 0)}
                  </p>
                </div>
                <button
                  type="button"
                  className="icon-btn admin-delete"
                  onClick={() => setPendingDelete({ kind: 'event', id: event.id, title: event.title })}
                  aria-label={t('admin.deleteEventAria', { title: event.title })}
                  title={t('admin.deleteEventTitleBtn')}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={confirmCopy.title}
        description={confirmCopy.description}
        confirmLabel={t('common.delete')}
        onConfirm={handleConfirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </>
  );
};
