import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  CircleHelp,
  Info,
  Shuffle,
  Trophy,
  TriangleAlert,
  X,
} from 'lucide-react';
import { Backdrop } from './components/Backdrop';
import { BingoOverlay } from './components/BingoOverlay';
import { BirthdayLogo, LogoMark } from './components/BirthdayLogo';
import { ClaimModal } from './components/ClaimModal';
import { HowToPlay } from './components/HowToPlay';
import { Modal } from './components/Modal';
import { Tile } from './components/Tile';
import { useCard } from './hooks/useCard';
import { classNames, pluralize } from './lib/utils';
import { BINGO_LINES, getCompletedLineIndices } from './shared/bingo';
import { PROMPT_MAP } from './shared/prompts';
import type { ToastMessage } from './shared/types';

const TOAST_ICONS = {
  success: Check,
  warning: TriangleAlert,
  bingo: Trophy,
  info: Info,
} as const;

function Toast({ toast }: { toast: ToastMessage }) {
  const Icon = TOAST_ICONS[toast.tone] ?? Info;
  return createPortal(
    <div
      key={toast.id}
      className={classNames('toast', `toast--${toast.tone}`)}
      role="status"
      aria-live="polite"
    >
      <span className="toast__icon" aria-hidden="true">
        <Icon size={17} />
      </span>
      <span className="toast__text">{toast.text}</span>
    </div>,
    document.body,
  );
}

export default function App() {
  const {
    ready,
    card,
    bingoEvent,
    toast,
    saveClaim,
    removeClaim,
    newCard,
    dismissBingo,
    replayBingo,
  } = useCard();

  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [howToOpen, setHowToOpen] = useState(false);
  const [newCardOpen, setNewCardOpen] = useState(false);
  const [justClaimed, setJustClaimed] = useState<string | null>(null);
  const justTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.title = 'Leia’s Birthday Bingo';
  }, []);

  useEffect(
    () => () => {
      if (justTimerRef.current) window.clearTimeout(justTimerRef.current);
    },
    [],
  );

  const lineIndices = useMemo(
    () => (card ? getCompletedLineIndices(card.board, card.claims) : []),
    [card],
  );
  const lineKey = lineIndices.join(',');
  const winningTiles = useMemo(() => {
    const tiles = new Set<string>();
    const indices = lineKey ? lineKey.split(',').map(Number) : [];
    if (!card) return tiles;
    for (const lineIndex of indices) {
      for (const position of BINGO_LINES[lineIndex]) {
        tiles.add(card.board[position]);
      }
    }
    return tiles;
  }, [card, lineKey]);

  if (!ready || !card) {
    return (
      <div className="app-shell">
        <Backdrop />
        <div className="boot" role="status" aria-live="polite">
          <LogoMark size={72} />
          <p className="boot__title">Shuffling your card…</p>
        </div>
      </div>
    );
  }

  const hasBingo = lineIndices.length > 0;
  const claimCount = Object.keys(card.claims).length;
  const selectedPosition = selectedTileId ? card.board.indexOf(selectedTileId) : -1;
  const selectedPrompt = selectedTileId ? PROMPT_MAP[selectedTileId] ?? null : null;
  const selectedClaim = selectedTileId ? card.claims[selectedTileId] ?? null : null;

  const handleSave = async (input: { personName: string; photo?: string }) => {
    const tileId = selectedTileId;
    if (!tileId) return;
    const isNew = !card.claims[tileId];
    await saveClaim({ tileId, personName: input.personName, photo: input.photo });
    setSelectedTileId(null);
    if (isNew) {
      setJustClaimed(tileId);
      if (justTimerRef.current) window.clearTimeout(justTimerRef.current);
      justTimerRef.current = window.setTimeout(() => setJustClaimed(null), 800);
    }
  };

  const handleRemove = async () => {
    const tileId = selectedTileId;
    if (!tileId) return;
    await removeClaim(tileId);
    setSelectedTileId(null);
  };

  const dealFreshCard = () => {
    setSelectedTileId(null);
    setJustClaimed(null);
    setNewCardOpen(false);
    newCard();
  };

  const requestNewCard = () => {
    if (claimCount > 0) setNewCardOpen(true);
    else dealFreshCard();
  };

  return (
    <div className="app-shell">
      <Backdrop />

      <div className="page">
        <header className="page-top">
          <button type="button" className="top-link" onClick={() => setHowToOpen(true)}>
            <CircleHelp size={16} aria-hidden="true" />
            <span>How to play</span>
          </button>
          <button type="button" className="top-link" onClick={requestNewCard}>
            <Shuffle size={16} aria-hidden="true" />
            <span>New card</span>
          </button>
        </header>

        <main className="page-main">
          <section className="hero">
            <span className="hero-sparkle hero-sparkle--1" aria-hidden="true">
              ✦
            </span>
            <span className="hero-sparkle hero-sparkle--2" aria-hidden="true">
              ✦
            </span>
            <span className="hero-sparkle hero-sparkle--3" aria-hidden="true">
              ✦
            </span>
            <span className="hero-sparkle hero-sparkle--4" aria-hidden="true">
              ✦
            </span>

            <div className="hero__logo">
              <BirthdayLogo />
            </div>
            <h1 className="hero__title">
              Find someone <em>who…</em>
            </h1>
            <p className="hero__sub">
              Snap a selfie with someone who knows Leia that way. Get <strong>3 in a row</strong>{' '}
              to shout BINGO — first to BINGO goes to the front!
            </p>
          </section>

          <section className="board-section" aria-label="Your bingo card">
            <div className="board">
              {card.board.map((tileId, index) => (
                <Tile
                  key={`${card.createdAt}-${tileId}`}
                  tileId={tileId}
                  position={index}
                  claim={card.claims[tileId] ?? null}
                  onBingoLine={winningTiles.has(tileId)}
                  justClaimed={justClaimed === tileId}
                  onSelect={() => setSelectedTileId(tileId)}
                />
              ))}
            </div>
          </section>

          <footer className="bingo-footer">
            {hasBingo && (
              <div className="bingo-footer__won" role="status">
                <span className="bingo-footer__ribbon">
                  <Trophy size={14} aria-hidden="true" /> Three in a row — head to the front!
                </span>
                <button
                  type="button"
                  className="bingo-footer__replay"
                  onClick={() => replayBingo(lineIndices)}
                >
                  Celebrate again
                </button>
              </div>
            )}
            <div className={classNames('bingo-word', hasBingo && 'is-won')} aria-hidden={!hasBingo}>
              BINGO!
            </div>
            <p className="page-footnote">
              Tap any claimed tile to edit or remove it · Your selfies stay on this device
            </p>
          </footer>
        </main>
      </div>

      <HowToPlay open={howToOpen} onClose={() => setHowToOpen(false)} />

      {selectedTileId && selectedPrompt && selectedPosition >= 0 && (
        <ClaimModal
          key={`${card.createdAt}:${selectedTileId}`}
          prompt={selectedPrompt}
          position={selectedPosition}
          existing={selectedClaim}
          onClose={() => setSelectedTileId(null)}
          onSave={handleSave}
          onRemove={selectedClaim ? handleRemove : null}
        />
      )}

      <Modal
        open={newCardOpen}
        onClose={() => setNewCardOpen(false)}
        labelledBy="new-card-title"
        describedBy="new-card-copy"
        className="confirm-panel"
      >
        <header className="modal-head">
          <div>
            <p className="modal-kicker">
              <Shuffle size={14} aria-hidden="true" /> Fresh prompts
            </p>
            <h2 id="new-card-title" className="modal-title">
              Shuffle a new card?
            </h2>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={() => setNewCardOpen(false)}
            aria-label="Close"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <p id="new-card-copy" className="confirm-copy">
          This clears your{' '}
          <strong>
            {claimCount} saved {pluralize(claimCount, 'selfie', 'selfies')}
          </strong>{' '}
          and deals <strong>9 new prompts</strong> picked from the 25. It can’t be undone.
        </p>

        <div className="modal-actions modal-actions--row">
          <button type="button" className="btn btn--primary" onClick={dealFreshCard} data-autofocus>
            <Shuffle size={17} aria-hidden="true" /> Deal new prompts
          </button>
          <button
            type="button"
            className="btn btn--outline"
            onClick={() => setNewCardOpen(false)}
          >
            Keep my card
          </button>
        </div>
      </Modal>

      <BingoOverlay event={bingoEvent} onDismiss={dismissBingo} />

      {toast && <Toast toast={toast} />}
    </div>
  );
}
