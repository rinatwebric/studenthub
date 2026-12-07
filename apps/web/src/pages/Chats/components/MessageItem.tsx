import { Message } from '../../../shared/types';
import { useI18n } from '../../../shared/i18n';

interface MessageItemProps {
  message: Message;
  isOwn: boolean;
  showSenderName: boolean;
  senderName: string;
  showDate: boolean;
  isFirstInGroup: boolean;
  isLastInGroup: boolean;
  formatDate: (date?: Date | any) => string;
  formatTime: (date?: Date | any) => string;
  onOpenImage?: (url: string) => void;
}

export const MessageItem = ({
  message,
  isOwn,
  showSenderName,
  senderName,
  showDate,
  isFirstInGroup,
  isLastInGroup,
  formatDate,
  formatTime,
  onOpenImage
}: MessageItemProps) => {
  const { t } = useI18n();
  const formatFileSize = (bytes?: number) => {
    if (!bytes || bytes < 0) return t('chat.fileFallback');
    if (bytes < 1024) return t('chat.bytes', { count: bytes });
    if (bytes < 1024 * 1024) return t('chat.kb', { count: Math.round(bytes / 1024) });
    return t('chat.mb', { count: (bytes / (1024 * 1024)).toFixed(1) });
  };

  return (
  <div>
    {showDate && message.createdAt && (
      <div className="chat-date">
        <span>{formatDate(message.createdAt)}</span>
      </div>
    )}

    <div className={`chat-bubble-row ${isOwn ? 'is-own' : ''}`} style={{ marginBottom: isLastInGroup ? 8 : 2 }}>
      <div className={`chat-bubble ${isOwn ? 'is-own' : ''} ${message.imageUrl || message.fileUrl ? 'has-media' : ''}`}>
        {showSenderName && isFirstInGroup && (
          <p className="chat-bubble-sender">{senderName}</p>
        )}

        {message.voiceUrl ? (
          <p className="meta">{t('chat.voiceDisabled')}</p>
        ) : message.imageUrl ? (
          <button
            type="button"
            className="chat-image"
            onClick={() => onOpenImage?.(message.imageUrl!)}
            aria-label={t('chat.openPhoto')}
          >
            <img src={message.imageUrl} alt={t('chat.photoAlt')} loading="lazy" />
          </button>
        ) : message.fileUrl ? (
          <a
            className="chat-file"
            href={message.fileUrl}
            download={message.fileName ?? 'file'}
            target="_blank"
            rel="noreferrer"
          >
            <span className="chat-file-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M14 3v5h5M9 13h6M9 17h4" strokeLinecap="round" />
              </svg>
            </span>
            <span className="chat-file-main">
              <span className="chat-file-name">{message.fileName ?? t('chat.fileFallback')}</span>
              <span className="chat-file-size">{formatFileSize(message.fileSize)}</span>
            </span>
          </a>
        ) : (
          <p className="chat-bubble-text">{message.text}</p>
        )}

        {message.text && message.imageUrl && <p className="chat-bubble-text">{message.text}</p>}

        <div className="chat-bubble-time">{formatTime(message.createdAt)}</div>
      </div>
    </div>
  </div>
  );
};
