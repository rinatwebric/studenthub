import { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc
} from '../shared/demo/store';
import { db } from '../shared/firebase';
import { useAuth } from '../shared/auth';
import { Avatar } from '../shared/components/Avatar';
import { PageHeader } from '../shared/components/PageHeader';
import { useI18n } from '../shared/i18n';

type EventItem = {
  id: string;
  title: string;
  date: string;
  place: string;
  organizer: string;
  organizerId: string;
  attendees: string[];
  createdAt?: Date;
};

type EventFilter = 'all' | 'going' | 'week' | 'mine';

const FILTERS: Array<{ id: EventFilter; key: string }> = [
  { id: 'all', key: 'events.all' },
  { id: 'going', key: 'events.goingFilter' },
  { id: 'week', key: 'events.thisWeek' },
  { id: 'mine', key: 'events.mine' }
];

const toInputDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const todayInput = () => toInputDate(new Date());

export const EventsPage = () => {
  const { user } = useAuth();
  const { t, plural, formatDate, formatTime } = useI18n();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [filter, setFilter] = useState<EventFilter>('all');
  const [users, setUsers] = useState<Record<string, { name: string }>>({});
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('18:00');
  const [place, setPlace] = useState('');
  const [notice, setNotice] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  const eventParts = (dateString: string) => {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) {
      return { day: '—', month: '', time: dateString, weekday: '' };
    }
    return {
      day: String(date.getDate()),
      month: formatDate(date, { month: 'short' }),
      time: formatTime(date),
      weekday: formatDate(date, { weekday: 'short' })
    };
  };

  const formatDateTime = (dateValue: string, timeValue: string) => {
    if (!dateValue || !timeValue) return '';
    const value = new Date(`${dateValue}T${timeValue}`);
    if (Number.isNaN(value.getTime())) return '';
    return `${formatDate(value, {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    })} · ${timeValue}`;
  };

  useEffect(() => {
    const eventsQuery = query(collection(db, 'events'), orderBy('createdAt', 'desc'), limit(30));

    return onSnapshot(eventsQuery, (snapshot) => {
      setEvents(
        snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as Omit<EventItem, 'id'>;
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
    return onSnapshot(collection(db, 'users'), (snapshot) => {
      const next: Record<string, { name: string }> = {};
      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data() as { name?: string };
        next[docSnap.id] = { name: data.name ?? '' };
      });
      setUsers(next);
    });
  }, []);

  const orderedEvents = useMemo(
    () => [...events].sort((a, b) => a.date.localeCompare(b.date)),
    [events]
  );

  const filteredEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekEnd = new Date(today);
    weekEnd.setDate(weekEnd.getDate() + 7);

    return orderedEvents.filter((event) => {
      if (filter === 'going') return Boolean(user && event.attendees?.includes(user.uid));
      if (filter === 'mine') return Boolean(user && event.organizerId === user.uid);
      if (filter === 'week') {
        const date = new Date(event.date);
        return !Number.isNaN(date.getTime()) && date >= today && date <= weekEnd;
      }
      return true;
    });
  }, [orderedEvents, filter, user]);

  const featuredId = filter === 'all' ? filteredEvents[0]?.id : null;

  const quickDates = useMemo(
    () => {
      const base = new Date();
      base.setHours(12, 0, 0, 0);
      return Array.from({ length: 4 }, (_, offset) => {
        const value = new Date(base);
        value.setDate(base.getDate() + offset);
        const label =
          offset === 0
            ? t('time.today')
            : offset === 1
              ? t('time.tomorrow')
              : formatDate(value, { weekday: 'short', day: 'numeric' });
        return { value: toInputDate(value), label };
      });
    },
    [t, formatDate]
  );

  const preview = formatDateTime(date, time);

  const openForm = () => {
    setTitle('');
    setDate(todayInput());
    setTime('18:00');
    setPlace('');
    setNotice('');
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setNotice('');
  };

  const handleCreate = async () => {
    if (!user) {
      setNotice(t('events.loginCreate'));
      return;
    }
    if (!title.trim() || !date || !time || !place.trim()) {
      setNotice(t('events.fillFields'));
      return;
    }

    const value = new Date(`${date}T${time}`);
    if (Number.isNaN(value.getTime())) {
      setNotice(t('events.badDate'));
      return;
    }

    await addDoc(collection(db, 'events'), {
      title: title.trim(),
      date: value.toISOString(),
      place: place.trim(),
      organizer: user.name,
      organizerId: user.uid,
      attendees: [user.uid],
      createdAt: serverTimestamp()
    });

    setTitle('');
    setDate('');
    setTime('18:00');
    setPlace('');
    setNotice('');
    setFormOpen(false);
  };

  const toggleRsvp = async (event: EventItem) => {
    if (!user) {
      setNotice(t('events.loginRsvp'));
      return;
    }
    const going = event.attendees?.includes(user.uid);
    await updateDoc(doc(db, 'events', event.id), {
      attendees: going ? arrayRemove(user.uid) : arrayUnion(user.uid)
    });
  };

  return (
    <>
      <PageHeader
        title={t('events.title')}
        subtitle={plural('eventCount', orderedEvents.length)}
        actions={
          <button type="button" className="btn btn-primary" onClick={openForm}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M12 5v14M5 12h14" strokeLinecap="round" />
            </svg>
            {t('events.create')}
          </button>
        }
      />

      {notice && !formOpen && <div className="notice notice-error" style={{ marginBottom: 18 }}>{notice}</div>}

      <div className="events-toolbar">
        <div className="filter-tabs event-filters" role="group" aria-label={t('events.filterAria')}>
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`filter-tab ${filter === item.id ? 'is-active' : ''}`}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {t(item.key)}
            </button>
          ))}
        </div>
      </div>

      <div className="event-list">
        {filteredEvents.map((event, index) => {
          const parts = eventParts(event.date);
          const going = user ? event.attendees?.includes(user.uid) : false;
          const attendeeCount = event.attendees?.length ?? 0;
          const attendeeProfiles = (event.attendees ?? [])
            .map((id) => ({ id, name: users[id]?.name ?? '' }))
            .filter((person) => person.name)
            .slice(0, 3);
          const extraAttendees = Math.max(0, attendeeCount - attendeeProfiles.length);
          const isFeatured = event.id === featuredId;
          const eventDate = new Date(event.date);
          const startOfToday = new Date();
          startOfToday.setHours(0, 0, 0, 0);
          const startOfEvent = new Date(eventDate);
          startOfEvent.setHours(0, 0, 0, 0);
          const relativeDays = Math.round((startOfEvent.getTime() - startOfToday.getTime()) / 86400000);
          const relativeLabel = relativeDays === 0 ? t('time.today') : relativeDays === 1 ? t('time.tomorrow') : '';

          return (
            <article
              key={event.id}
              className={`event-row ${isFeatured ? 'is-featured' : ''}`}
              style={{ animationDelay: `${Math.min(index, 5) * 35}ms` }}
            >
              <div className="event-date">
                <p className="event-day">{parts.day}</p>
                <p className="event-month">{parts.month}</p>
                <p className="event-weekday">{parts.weekday}</p>
              </div>

              <div className="event-main">
                {isFeatured && (
                  <span className="event-kicker">
                    <span className="event-kicker-dot" aria-hidden="true" />
                    {t('events.featured')}
                  </span>
                )}
                <h2 className="event-title">{event.title}</h2>
                <div className="event-meta">
                  <span className="event-time-pill">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                      <circle cx="12" cy="12" r="8" />
                      <path d="M12 8v4l2.5 1.5" strokeLinecap="round" />
                    </svg>
                    {parts.time}
                  </span>
                  {relativeLabel && <span className="event-relative">{relativeLabel}</span>}
                  <span className="event-meta-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                      <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" strokeLinejoin="round" />
                      <circle cx="12" cy="11" r="2" />
                    </svg>
                    {event.place}
                  </span>
                  <span className="event-meta-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                      <circle cx="12" cy="8" r="3.2" />
                      <path d="M5.5 20c.7-3.3 3.2-5 6.5-5s5.8 1.7 6.5 5" strokeLinecap="round" />
                    </svg>
                    {event.organizer}
                  </span>
                </div>
              </div>

              <div className="event-side">
                {attendeeProfiles.length > 0 ? (
                  <span
                    className="attendee-stack"
                    role="img"
                    aria-label={plural('attendeeCount', attendeeCount)}
                  >
                    {attendeeProfiles.map((person) => (
                      <span key={person.id} className="attendee-avatar">
                        <Avatar name={person.name} size={22} />
                      </span>
                    ))}
                    {extraAttendees > 0 && <span className="attendee-more">+{extraAttendees}</span>}
                  </span>
                ) : (
                  <span className="attendee-count">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                      <path d="M16 19v-1.5c0-2.2-1.8-4-4-4H6c-2.2 0-4 1.8-4 4V19M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 9v-1.5c0-2.2-1.8-4-4-4h-1M16 3a4 4 0 0 1 0 7.5" strokeLinecap="round" />
                    </svg>
                    {attendeeCount}
                  </span>
                )}
                <button
                  type="button"
                  className={`btn btn-sm event-rsvp ${going ? 'is-on' : ''}`}
                  onClick={() => toggleRsvp(event)}
                  aria-pressed={Boolean(going)}
                >
                  {going && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="m5 12 4.5 4.5L19 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  {going ? t('events.going') : t('events.join')}
                </button>
              </div>
            </article>
          );
        })}

        {filteredEvents.length === 0 && (
          <div className="empty-state">
            <strong>{orderedEvents.length > 0 ? t('events.filterEmptyTitle') : t('events.emptyTitle')}</strong>
            {orderedEvents.length > 0 ? t('events.filterEmptyText') : t('events.emptyText')}
          </div>
        )}
      </div>

      {formOpen && (
        <div className="modal-backdrop" onClick={closeForm}>
          <div className="modal" role="dialog" aria-modal="true" aria-label={t('events.newTitle')} onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <h2 className="modal-title">{t('events.newTitle')}</h2>
              <button type="button" className="icon-btn" onClick={closeForm} aria-label={t('common.close')}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M6 18 18 6M6 6l12 12" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field">
                <label className="field-label" htmlFor="event-title">{t('events.name')}</label>
                <input
                  id="event-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder={t('events.namePlaceholder')}
                  className="input"
                  autoFocus
                />
              </div>

              <div className="field">
                <span className="field-label">{t('events.dateTime')}</span>
                <div className="event-datetime-grid">
                  <label className="event-datetime-part" htmlFor="event-date">
                    <span>{t('events.date')}</span>
                    <input
                      id="event-date"
                      type="date"
                      value={date}
                      min={todayInput()}
                      onChange={(event) => setDate(event.target.value)}
                      className="input"
                    />
                  </label>
                  <label className="event-datetime-part" htmlFor="event-time">
                    <span>{t('events.time')}</span>
                    <input
                      id="event-time"
                      type="time"
                      value={time}
                      step="900"
                      onChange={(event) => setTime(event.target.value)}
                      className="input"
                    />
                  </label>
                </div>
                <div className="event-date-quick">
                  {quickDates.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      className={`event-date-chip ${date === item.value ? 'is-active' : ''}`}
                      onClick={() => setDate(item.value)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                {preview && (
                  <p className="event-datetime-preview">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <rect x="4" y="5" width="16" height="15" rx="2" />
                      <path d="M8 3v4M16 3v4M4 10h16" strokeLinecap="round" />
                    </svg>
                    {preview}
                  </p>
                )}
              </div>

              <div className="field">
                <label className="field-label" htmlFor="event-place">{t('events.place')}</label>
                <input
                  id="event-place"
                  value={place}
                  onChange={(event) => setPlace(event.target.value)}
                  placeholder={t('events.placePlaceholder')}
                  className="input"
                />
              </div>

              <p className="meta">{t('events.note')}</p>
            </div>

            {notice && <p className="chat-form-error" role="alert" style={{ marginTop: 12 }}>{notice}</p>}

            <div className="modal-actions">
              <button type="button" className="btn btn-quiet" onClick={closeForm}>
                {t('common.cancel')}
              </button>
              <button type="button" className="btn btn-primary" onClick={handleCreate}>
                {t('events.submit')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
