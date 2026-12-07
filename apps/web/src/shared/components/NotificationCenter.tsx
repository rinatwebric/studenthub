import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { collection, doc, limit, onSnapshot, orderBy, query, Timestamp, updateDoc, where } from '../demo/store';
import { db } from '../firebase';
import { useAuth } from '../auth';
import { useI18n } from '../i18n';

type NotificationItem = {
  id: string;
  kind: 'message' | 'comment' | 'event' | 'like' | 'system' | string;
  actorId?: string;
  actorName?: string;
  title?: string;
  preview?: string;
  read?: boolean;
  createdAt?: Date;
};

export const NotificationCenter = () => {
  const { user } = useAuth();
  const { t, formatRelative } = useI18n();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);

  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }
    const notificationsQuery = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    return onSnapshot(notificationsQuery, (snapshot) => {
      setItems(
        snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as Omit<NotificationItem, 'id'> & { createdAt?: Timestamp };
          return {
            id: docSnap.id,
            ...data,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : undefined
          };
        })
      );
    });
  }, [user]);

  const unread = useMemo(() => items.filter((item) => !item.read).length, [items]);

  const markRead = async (id: string) => {
    await updateDoc(doc(db, 'notifications', id), { read: true });
  };

  const markAllRead = async () => {
    await Promise.all(items.filter((item) => !item.read).map((item) => markRead(item.id)));
  };

  const openItem = async (item: NotificationItem) => {
    if (!item.read) await markRead(item.id);
    setOpen(false);
    if (item.kind === 'message' && item.actorId) {
      navigate(`/chats?user=${item.actorId}`);
      return;
    }
    if ((item.kind === 'comment' || item.kind === 'like') && item.actorId) {
      navigate(`/users/${item.actorId}`);
      return;
    }
    if (item.kind === 'event') {
      navigate('/events');
      return;
    }
    navigate('/');
  };

  const titleFor = (item: NotificationItem) => {
    switch (item.kind) {
      case 'message':
        return t('notifications.message', { name: item.actorName ?? '' });
      case 'comment':
        return t('notifications.comment', { name: item.actorName ?? '' });
      case 'event':
        return t('notifications.event', { title: item.title ?? item.preview ?? '' });
      case 'like':
        return t('notifications.like', { name: item.actorName ?? '' });
      default:
        return t('notifications.system');
    }
  };

  if (!user) return null;

  return (
    <div className="notif-wrap">
      <button
        type="button"
        className="topbar-icon notif-trigger"
        onClick={() => setOpen((current) => !current)}
        aria-label={t('notifications.aria', { count: unread })}
        aria-expanded={open}
      >
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {unread > 0 && <span className="notif-badge">{unread > 9 ? '9+' : unread}</span>}
      </button>

      {open && createPortal(
        <>
          <div className="notif-backdrop" onClick={() => setOpen(false)} />
          <section className="notif-panel" aria-label={t('notifications.title')}>
            <div className="notif-head">
              <div>
                <h2>{t('notifications.title')}</h2>
                {unread > 0 && <span>{t('notifications.unread')}: {unread}</span>}
              </div>
              <div className="notif-head-actions">
                {unread > 0 && (
                  <button type="button" className="btn btn-quiet btn-sm" onClick={markAllRead}>
                    {t('notifications.markAll')}
                  </button>
                )}
                <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label={t('notifications.close')}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M6 18 18 6M6 6l12 12" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="notif-list">
              {items.length === 0 && <p className="notif-empty">{t('notifications.empty')}</p>}
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`notif-item ${item.read ? '' : 'is-unread'}`}
                  onClick={() => openItem(item)}
                >
                  <span className="notif-icon" aria-hidden="true">
                    <NotificationIcon kind={item.kind} />
                  </span>
                  <span className="notif-main">
                    <span className="notif-title">{titleFor(item)}</span>
                    {item.preview && <span className="notif-preview">{item.preview}</span>}
                    {item.createdAt && <span className="notif-time">{formatRelative(item.createdAt)}</span>}
                  </span>
                  {!item.read && <span className="notif-dot" aria-hidden="true" />}
                </button>
              ))}
            </div>
          </section>
        </>,
        document.body
      )}
    </div>
  );
};

const NotificationIcon = ({ kind }: { kind: string }) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    {kind === 'message' && <path d="M4 5.5h16v11H9l-5 3v-14Z" strokeLinecap="round" strokeLinejoin="round" />}
    {kind === 'comment' && <path d="M4 5.5h16v11H9l-5 3v-14ZM8 10h8M8 13h5" strokeLinecap="round" strokeLinejoin="round" />}
    {kind === 'event' && <path d="M4 6h16v14H4V6Zm4-3v5m8-5v5M4 11h16" strokeLinecap="round" strokeLinejoin="round" />}
    {kind === 'like' && <path d="M12 20.4 4.3 12.7a4.5 4.5 0 0 1 6.4-6.4l1.3 1.3 1.3-1.3a4.5 4.5 0 0 1 6.4 6.4L12 20.4Z" strokeLinecap="round" strokeLinejoin="round" />}
    {!['message', 'comment', 'event', 'like'].includes(kind) && (
      <path d="M12 3 3 8l9 5 9-5-9-5Zm-6 9v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" strokeLinecap="round" strokeLinejoin="round" />
    )}
  </svg>
);
