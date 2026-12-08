import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useChatData } from './hooks/useChatData';
import { CallOverlay } from './components/CallOverlay';
import { MessageItem } from './components/MessageItem';
import { ChatInput } from './components/ChatInput';
import { ChatHeader } from './components/ChatHeader';
import { ChatList } from './components/ChatList';
import { useI18n } from '../../shared/i18n';

export const ChatsPage = () => {
  const { t } = useI18n();
  const {
    user, chats, activeChatId, setActiveChatId, messages, messageText, setMessageText, newChatEmail, setNewChatEmail, notice, setNotice,
    showAccountSearch, setShowAccountSearch, accountSearchMode, setAccountSearchMode, accountQuery, setAccountQuery, accountResults, accountNotice, setAccountNotice,
    showGroupCreate, setShowGroupCreate, groupTitle, setGroupTitle, groupEmails, setGroupEmails, groupNotice, setGroupNotice,
    callNotice, callStatus, incomingCall, contactActionChatId, setContactActionChatId,
    imagePreview, setImagePreview,
    isMicMuted, isSpeakerOn, callDuration, showChatList, setShowChatList, showActionsMenu, setShowActionsMenu,
    messagesEndRef, remoteAudioRef,
    activeChat, callingPartner, isGroupChat,
    getChatAvatar, getChatInitial, getMemberName, formatTime, formatDate, formatDuration,
    handleSendMessage, handleSendImage, handleSendFile, openAddContactPanel, handleRemoveContact,
    handleCreateGroupChat,
    handleStartCall, handleAcceptCall, handleDeclineCall, handleHangUp, toggleMic, toggleSpeaker,
    startLongPress, cancelLongPress, openChatWithAccount, openChatWithUserId, longPressTriggeredRef, handleClearChatHistory
  } = useChatData();
  const [searchParams, setSearchParams] = useSearchParams();
  const targetUserId = searchParams.get('user');
  const handledTargetRef = useRef<string | null>(null);

  useEffect(() => {
    if (!targetUserId || handledTargetRef.current === targetUserId) return;
    handledTargetRef.current = targetUserId;
    openChatWithUserId(targetUserId).finally(() => {
      setSearchParams({}, { replace: true });
    });
  }, [targetUserId, openChatWithUserId, setSearchParams]);

  return (
    <div className="chats-page">
      <div className="chat-layout">
        <ChatList
          showChatList={showChatList}
          setShowChatList={setShowChatList}
          chats={chats}
          activeChatId={activeChatId}
          setActiveChatId={setActiveChatId}
          showActionsMenu={showActionsMenu}
          setShowActionsMenu={setShowActionsMenu}
          showAccountSearch={showAccountSearch}
          setShowAccountSearch={setShowAccountSearch}
          accountSearchMode={accountSearchMode}
          setAccountSearchMode={setAccountSearchMode}
          accountNotice={accountNotice}
          setAccountNotice={setAccountNotice}
          accountResults={accountResults}
          accountQuery={accountQuery}
          setAccountQuery={setAccountQuery}
          showGroupCreate={showGroupCreate}
          setShowGroupCreate={setShowGroupCreate}
          groupNotice={groupNotice}
          setGroupNotice={setGroupNotice}
          groupTitle={groupTitle}
          setGroupTitle={setGroupTitle}
          groupEmails={groupEmails}
          setGroupEmails={setGroupEmails}
          handleCreateGroupChat={handleCreateGroupChat}
          newChatEmail={newChatEmail}
          setNewChatEmail={setNewChatEmail}
          contactActionChatId={contactActionChatId}
          setContactActionChatId={setContactActionChatId}
          handleRemoveContact={handleRemoveContact}
          getChatAvatar={getChatAvatar}
          formatTime={formatTime}
          startLongPress={startLongPress}
          cancelLongPress={cancelLongPress}
          openChatWithAccount={openChatWithAccount}
          longPressTriggeredRef={longPressTriggeredRef}
        />

        <main key={activeChat?.id ?? 'empty'} className={`chat-main ${showChatList ? 'is-hidden-mobile' : ''}`}>
          {activeChat ? (
            <>
              {notice && (
                <div className="chat-notice">
                  <span>{notice}</span>
                  <button type="button" className="icon-btn" onClick={() => setNotice('')} aria-label={t('chats.closeNotice')}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d="M6 18 18 6M6 6l12 12" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              )}

              <ChatHeader
                showChatList={showChatList}
                setShowChatList={setShowChatList}
                setActiveChatId={setActiveChatId}
                activeChat={activeChat}
                getChatAvatar={getChatAvatar}
                getChatInitial={getChatInitial}
                getMemberName={getMemberName}
                openAddContactPanel={openAddContactPanel}
                handleStartCall={handleStartCall}
                handleClearChatHistory={handleClearChatHistory}
                callStatus={callStatus}
                handleHangUp={handleHangUp}
              />

              <div className="chat-messages">
                {callNotice && (
                  <div className="flex justify-center">
                    <span className="chat-date"><span>{callNotice}</span></span>
                  </div>
                )}

                {callStatus === 'ringing' && incomingCall && (
                  <div className="flex justify-center" style={{ marginBottom: 12 }}>
                    <div className="notice" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px' }}>
                      <span className="meta">{t('chat.incomingCall')}</span>
                      <button type="button" className="btn btn-primary btn-sm" onClick={handleAcceptCall}>{t('chat.accept')}</button>
                      <button type="button" className="btn btn-sm" onClick={handleDeclineCall}>{t('chat.decline')}</button>
                    </div>
                  </div>
                )}

                {messages.length === 0 ? (
                  <div className="chat-empty">
                    <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="1.2" aria-hidden="true">
                      <path d="M4 5.5h16v11H9l-5 3v-14Z" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <p className="chat-empty-title">{t('chats.noMessages')}</p>
                    <p className="chat-empty-text">{t('chats.emptyMessagesText')}</p>
                  </div>
                ) : (
                  messages.map((message, index) => {
                    const isOwn = message.senderId === user?.uid;
                    const showSenderName = isGroupChat && !isOwn;
                    const senderName = showSenderName ? getMemberName(message.senderId) : '';
                    const showDate = index === 0 || Boolean(messages[index - 1]?.createdAt && message.createdAt && formatDate(messages[index - 1].createdAt) !== formatDate(message.createdAt));
                    const isFirstInGroup = index === 0 || messages[index - 1].senderId !== message.senderId;
                    const isLastInGroup = index === messages.length - 1 || messages[index + 1]?.senderId !== message.senderId;
                    return (
                      <MessageItem
                        key={message.id}
                        message={message}
                        isOwn={isOwn}
                        showSenderName={showSenderName}
                        senderName={senderName}
                        showDate={showDate}
                        isFirstInGroup={isFirstInGroup}
                        isLastInGroup={isLastInGroup}
                        formatDate={formatDate}
                        formatTime={formatTime}
                        onOpenImage={setImagePreview}
                      />
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <ChatInput
                messageText={messageText}
                setMessageText={setMessageText}
                handleSendMessage={handleSendMessage}
                handleSendImage={handleSendImage}
                handleSendFile={handleSendFile}
              />
            </>
          ) : (
            <div className="chat-empty">
              <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="1.1" aria-hidden="true">
                <path d="M4 5.5h16v11H9l-5 3v-14Z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="chat-empty-title">StudentHub Messenger</p>
              <p className="chat-empty-text">{t('chats.selectChatText')}</p>
            </div>
          )}
        </main>
      </div>

      <audio ref={remoteAudioRef} autoPlay playsInline className="absolute h-0 w-0 opacity-0 pointer-events-none" />

      {imagePreview && (
        <div className="image-viewer" role="dialog" aria-modal="true" aria-label={t('chat.photo')} onClick={() => setImagePreview(null)}>
          <button type="button" className="image-viewer-close" onClick={() => setImagePreview(null)} aria-label={t('chat.closePhoto')}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M6 18 18 6M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
          <img src={imagePreview} alt={t('chat.photoAlt')} onClick={(event) => event.stopPropagation()} />
        </div>
      )}

      <CallOverlay
        callStatus={callStatus}
        callingPartner={callingPartner}
        callDuration={callDuration}
        isMicMuted={isMicMuted}
        isSpeakerOn={isSpeakerOn}
        formatDuration={formatDuration}
        getChatAvatar={getChatAvatar}
        handleAcceptCall={handleAcceptCall}
        handleDeclineCall={handleDeclineCall}
        handleHangUp={handleHangUp}
        toggleMic={toggleMic}
        toggleSpeaker={toggleSpeaker}
      />
    </div>
  );
};
