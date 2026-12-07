# Архитектура StudentHub

## Режим работы

Портфолио-версия работает полностью в браузере. Внешнего backend, Firebase SDK и авторизации нет: при первом запуске создаётся демо-кампус, данные хранятся в `localStorage`.

## Слои

- **UI** — React-страницы и компоненты, Tailwind CSS.
- **Domain** — страницы, хуки и операции над постами, чатами, событиями, расписанием и пользователями.
- **Demo data layer** — `apps/web/src/shared/demo/store.ts`: Firestore-подобный API (`collection`, `doc`, `query`, `onSnapshot`, `setDoc`, `updateDoc`, `deleteDoc`, `increment` и т.д.).
- **Persistence** — сериализация store в `localStorage` (`studenthub-demo-v1`), сид из `shared/demo/seed.ts`.

## Потоки

- UI → demo store → обновление store → подписчики `onSnapshot` → UI.
- Фото, файлы и голосовые сообщения сохраняются как data URL в том же localStorage.
- Тема интерфейса хранится отдельно в `studenthub-theme`.

## Роли

- Демо-пользователь — администратор (`DEMO_USER_ID`).
- `RequireRole` ограничивает `/admin`; редактирование расписания доступно Admin/Moderator.
- Ограничения ролей действуют только в клиентском демо-store и не являются security boundary.

## Legacy Firebase

Каталоги `functions/`, `firestore.rules` и `firestore.indexes.json` относятся к исходной облачной версии. Текущая demo-версия их не использует; схема Firestore сохранена как форма локальных данных.
