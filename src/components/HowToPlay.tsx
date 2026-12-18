import { Camera, Check, Clock3, Sparkles, Trophy, Users, X } from 'lucide-react';
import { Modal } from './Modal';

type HowToPlayProps = {
  open: boolean;
  onClose: () => void;
};

const DEMOS = [
  { label: 'Row', active: new Set([3, 4, 5]) },
  { label: 'Column', active: new Set([1, 4, 7]) },
  { label: 'Diagonal', active: new Set([0, 4, 8]) },
];

const STEPS = [
  {
    number: '01',
    icon: Users,
    title: 'Find your person',
    body: 'Read a tile and hunt for someone who fits it. The same friend can help with more than one tile if they match more than one prompt!',
  },
  {
    number: '02',
    icon: Camera,
    title: 'Snap a selfie together',
    body: 'Tap the tile, take a selfie with your person, add their name, and claim it. Every tile needs its own selfie and name to count.',
  },
  {
    number: '03',
    icon: Trophy,
    title: 'Get three in a row',
    body: 'Complete any row, column or diagonal to shout BINGO! The first person to get a bingo heads to the front and shows everyone their card.',
  },
];

export function HowToPlay({ open, onClose }: HowToPlayProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy="how-to-title"
      describedBy="how-to-intro"
      className="howto-panel"
      layerClassName="modal-layer--sheet-mobile"
    >
      <header className="modal-head">
        <div>
          <p className="modal-kicker">
            <Sparkles size={14} aria-hidden="true" /> How it works
          </p>
          <h2 id="how-to-title" className="modal-title">
            Game on.
          </h2>
        </div>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close rules">
          <X size={20} aria-hidden="true" />
        </button>
      </header>

      <p id="how-to-intro" className="howto-intro">
        It’s human bingo, Leia edition. Every card has <strong>9 different prompts</strong> picked
        at random from 25, dealt fresh for each player.
      </p>

      <ol className="howto-steps">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <li key={step.number} className="howto-step">
              <span className="howto-step__icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <div>
                <h3>
                  <span className="howto-step__number">{step.number}</span>
                  {step.title}
                </h3>
                <p>{step.body}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="howto-lines">
        <p className="howto-lines__label">Any of these counts as a bingo</p>
        <div className="howto-lines__row">
          {DEMOS.map((demo) => (
            <div key={demo.label} className="line-demo">
              <div className="line-demo__grid" aria-hidden="true">
                {Array.from({ length: 9 }, (_, index) => (
                  <span key={index} className={demo.active.has(index) ? 'is-on' : undefined} />
                ))}
              </div>
              <span className="line-demo__label">{demo.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="howto-notes">
        <p>
          <Check size={16} aria-hidden="true" />
          <span>
            A tile only counts once its selfie and name are saved. Tap a claimed tile any time to
            view, edit or remove it.
          </span>
        </p>
        <p>
          <Clock3 size={16} aria-hidden="true" />
          <span>
            First to get a bingo goes to the front. Want a different board? Hit “New card” to deal
            9 fresh random prompts.
          </span>
        </p>
      </div>

      <button type="button" className="btn btn--primary btn--full" onClick={onClose} data-autofocus>
        Got it — let’s play
      </button>
    </Modal>
  );
}
