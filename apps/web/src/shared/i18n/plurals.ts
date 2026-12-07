import type { Locale } from './locale';

type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>>;

const ruPlurals: Record<string, PluralForms> = {
  eventCount: {
    one: '{count} встреча и мероприятие кампуса',
    few: '{count} встречи и мероприятия кампуса',
    many: '{count} встреч и мероприятий кампуса',
    other: '{count} встречи и мероприятия кампуса'
  },
  chatMembers: {
    one: '{count} участник',
    few: '{count} участника',
    many: '{count} участников',
    other: '{count} участника'
  },
  onlineMembers: {
    one: '{count} онлайн',
    few: '{count} онлайн',
    many: '{count} онлайн',
    other: '{count} онлайн'
  },
  adminUserCount: {
    one: '{count} человек',
    few: '{count} человека',
    many: '{count} человек',
    other: '{count} человека'
  },
  adminPostCount: {
    one: '{count} пост',
    few: '{count} поста',
    many: '{count} постов',
    other: '{count} поста'
  },
  adminEventCount: {
    one: '{count} мероприятие',
    few: '{count} мероприятия',
    many: '{count} мероприятий',
    other: '{count} мероприятия'
  },
  commentCount: {
    one: '{count} комментарий',
    few: '{count} комментария',
    many: '{count} комментариев',
    other: '{count} комментария'
  },
  attendeeCount: {
    one: '{count} участник',
    few: '{count} участника',
    many: '{count} участников',
    other: '{count} участника'
  }
};

const enPlurals: Record<string, PluralForms> = {
  eventCount: {
    one: '{count} campus event',
    other: '{count} campus events'
  },
  chatMembers: {
    one: '{count} member',
    other: '{count} members'
  },
  onlineMembers: {
    one: '{count} online',
    other: '{count} online'
  },
  adminUserCount: {
    one: '{count} person',
    other: '{count} people'
  },
  adminPostCount: {
    one: '{count} post',
    other: '{count} posts'
  },
  adminEventCount: {
    one: '{count} event',
    other: '{count} events'
  },
  commentCount: {
    one: '{count} comment',
    other: '{count} comments'
  },
  attendeeCount: {
    one: '{count} attendee',
    other: '{count} attendees'
  }
};

export const pluralForms = (locale: Locale, key: string, count: number) => {
  const forms = (locale === 'ru' ? ruPlurals : enPlurals)[key];
  if (!forms) return '';
  const rule = new Intl.PluralRules(locale === 'ru' ? 'ru-RU' : 'en-GB').select(count);
  return (forms[rule] ?? forms.other ?? forms.many ?? '').replace('{count}', String(count));
};
