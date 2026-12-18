import { GAME_TAGLINE } from '../config';

/**
 * The party lockup: a pastel-cream speech bubble, espresso-brown serif
 * lettering, a pastel-yellow hand-drawn bow and a little swing tag.
 * Everything scales from the container width (cqw), so it fits any screen.
 */
export function BirthdayLogo() {
  return (
    <div
      className="logo"
      role="img"
      aria-label={`Happy birthday Leia! ${GAME_TAGLINE.charAt(0).toUpperCase()}${GAME_TAGLINE.slice(1)}.`}
    >
      <svg className="logo__art" viewBox="0 0 540 330" aria-hidden="true">
        {/* soft chocolate shadow under the speech bubble */}
        <path
          d="M92 24C172 14 368 14 448 24C484 29 500 54 496 92L489 170C485 204 464 224 428 228C374 235 262 235 192 230L130 286L144 230C102 224 74 204 68 170L56 92C52 54 68 29 92 24Z"
          transform="translate(0 8)"
          fill="rgba(18, 9, 5, 0.34)"
        />

        {/* swing-tag string */}
        <path
          d="M452 112 C451 156, 466 198, 446 238"
          fill="none"
          stroke="#FFE9B4"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* speech bubble */}
        <path
          d="M92 24C172 14 368 14 448 24C484 29 500 54 496 92L489 170C485 204 464 224 428 228C374 235 262 235 192 230L130 286L144 230C102 224 74 204 68 170L56 92C52 54 68 29 92 24Z"
          fill="#FFF6DE"
        />

        {/* tiny pastel sparkles inside the bubble */}
        <path
          d="M0 -8 C1.2 -2.6 2.6 -1.2 8 0 C2.6 1.2 1.2 2.6 0 8 C-1.2 2.6 -2.6 1.2 -8 0 C-2.6 -1.2 -1.2 -2.6 0 -8 Z"
          transform="translate(92 60) scale(0.55)"
          fill="#EBC878"
          opacity="0.95"
        />
        <path
          d="M0 -8 C1.2 -2.6 2.6 -1.2 8 0 C2.6 1.2 1.2 2.6 0 8 C-1.2 2.6 -2.6 1.2 -8 0 C-2.6 -1.2 -1.2 -2.6 0 -8 Z"
          transform="translate(447 196) scale(0.48)"
          fill="#EBC878"
          opacity="0.9"
        />

        {/* lettering */}
        <text
          className="logo__svg-happy"
          x="270"
          y="92"
          textAnchor="middle"
          transform="rotate(-2 270 84)"
        >
          happy birthday
        </text>
        <text
          className="logo__svg-name"
          x="270"
          y="207"
          textAnchor="middle"
          transform="rotate(-2.4 270 160)"
        >
          Leia!
        </text>

        {/* pastel-yellow bow */}
        <g transform="translate(452 48) rotate(8)">
          <path
            d="M-6 8 C-20 30 -30 46 -46 64 L-27 57 L-23 72 C-13 50 -3 30 0 10 Z"
            fill="#EBC878"
            stroke="#C39C51"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M6 8 C16 32 23 49 36 68 L16 58 L13 73 C4 49 -2 30 0 10 Z"
            fill="#EBC878"
            stroke="#C39C51"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M-2 2 C-18 -28 -52 -40 -63 -20 C-71 -2 -42 19 -4 8 Z"
            fill="#F8DF96"
            stroke="#C39C51"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M-14 -4 C-24 -18 -42 -23 -48 -13 C-53 -2 -36 7 -16 4 Z"
            fill="#DDB86A"
            opacity="0.55"
          />
          <path
            d="M2 2 C18 -28 52 -40 63 -20 C71 -2 42 19 4 8 Z"
            fill="#F8DF96"
            stroke="#C39C51"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M14 -4 C24 -18 42 -23 48 -13 C53 -2 36 7 16 4 Z"
            fill="#DDB86A"
            opacity="0.55"
          />
          <ellipse
            cx="0"
            cy="6"
            rx="13.5"
            ry="12.5"
            fill="#FFF0BC"
            stroke="#C39C51"
            strokeWidth="3"
          />
        </g>
      </svg>

      <div className="logo__tag" aria-hidden="true">
        <span className="logo__tag-script">another year</span>
        <span className="logo__tag-caps">BIRTHDAY EDITION</span>
      </div>

      <p className="logo__tagline" aria-hidden="true">
        <span className="logo__tagline-mark">✦</span>
        {GAME_TAGLINE}
      </p>
    </div>
  );
}

/** Compact bubble mark used for the loading screen and favicon-style branding. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      className="logo-mark"
      width={size}
      height={Math.round(size * 0.86)}
      viewBox="0 0 56 48"
      aria-hidden="true"
    >
      <path
        d="M10 5C20 3 38 3 46 5C51 6 53 10 52 16L51 26C50 32 46 35 40 36C34 37 28 37 24 37L16 45L18 36C12 35 8 32 7 27L5 16C4 10 6 6 10 5Z"
        fill="#FFF6DE"
      />
      <text
        x="28"
        y="29"
        textAnchor="middle"
        fontSize="21"
        fontWeight="900"
        fontStyle="italic"
        fill="#4E2A16"
        style={{ fontFamily: 'var(--font-display)', letterSpacing: '-0.6px' }}
      >
        Leia!
      </text>
      <g transform="translate(46 7)">
        <path
          d="M0 0C-4 -6 -9 -6 -8 -1C-7 2 -3 2 0 1ZM0 0C4 -6 9 -6 8 -1C7 2 3 2 0 1Z"
          fill="#F8DF96"
          stroke="#C39C51"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="0.5" r="1.9" fill="#FFF0BC" stroke="#C39C51" strokeWidth="1" />
      </g>
    </svg>
  );
}
