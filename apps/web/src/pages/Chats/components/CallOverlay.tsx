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

  return (
    <div className="call-overlay">
      <div className="call-panel" role="dialog" aria-modal="true" aria-label={statusText}>
        <div className="call-status">
          <span className="call-status-dot" />
          {statusText}
        </div>

        <h2 className="call-title">{callingPartner?.title ?? 'StudentHub'}</h2>
        {callStatus === 'active' && <p className="call-duration">{formatDuration(callDuration)}</p>}

        <div className="call-avatar">
          {getChatAvatar(callingPartner) ? (
            <img
              src={getChatAvatar(callingPartner)}
              alt={callingPartner?.title ?? ''}
              style={{ width: 96, height: 96, borderRadius: 999, objectFit: 'cover' }}
            />
          ) : (
            <Avatar name={callingPartner?.title ?? 'StudentHub'} size={96} />
          )}
        </div>

        {callStatus === 'ringing' ? (
          <div className="call-actions">
            <div className="call-action">
              <button type="button" className="call-btn call-btn-danger" onClick={handleDeclineCall} aria-label={t('chat.decline')}>
                <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M5 4h3l1.5 4.5-2 1.4a12 12 0 0 0 6.6 6.6l1.4-2L20 16v3a1 1 0 0 1-1 1h-1C10 20 4 14 4 6V5a1 1 0 0 1 1-1Z" strokeLinecap="round" strokeLinejoin="round" transform="rotate(135 12 12)" />
                </svg>
              </button>
              <span>{t('chat.decline')}</span>
            </div>
            <div className="call-action">
              <button type="button" className="call-btn call-btn-accept" onClick={handleAcceptCall} aria-label={t('chat.accept')}>
                <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M5 4h3l1.5 4.5-2 1.4a12 12 0 0 0 6.6 6.6l1.4-2L20 16v3a1 1 0 0 1-1 1h-1C10 20 4 14 4 6V5a1 1 0 0 1 1-1Z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span>{t('chat.accept')}</span>
            </div>
          </div>
        ) : (
          <div className="call-actions">
            <div className="call-action">
              <button type="button" className="call-btn" onClick={toggleMic} aria-label={isMicMuted ? t('chat.micOn') : t('chat.micOff')}>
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
              <span>{t('chat.mic')}</span>
            </div>
            <div className="call-action">
              <button type="button" className="call-btn" onClick={toggleSpeaker} aria-label={isSpeakerOn ? t('chat.soundOff') : t('chat.soundOn')}>
                <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                  <path d="M5 9H3v6h2l4 4V5L5 9Zm9-2a5 5 0 0 1 0 10m3-13a9 9 0 0 1 0 16" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span>{t('chat.sound')}</span>
            </div>
            <div className="call-action">
              <button type="button" className="call-btn call-btn-danger" onClick={handleHangUp} aria-label={t('chat.end')}>
                <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M5 4h3l1.5 4.5-2 1.4a12 12 0 0 0 6.6 6.6l1.4-2L20 16v3a1 1 0 0 1-1 1h-1C10 20 4 14 4 6V5a1 1 0 0 1 1-1Z" strokeLinecap="round" strokeLinejoin="round" transform="rotate(135 12 12)" />
                </svg>
              </button>
              <span>{t('chat.end')}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
