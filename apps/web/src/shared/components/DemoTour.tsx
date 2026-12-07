import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';

type DemoTourProps = {
  onClose: () => void;
};

type TourStep = {
  title: string;
  text: string;
  route?: string;
  selector?: string;
};

type HighlightRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

export const DemoTour = ({ onClose }: DemoTourProps) => {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<HighlightRect | null>(null);

  const steps: TourStep[] = [
    { title: t('demo.tourWelcomeTitle'), text: t('demo.tourWelcomeText') },
    { title: t('demo.tourFeedTitle'), text: t('demo.tourFeedText'), route: '/', selector: '.feed-composer' },
    { title: t('demo.tourChatsTitle'), text: t('demo.tourChatsText'), route: '/chats', selector: '.chat-list-head' },
    { title: t('demo.tourAdminTitle'), text: t('demo.tourAdminText'), route: '/admin', selector: '.admin-overview' }
  ];

  const current = steps[step];
  const isLast = step === steps.length - 1;

  useEffect(() => {
    if (current.route && location.pathname !== current.route) {
      navigate(current.route);
    }

    const updateRect = () => {
      if (!current.selector) {
        setRect(null);
        return;
      }
      const element = document.querySelector(current.selector);
      if (!element) {
        setRect(null);
        return;
      }
      const bounds = element.getBoundingClientRect();
      setRect({
        top: Math.max(8, bounds.top - 8),
        left: Math.max(8, bounds.left - 8),
        width: Math.min(window.innerWidth - 16, bounds.width + 16),
        height: Math.min(window.innerHeight - 16, bounds.height + 16)
      });
    };

    const timer = window.setTimeout(updateRect, 320);
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect);
    };
  }, [step, current.route, current.selector, location.pathname, navigate]);

  const close = () => {
    try {
      window.localStorage.setItem('studenthub-tour-seen', '1');
    } catch {
      // Best effort.
    }
    onClose();
  };

  const next = () => {
    if (isLast) {
      close();
      return;
    }
    setStep((value) => value + 1);
  };

  return (
    <div className={`tour-layer ${step === 0 ? 'is-welcome' : ''}`}>
      {rect && (
        <div
          className="tour-spotlight"
          style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
          aria-hidden="true"
        />
      )}
      <section className={`tour-card ${step === 0 ? 'is-welcome' : ''}`} role="dialog" aria-modal="true" aria-label={current.title}>
        <div className="tour-step-label">{t('demo.tourStep', { current: step + 1, total: steps.length })}</div>
        <h2>{current.title}</h2>
        <p>{current.text}</p>
        <div className="tour-actions">
          <button type="button" className="btn btn-quiet" onClick={close}>{t('demo.tourSkip')}</button>
          <button type="button" className="btn btn-primary" onClick={next}>
            {isLast ? t('demo.tourDone') : t('demo.tourNext')}
          </button>
        </div>
      </section>
    </div>
  );
};
