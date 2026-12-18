export const BOARD_SIZE = 3;
export const BOARD_TILE_COUNT = BOARD_SIZE * BOARD_SIZE;

/** Index positions of the 8 winning lines: 3 rows, 3 columns, 2 diagonals. */
export const BINGO_LINES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export const LINE_LABELS: string[] = [
  'Top row',
  'Middle row',
  'Bottom row',
  'Left column',
  'Middle column',
  'Right column',
  'Diagonal ↘',
  'Diagonal ↗',
];

function randomIndex(max: number): number {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi?.getRandomValues) {
    const values = new Uint32Array(1);
    cryptoApi.getRandomValues(values);
    return values[0] % max;
  }
  return Math.floor(Math.random() * max);
}

/** Fisher–Yates shuffle with a fresh random order every time. */
export function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Pick 9 different prompts, in a random order, from the full prompt list. */
export function makeBoard(promptIds: readonly string[]): string[] {
  return shuffled(promptIds).slice(0, BOARD_TILE_COUNT);
}

export function isValidBoard(board: unknown, promptIds: readonly string[]): board is string[] {
  if (!Array.isArray(board) || board.length !== BOARD_TILE_COUNT) return false;
  if (board.some((tileId) => typeof tileId !== 'string')) return false;
  const validIds = new Set(promptIds);
  return new Set(board).size === BOARD_TILE_COUNT && board.every((tileId) => validIds.has(tileId));
}

export function getCompletedLineIndices(
  board: readonly string[],
  claims: Record<string, unknown>,
): number[] {
  const completed: number[] = [];
  BINGO_LINES.forEach((line, index) => {
    if (line.every((position) => claims[board[position]] !== undefined)) {
      completed.push(index);
    }
  });
  return completed;
}
