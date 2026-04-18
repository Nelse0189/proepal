/**
 * Overwatch-inspired background — original fan art.
 * Visual language: OW menu palette (deep navy, #1BE8FF teal, #FF8800 orange),
 * the iconic angular O-ring emblem silhouette (original paths, not asset copies),
 * hex grid, diagonal energy sweep, and blurred mountain silhouettes.
 */

// ─── OW emblem paths (centered at 0,0) ──────────────────────────────────────
// Outer badge boundary — angular O-ring with chamfered corners (clockwise)
const EMBLEM_OUTER =
  "M 0,-230 C 50,-230 100,-210 140,-170 L 195,-100 C 222,-55 225,0 225,0 " +
  "C 225,55 210,100 185,135 L 140,180 C 100,215 50,232 0,232 " +
  "C -50,232 -100,215 -140,180 L -185,135 " +
  "C -210,100 -225,55 -225,0 C -225,-55 -210,-100 -185,-135 " +
  "L -140,-180 C -100,-215 -50,-230 0,-230 Z";

// Inner hole — smooth circle (evenodd makes this transparent)
const EMBLEM_HOLE = "M 95,0 A 95 95 0 1 0 -95 0 A 95 95 0 1 0 95 0 Z";

// Left + right wing fins (the characteristic "handles" of the OW O-ring)
const WING_R = "M 195,-70 L 275,-35 L 275,35 L 195,70 L 212,0 Z";
const WING_L = "M -195,-70 L -275,-35 L -275,35 L -195,70 L -212,0 Z";

const EMBLEM_D = `${EMBLEM_OUTER} ${EMBLEM_HOLE}`;

// ─── Helpers ────────────────────────────────────────────────────────────────
function waterRipples() {
  return Array.from({ length: 10 }, (_, r) => {
    const y = 472 + r * 12;
    const op = 0.03 + r * 0.008;
    return (
      <path
        key={r}
        d={`M40 ${y} Q620 ${y - 2} 1160 ${y + 1}`}
        fill="none"
        stroke="#1BE8FF"
        strokeWidth={0.4 + (r % 3) * 0.12}
        opacity={op}
      />
    );
  });
}

export function OverwatchEtching() {
  return (
    <div className="atmosphere-canvas" aria-hidden>
      <svg viewBox="0 0 1200 720" role="img" preserveAspectRatio="xMidYMid slice">
        <title>Overwatch-inspired arena background</title>
        <defs>
          {/* ── Blur filters ── */}
          <filter id="blur-xl" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="34" />
          </filter>
          <filter id="blur-lg" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <filter id="blur-md" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
          <filter id="blur-sm" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2.8" />
          </filter>

          {/* ── Hex tile (pointy-top, ~36px circumradius) ── */}
          <pattern id="ow-hex" width="72" height="124" patternUnits="userSpaceOnUse">
            <path d="M36 4 L66 22 L66 58 L36 76 L6 58 L6 22 Z"
              fill="none" stroke="#1BE8FF" strokeWidth="0.9" />
            <path d="M36 80 L66 98 L66 134 L36 152 L6 134 L6 98 Z"
              fill="none" stroke="#1BE8FF" strokeWidth="0.9" />
            <path d="M-36 4 L-6 22 L-6 58 L-36 76 L-66 58 L-66 22 Z"
              fill="none" stroke="#1BE8FF" strokeWidth="0.9" />
            <path d="M108 4 L138 22 L138 58 L108 76 L78 58 L78 22 Z"
              fill="none" stroke="#1BE8FF" strokeWidth="0.9" />
          </pattern>

          {/* ── Gradients ── */}
          <radialGradient id="ow-glow-teal" cx="50%" cy="42%" r="52%">
            <stop offset="0%" stopColor="#1BE8FF" stopOpacity="0.6" />
            <stop offset="38%" stopColor="#0090C0" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#001020" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="ow-glow-orange" cx="56%" cy="60%" r="42%">
            <stop offset="0%" stopColor="#FF8800" stopOpacity="0.5" />
            <stop offset="42%" stopColor="#FF4400" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FF4400" stopOpacity="0" />
          </radialGradient>

          {/* Two-pass emblem fill: white core → teal */}
          <linearGradient id="ow-emblem-glow" x1="0" y1="-1" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="40%" stopColor="#1BE8FF" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#0090C0" stopOpacity="0.5" />
          </linearGradient>

          <linearGradient id="ow-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1BE8FF" stopOpacity="0.09" />
            <stop offset="45%" stopColor="#004060" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#010810" stopOpacity="0.85" />
          </linearGradient>

          <linearGradient id="ow-mtn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#091828" />
            <stop offset="100%" stopColor="#020508" />
          </linearGradient>

          <linearGradient id="ow-vig-v" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#010305" stopOpacity="0.18" />
            <stop offset="45%" stopColor="#010305" stopOpacity="0" />
            <stop offset="78%" stopColor="#010305" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#010305" stopOpacity="0.72" />
          </linearGradient>
          <linearGradient id="ow-vig-h" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#010305" stopOpacity="0.4" />
            <stop offset="18%" stopColor="#010305" stopOpacity="0" />
            <stop offset="82%" stopColor="#010305" stopOpacity="0" />
            <stop offset="100%" stopColor="#010305" stopOpacity="0.4" />
          </linearGradient>
        </defs>

        {/* ── 1. Sky base (CSS handles the main sky, this adds orange/teal bloom) ── */}
        <rect width="1200" height="720" fill="url(#ow-glow-teal)" />
        <rect width="1200" height="720" fill="url(#ow-glow-orange)" />

        {/* ── 2. Full-screen hex grid, blurred background layer ── */}
        <g filter="url(#blur-sm)" opacity="0.22">
          <rect width="1200" height="720" fill="url(#ow-hex)" />
        </g>

        {/* ── 3. OW EMBLEM — pass 1: massive soft glow (xl blur, high opacity) ── */}
        <g
          transform="translate(600 305)"
          filter="url(#blur-xl)"
          opacity="0.55"
          fill="url(#ow-emblem-glow)"
          fillRule="evenodd"
        >
          <path d={EMBLEM_D} />
          <path d={WING_R} />
          <path d={WING_L} />
        </g>

        {/* ── 4. OW EMBLEM — pass 2: tighter definition glow (lg blur) ── */}
        <g
          transform="translate(600 305)"
          filter="url(#blur-lg)"
          opacity="0.32"
          fill="#1BE8FF"
          fillRule="evenodd"
        >
          <path d={EMBLEM_D} />
          <path d={WING_R} />
          <path d={WING_L} />
        </g>

        {/* ── 5. Diagonal energy sweep (OW menu "hero light" read) ── */}
        <g opacity="0.18" filter="url(#blur-sm)">
          <path d="M 860,-20 L 180,740" stroke="#1BE8FF" strokeWidth="3" fill="none" />
          <path d="M 960,-20 L 280,740" stroke="#1BE8FF" strokeWidth="1.8" fill="none" opacity="0.7" />
          <path d="M 1060,-20 L 380,740" stroke="#ffffff" strokeWidth="1" fill="none" opacity="0.4" />
          <path d="M 780,-20 L 100,740" stroke="#1BE8FF" strokeWidth="1.2" fill="none" opacity="0.5" />
        </g>

        {/* ── 6. Far mountain range (organic bezier, blurred) ── */}
        <g filter="url(#blur-md)" opacity="0.5" fill="url(#ow-mtn)">
          <path d="M0 425 L0 358 C140 318 270 348 420 308 C570 265 660 320 800 285 C940 250 1060 300 1200 318 L1200 425 Z" />
        </g>

        {/* ── 7. Mid mountain range ── */}
        <g opacity="0.88" fill="url(#ow-mtn)">
          <path d="M0 425 L0 375 C160 344 265 388 420 352 C575 315 665 375 830 338 C990 302 1090 348 1200 358 L1200 425 Z" />
        </g>

        {/* ── 8. Near silhouette (two layers for depth) ── */}
        <path
          d="M0 455 L0 405 C185 372 295 435 480 396 C658 358 765 435 960 395 C1058 374 1142 406 1200 415 L1200 455 Z"
          fill="#030810"
        />
        <path
          d="M0 455 L0 425 C200 400 345 450 558 412 C752 376 880 435 1060 406 C1122 394 1172 420 1200 428 L1200 455 Z"
          fill="#020508"
          opacity="0.55"
        />

        {/* ── 9. Orange horizon energy line ── */}
        <g filter="url(#blur-sm)">
          <path
            d="M0 460 C200 418 420 468 600 435 C778 404 1000 462 1200 445"
            stroke="#FF8800"
            strokeWidth="3.2"
            fill="none"
            opacity="0.58"
          />
          <path
            d="M0 464 C200 424 420 473 600 440 C778 409 1000 467 1200 450"
            stroke="#FF6600"
            strokeWidth="1.2"
            fill="none"
            opacity="0.32"
          />
        </g>

        {/* ── 10. Water ── */}
        <rect x="0" y="463" width="1200" height="260" fill="url(#ow-water)" opacity="0.7" />
        <g opacity="0.45">{waterRipples()}</g>

        {/* ── 11. Foreground hex grid (lower band, more visible) ── */}
        <g opacity="0.38" filter="url(#blur-sm)">
          <rect x="0" y="400" width="1200" height="320" fill="url(#ow-hex)" />
        </g>

        {/* ── 12. Orange objective chevrons ── */}
        <g stroke="#FF8800" strokeWidth="1.9" fill="none" opacity="0.48" strokeLinejoin="round">
          <path d="M 474,458 L 600,394 L 726,458" />
          <path d="M 542,458 L 600,422 L 658,458" />
        </g>
        <g stroke="#1BE8FF" strokeWidth="0.9" fill="none" opacity="0.2" strokeLinejoin="round">
          <path d="M 900,456 L 960,418 L 1020,456" />
        </g>

        {/* ── 13. HUD corner brackets ── */}
        <g
          fontFamily="JetBrains Mono, ui-monospace"
          fontSize="8.5"
          opacity="0.38"
        >
          {/* Top-left */}
          <path d="M 20,68 L 20,20 L 68,20" fill="none" stroke="#1BE8FF" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M 25,25 L 62,25 M 25,25 L 25,62" fill="none" stroke="#FF8800" strokeWidth="0.65" />
          <text x="30" y="42" fill="#1BE8FF">SECTOR · 07</text>
          <text x="30" y="55" fill="#FFB454">OBJ · SECURE</text>

          {/* Top-right */}
          <path d="M 1180,68 L 1180,20 L 1132,20" fill="none" stroke="#1BE8FF" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M 1175,25 L 1138,25 M 1175,25 L 1175,62" fill="none" stroke="#FF8800" strokeWidth="0.65" />
          <text x="1096" y="42" fill="#1BE8FF" textAnchor="end">LINK · OK</text>
          <text x="1096" y="55" fill="#FFB454" textAnchor="end">Q · READY</text>

          {/* Bottom corners (just brackets) */}
          <path d="M 20,652 L 20,700 L 68,700" fill="none" stroke="#1BE8FF" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M 1180,652 L 1180,700 L 1132,700" fill="none" stroke="#1BE8FF" strokeWidth="1.5" strokeLinecap="square" />
        </g>

        {/* ── 14. Circuit traces ── */}
        <g stroke="#1BE8FF" strokeWidth="0.7" fill="none" opacity="0.2">
          <path d="M 55,188 L 132,188 L 158,162 L 255,162" />
          <path d="M 1145,208 L 1068,208 L 1042,182 L 945,182" />
          <circle cx="158" cy="162" r="3.5" fill="#1BE8FF" opacity="0.75" />
          <circle cx="1042" cy="182" r="3.5" fill="#1BE8FF" opacity="0.75" />
        </g>

        {/* ── 15. Vignettes ── */}
        <rect width="1200" height="720" fill="url(#ow-vig-v)" />
        <rect width="1200" height="720" fill="url(#ow-vig-h)" />
      </svg>
    </div>
  );
}
