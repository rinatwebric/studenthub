# Firestore Schema (сводка)

> В актуальной demo-версии эти коллекции хранятся в `localStorage` через Firestore-shaped store (`shared/demo/store.ts`). Схема оставлена как описание формы данных; Firebase не требуется.

- users/{uid}
- posts/{postId}
- posts/{postId}/comments/{commentId}
- chats/{chatId}
- chats/{chatId}/messages/{messageId}
- announcements/{announcementId}
- events/{eventId}
- events/{eventId}/rsvps/{uid}
- schedule/{groupId}/weeks/{weekId}
- notifications/{uid}/items/{notificationId}
- reports/{reportId}
