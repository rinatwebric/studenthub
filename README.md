# StudentHub

**Interactive campus social network — portfolio demo.** Feed, chats, events, schedule, public profiles and an admin panel. Built with React, TypeScript, Vite and Tailwind; runs entirely in the browser on a seeded localStorage store — no backend, no registration, no API keys.

Гибрид Telegram и кампусного портала: тёмный/светлый интерфейс, RU/EN, адаптивная вёрстка, живые диалоги, уведомления, presence и typing, демо-тур и PWA с офлайн-режимом.

<p align="center">
  <img src="docs/screenshots/01-feed.png" width="250" alt="Лента"/>
  <img src="docs/screenshots/02-chats.png" width="250" alt="Чаты"/>
  <img src="docs/screenshots/03-chat.png" width="250" alt="Чат"/>
</p>
<p align="center"><sub>Лента · Чаты · Личный чат с typing-индикатором</sub></p>

<p align="center">
  <img src="docs/screenshots/04-events.png" width="250" alt="События"/>
  <img src="docs/screenshots/05-schedule.png" width="250" alt="Расписание"/>
  <img src="docs/screenshots/06-profile.png" width="250" alt="Профиль"/>
</p>
<p align="center"><sub>События и RSVP · Расписание · Профиль</sub></p>

<p align="center">
  <img src="docs/screenshots/09-user-profile.png" width="250" alt="Публичный профиль"/>
  <img src="docs/screenshots/07-admin.png" width="250" alt="Админ-панель"/>
  <img src="docs/screenshots/08-admin-moderation.png" width="250" alt="Модерация"/>
</p>
<p align="center"><sub>Публичный профиль · Пользователи и роли · Модерация</sub></p>

<p align="center">
  <img src="docs/screenshots/10-demo-panel.png" width="250" alt="Демо-панель"/>
  <img src="docs/screenshots/11-tour.png" width="250" alt="Демо-тур"/>
  <img src="docs/screenshots/12-english.png" width="250" alt="Английский интерфейс"/>
</p>
<p align="center"><sub>Демо-панель · Тур по сайту · English UI</sub></p>

---

## Что посмотреть

- **Лента** — посты, категории, лайки, комментарии, поиск и подгрузка; автор поста или комментария открывает публичный профиль, оттуда можно сразу написать человеку.
- **Чаты** — личные и групповые, поиск, создание чата/группы, вложения (фото, файлы, голосовые), контекстное меню, очистка истории и демонстрационный экран звонка.
- **Presence и typing** — статусы «онлайн», «был(а) недавно» и периодический индикатор «печатает…» для собеседника.
- **Уведомления** — центр уведомлений в шапке: непрочитанные, переход в чат/профиль/событие, отметка прочитанным.
- **События** — карточки с датой и временем, RSVP и создание события с выбором даты, времени и быстрыми чипами.
- **Расписание** — неделя группы, пары и редактирование расписания для администратора, выбор времени и пресеты пар.
- **Профили** — свой профиль с редактированием и публичный профиль с последними публикациями и кнопкой «Написать».
- **Админ-панель** — статистика, модерация постов/комментариев/событий, роли и пользователи.
- **RU/EN** — переключатель языка в шапке и демо-панели; переводятся интерфейс, даты, относительное время и плюрализация. Сид данных тоже двуязычный.
- **Демо-панель** — иконка «i» в шапке: тур по сайту, язык, тема, установка PWA и сброс демо.
- **PWA** — manifest, иконки и service worker: приложение устанавливается и открывается офлайн после первого визита.

Демо-аккаунт всегда администратор, поэтому админ-панель доступна сразу: `/admin`.

## Стек

- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3
- React Router 6
- Собственный Firestore-shaped store в `localStorage` (подписки, запросы, фильтры, CRUD)
- Без Firebase SDK в рантайме и без сервера

## Запуск

Нужен Node.js 18+.

```bash
cd apps/web
npm install
npm run dev
```

Открой `http://localhost:5173`.

Сборка и предпросмотр:

```bash
npm run build
npm run preview
```

## Как устроено демо

- Все данные лежат в `localStorage` под ключом `studenthub-demo-v1`; тема — `studenthub-theme`, язык — `studenthub-locale`, тур — `studenthub-tour-seen`.
- При первом запуске создаётся сид кампуса: студенты, посты, комментарии, чаты, уведомления, события и расписание.
- Демо-пользователь — **Ринат Шадиев**, администратор. Логин не нужен.
- Язык по умолчанию определяется `?lang=ru|en`, сохранённым выбором или языком браузера. Сброс демо создаёт данные на текущем языке.
- Медиа хранится в том же localStorage в виде data URL, поэтому большие файлы могут упереться в квоту браузера.
- Сбросить изменения: **Профиль → Сбросить демо**, **демо-панель → Сбросить демо** (с подтверждением) или удалить ключ `studenthub-demo-v1` в DevTools.

Данные локальны для браузера: вкладки и устройства не синхронизируются, «настоящего» многопользовательского режима нет.

## PWA

- `apps/web/public/manifest.webmanifest` — установка, тема, иконки.
- `apps/web/public/sw.js` — кэш оболочки и статики; навигация работает офлайн после первого онлайн-визита.
- Установка: иконка установки в адресной строке или **демо-панель → Установить приложение** (Chrome/Edge, HTTPS или localhost).

## Деплой

Проект — статическое SPA. В корне лежит `vercel.json`: он собирает `apps/web`, отдаёт `apps/web/dist` и делает fallback на `index.html` для клиентских маршрутов.

1. Импортируй репозиторий в Vercel.
2. Оставь настройки из `vercel.json`.
3. Готово — отдельный backend не нужен.

Для другого хостинга достаточно собрать `apps/web` и настроить rewrite всех путей на `index.html`.

## Структура

```text
apps/web/src/
  pages/             — лента, чаты, события, расписание, профили, админка
  pages/Chats/       — чат-компоненты и хук данных
  shared/demo/       — seed и localStorage-хранилище
  shared/i18n/       — словари RU/EN, даты и плюрализация
  shared/hooks/      — presence, установка PWA
  shared/components/ — общие UI-компоненты, уведомления, демо-панель и тур
apps/web/public/     — manifest, service worker, иконки, OG-обложка
docs/screenshots/    — актуальные скриншоты
vercel.json          — сборка и SPA-fallback
```

## Ограничения демо

- Нет реальной авторизации, сервера и синхронизации между пользователями.
- Звонок — визуальная демонстрация; реального WebRTC-соединения с собеседником нет.
- Лимит `localStorage` (~5 МБ) ограничивает размер вложений.
- Роли и правила модерации действуют только в клиентском демо-хранилище.

> Каталоги `functions/`, `firestore.rules` и `firestore.indexes.json` остались от исходной Firebase-версии. Текущее демо работает без облака; Firestore-схема сохранена как форма данных локального store.
