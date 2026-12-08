import { useEffect, useState } from 'react';
import { AccountResult, Chat } from '../../../shared/types';
import { Avatar } from '../../../shared/components/Avatar';
import { useAuth } from '../../../shared/auth';
import { useI18n } from '../../../shared/i18n';
import { usePresence } from '../../../shared/hooks/usePresence';

interface ChatListProps {
  showChatList: boolean;
  setShowChatList: (show: boolean) => void;
  chats: Chat[];
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  showActionsMenu: boolean;
  setShowActionsMenu: (val: boolean) => void;
  showAccountSearch: boolean;
  setShowAccountSearch: (val: boolean) => void;
  accountSearchMode: 'chat' | 'group';
  setAccountSearchMode: (val: 'chat' | 'group') => void;
  accountNotice: string;
  setAccountNotice: (val: string) => void;
  accountResults: AccountResult[];
  accountQuery: string;
  setAccountQuery: (val: string) => void;
  showGroupCreate: boolean;
  setShowGroupCreate: (val: boolean) => void;
  groupNotice: string;
  setGroupNotice: (val: string) => void;
  groupTitle: string;
  setGroupTitle: (val: string) => void;
  groupEmails: string;
  setGroupEmails: React.Dispatch<React.SetStateAction<string>>;
  handleCreateGroupChat: () => void;
  newChatEmail: string;
  setNewChatEmail: (val: string) => void;
  contactActionChatId: string | null;
  setContactActionChatId: (val: string | null) => void;
  handleRemoveContact: (chatId: string) => void;
  getChatAvatar: (chat?: Chat) => string | undefined;
  formatTime: (date?: Date) => string;
  startLongPress: (chatId: string) => void;
  cancelLongPress: () => void;
  openChatWithAccount: (target: AccountResult) => void;
  longPressTriggeredRef: React.MutableRefObject<boolean>;
}

const splitEmails = (value: string) =>
  Array.from(new Set(value.split(/[\s,;]+/).map((email) => email.trim().toLowerCase()).filter(Boolean)));

export const ChatList = ({
  showChatList,
  setShowChatList,
  chats,
  activeChatId,
  setActiveChatId,
  showActionsMenu,
  setShowActionsMenu,
  showAccountSearch,
  setShowAccountSearch,
  accountSearchMode,
  setAccountSearchMode,
  accountNotice,
  setAccountNotice,
  accountResults,
  accountQuery,
  setAccountQuery,
  showGroupCreate,
  setShowGroupCreate,
  groupNotice,
  setGroupNotice,
  groupTitle,
  setGroupTitle,
  groupEmails,
  setGroupEmails,
  handleCreateGroupChat,
  newChatEmail,
  setNewChatEmail,
  contactActionChatId,
  setContactActionChatId,
  handleRemoveContact,
  getChatAvatar,
  formatTime,
  startLongPress,
  cancelLongPress,
  openChatWithAccount,
  longPressTriggeredRef
}: ChatListProps) => {
  const { t } = useI18n();
  const { user } = useAuth();
  const presence = usePresence();
  const [query, setQuery] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
  }, [contactActionChatId]);

  const contextChat = contactActionChatId ? chats.find((chat) => chat.id === contactActionChatId) : null;
  const dialogMode = newChatEmail === 'new' ? 'new' : showGroupCreate ? 'group' : showAccountSearch ? 'search' : null;
  const selectedEmails = splitEmails(groupEmails);
  const normalizedQuery = accountQuery.trim().toLowerCase();
  const addToChat = dialogMode === 'search' && accountSearchMode === 'group' && activeChatId
    ? chats.find((chat) => chat.id === activeChatId)
    : null;
  const existingMemberIds = new Set(addToChat?.members ?? []);
  const filteredContacts = accountResults.filter((contact) => {
    if (addToChat && existingMemberIds.has(contact.id)) return false;
    if (!normalizedQuery) return true;
    return `${contact.name} ${contact.email}`.toLowerCase().includes(normalizedQuery);
  });

  const filteredChats = query.trim()
    ? chats.filter((chat) => `${chat.title} ${chat.lastMessage ?? ''}`.toLowerCase().includes(query.trim().toLowerCase()))
    : chats;

  const closePanels = () => {
    setShowActionsMenu(false);
    setShowAccountSearch(false);
    setShowGroupCreate(false);
    setNewChatEmail('');
    setAccountQuery('');
    setAccountNotice('');
  };

  const openNewChat = () => {
    closePanels();
    setAccountSearchMode('chat');
    setNewChatEmail('new');
  };

  const openGroupCreate = () => {
    closePanels();
    setAccountSearchMode('group');
    setGroupTitle('');
    setGroupEmails('');
    setGroupNotice('');
    setShowGroupCreate(true);
  };

  const openContactSearch = () => {
    closePanels();
    setAccountSearchMode('chat');
    setShowAccountSearch(true);
  };

  const toggleGroupMember = (email: string) => {
    setGroupEmails((current) => {
      const next = new Set(splitEmails(current));
      const normalized = email.toLowerCase();
      if (next.has(normalized)) {
        next.delete(normalized);
      } else {
        next.add(normalized);
      }
      return Array.from(next).join(', ');
    });
  };

  const handleContactClick = (contact: AccountResult) => {
    if (dialogMode === 'group') {
      toggleGroupMember(contact.email);
      return;
    }
    openChatWithAccount(contact);
  };

  const dialogTitle =
    dialogMode === 'group'
      ? t('chats.newGroupTitle')
      : dialogMode === 'search'
        ? accountSearchMode === 'group'
          ? t('chats.addToGroupTitle')
          : t('chats.findContactTitle')
        : t('chats.newChatTitle');
  const dialogSubtitle =
    dialogMode === 'group'
      ? t('chats.newGroupSubtitle')
      : dialogMode === 'search' && accountSearchMode === 'group'
        ? t('chats.addToGroupSubtitle')
        : t('chats.findContactSubtitle');

  const isOnline = (chat: Chat) => {
    const peerId = !chat.isGroup && chat.members.length <= 2 ? chat.members.find((id) => id !== user?.uid) : undefined;
    return peerId
      ? Boolean(presence[peerId]?.online)
      : chat.members.some((id) => id !== user?.uid && presence[id]?.online);
  };

  return (
    <aside className={`chat-list-pane ${showChatList ? '' : 'is-hidden-mobile'}`}>
      <div className="chat-list-head">
        <div className="chat-list-title-row">
          <h2 className="chat-list-title">{t('chats.title')}</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setShowActionsMenu(!showActionsMenu)}
            aria-label={t('chats.newMessage')}
            aria-expanded={showActionsMenu}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M12 5v14M5 12h14" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="chat-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m16 16 5 5" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('chats.searchPlaceholder')}
            aria-label={t('chats.searchAria')}
          />
        </div>

        {showActionsMenu && (
          <div className="chat-menu chat-list-menu">
            <button type="button" onClick={openNewChat}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M4 5.5h16v11H9l-5 3v-14Z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t('chats.newChat')}
            </button>
            <button type="button" onClick={openGroupCreate}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M16 19v-1.5c0-2.2-1.8-4-4-4H6c-2.2 0-4 1.8-4 4V19M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 9v-1.5c0-2.2-1.8-4-4-4h-1M16 3a4 4 0 0 1 0 7.5" strokeLinecap="round" />
              </svg>
              {t('chats.newGroup')}
            </button>
            <button type="button" onClick={openContactSearch}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m16 16 5 5" strokeLinecap="round" />
              </svg>
              {t('chats.findContact')}
            </button>
          </div>
        )}
      </div>

      <div className="chat-rows">
        {filteredChats.length === 0 ? (
          <div className="chat-list-empty">
            <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M4 5.5h16v11H9l-5 3v-14Z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <strong>{query.trim() ? t('chats.noChatsSearch') : t('chats.noChats')}</strong>
            {query.trim() ? t('chats.noChatsSearchText') : t('chats.noChatsText')}
          </div>
        ) : (
          filteredChats.map((chat, index) => (
            <div key={chat.id}>
              <button
                type="button"
                onClick={() => {
                  if (longPressTriggeredRef.current) {
                    longPressTriggeredRef.current = false;
                    return;
                  }
                  setActiveChatId(chat.id);
                  setShowChatList(false);
                }}
                onPointerDown={() => startLongPress(chat.id)}
                onPointerUp={cancelLongPress}
                onPointerLeave={cancelLongPress}
                onPointerCancel={cancelLongPress}
                onContextMenu={(event) => {
                  event.preventDefault();
                  setContactActionChatId(chat.id);
                }}
                className={`chat-row ${activeChatId === chat.id ? 'is-active' : ''} ${contactActionChatId === chat.id ? 'is-context' : ''}`}
                style={{ animationDelay: `${Math.min(index, 5) * 35}ms` }}
              >
                <span className={`chat-avatar-wrap ${isOnline(chat) ? 'is-online' : ''}`}>
                  {getChatAvatar(chat) ? (
                    <span className="chat-row-avatar">
                      <img src={getChatAvatar(chat)} alt="" className="h-full w-full object-cover" />
                    </span>
                  ) : (
                    <Avatar name={chat.title} size={48} />
                  )}
                  <span className="presence-dot" aria-hidden="true" />
                </span>
                <div className="chat-row-main">
                  <div className="flex items-center justify-between gap-2">
                    <p className="chat-row-name">{chat.title}</p>
                    {chat.updatedAt && <span className="chat-row-time">{formatTime(chat.updatedAt)}</span>}
                  </div>
                  <p className="chat-row-last">{chat.lastMessage || t('chats.noMessages')}</p>
                </div>
              </button>

            </div>
          ))
        )}
      </div>

      {contextChat && (
        <div className="chat-action-backdrop" onClick={() => setContactActionChatId(null)}>
          <div
            className="chat-action-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={t('chats.contextAria', { title: contextChat.title })}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="chat-action-head">
              {getChatAvatar(contextChat) ? (
                <span className="chat-action-avatar">
                  <img src={getChatAvatar(contextChat)} alt="" />
                </span>
              ) : (
                <Avatar name={contextChat.title} size={42} />
              )}
              <div className="chat-action-title">
                <strong>{contextChat.title}</strong>
                <span>{contextChat.isGroup ? t('chats.groupChat') : t('chats.personalChat')}</span>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setContactActionChatId(null)}
                aria-label={t('common.close')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M6 18 18 6M6 6l12 12" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {!confirmDelete ? (
              <div className="chat-action-list">
                <button
                  type="button"
                  className="chat-action-item"
                  onClick={() => {
                    setActiveChatId(contextChat.id);
                    setShowChatList(false);
                    setContactActionChatId(null);
                  }}
                >
                  <span className="chat-action-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                      <path d="M4 5.5h16v11H9l-5 3v-14Z" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span>
                    <strong>{t('chats.openChat')}</strong>
                    <small>{t('chats.openChatHint')}</small>
                  </span>
                </button>
                <button
                  type="button"
                  className="chat-action-item is-danger"
                  onClick={() => setConfirmDelete(true)}
                >
                  <span className="chat-action-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                      <path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span>
                    <strong>{t('chats.deleteChat')}</strong>
                    <small>{t('chats.deleteChatHint')}</small>
                  </span>
                </button>
              </div>
            ) : (
              <div className="chat-action-confirm">
                <p className="chat-action-question">{t('chats.deleteTitle', { title: contextChat.title })}</p>
                <p className="chat-action-description">{t('chats.deleteText')}</p>
                <div className="chat-action-confirm-actions">
                  <button type="button" className="btn btn-quiet" onClick={() => setConfirmDelete(false)}>
                    {t('common.cancel')}
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => handleRemoveContact(contextChat.id)}>
                    {t('common.delete')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {dialogMode && (
        <div className="chat-dialog-backdrop" onClick={closePanels}>
          <div
            className="chat-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={dialogTitle}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="chat-dialog-head">
              <div>
                <h2 className="chat-dialog-title">{dialogTitle}</h2>
                <p className="chat-dialog-subtitle">{dialogSubtitle}</p>
              </div>
              <button type="button" className="icon-btn" onClick={closePanels} aria-label={t('common.close')}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M6 18 18 6M6 6l12 12" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div className="chat-dialog-body">
              {dialogMode === 'group' && (
                <>
                  <label className="field">
                    <span className="field-label">{t('chats.groupName')}</span>
                    <input
                      value={groupTitle}
                      onChange={(event) => setGroupTitle(event.target.value)}
                      placeholder={t('chats.groupNamePlaceholder')}
                      className="input"
                      autoFocus
                    />
                  </label>
                  {selectedEmails.length > 0 && (
                    <div className="chat-selected" aria-label={t('chats.selectedParticipants')}>
                      {selectedEmails.map((email) => {
                        const contact = accountResults.find((item) => item.email.toLowerCase() === email);
                        return (
                          <button key={email} type="button" className="chat-chip" onClick={() => toggleGroupMember(email)}>
                            {contact?.name || email}
                            <span aria-hidden="true">×</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              <div className="chat-dialog-search">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m16 16 5 5" strokeLinecap="round" />
                </svg>
                <input
                  value={accountQuery}
                  onChange={(event) => setAccountQuery(event.target.value)}
                  placeholder={t('chats.nameOrEmail')}
                  aria-label={t('chats.searchContacts')}
                  autoFocus={dialogMode !== 'group'}
                />
              </div>

              {accountNotice && <p className="chat-form-error">{accountNotice}</p>}

              <div className="chat-dialog-label">
                {t('chats.contacts')} <span>{filteredContacts.length}</span>
              </div>

              <div className="chat-dialog-contacts">
                {filteredContacts.map((contact) => {
                  const isSelected = selectedEmails.includes(contact.email.toLowerCase());
                  const actionLabel = dialogMode === 'group' ? (isSelected ? t('chats.selected') : t('chats.add')) : accountSearchMode === 'group' ? t('chats.add') : t('chats.open');
                  return (
                    <button
                      key={contact.id}
                      type="button"
                      className={`chat-contact-row ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => handleContactClick(contact)}
                    >
                      <Avatar name={contact.name || contact.email || '?'} size={38} />
                      <span className="chat-contact-main">
                        <span className="chat-contact-name">{contact.name || contact.email}</span>
                        <span className="chat-contact-email">{contact.email}</span>
                      </span>
                      <span className={`chat-contact-action ${isSelected ? 'is-selected' : ''}`}>{actionLabel}</span>
                    </button>
                  );
                })}

                {filteredContacts.length === 0 && (
                  <div className="chat-dialog-empty">
                    <strong>{normalizedQuery ? t('chats.nothingFound') : t('chats.loadingContacts')}</strong>
                    {normalizedQuery && (
                      <>
                        <p>{t('chats.contactMissing', { query: accountQuery.trim() })}</p>
                        <button type="button" className="btn btn-quiet btn-sm" onClick={() => setAccountQuery('')}>
                          {t('chats.showAll')}
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {dialogMode === 'group' && (
              <div className="chat-dialog-foot">
                <div className="chat-dialog-hint">
                  {groupNotice ? <span className="chat-form-error">{groupNotice}</span> : t('chats.selectedCount', { count: selectedEmails.length })}
                </div>
                <div className="chat-dialog-actions">
                  <button type="button" className="btn btn-quiet" onClick={closePanels}>
                    {t('common.cancel')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleCreateGroupChat}
                    disabled={!groupTitle.trim() || selectedEmails.length < 2}
                  >
                    {t('chats.newGroup')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
};
