import { Chat } from '../../../shared/types';
import { Avatar } from '../../../shared/components/Avatar';
import { useI18n } from '../../../shared/i18n';

interface CallOverlayProps {
  callStatus: 'idle' | 'calling' | 'ringing' | 'active';
  callingPartner?: Chat;
  callDuration: number;
  isMicMuted: boolean;
  isSpeakerOn: boolean;
  formatDuration: (seconds: number) => string;
  getChatAvatar: (chat?: Chat) => string | undefined;
  handleAcceptCall: () => void;
  handleDeclineCall: () => void;
  handleHangUp: () => void;
  toggleMic: () => void;
  toggleSpeaker: () => void;
}

export const CallOverlay = ({
  callStatus,
  callingPartner,
  callDuration,
  isMicMuted,
  isSpeakerOn,
  formatDuration,
  getChatAvatar,
  handleAcceptCall,
  handleDeclineCall,
  handleHangUp,
  toggleMic,
  toggleSpeaker
}: CallOverlayProps) => {
  const { t } = useI18n();
  if (callStatus === 'idle') return null;

  const statusText =
    callStatus === 'calling' ? t('chat.calling') : callStatus === 'ringing' ? t('chat.incomingCall') : t('chat.activeCall');
  const detail = callStatus === 'active'
    ? formatDuration(callDuration)
    : callStatus === 'calling'
      ? t('chat.waiting')
      : t('chat.answerPrompt');
  const showRingingAvatar = callStatus === 'calling' || callStatus === 'ringing';
  const partnerName = callingPartner?.title ?? 'StudentHub';

  return (
    <div className={`call-overlay is-${callStatus}`}>
      <section className={`call-panel is-${callStatus}`} role="dialog" aria-modal="true" aria-label={statusText}>
        <div className="call-head">
          <span className="call-kind">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M5 4h3l1.5 4.5-2 1.4a12 12 0 0 0 6.6 6.6l1.4-2L20 16v3a1 1 0 0 1-1 1h-1C10 20 4 14 4 6V5a1 1 0 0 1 1-1Z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t('chat.audioCall')}
          </span>
          <span className={`call-status is-${callStatus}`} aria-live="polite">
            <span className="call-status-dot" />
            {statusText}
          </span>
        </div>

        <div className="call-person">
          <div className={`call-avatar ${showRingingAvatar ? 'is-ringing' : ''}`}>
            <span className="call-avatar-halo" aria-hidden="true" />
            {getChatAvatar(callingPartner) ? (
              <img className="call-avatar-image" src={getChatAvatar(callingPartner)} alt="" />
            ) : (
              <Avatar name={partnerName} size={118} />
            )}
          </div>

          <h2 className="call-title">{partnerName}</h2>
          <p className={`call-detail ${callStatus === 'active' ? 'is-active' : ''}`}>{detail}</p>
        </div>

        {callStatus === 'ringing' ? (
          <div className="call-actions">
            <div className="call-action">
              <button type="button" className="call-btn call-btn-danger call-btn-lg" onClick={handleDeclineCall} aria-label={t('chat.decline')}>
                <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M5 4h3l1.5 4.5-2 1.4a12 12 0 0 0 6.6 6.6l1.4-2L20 16v3a1 1 0 0 1-1 1h-1C10 20 4 14 4 6V5a1 1 0 0 1 1-1Z" strokeLinecap="round" strokeLinejoin="round" transform="rotate(135 12 12)" />
                </svg>
              </button>
              <span>{t('chat.decline')}</span>
            </div>
            <div className="call-action">
              <button type="button" className="call-btn call-btn-accept call-btn-lg" onClick={handleAcceptCall} aria-label={t('chat.accept')}>
                <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M5 4h3l1.5 4.5-2 1.4a12 12 0 0 0 6.6 6.6l1.4-2L20 16v3a1 1 0 0 1-1 1h-1C10 20 4 14 4 6V5a1 1 0 0 1 1-1Z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span>{t('chat.accept')}</span>
            </div>
          </div>
        ) : (
          <div className="call-actions">
            <div className="call-action">
              <button
                type="button"
                className={`call-btn ${isMicMuted ? 'is-off' : ''}`}
                onClick={toggleMic}
                aria-label={isMicMuted ? t('chat.micOn') : t('chat.micOff')}
                aria-pressed={isMicMuted}
              >
                {isMicMuted ? (
                  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <path d="M19 11a7 7 0 0 1-7 7m0 0a7 7 0 0 1-7-7m7 7v4m-8 0h16M3 3l18 18" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <path d="M19 11a7 7 0 0 1-7 7m0 0a7 7 0 0 1-7-7m7 7v4m-8 0h16M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3Z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
              <span>{isMicMuted ? t('chat.micMuted') : t('chat.mic')}</span>
            </div>

            <div className="call-action">
              <button
                type="button"
                className={`call-btn ${isSpeakerOn ? '' : 'is-off'}`}
                onClick={toggleSpeaker}
                aria-label={isSpeakerOn ? t('chat.soundOff') : t('chat.soundOn')}
                aria-pressed={!isSpeakerOn}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                  <path d="M5 9H3v6h2l4 4V5L5 9Zm9-2a5 5 0 0 1 0 10m3-13a9 9 0 0 1 0 16" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span>{isSpeakerOn ? t('chat.sound') : t('chat.soundMuted')}</span>
            </div>

            <div className="call-action">
              <button type="button" className="call-btn call-btn-danger call-btn-lg" onClick={handleHangUp} aria-label={t('chat.end')}>
                <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M5 4h3l1.5 4.5-2 1.4a12 12 0 0 0 6.6 6.6l1.4-2L20 16v3a1 1 0 0 1-1 1h-1C10 20 4 14 4 6V5a1 1 0 0 1 1-1Z" strokeLinecap="round" strokeLinejoin="round" transform="rotate(135 12 12)" />
                </svg>
              </button>
              <span>{t('chat.end')}</span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
