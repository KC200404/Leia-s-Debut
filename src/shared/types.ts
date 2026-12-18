export type Claim = {
  tileId: string;
  personName: string;
  /** A compressed JPEG data URL stored safely on this device. */
  photo: string;
  claimedAt: number;
};

export type CardState = {
  /** Nine different prompt ids, randomly picked and ordered. */
  board: string[];
  claims: Record<string, Claim>;
  createdAt: number;
  updatedAt: number;
};

export type BingoEvent = {
  lineIndices: number[];
  /** True when the player taps “Celebrate again” on an already-won card. */
  replay?: boolean;
};

export type ToastTone = 'info' | 'success' | 'warning' | 'bingo';

export type ToastMessage = {
  id: number;
  text: string;
  tone: ToastTone;
};
