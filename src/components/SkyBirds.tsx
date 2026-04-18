import type { CSSProperties } from "react";

/**
 * Fixed flock in viewport %. Drift is horizontal-only (CSS). Marks are **filled**
 * soaring silhouettes (seen from below) with per-bird tilt + scale so they read
 * as birds, not strokes or boomerangs.
 */
const FLOCK = [
  { left: "7%", top: "14%" },
  { left: "16%", top: "11%" },
  { left: "26%", top: "15%" },
  { left: "38%", top: "10%" },
  { left: "48%", top: "13%" },
  { left: "58%", top: "9%" },
  { left: "68%", top: "14%" },
  { left: "78%", top: "11%" },
  { left: "88%", top: "15%" },
  { left: "12%", top: "20%" },
  { left: "52%", top: "19%" },
  { left: "92%", top: "18%" },
  { left: "32%", top: "22%" },
  { left: "72%", top: "21%" },
] as const;

/** Filled “underside” bird: wing arc + body + shallow tail (variant paths differ slightly). */
function BirdMark({ variant }: { variant: number }) {
  const paths = [
    // Balanced gull
    "M4 18 C4 7 18 2 32 5 C46 2 60 8 60 18 C55 26 44 29 32 27 C18 29 8 26 4 18 Z",
    // Asymmetric — one wing a bit longer / higher
    "M6 19 C5 6 22 2 32 5 C46 3 62 10 58 19 C52 27 40 30 32 28 C22 30 10 27 6 19 Z",
    // Compact, higher wing tips
    "M8 17 C8 9 22 4 32 6 C42 4 56 10 56 17 C52 24 42 27 32 25 C22 27 12 24 8 17 Z",
  ] as const;
  const d = paths[variant % paths.length];
  return (
    <svg className="sky-bird__svg block" width="68" height="36" viewBox="0 0 64 32" aria-hidden>
      <path
        d={d}
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="0.35"
        strokeLinejoin="round"
        opacity="0.98"
      />
    </svg>
  );
}

export function SkyBirds() {
  return (
    <div className="sky-birds pointer-events-none fixed inset-0 z-[6]" aria-hidden>
      {FLOCK.map((pos, i) => (
        <span
          key={i}
          className="sky-bird"
          style={
            {
              left: pos.left,
              top: pos.top,
              "--sky-drift": `${22 + (i % 7) * 4}s`,
              "--sky-amp": `${9 + (i % 6) * 2.2}vw`,
              "--sky-flap": `${1.85 + (i % 5) * 0.22}s`,
              "--sky-tilt": `${-14 + ((i * 5) % 29)}deg`,
              "--sky-scale": `${0.78 + (i % 4) * 0.09}`,
              animationDelay: `${-i * 3.1}s`,
            } as CSSProperties
          }
        >
          <span className="sky-bird__tilt">
            <span className="sky-bird__mark">
              <BirdMark variant={i % 3} />
            </span>
          </span>
        </span>
      ))}
    </div>
  );
}
