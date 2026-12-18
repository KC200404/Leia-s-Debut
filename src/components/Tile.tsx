import { Camera, Check, Star } from 'lucide-react';
import { classNames } from '../lib/utils';
import { PROMPT_MAP } from '../shared/prompts';
import type { Claim } from '../shared/types';

type TileProps = {
  tileId: string;
  position: number;
  claim: Claim | null;
  onBingoLine: boolean;
  justClaimed: boolean;
  onSelect: () => void;
};

/** Lower-case the opening word and drop the full stop, poster-style. */
function posterPrompt(full: string): string {
  const trimmed = full.replace(/\.$/, '');
  return trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
}

export function Tile({
  tileId,
  position,
  claim,
  onBingoLine,
  justClaimed,
  onSelect,
}: TileProps) {
  const prompt = PROMPT_MAP[tileId];
  if (!prompt) return null;

  const number = String(position + 1).padStart(2, '0');
  const displayPrompt = posterPrompt(prompt.full);
  const ariaLabel = claim
    ? `${prompt.full} Selfie with ${claim.personName}. Tap to view or edit.`
    : `${prompt.full} Tap to add your selfie.`;

  return (
    <button
      type="button"
      className={classNames(
        'tile',
        claim ? 'tile--claimed' : 'tile--empty',
        onBingoLine && 'tile--bingo',
        justClaimed && 'tile--just-claimed',
      )}
      onClick={onSelect}
      aria-label={ariaLabel}
    >
      {claim ? (
        <>
          <img
            className="tile__photo"
            src={claim.photo}
            alt=""
            loading="lazy"
            draggable={false}
          />
          <span className="tile__shade" aria-hidden="true" />
          <span className="tile__body">
            <span className="tile__prompt tile__prompt--claimed">{displayPrompt}</span>
            <span className="tile__name">{claim.personName}</span>
          </span>
          <span className="tile__check" aria-hidden="true">
            <Check size={16} strokeWidth={3.2} />
          </span>
          {onBingoLine && (
            <span className="tile__star" aria-hidden="true">
              <Star size={13} fill="currentColor" strokeWidth={2.4} />
            </span>
          )}
        </>
      ) : (
        <>
          <span className="tile__index" aria-hidden="true">
            {number}
          </span>
          <span className="tile__watermark" aria-hidden="true">
            <Camera />
          </span>
          <span className="tile__prompt tile__prompt--empty">{displayPrompt}</span>
          <span className="tile__cta" aria-hidden="true">
            <span className="tile__cta-icon">
              <Camera size={13} />
            </span>
            <span className="tile__cta-text">Tap to claim</span>
          </span>
        </>
      )}
    </button>
  );
}
