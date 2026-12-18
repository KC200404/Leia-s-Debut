import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, Sparkles } from 'lucide-react';
import { LINE_LABELS } from '../shared/bingo';
import type { BingoEvent } from '../shared/types';
import { Modal } from './Modal';

type BingoOverlayProps = {
  event: BingoEvent | null;
  onDismiss: () => void;
};

const CONFETTI_COLORS = ['#F7DE97', '#FFE9B4', '#FFF6DE', '#D8B26A', '#8A5B3E', '#5A3826'];

export function BingoOverlay({ event, onDismiss }: BingoOverlayProps) {
  useEffect(() => {
    if (!event) return;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const timers: number[] = [];
    try {
      navigator.vibrate?.([70, 45, 110]);
    } catch {
      // Vibration is a nice-to-have.
    }

    confetti({
      particleCount: 120,
      spread: 82,
      startVelocity: 48,
      origin: { x: 0.5, y: 0.62 },
      colors: CONFETTI_COLORS,
      zIndex: 120,
      disableForReducedMotion: true,
    });
    timers.push(
      window.setTimeout(() => {
        confetti({
          particleCount: 58,
          angle: 60,
          spread: 64,
          origin: { x: 0, y: 0.78 },
          colors: CONFETTI_COLORS,
          zIndex: 120,
          disableForReducedMotion: true,
        });
      }, 180),
    );
    timers.push(
      window.setTimeout(() => {
        confetti({
          particleCount: 58,
          angle: 120,
          spread: 64,
          origin: { x: 1, y: 0.78 },
          colors: CONFETTI_COLORS,
          zIndex: 120,
          disableForReducedMotion: true,
        });
      }, 270),
    );
    timers.push(
      window.setTimeout(() => {
        confetti({
          particleCount: 45,
          spread: 105,
          startVelocity: 32,
          scalar: 0.8,
          origin: { x: 0.5, y: 0.24 },
          colors: CONFETTI_COLORS,
          zIndex: 120,
          disableForReducedMotion: true,
        });
      }, 680),
    );

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [event]);

  if (!event) return null;

  const labels = event.lineIndices
    .map((index) => LINE_LABELS[index])
    .filter((label): label is string => Boolean(label));

  return (
    <Modal
      open
      onClose={onDismiss}
      labelledBy="bingo-title"
      describedBy="bingo-lead"
      className="bingo-panel"
      layerClassName="bingo-layer"
      dismissOnBackdrop
    >
      <span className="bingo-panel__corner bingo-panel__corner--tl" aria-hidden="true">
        ✦
      </span>
      <span className="bingo-panel__corner bingo-panel__corner--tr" aria-hidden="true">
        ✦
      </span>
      <span className="bingo-panel__corner bingo-panel__corner--bl" aria-hidden="true">
        ✦
      </span>
      <span className="bingo-panel__corner bingo-panel__corner--br" aria-hidden="true">
        ✦
      </span>

      <p className="bingo-panel__eyebrow" aria-hidden="true">
        <span>★</span> Three in a row <span>★</span>
      </p>

      <h2 id="bingo-title" className="bingo-panel__title">
        BINGO!
      </h2>

      <p id="bingo-lead" className="bingo-panel__lead">
        You got three in a row! Head to the front and show everyone your card — first to get a
        bingo gets the spotlight.
      </p>

      {labels.length > 0 && (
        <div className="bingo-panel__lines" aria-label="Completed lines">
          {labels.map((label) => (
            <span key={label} className="bingo-panel__line">
              <Sparkles size={13} aria-hidden="true" /> {label}
            </span>
          ))}
        </div>
      )}

      <button type="button" className="btn btn--primary btn--lg" onClick={onDismiss} data-autofocus>
        Back to my card <ArrowRight size={18} aria-hidden="true" />
      </button>

      <p className="bingo-panel__foot">
        Keep snapping selfies if you’re chasing a full house — or tap “New card” for a fresh set of
        prompts.
      </p>
      <p className="visually-hidden" aria-live="polite">
        Bingo! Head to the front and show everyone your card.
      </p>
    </Modal>
  );
}
