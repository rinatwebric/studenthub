import { useEffect, useMemo, useState } from 'react';
import { collection, doc, onSnapshot, setDoc } from '../shared/demo/store';
import { db } from '../shared/firebase';
import { useAuth } from '../shared/auth';
import { PageHeader } from '../shared/components/PageHeader';
import { ConfirmDialog } from '../shared/components/ConfirmDialog';
import { useI18n } from '../shared/i18n';

type WeekDay = 1 | 2 | 3 | 4 | 5 | 6;

const WEEK_DAYS: Array<{ id: WeekDay; shortKey: string; fullKey: string }> = [
  { id: 1, shortKey: 'weekdays.monShort', fullKey: 'weekdays.monday' },
  { id: 2, shortKey: 'weekdays.tueShort', fullKey: 'weekdays.tuesday' },
  { id: 3, shortKey: 'weekdays.wedShort', fullKey: 'weekdays.wednesday' },
  { id: 4, shortKey: 'weekdays.thuShort', fullKey: 'weekdays.thursday' },
  { id: 5, shortKey: 'weekdays.friShort', fullKey: 'weekdays.friday' },
  { id: 6, shortKey: 'weekdays.satShort', fullKey: 'weekdays.saturday' }
];

const TIME_PRESETS = [
  ['09:00', '10:30'],
  ['10:40', '12:10'],
  ['12:40', '14:10'],
  ['14:20', '15:50']
] as const;

const toMinutes = (value: string) => {
  const [hours, minutes] = value.split(':').map(Number);
  return Number.isFinite(hours) && Number.isFinite(minutes) ? hours * 60 + minutes : 0;
};

const getInitialDay = (): WeekDay => {
  const day = new Date().getDay();
  if (day === 0) return 1;
  return day as WeekDay;
};

type Lesson = {
  id: string;
  time: string;
  title: string;
  place: string;
  day?: WeekDay;
};

type ScheduleDoc = {
  group: string;
  lessons: Lesson[];
  ownerId?: string;
};

export const SchedulePage = () => {
  const { user } = useAuth();
  const { t } = useI18n();

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedDay, setSelectedDay] = useState<WeekDay>(getInitialDay);
  const [formDay, setFormDay] = useState<WeekDay>(getInitialDay);
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:30');
  const [place, setPlace] = useState('');
  const [notice, setNotice] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [pendingLesson, setPendingLesson] = useState<Lesson | null>(null);

  const formatDuration = (start: string, end: string) => {
    const minutes = toMinutes(end) - toMinutes(start);
    if (minutes <= 0) return '';
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (!hours) return t('time.durationMin', { count: rest });
    return rest
      ? t('time.durationHourMin', { hours, minutes: rest })
      : t('time.durationHour', { count: hours });
  };

  const isScheduleEditor = user?.role === 'Admin' || user?.role === 'Moderator';

  const weekDates = useMemo(() => {
    const monday = new Date();
    const weekday = monday.getDay();
    monday.setDate(monday.getDate() + (weekday === 0 ? -6 : 1 - weekday));
    return WEEK_DAYS.map((day, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return { ...day, date: date.getDate() };
    });
  }, []);

  const selectedDayLabel = t(WEEK_DAYS.find((day) => day.id === selectedDay)?.fullKey ?? 'schedule.dayFallback');

  const lessonsForSelectedDay = useMemo(
    () =>
      lessons
        .filter((lesson) => (lesson.day ?? 1) === selectedDay)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [lessons, selectedDay]
  );

  useEffect(() => {
    if (!user?.group) return;
    const ref = doc(collection(db, 'schedules'), user.group);

    return onSnapshot(ref, (snapshot) => {
      if (!snapshot.exists()) {
        setLessons([]);
        return;
      }
      const data = snapshot.data() as ScheduleDoc;
      setLessons(data.lessons ?? []);
    });
  }, [user?.group]);

  useEffect(() => {
    if (!lessons.length) return;
    const daysWithLessons = new Set(lessons.map((lesson) => lesson.day ?? 1));
    if (daysWithLessons.has(selectedDay)) return;
    const firstDay = WEEK_DAYS.find((day) => daysWithLessons.has(day.id));
    if (firstDay) setSelectedDay(firstDay.id);
  }, [lessons]);

  const openForm = () => {
    setFormDay(selectedDay);
    setStartTime('09:00');
    setEndTime('10:30');
    setNotice('');
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setNotice('');
  };

  const handleAdd = async () => {
    if (!isScheduleEditor) {
      setNotice(t('schedule.onlyEditors'));
      return;
    }
    if (!user?.group) {
      setNotice(t('schedule.noGroup'));
      return;
    }
    if (!title.trim() || !startTime || !endTime || !place.trim()) {
      setNotice(t('schedule.fillFields'));
      return;
    }
    if (toMinutes(endTime) <= toMinutes(startTime)) {
      setNotice(t('schedule.badTime'));
      return;
    }

    const ref = doc(collection(db, 'schedules'), user.group);
    const nextLesson: Lesson = {
      id: String(Date.now()),
      time: `${startTime}–${endTime}`,
      title: title.trim(),
      place: place.trim(),
      day: formDay
    };

    await setDoc(
      ref,
      {
        group: user.group,
        lessons: [...lessons, nextLesson],
        ownerId: user.uid
      },
      { merge: true }
    );

    setTitle('');
    setStartTime('09:00');
    setEndTime('10:30');
    setPlace('');
    setFormOpen(false);
    setSelectedDay(formDay);
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!isScheduleEditor) {
      setNotice(t('schedule.onlyEditors'));
      return;
    }
    if (!user?.group) {
      setNotice(t('schedule.noGroup'));
      return;
    }
    const nextLessons = lessons.filter((lesson) => lesson.id !== lessonId);
    try {
      const ref = doc(collection(db, 'schedules'), user.group);
      await setDoc(ref, { lessons: nextLessons }, { merge: true });
      setNotice(t('schedule.deleted'));
    } catch (error) {
      console.error('Delete lesson error:', error);
      setNotice(t('schedule.deleteError'));
    }
  };

  return (
    <>
      <PageHeader
        title={t('schedule.title')}
        subtitle={`${selectedDayLabel} · ${t('schedule.groupLabel', { group: user?.group ?? t('feed.groupFallback') })}`}
        actions={
          isScheduleEditor ? (
            <button type="button" className="btn btn-primary" onClick={openForm}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M12 5v14M5 12h14" strokeLinecap="round" />
              </svg>
              {t('schedule.add')}
            </button>
          ) : (
            <span className="meta">{t('schedule.editorOnly')}</span>
          )
        }
      />

      {notice && !formOpen && <div className="notice" style={{ marginBottom: 16 }}>{notice}</div>}

      <div className="week-tabs" role="tablist" aria-label={t('schedule.weekAria')}>
        {weekDates.map((day) => (
          <button
            key={day.id}
            type="button"
            role="tab"
            aria-selected={selectedDay === day.id}
            className={`week-tab ${selectedDay === day.id ? 'is-active' : ''}`}
            onClick={() => setSelectedDay(day.id)}
          >
            <span className="week-tab-day">{t(day.shortKey)}</span>
            <span className="week-tab-date">{day.date}</span>
          </button>
        ))}
      </div>

      <div className="schedule-list">
        {lessonsForSelectedDay.length === 0 ? (
          <div className="empty-state" style={{ border: 0, background: 'transparent' }}>
            <strong>{t('schedule.emptyTitle')}</strong>
            {t('schedule.emptyText')}
          </div>
        ) : (
          lessonsForSelectedDay.map((item, index) => (
            <div key={item.id} className="lesson-row" style={{ animationDelay: `${Math.min(index, 5) * 35}ms` }}>
              <p className="lesson-time">{item.time.replace(/\s*[-–]\s*/, '–')}</p>
              <div>
                <p className="lesson-title">{item.title}</p>
                <p className="lesson-place">{item.place}</p>
              </div>
              {isScheduleEditor && (
                <button
                  type="button"
                  className="icon-btn lesson-delete"
                  onClick={() => setPendingLesson(item)}
                  title={t('schedule.delete')}
                  aria-label={t('schedule.deleteAria', { title: item.title })}
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {formOpen && (
        <div className="modal-backdrop" onClick={closeForm}>
          <div className="modal" role="dialog" aria-modal="true" aria-label={t('schedule.addTitle')} onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <h2 className="modal-title">{t('schedule.addTitle')}</h2>
              <button type="button" className="icon-btn" onClick={closeForm} aria-label={t('common.close')}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M6 18 18 6M6 6l12 12" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field">
                <label className="field-label" htmlFor="lesson-day">{t('schedule.day')}</label>
                <select
                  id="lesson-day"
                  value={formDay}
                  onChange={(event) => setFormDay(Number(event.target.value) as WeekDay)}
                  className="select"
                >
                  {weekDates.map((day) => (
                    <option key={day.id} value={day.id}>
                      {t(day.fullKey)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <span className="field-label">{t('schedule.time')}</span>
                <div className="time-range">
                  <label className="time-part" htmlFor="lesson-start">
                    <span>{t('schedule.start')}</span>
                    <input
                      id="lesson-start"
                      type="time"
                      value={startTime}
                      onChange={(event) => setStartTime(event.target.value)}
                      min="07:00"
                      max="22:00"
                      step="300"
                      className="input"
                    />
                  </label>
                  <span className="time-separator" aria-hidden="true">—</span>
                  <label className="time-part" htmlFor="lesson-end">
                    <span>{t('schedule.end')}</span>
                    <input
                      id="lesson-end"
                      type="time"
                      value={endTime}
                      onChange={(event) => setEndTime(event.target.value)}
                      min={startTime || '07:00'}
                      max="22:30"
                      step="300"
                      className="input"
                    />
                  </label>
                </div>
                <div className="time-presets">
                  {TIME_PRESETS.map(([start, end]) => (
                    <button
                      key={start}
                      type="button"
                      className={`time-preset ${startTime === start && endTime === end ? 'is-active' : ''}`}
                      onClick={() => {
                        setStartTime(start);
                        setEndTime(end);
                      }}
                    >
                      {start}–{end}
                    </button>
                  ))}
                </div>
                {formatDuration(startTime, endTime) && (
                  <p className="time-duration">{t('schedule.duration', { duration: formatDuration(startTime, endTime) })}</p>
                )}
              </div>
              <div className="field">
                <label className="field-label" htmlFor="lesson-place">{t('schedule.room')}</label>
                <input
                  id="lesson-place"
                  value={place}
                  onChange={(event) => setPlace(event.target.value)}
                  placeholder={t('schedule.roomPlaceholder')}
                  className="input"
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="lesson-title">{t('schedule.subject')}</label>
                <input
                  id="lesson-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder={t('schedule.subjectPlaceholder')}
                  className="input"
                />
              </div>
              <p className="meta">{t('schedule.note', { group: user?.group ?? t('feed.groupFallback') })}</p>
            </div>

            {notice && <p className="chat-form-error" role="alert">{notice}</p>}

            <div className="modal-actions">
              <button type="button" className="btn btn-quiet" onClick={closeForm}>
                {t('schedule.cancel')}
              </button>
              <button type="button" className="btn btn-primary" onClick={handleAdd}>
                {t('schedule.submit')}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingLesson)}
        title={t('schedule.deleteTitleConfirm')}
        description={pendingLesson ? t('schedule.deleteText', { title: pendingLesson.title, time: pendingLesson.time, place: pendingLesson.place }) : ''}
        confirmLabel={t('common.delete')}
        onConfirm={() => {
          const lesson = pendingLesson;
          setPendingLesson(null);
          if (lesson) void handleDeleteLesson(lesson.id);
        }}
        onClose={() => setPendingLesson(null)}
      />
    </>
  );
};
