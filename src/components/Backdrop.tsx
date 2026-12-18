const SPARKLE_PATH =
  'M0 -8 C1.2 -2.6 2.6 -1.2 8 0 C2.6 1.2 1.2 2.6 0 8 C-1.2 2.6 -2.6 1.2 -8 0 C-2.6 -1.2 -1.2 -2.6 0 -8 Z';

type SnowflakeProps = {
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  color?: string;
};

function Snowflake({ x, y, scale = 1, opacity = 0.3, color = '#FFE9B4' }: SnowflakeProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <path
        d="M0 -6.5V6.5M-5.6 -3.25L5.6 3.25M-5.6 3.25L5.6 -3.25"
        stroke={color}
        strokeWidth="1.35"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

/**
 * Fixed cocoa-brown backdrop scattered with pastel sparkles, dots and
 * snowflakes — printed wrapping paper that stays still while you scroll.
 */
export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="backdrop__glow backdrop__glow--top" />
      <div className="backdrop__glow backdrop__glow--bottom" />
      <svg className="backdrop__pattern" width="100%" height="100%">
        <defs>
          <pattern id="leia-sparkle-pattern" width="420" height="420" patternUnits="userSpaceOnUse">
            <path
              d={SPARKLE_PATH}
              transform="translate(48 54) scale(0.85)"
              fill="#FFE9B4"
              opacity="0.4"
            />
            <circle cx="148" cy="32" r="2.2" fill="#FFE9B4" opacity="0.26" />
            <Snowflake x={262} y={66} scale={0.95} opacity={0.28} />
            <circle cx="372" cy="44" r="1.8" fill="#F7DE97" opacity="0.55" />
            <path
              d={SPARKLE_PATH}
              transform="translate(398 146) scale(0.55)"
              fill="#F7DE97"
              opacity="0.55"
            />
            <Snowflake x={74} y={186} scale={0.75} opacity={0.24} />
            <circle cx="176" cy="226" r="2.6" fill="#FFE9B4" opacity="0.24" />
            <path
              d={SPARKLE_PATH}
              transform="translate(300 264) scale(1.05)"
              fill="#FFE9B4"
              opacity="0.36"
            />
            <circle cx="390" cy="346" r="2" fill="#FFE9B4" opacity="0.25" />
            <Snowflake x={118} y={338} scale={0.85} opacity={0.26} />
            <path
              d={SPARKLE_PATH}
              transform="translate(28 312) scale(0.5)"
              fill="#FFE9B4"
              opacity="0.36"
            />
            <circle cx="246" cy="384" r="1.8" fill="#F7DE97" opacity="0.48" />
            <path
              d={SPARKLE_PATH}
              transform="translate(352 196) scale(0.5)"
              fill="#FFE9B4"
              opacity="0.32"
            />
            <circle cx="60" cy="256" r="1.5" fill="#F7DE97" opacity="0.42" />
            <Snowflake x={402} y={276} scale={0.55} opacity={0.22} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#leia-sparkle-pattern)" />
      </svg>
      <div className="backdrop__grain" />
    </div>
  );
}
