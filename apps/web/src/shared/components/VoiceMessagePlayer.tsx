import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n';

type VoiceMessagePlayerProps = {
  voiceUrl: string;
  duration: number;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onEnded: () => void;
};

export const VoiceMessagePlayer = ({
  voiceUrl,
  duration,
  isPlaying,
  onPlay,
  onPause,
  onEnded
}: VoiceMessagePlayerProps) => {
  const { t } = useI18n();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioReady, setAudioReady] = useState(false);

  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current.src = voiceUrl;
    audioRef.current.onloadedmetadata = () => setAudioReady(true);
    audioRef.current.onended = () => {
      setCurrentTime(0);
      onEnded();
    };
    audioRef.current.onerror = () => {
      console.error('Audio error');
    };

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [voiceUrl, onEnded]);

  useEffect(() => {
    if (!audioRef.current || !audioReady) return;

    if (isPlaying) {
      audioRef.current.play().catch(console.error);
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, audioReady]);

  useEffect(() => {
    if (!audioRef.current) return;

    const updateTime = () => setCurrentTime(audioRef.current?.currentTime || 0);
    audioRef.current.addEventListener('timeupdate', updateTime);
    return () => audioRef.current?.removeEventListener('timeupdate', updateTime);
  }, []);

  const handleProgressClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !audioReady) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const percent = (event.clientX - rect.left) / rect.width;
    audioRef.current.currentTime = percent * duration;
    setCurrentTime(percent * duration);
  };

  const formatClock = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
      <button
        type="button"
        onClick={() => (isPlaying ? onPause() : onPlay())}
        style={{
          display: 'flex',
          width: 36,
          height: 36,
          flexShrink: 0,
          alignItems: 'center',
          justifyContent: 'center',
          border: 0,
          borderRadius: 999,
          background: 'var(--accent)',
          color: 'var(--accent-ink)'
        }}
        aria-label={isPlaying ? t('voice.pause') : t('voice.play')}
      >
        {isPlaying ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7L8 5Z" />
          </svg>
        )}
      </button>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          onClick={handleProgressClick}
          style={{ position: 'relative', height: 4, borderRadius: 999, background: 'var(--surface-3)', cursor: 'pointer' }}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <div
            style={{
              position: 'absolute',
              inset: '0 auto 0 0',
              width: `${progress}%`,
              borderRadius: 999,
              background: 'var(--accent)'
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
          <span style={{ fontSize: 11, color: 'var(--accent)' }}>
            {isPlaying ? formatClock(currentTime) : formatClock(duration)}
          </span>
          <span style={{ fontSize: 11, color: 'var(--muted)' }}>{formatClock(duration)}</span>
        </div>
      </div>
    </div>
  );
};
