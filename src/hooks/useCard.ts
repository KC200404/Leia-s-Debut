import { useCallback, useEffect, useRef, useState } from 'react';
import { loadCard, saveCard } from '../lib/storage';
import { cleanName } from '../lib/utils';
import { getCompletedLineIndices, isValidBoard, makeBoard } from '../shared/bingo';
import { PROMPT_IDS } from '../shared/prompts';
import type { BingoEvent, CardState, Claim, ToastMessage, ToastTone } from '../shared/types';

function createCard(previousBoard?: readonly string[]): CardState {
  let board = makeBoard(PROMPT_IDS);
  // Avoid dealing the exact same card twice in a row on “New card”.
  for (let attempt = 0; attempt < 6 && previousBoard && board.join('|') === previousBoard.join('|'); attempt += 1) {
    board = makeBoard(PROMPT_IDS);
  }
  const now = Date.now();
  return { board, claims: {}, createdAt: now, updatedAt: now };
}

function isUsableCard(card: CardState | null): card is CardState {
  return Boolean(card && isValidBoard(card.board, PROMPT_IDS));
}

type SaveClaimInput = {
  tileId: string;
  personName: string;
  /** New selfie as a data URL. Omit to keep the current photo. */
  photo?: string;
};

/**
 * Single-card state: one random 3×3 card for this device, persisted in
 * IndexedDB so selfies and progress survive refreshes.
 */
export function useCard() {
  const [card, setCard] = useState<CardState | null>(null);
  const [ready, setReady] = useState(false);
  const [bingoEvent, setBingoEvent] = useState<BingoEvent | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const cardRef = useRef<CardState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastCounterRef = useRef(0);
  const saveQueueRef = useRef<Promise<unknown>>(Promise.resolve());
  const storageWarnedRef = useRef(false);
  const bootedRef = useRef(false);

  const notify = useCallback((text: string, tone: ToastTone = 'info') => {
    toastCounterRef.current += 1;
    setToast({ id: toastCounterRef.current, text, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4800);
  }, []);

  const persist = useCallback(
    (next: CardState) => {
      cardRef.current = next;
      setCard(next);
      // Serialize writes so an older snapshot can never overwrite a newer one.
      saveQueueRef.current = saveQueueRef.current
        .then(async () => {
          const saved = await saveCard(next);
          if (!saved && !storageWarnedRef.current) {
            storageWarnedRef.current = true;
            notify(
              'This browser couldn’t save your card. Keep this tab open so you don’t lose your selfies.',
              'warning',
            );
          }
        })
        .catch(() => undefined);
    },
    [notify],
  );

  // Deal a card on first load, or restore the one saved on this device.
  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;

    (async () => {
      const stored = await loadCard();
      if (isUsableCard(stored)) {
        cardRef.current = stored;
        setCard(stored);
      } else {
        const initial = createCard();
        cardRef.current = initial;
        setCard(initial);
        void saveCard(initial);
      }
      setReady(true);
    })();
  }, []);

  useEffect(
    () => () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    },
    [],
  );

  const saveClaim = useCallback(
    async (input: SaveClaimInput): Promise<void> => {
      const prev = cardRef.current;
      if (!prev || !prev.board.includes(input.tileId)) return;

      const personName = cleanName(input.personName, 28);
      if (!personName) {
        notify('Add the name of the person in your selfie.', 'warning');
        return;
      }

      const existing = prev.claims[input.tileId];
      if (!existing && !input.photo) {
        notify('Add a selfie first.', 'warning');
        return;
      }

      const now = Date.now();
      const claim: Claim = existing
        ? { ...existing, personName, photo: input.photo ?? existing.photo, claimedAt: now }
        : { tileId: input.tileId, personName, photo: input.photo as string, claimedAt: now };

      const beforeLines = getCompletedLineIndices(prev.board, prev.claims);
      const next: CardState = {
        ...prev,
        claims: { ...prev.claims, [input.tileId]: claim },
        updatedAt: now,
      };
      const afterLines = getCompletedLineIndices(prev.board, next.claims);
      const newLineIndices = afterLines.filter((index) => !beforeLines.includes(index));

      persist(next);

      // The first completed line earns the celebration overlay.
      if (beforeLines.length === 0 && newLineIndices.length > 0) {
        setBingoEvent({ lineIndices: newLineIndices });
      } else if (beforeLines.length > 0 && newLineIndices.length > 0) {
        notify('Another line! You’re on fire.', 'success');
      }
    },
    [notify, persist],
  );

  const removeClaim = useCallback(
    async (tileId: string): Promise<void> => {
      const prev = cardRef.current;
      if (!prev || !prev.claims[tileId]) return;
      const claims = { ...prev.claims };
      delete claims[tileId];
      persist({ ...prev, claims, updatedAt: Date.now() });
      setBingoEvent(null);
    },
    [persist],
  );

  /** Deal 9 fresh random prompts and clear the board. */
  const newCard = useCallback(() => {
    const next = createCard(cardRef.current?.board);
    persist(next);
    setBingoEvent(null);
    notify('Fresh card! Nine new prompts, same Leia.', 'success');
  }, [notify, persist]);

  const dismissBingo = useCallback(() => setBingoEvent(null), []);

  const replayBingo = useCallback((lineIndices: number[]) => {
    setBingoEvent({ lineIndices: [...lineIndices], replay: true });
  }, []);

  return {
    ready,
    card,
    bingoEvent,
    toast,
    notify,
    saveClaim,
    removeClaim,
    newCard,
    dismissBingo,
    replayBingo,
  };
}

export type CardEngine = ReturnType<typeof useCard>;
