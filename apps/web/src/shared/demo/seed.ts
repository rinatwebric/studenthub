import { Timestamp } from './timestamp';
import type { Locale } from '../i18n/locale';

export const DEMO_USER_ID = 'user-rinat';

type DocData = Record<string, unknown>;

const ruToEn = new Map<string, string>();
const enToRu = new Map<string, string>();

const tsAgo = (minutes: number) => Timestamp.fromMillis(Date.now() - minutes * 60_000);

const daysFromNow = (days: number, hours: number, minutes: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};

/**
 * The demo is a tiny, self-contained campus. All ids are stable so links and
 * role changes in the UI keep working across reloads.
 */
export const createSeedDocs = (locale: Locale = 'ru'): Record<string, DocData> => {
  const docs: Record<string, DocData> = {};
  const localize = (ru: string, en: string) => {
    if (ru !== en) {
      ruToEn.set(ru, en);
      enToRu.set(en, ru);
    }
    return locale === 'en' ? en : ru;
  };

  const group21 = localize('ИВТ-21', 'CS-21');
  const group22 = localize('ИВТ-22', 'CS-22');
  const group23 = localize('ИВТ-23', 'CS-23');
  const groupSE21 = localize('ПИ-21', 'SE-21');

  const users = [
    {
      id: DEMO_USER_ID,
      name: localize('Ринат Шадиев', 'Rinat Shadiev'),
      email: 'rinat@studenthub.demo',
      role: 'Admin',
      group: group21,
      faculty: localize('ФИТ', 'CS'),
      about: localize(
        'Собираю Campus Hack и пишу на React. Открыт к коллаборациям.',
        'Organizing Campus Hack and building with React. Open to collaborations.'
      ),
      online: true,
      lastSeen: tsAgo(1),
      hiddenChatIds: []
    },
    {
      id: 'user-akbar',
      name: localize('Акбар Асанов', 'Akbar Asanov'),
      email: 'akbar@studenthub.demo',
      role: 'Student',
      group: group21,
      faculty: localize('ФИТ', 'CS'),
      about: localize(
        'Backend и базы данных. Люблю чистые схемы.',
        'Backend and databases. I like clean schemas.'
      ),
      online: true,
      lastSeen: tsAgo(2),
      hiddenChatIds: []
    },
    {
      id: 'user-maria',
      name: localize('Мария Соколова', 'Maria Sokolova'),
      email: 'maria@studenthub.demo',
      role: 'Moderator',
      group: group21,
      faculty: localize('ФИТ', 'CS'),
      about: localize(
        'Куратор студсовета. Отвечаю за события и кино на крыше.',
        'Student council curator. I run events and rooftop cinema nights.'
      ),
      online: true,
      lastSeen: tsAgo(1),
      hiddenChatIds: []
    },
    {
      id: 'user-daniyar',
      name: localize('Данияр Осмонов', 'Daniyar Osmonov'),
      email: 'daniyar@studenthub.demo',
      role: 'Student',
      group: group21,
      faculty: localize('ФИТ', 'CS'),
      about: localize(
        'Мобильная разработка и дизайн-системы.',
        'Mobile development and design systems.'
      ),
      online: false,
      lastSeen: tsAgo(38),
      hiddenChatIds: []
    },
    {
      id: 'user-aiperi',
      name: localize('Айпери Токтогулова', 'Aiperi Toktogulova'),
      email: 'aiperi@studenthub.demo',
      role: 'Student',
      group: group22,
      faculty: localize('ФИТ', 'CS'),
      about: localize(
        'Конспекты, матан и немного Python.',
        'Notes, calculus and a little Python.'
      ),
      online: false,
      lastSeen: tsAgo(110),
      hiddenChatIds: []
    },
    {
      id: 'user-egor',
      name: localize('Егор Волков', 'Egor Volkov'),
      email: 'egor@studenthub.demo',
      role: 'Student',
      group: groupSE21,
      faculty: localize('ФИТ', 'CS'),
      about: localize(
        'ML-митапы и волонтёрские выезды.',
        'ML meetups and volunteer trips.'
      ),
      online: false,
      lastSeen: tsAgo(16),
      hiddenChatIds: []
    },
    {
      id: 'user-liza',
      name: localize('Лиза Ким', 'Liza Kim'),
      email: 'liza@studenthub.demo',
      role: 'Student',
      group: group21,
      faculty: localize('ФИТ', 'CS'),
      about: localize(
        'Йога, музыка и студенческие медиа.',
        'Yoga, music and student media.'
      ),
      online: true,
      lastSeen: tsAgo(3),
      hiddenChatIds: []
    },
    {
      id: 'user-timur',
      name: localize('Тимур Беков', 'Timur Bekov'),
      email: 'timur@studenthub.demo',
      role: 'Student',
      group: group23,
      faculty: localize('ФИТ', 'CS'),
      about: localize(
        'Первокурсник. Ищу команду на хакатон.',
        'First-year student. Looking for a hackathon team.'
      ),
      online: true,
      lastSeen: tsAgo(4),
      hiddenChatIds: []
    }
  ];

  users.forEach((user) => {
    const { id, ...data } = user;
    docs[`users/${id}`] = {
      ...data,
      createdAt: tsAgo(60 * 24 * 40),
      updatedAt: tsAgo(60)
    };
  });

  const posts = [
    {
      id: 'post-schedule',
      authorId: 'user-maria',
      authorName: localize('Мария Соколова', 'Maria Sokolova'),
      authorGroup: group21,
      category: 'announcements',
      text: localize(
        'Напоминаю: в пятницу пары начинаются с 10:00, а не с 09:00. В расписании уже обновили. Не проспите :)',
        'Reminder: Friday classes start at 10:00, not 09:00. The schedule has been updated. Do not oversleep :)'
      ),
      tags: [localize('#расписание', '#schedule'), localize('#кампус', '#campus')],
      createdAt: tsAgo(18),
      likesCount: 4,
      commentsCount: 2,
      bookmarksCount: 1,
      likedBy: [DEMO_USER_ID, 'user-akbar', 'user-daniyar', 'user-aiperi'],
      bookmarkedBy: [DEMO_USER_ID]
    },
    {
      id: 'post-rooftop',
      authorId: 'user-akbar',
      authorName: localize('Акбар Асанов', 'Akbar Asanov'),
      authorGroup: group21,
      category: 'events',
      text: localize(
        'В четверг собираемся на крыше корпуса B: смотрим «Интерстеллар», пьём какао и спорим о физике. Вход свободный, пледы приносите свои.',
        'This Thursday we meet on the roof of Building B: watching Interstellar, drinking cocoa and arguing about physics. Free entry, bring your own blanket.'
      ),
      tags: [localize('#кино', '#cinema'), localize('#крыша', '#rooftop'), localize('#четверг', '#thursday')],
      createdAt: tsAgo(62),
      likesCount: 6,
      commentsCount: 3,
      bookmarksCount: 4,
      likedBy: [DEMO_USER_ID, 'user-maria', 'user-daniyar', 'user-aiperi', 'user-egor', 'user-liza'],
      bookmarkedBy: [DEMO_USER_ID, 'user-liza', 'user-egor', 'user-aiperi']
    },
    {
      id: 'post-hack',
      authorId: DEMO_USER_ID,
      authorName: localize('Ринат Шадиев', 'Rinat Shadiev'),
      authorGroup: group21,
      category: 'events',
      text: localize(
        'Campus Hack: ищу в команду человека на бэкенд и ещё одного на дизайн. Идея — расписание, которое само находит окна для встреч. Пишите в личку.',
        'Campus Hack: looking for a backend developer and a designer for the team. The idea is a schedule that finds meeting slots for you. DM me.'
      ),
      tags: [localize('#хакатон', '#hackathon'), '#react', localize('#команда', '#team')],
      createdAt: tsAgo(145),
      likesCount: 3,
      commentsCount: 1,
      bookmarksCount: 2,
      likedBy: ['user-akbar', 'user-daniyar', 'user-timur'],
      bookmarkedBy: ['user-timur', 'user-akbar']
    },
    {
      id: 'post-coursework',
      authorId: 'user-daniyar',
      authorName: localize('Данияр Осмонов', 'Daniyar Osmonov'),
      authorGroup: group21,
      category: 'study',
      text: localize(
        'Ищу напарника на курсовую по базам данных. Тема — расписание университета с нормализацией и запросами. Могу взять на себя схему и SQL, если поможешь с интерфейсом.',
        'Looking for a partner for a database coursework. The topic is a university schedule with normalization and queries. I can take the schema and SQL if you help with the interface.'
      ),
      tags: [localize('#курсовая', '#coursework'), localize('#бд', '#databases')],
      createdAt: tsAgo(230),
      likesCount: 2,
      commentsCount: 2,
      bookmarksCount: 1,
      likedBy: [DEMO_USER_ID, 'user-akbar'],
      bookmarkedBy: ['user-akbar']
    },
    {
      id: 'post-notes',
      authorId: 'user-aiperi',
      authorName: localize('Айпери Токтогулова', 'Aiperi Toktogulova'),
      authorGroup: group22,
      category: 'study',
      text: localize(
        'Собрала конспект по матанализу за первые три темы: пределы, производные, исследование функции. 14 страниц, с примерами. Скину в комментарии, кому нужно.',
        'I put together calculus notes for the first three topics: limits, derivatives, function analysis. 14 pages with examples. I will share them in the comments if needed.'
      ),
      tags: [localize('#матан', '#calculus'), localize('#конспект', '#notes')],
      createdAt: tsAgo(300),
      likesCount: 5,
      commentsCount: 2,
      bookmarksCount: 3,
      likedBy: [DEMO_USER_ID, 'user-akbar', 'user-daniyar', 'user-egor', 'user-liza'],
      bookmarkedBy: [DEMO_USER_ID, 'user-egor', 'user-liza']
    },
    {
      id: 'post-yoga',
      authorId: 'user-liza',
      authorName: localize('Лиза Ким', 'Liza Kim'),
      authorGroup: group21,
      category: 'events',
      text: localize(
        'В субботу в 10:00 — йога на газоне у библиотеки. Коврики есть, но лучше взять свой. Час, без подготовки.',
        'Saturday at 10:00: yoga on the lawn by the library. Mats are available, but bringing your own is better. One hour, no experience needed.'
      ),
      tags: [localize('#йога', '#yoga'), localize('#суббота', '#saturday')],
      createdAt: tsAgo(390),
      likesCount: 4,
      commentsCount: 1,
      bookmarksCount: 2,
      likedBy: [DEMO_USER_ID, 'user-aiperi', 'user-maria', 'user-egor'],
      bookmarkedBy: ['user-aiperi', 'user-maria']
    },
    {
      id: 'post-pass',
      authorId: 'user-egor',
      authorName: localize('Егор Волков', 'Egor Volkov'),
      authorGroup: groupSE21,
      category: 'announcements',
      text: localize(
        'Потерял пропуск в 214 аудитории после пары по физике. Если нашли — напишите, пожалуйста. На обороте наклейка с котом.',
        'Lost my campus pass in Room 214 after the physics class. If you found it, please message me. There is a cat sticker on the back.'
      ),
      tags: [localize('#потеряшка', '#lostandfound')],
      createdAt: tsAgo(480),
      likesCount: 1,
      commentsCount: 0,
      bookmarksCount: 0,
      likedBy: ['user-maria'],
      bookmarkedBy: []
    }
  ];

  posts.forEach((post) => {
    const { id, ...data } = post;
    docs[`posts/${id}`] = data;
  });

  const comments: Array<{ postId: string; id: string; authorName: string; authorId: string; text: string; minutesAgo: number }> = [
    { postId: 'post-schedule', id: 'comment-1', authorName: localize('Акбар Асанов', 'Akbar Asanov'), authorId: 'user-akbar', text: localize('Спасибо, а то бы пришёл к закрытой двери.', 'Thanks, otherwise I would have shown up to a locked door.'), minutesAgo: 12 },
    { postId: 'post-schedule', id: 'comment-2', authorName: localize('Данияр Осмонов', 'Daniyar Osmonov'), authorId: 'user-daniyar', text: localize('А в субботу что-нибудь будет?', 'Is anything happening on Saturday?'), minutesAgo: 6 },
    { postId: 'post-rooftop', id: 'comment-3', authorName: localize('Лиза Ким', 'Liza Kim'), authorId: 'user-liza', text: localize('Я принесу плед и термос.', 'I will bring a blanket and a thermos.'), minutesAgo: 45 },
    { postId: 'post-rooftop', id: 'comment-4', authorName: localize('Егор Волков', 'Egor Volkov'), authorId: 'user-egor', text: localize('А если дождь?', 'What if it rains?'), minutesAgo: 40 },
    { postId: 'post-rooftop', id: 'comment-5', authorName: localize('Мария Соколова', 'Maria Sokolova'), authorId: 'user-maria', text: localize('Перенесём в коворкинг, следите за постом.', 'We will move it to the coworking space, keep an eye on the post.'), minutesAgo: 31 },
    { postId: 'post-hack', id: 'comment-6', authorName: localize('Тимур Беков', 'Timur Bekov'), authorId: 'user-timur', text: localize('Могу помочь с бэкендом, написал в личку.', 'I can help with the backend, sent you a DM.'), minutesAgo: 120 },
    { postId: 'post-coursework', id: 'comment-7', authorName: localize('Акбар Асанов', 'Akbar Asanov'), authorId: 'user-akbar', text: localize('Схему могу проверить, если покажешь.', 'I can review the schema if you show it.'), minutesAgo: 210 },
    { postId: 'post-coursework', id: 'comment-8', authorName: localize('Ринат Шадиев', 'Rinat Shadiev'), authorId: DEMO_USER_ID, text: localize('Могу собрать интерфейс на React.', 'I can build the interface in React.'), minutesAgo: 190 },
    { postId: 'post-notes', id: 'comment-9', authorName: localize('Егор Волков', 'Egor Volkov'), authorId: 'user-egor', text: localize('Скинь, пожалуйста, очень нужно.', 'Please share them, I really need them.'), minutesAgo: 280 },
    { postId: 'post-notes', id: 'comment-10', authorName: localize('Айпери Токтогулова', 'Aiperi Toktogulova'), authorId: 'user-aiperi', text: localize('Держи: /notes/matan-1.pdf (в демо ссылка декоративная).', 'Here: /notes/calculus-1.pdf (the link is decorative in the demo).'), minutesAgo: 260 },
    { postId: 'post-yoga', id: 'comment-11', authorName: localize('Мария Соколова', 'Maria Sokolova'), authorId: 'user-maria', text: localize('Я в деле, только разбудите.', 'Count me in, just wake me up first.'), minutesAgo: 350 }
  ];

  comments.forEach((comment) => {
    docs[`posts/${comment.postId}/comments/${comment.id}`] = {
      authorName: comment.authorName,
      authorId: comment.authorId,
      text: comment.text,
      createdAt: tsAgo(comment.minutesAgo)
    };
  });

  const events = [
    {
      id: 'event-rooftop',
      title: localize('Кино на крыше', 'Rooftop cinema'),
      date: daysFromNow(2, 19, 30),
      place: localize('Корпус B, крыша', 'Building B, rooftop'),
      organizer: localize('Мария Соколова', 'Maria Sokolova'),
      organizerId: 'user-maria',
      attendees: [DEMO_USER_ID, 'user-maria', 'user-akbar', 'user-liza'],
      createdAt: tsAgo(60 * 48)
    },
    {
      id: 'event-hack',
      title: 'Campus Hack 2026',
      date: daysFromNow(6, 10, 0),
      place: localize('Коворкинг, 3 этаж', 'Coworking, 3rd floor'),
      organizer: localize('Ринат Шадиев', 'Rinat Shadiev'),
      organizerId: DEMO_USER_ID,
      attendees: [DEMO_USER_ID, 'user-akbar', 'user-daniyar', 'user-timur', 'user-liza', 'user-maria'],
      createdAt: tsAgo(60 * 72)
    },
    {
      id: 'event-ml',
      title: localize('ML-митап: первый шаг', 'ML meetup: first steps'),
      date: daysFromNow(4, 18, 0),
      place: localize('Ауд. 302', 'Room 302'),
      organizer: localize('Егор Волков', 'Egor Volkov'),
      organizerId: 'user-egor',
      attendees: [DEMO_USER_ID, 'user-egor', 'user-aiperi'],
      createdAt: tsAgo(60 * 24)
    },
    {
      id: 'event-volunteer',
      title: localize('Волонтёрский выезд', 'Volunteer trip'),
      date: daysFromNow(9, 9, 0),
      place: localize('Сбор у главного корпуса', 'Meet at the main building'),
      organizer: localize('Айпери Токтогулова', 'Aiperi Toktogulova'),
      organizerId: 'user-aiperi',
      attendees: ['user-aiperi', 'user-egor'],
      createdAt: tsAgo(60 * 36)
    },
    {
      id: 'event-open-day',
      title: localize('День открытых дверей', 'Open day'),
      date: daysFromNow(12, 11, 0),
      place: localize('Актовый зал', 'Assembly hall'),
      organizer: localize('Мария Соколова', 'Maria Sokolova'),
      organizerId: 'user-maria',
      attendees: [DEMO_USER_ID, 'user-maria', 'user-aiperi', 'user-timur'],
      createdAt: tsAgo(60 * 20)
    }
  ];

  events.forEach((event) => {
    const { id, ...data } = event;
    docs[`events/${id}`] = data;
  });

  const chats = [
    {
      id: 'chat-akbar',
      title: localize('Акбар Асанов', 'Akbar Asanov'),
      members: [DEMO_USER_ID, 'user-akbar'],
      isGroup: false,
      lastMessage: localize('Скинул файл, глянь', 'Sent the file, take a look'),
      updatedAt: tsAgo(8),
      createdAt: tsAgo(60 * 24 * 12)
    },
    {
      id: 'chat-group',
      title: localize('ИВТ-21 · проект', 'CS-21 · project'),
      members: [DEMO_USER_ID, 'user-akbar', 'user-maria', 'user-daniyar'],
      isGroup: true,
      lastMessage: localize('Тогда в 14:00 у библиотеки', 'See you at 14:00 by the library'),
      updatedAt: tsAgo(47),
      createdAt: tsAgo(60 * 24 * 8)
    },
    {
      id: 'chat-hack',
      title: localize('Campus Hack · команда', 'Campus Hack · team'),
      members: [DEMO_USER_ID, 'user-daniyar', 'user-timur', 'user-liza'],
      isGroup: true,
      lastMessage: localize('Макет готов, залил в Figma', 'The mockup is ready, uploaded to Figma'),
      updatedAt: tsAgo(185),
      createdAt: tsAgo(60 * 24 * 3)
    },
    {
      id: 'chat-maria',
      title: localize('Мария Соколова', 'Maria Sokolova'),
      members: [DEMO_USER_ID, 'user-maria'],
      isGroup: false,
      lastMessage: localize('Спасибо!', 'Thank you!'),
      updatedAt: tsAgo(60 * 22),
      createdAt: tsAgo(60 * 24 * 10)
    }
  ];

  chats.forEach((chat) => {
    const { id, ...data } = chat;
    docs[`chats/${id}`] = data;
  });

  const messages: Array<{
    chatId: string;
    id: string;
    senderId: string;
    text: string;
    minutesAgo: number;
  }> = [
    { chatId: 'chat-akbar', id: 'msg-1', senderId: 'user-akbar', text: localize('Привет! Ты уже посмотрел тему курсовой?', 'Hey! Have you looked at the coursework topic yet?'), minutesAgo: 52 },
    { chatId: 'chat-akbar', id: 'msg-2', senderId: DEMO_USER_ID, text: localize('Да, вчера. Мне нравится идея с расписанием.', 'Yes, yesterday. I like the schedule idea.'), minutesAgo: 45 },
    { chatId: 'chat-akbar', id: 'msg-3', senderId: 'user-akbar', text: localize('Тогда могу сделать схему БД. Ты возьмёшь интерфейс?', 'Then I can do the database schema. Will you take the interface?'), minutesAgo: 36 },
    { chatId: 'chat-akbar', id: 'msg-4', senderId: DEMO_USER_ID, text: localize('Договорились. Скинь файл, глянь... то есть я гляну.', 'Deal. Send the file, take a look... I mean, I will take a look.'), minutesAgo: 22 },
    { chatId: 'chat-akbar', id: 'msg-5', senderId: 'user-akbar', text: localize('Скинул файл, глянь', 'Sent the file, take a look'), minutesAgo: 8 },

    { chatId: 'chat-group', id: 'msg-6', senderId: 'user-maria', text: localize('Ребята, когда встречаемся по проекту?', 'Everyone, when are we meeting about the project?'), minutesAgo: 80 },
    { chatId: 'chat-group', id: 'msg-7', senderId: 'user-daniyar', text: localize('Могу после третьей пары.', 'I can after the third class.'), minutesAgo: 72 },
    { chatId: 'chat-group', id: 'msg-8', senderId: 'user-akbar', text: localize('Давайте в 14:00?', 'How about 14:00?'), minutesAgo: 64 },
    { chatId: 'chat-group', id: 'msg-9', senderId: DEMO_USER_ID, text: localize('Мне подходит. Библиотека, второй этаж?', 'Works for me. Library, second floor?'), minutesAgo: 52 },
    { chatId: 'chat-group', id: 'msg-10', senderId: 'user-maria', text: localize('Тогда в 14:00 у библиотеки', 'See you at 14:00 by the library'), minutesAgo: 47 },

    { chatId: 'chat-hack', id: 'msg-11', senderId: 'user-timur', text: localize('Я собрал экраны расписания, посмотрите.', 'I put the schedule screens together, take a look.'), minutesAgo: 240 },
    { chatId: 'chat-hack', id: 'msg-12', senderId: 'user-liza', text: localize('Выглядит чисто. Может, добавим пустое состояние?', 'Looks clean. Maybe add an empty state?'), minutesAgo: 220 },
    { chatId: 'chat-hack', id: 'msg-13', senderId: 'user-daniyar', text: localize('Макет готов, залил в Figma', 'The mockup is ready, uploaded to Figma'), minutesAgo: 185 },

    { chatId: 'chat-maria', id: 'msg-14', senderId: DEMO_USER_ID, text: localize('Мария, поможешь с анонсом хакатона?', 'Maria, can you help with the hackathon announcement?'), minutesAgo: 60 * 23 },
    { chatId: 'chat-maria', id: 'msg-15', senderId: 'user-maria', text: localize('Спасибо!', 'Thank you!'), minutesAgo: 60 * 22 }
  ];

  messages.forEach((message) => {
    docs[`chats/${message.chatId}/messages/${message.id}`] = {
      senderId: message.senderId,
      text: message.text,
      createdAt: tsAgo(message.minutesAgo)
    };
  });

  docs[`schedules/${group21}`] = {
    group: group21,
    ownerId: 'user-maria',
    lessons: [
      { id: 'lesson-1', day: 1, time: '09:00-10:30', title: localize('Математический анализ', 'Mathematical analysis'), place: localize('Ауд. 214', 'Room 214') },
      { id: 'lesson-2', day: 1, time: '10:45-12:15', title: localize('ПОКС', 'Software engineering'), place: localize('Ауд. 302', 'Room 302') },
      { id: 'lesson-3', day: 1, time: '13:00-14:30', title: localize('Английский язык', 'English'), place: localize('Ауд. 118', 'Room 118') },
      { id: 'lesson-4', day: 2, time: '09:00-10:30', title: localize('Базы данных', 'Databases'), place: localize('Ауд. 401', 'Room 401') },
      { id: 'lesson-5', day: 2, time: '10:45-12:15', title: localize('Веб-разработка', 'Web development'), place: localize('Компьютерный класс', 'Computer lab') },
      { id: 'lesson-6', day: 3, time: '09:00-10:30', title: localize('Физика', 'Physics'), place: localize('Ауд. 214', 'Room 214') },
      { id: 'lesson-7', day: 3, time: '12:30-14:00', title: localize('Проектный практикум', 'Project practicum'), place: localize('Коворкинг', 'Coworking') },
      { id: 'lesson-8', day: 4, time: '09:00-10:30', title: localize('Математический анализ', 'Mathematical analysis'), place: localize('Ауд. 214', 'Room 214') },
      { id: 'lesson-9', day: 4, time: '10:45-12:15', title: localize('Базы данных', 'Databases'), place: localize('Ауд. 401', 'Room 401') },
      { id: 'lesson-10', day: 4, time: '13:00-14:30', title: localize('ПОКС', 'Software engineering'), place: localize('Ауд. 302', 'Room 302') },
      { id: 'lesson-11', day: 5, time: '10:00-11:30', title: localize('Веб-разработка', 'Web development'), place: localize('Компьютерный класс', 'Computer lab') },
      { id: 'lesson-12', day: 5, time: '11:45-13:15', title: localize('Английский язык', 'English'), place: localize('Ауд. 118', 'Room 118') }
    ]
  };

  const notifications = [
    {
      id: 'notif-message',
      userId: DEMO_USER_ID,
      kind: 'message',
      actorId: 'user-akbar',
      actorName: localize('Акбар Асанов', 'Akbar Asanov'),
      preview: localize('Скинул файл, глянь', 'Sent the file, take a look'),
      chatId: 'chat-akbar',
      read: false,
      createdAt: tsAgo(8)
    },
    {
      id: 'notif-comment',
      userId: DEMO_USER_ID,
      kind: 'comment',
      actorId: 'user-maria',
      actorName: localize('Мария Соколова', 'Maria Sokolova'),
      preview: localize('Перенесём в коворкинг, следите за постом.', 'We will move it to the coworking space, keep an eye on the post.'),
      postId: 'post-rooftop',
      read: false,
      createdAt: tsAgo(31)
    },
    {
      id: 'notif-event',
      userId: DEMO_USER_ID,
      kind: 'event',
      actorId: DEMO_USER_ID,
      actorName: localize('Ринат Шадиев', 'Rinat Shadiev'),
      preview: localize('Коворкинг, 3 этаж', 'Coworking, 3rd floor'),
      eventId: 'event-hack',
      title: 'Campus Hack 2026',
      read: false,
      createdAt: tsAgo(74)
    },
    {
      id: 'notif-like',
      userId: DEMO_USER_ID,
      kind: 'like',
      actorId: 'user-egor',
      actorName: localize('Егор Волков', 'Egor Volkov'),
      preview: localize('Campus Hack: ищу в команду...', 'Campus Hack: looking for a team...'),
      postId: 'post-hack',
      read: false,
      createdAt: tsAgo(95)
    },
    {
      id: 'notif-system',
      userId: DEMO_USER_ID,
      kind: 'system',
      actorId: DEMO_USER_ID,
      actorName: 'StudentHub',
      preview: localize(
        'Добро пожаловать в демо-кампус. Начните с ленты или откройте админку.',
        'Welcome to the demo campus. Start with the feed or open the admin panel.'
      ),
      read: true,
      createdAt: tsAgo(180)
    }
  ];

  notifications.forEach((notification) => {
    const { id, ...data } = notification;
    docs[`notifications/${id}`] = data;
  });

  return docs;
};

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;

/**
 * Seed strings are generated once in one language. When the UI language
 * changes, translate only values that exactly match known seed strings; keep
 * user-created content untouched.
 */
export const translateSeedValue = <T>(value: T, locale: Locale): T => {
  const map = locale === 'en' ? ruToEn : enToRu;
  if (typeof value === 'string') return (map.get(value) ?? value) as T;
  if (Array.isArray(value)) return value.map((item) => translateSeedValue(item, locale)) as T;
  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, translateSeedValue(item, locale)])
    ) as T;
  }
  return value;
};

export const translateSeedKey = (key: string, locale: Locale) => {
  const map = locale === 'en' ? ruToEn : enToRu;
  return key
    .split('/')
    .map((segment) => map.get(segment) ?? segment)
    .join('/');
};

// Populate both directions at module load so existing stores can be migrated
// before createSeedDocs runs for a fresh browser profile.
createSeedDocs('ru');
