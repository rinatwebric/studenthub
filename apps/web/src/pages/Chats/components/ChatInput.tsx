import { useRef } from 'react';
import { useI18n } from '../../../shared/i18n';

interface ChatInputProps {
  messageText: string;
  setMessageText: (text: string) => void;
  handleSendMessage: () => void;
  handleSendImage: (file: File) => void;
  handleSendFile: (file: File) => void;
}

export const ChatInput = ({
  messageText,
  setMessageText,
  handleSendMessage,
  handleSendImage,
  handleSendFile
}: ChatInputProps) => {
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = (file?: File) => {
    if (!file) return;
    if (file.type.startsWith('image/')) {
      handleSendImage(file);
    } else {
      handleSendFile(file);
    }
  };

  return (
    <div className="chat-compose">
      <button
        type="button"
        className="chat-attach"
        onClick={() => fileInputRef.current?.click()}
        aria-label={t('chat.attach')}
        title={t('chat.attach')}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="m21.4 11.6-8.9 8.9a6 6 0 0 1-8.5-8.5l8.9-8.9a4 4 0 0 1 5.7 5.7l-8.9 8.9a2 2 0 0 1-2.8-2.8l8.2-8.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <input
        ref={fileInputRef}
        type="file"
        className="chat-file-input"
        onChange={(event) => {
          const file = event.target.files?.[0];
          handleFile(file);
          event.target.value = '';
        }}
        aria-label={t('chat.file')}
      />
      <input
        type="text"
        value={messageText}
        onChange={(event) => setMessageText(event.target.value)}
        onKeyDown={(event) => event.key === 'Enter' && handleSendMessage()}
        placeholder={t('chat.messagePlaceholder')}
        aria-label={t('chat.message')}
      />
      {messageText.trim() && (
        <button type="button" className="chat-send" onClick={handleSendMessage} aria-label={t('chat.send')}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M3 11.5 21 3l-8.5 18-2.1-7.4L3 11.5Z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </div>
  );
};
