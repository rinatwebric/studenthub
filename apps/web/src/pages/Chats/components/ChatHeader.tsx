import { useEffect, useState } from 'react';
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
  const [isTyping, setIsTyping] = useState(false);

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

  const onlineCount = activeChat.members.filter((id) => presence[id]?.online).length;
  const meta = activeChat.isGroup || activeChat.members.length > 2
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
    </>
  );
};
