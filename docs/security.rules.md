# Security Rules (outline)

> В demo-режиме правила Firestore не применяются: данные лежат в браузере пользователя, а роли — только UI-ограничение. Для production-версии нужны серверная авторизация и реальные правила доступа.

- RBAC by `users/{uid}.role`
- Ownership checks for writes
- Moderator/Admin privileges for moderation
