import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Chat } from '../../../shared/types';
import { Avatar } from '../../../shared/components/Avatar';
import { ConfirmDialog } from '../../../shared/components/ConfirmDialog';
import { useAuth } from '../../../shared/auth';
import { useI18n } from '../../../shared/i18n';
import { usePresence } from '../../../shared/hooks/usePresence';

interface ChatHeaderProps {
  showChatList: boolean;
  setShowChatList: (show: boolean) => void;
  setActiveChatId: (id: string | null) => void;
  activeChat: Chat;
  getChatAvatar: (chat?: Chat) => string | undefined;
  getChatInitial: (chat?: Chat) => React.ReactNode;
  getMemberName: (memberId: string) => string;
  openAddContactPanel: () => void;
  handleStartCall: () => void;
  handleClearChatHistory: () => void;
  callStatus: string;
  handleHangUp: () => void;
}

export const ChatHeader = ({
  showChatList,
  setShowChatList,
  setActiveChatId,
  activeChat,
  getChatAvatar,
  getMemberName,
  openAddContactPanel,
  handleStartCall,
  handleClearChatHistory,
  callStatus,
  handleHangUp
}: ChatHeaderProps) => {
  const { t, plural, formatRelative } = useI18n();
  const { user } = useAuth();
  const presence = usePresence();
  const [showChatOptionsMenu, setShowChatOptionsMenu] = useState(false);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [showMembers, setShowMembers] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const isGroup = activeChat.isGroup || activeChat.members.length > 2;
  const isPersonal = !activeChat.isGroup && activeChat.members.length <= 2;
  const peerId = isPersonal ? activeChat.members.find((id) => id !== user?.uid) : undefined;
  const peer = peerId ? presence[peerId] : undefined;

  useEffect(() => {
    setIsTyping(false);
    if (!peerId || !peer?.online) return;
    let typing = false;
    const tick = () => {
      typing = !typing;
      setIsTyping(typing);
    };
    const firstTick = window.setTimeout(tick, 4500);
    const interval = window.setInterval(tick, 5600);
    return () => {
      window.clearTimeout(firstTick);
      window.clearInterval(interval);
    };
  }, [activeChat.id, peerId, peer?.online]);

  useEffect(() => {
    setShowMembers(false);
  }, [activeChat.id]);

  const onlineCount = activeChat.members.filter((id) => presence[id]?.online).length;
  const meta = isGroup
    ? t('presence.members', {
        members: plural('chatMembers', activeChat.members.length),
        online: plural('onlineMembers', onlineCount)
      })
    : isTyping
      ? t('presence.typing')
      : peer?.online
        ? t('presence.online')
        : peer?.lastSeen
          ? t('presence.lastSeen', { time: formatRelative(peer.lastSeen) })
          : t('presence.offline');

  return (
    <>
    <header className="chat-head">
      {!showChatList && (
        <button
          type="button"
          onClick={() => {
            setShowChatList(true);
            setActiveChatId(null);
          }}
          className="icon-btn chat-back"
          aria-label={t('chat.back')}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}

      {getChatAvatar(activeChat) ? (
        <div className="chat-row-avatar" style={{ width: 40, height: 40, overflow: 'hidden' }}>
          <img src={getChatAvatar(activeChat)} alt="" className="h-full w-full object-cover" />
        </div>
      ) : (
        <Avatar name={activeChat.title} size={40} />
      )}

      <div style={{ flex: 1, minWidth: 0 }}>
        <p className="chat-head-name">{activeChat.title}</p>
        <p className={`chat-head-meta ${peer?.online || isTyping ? 'is-online' : ''}`}>
          <span className="presence-dot" aria-hidden="true" />
          {meta}
        </p>
      </div>

      <div className="chat-head-actions">
        {isGroup && (
          <button
            type="button"
            className="icon-btn chat-members-trigger"
            onClick={() => setShowMembers(true)}
            title={t('chat.members')}
            aria-label={t('chat.membersAria', { title: activeChat.title })}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M16 19v-1.5c0-2.2-1.8-4-4-4H6c-2.2 0-4 1.8-4 4V19M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 9v-1.5c0-2.2-1.8-4-4-4h-1M16 3a4 4 0 0 1 0 7.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="chat-members-count">{activeChat.members.length}</span>
          </button>
        )}
        {!activeChat.isGroup && activeChat.members.length <= 2 && callStatus === 'idle' && (
          <button type="button" onClick={handleStartCall} className="icon-btn" title={t('chat.call')} aria-label={t('chat.call')}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M5 4h3l1.5 4.5-2 1.4a12 12 0 0 0 6.6 6.6l1.4-2L20 16v3a1 1 0 0 1-1 1h-1C10 20 4 14 4 6V5a1 1 0 0 1 1-1Z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setShowChatOptionsMenu((prev) => !prev)}
            onBlur={(event) => {
              if (!event.currentTarget.parentElement?.contains(event.relatedTarget as Node)) {
                setTimeout(() => setShowChatOptionsMenu(false), 150);
              }
            }}
            className="icon-btn"
            title={t('chat.menu')}
            aria-label={t('chat.menu')}
          >
            <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="5" r="1.4" />
              <circle cx="12" cy="12" r="1.4" />
              <circle cx="12" cy="19" r="1.4" />
            </svg>
          </button>

          {showChatOptionsMenu && (
            <div className="chat-menu">
              {(activeChat.isGroup || activeChat.members.length > 2) && (
                <button
                  type="button"
                  onClick={() => {
                    setShowChatOptionsMenu(false);
                    openAddContactPanel();
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                  </svg>
                  {t('chat.addContact')}
                </button>
              )}

              {!activeChat.isGroup && activeChat.members.length <= 2 && (
                <button
                  type="button"
                  onClick={() => {
                    setShowChatOptionsMenu(false);
                    handleStartCall();
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <path d="M5 4h3l1.5 4.5-2 1.4a12 12 0 0 0 6.6 6.6l1.4-2L20 16v3a1 1 0 0 1-1 1h-1C10 20 4 14 4 6V5a1 1 0 0 1 1-1Z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {t('chat.call')}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowChatOptionsMenu(false);
                  setConfirmClearHistory(true);
                }}
                style={{ color: 'var(--negative)' }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                  <path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t('chat.clearHistory')}
              </button>
            </div>
          )}
        </div>

        {callStatus !== 'idle' && (
          <button type="button" className="btn btn-danger btn-sm" onClick={handleHangUp}>
            {t('chat.end')}
          </button>
        )}
      </div>
    </header>

    <ConfirmDialog
      open={confirmClearHistory}
      title={t('chat.clearTitle')}
      description={t('chat.clearText')}
      confirmLabel={t('chat.clear')}
      onConfirm={() => {
        setConfirmClearHistory(false);
        handleClearChatHistory();
      }}
      onClose={() => setConfirmClearHistory(false)}
    />

    {showMembers && createPortal(
      <div className="group-info-backdrop" onClick={() => setShowMembers(false)}>
        <section
          className="group-info"
          role="dialog"
          aria-modal="true"
          aria-label={t('chat.membersAria', { title: activeChat.title })}
          onClick={(event) => event.stopPropagation()}
        >
          <header className="group-info-head">
            {getChatAvatar(activeChat) ? (
              <span className="group-info-avatar">
                <img src={getChatAvatar(activeChat)} alt="" />
              </span>
            ) : (
              <Avatar name={activeChat.title} size={52} />
            )}
            <div className="group-info-heading">
              <span>{t('chat.members')}</span>
              <h2>{activeChat.title}</h2>
              <p>
                {plural('chatMembers', activeChat.members.length)}
                <span aria-hidden="true"> · </span>
                {plural('onlineMembers', onlineCount)}
              </p>
            </div>
            <button type="button" className="icon-btn" onClick={() => setShowMembers(false)} aria-label={t('common.close')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M6 18 18 6M6 6l12 12" strokeLinecap="round" />
              </svg>
            </button>
          </header>

          <div className="group-info-list">
            {activeChat.members.map((memberId) => {
              const member = presence[memberId];
              const online = Boolean(member?.online);
              const status = online
                ? t('presence.online')
                : member?.lastSeen
                  ? t('presence.lastSeen', { time: formatRelative(member.lastSeen) })
                  : t('presence.offline');
              const isSelf = memberId === user?.uid;
              return (
                <Link
                  key={memberId}
                  to={isSelf ? '/profile' : `/users/${memberId}`}
                  className="group-member-row"
                  onClick={() => setShowMembers(false)}
                >
                  <span className="group-member-avatar">
                    <Avatar name={getMemberName(memberId)} size={38} />
                  </span>
                  <span className="group-member-main">
                    <span className="group-member-name">
                      {getMemberName(memberId)}
                      {isSelf && <span className="group-member-you">{t('chat.you')}</span>}
                    </span>
                    <span className={`group-member-status ${online ? 'is-online' : ''}`}>
                      <span className="presence-dot" aria-hidden="true" />
                      {status}
                    </span>
                  </span>
                  <svg className="group-member-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="m9 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              );
            })}
          </div>

          <footer className="group-info-foot">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setShowMembers(false);
                openAddContactPanel();
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M12 5v14M5 12h14" strokeLinecap="round" />
              </svg>
              {t('chat.addMember')}
            </button>
          </footer>
        </section>
      </div>,
      document.body
    )}
    </>
  );
};
