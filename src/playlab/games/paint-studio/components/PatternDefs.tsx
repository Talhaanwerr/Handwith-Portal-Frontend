import { memo } from "react";
import { RAINBOW_ORDER, PAINT_COLORS } from "@games/color-paint/constants/colors";
import { PATTERNS } from "@games/paint-studio/constants/paints";
import { star } from "@games/paint-studio/constants/shapes";

const HEART = "M0,-3 C-4,-9 -12,-5 -9,2 L0,10 L9,2 C12,-5 4,-9 0,-3 Z";
const SPARK = "M0,-7 Q1,-1 7,0 Q1,1 0,7 Q-1,1 -7,0 Q-1,-1 0,-7 Z";

/**
 * The pattern pots' fills, as SVG patterns under ids `${uid}-pat-…` — drawn
 * in the picture's own units, so a pattern is the same size in the pot and
 * on the animal. Static: no pattern moves (a moving fill would repaint the
 * whole part every frame).
 */
export const PatternDefs = memo(function PatternDefs({
  uid,
  span = 400,
}: {
  uid: string;
  /** How wide the rainbow runs, in the drawing's units (the picture: 400). */
  span?: number;
}) {
  const p = PATTERNS;
  return (
    <defs>
      <pattern
        id={`${uid}-pat-stripes`}
        width="28"
        height="28"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(35)"
      >
        <rect width="28" height="28" fill={p.stripes.base} />
        <rect width="11" height="28" fill={p.stripes.motif} />
      </pattern>
      <pattern id={`${uid}-pat-dots`} width="30" height="30" patternUnits="userSpaceOnUse">
        <rect width="30" height="30" fill={p.dots.base} />
        <circle cx="8" cy="8" r="6" fill={p.dots.motif} />
        <circle cx="23" cy="23" r="6" fill={p.dots.motif} />
      </pattern>
      <pattern id={`${uid}-pat-stars`} width="40" height="40" patternUnits="userSpaceOnUse">
        <rect width="40" height="40" fill={p.stars.base} />
        <path d={star(11, 11, 9, 4).d} fill={p.stars.motif} />
        <path d={star(31, 31, 7, 3).d} fill={p.stars.motif} />
      </pattern>
      <pattern id={`${uid}-pat-hearts`} width="36" height="36" patternUnits="userSpaceOnUse">
        <rect width="36" height="36" fill={p.hearts.base} />
        <path d={HEART} transform="translate(10 10)" fill={p.hearts.motif} />
        <path d={HEART} transform="translate(28 28) scale(0.8)" fill={p.hearts.motif} />
      </pattern>
      <pattern id={`${uid}-pat-zigzag`} width="32" height="22" patternUnits="userSpaceOnUse">
        <rect width="32" height="22" fill={p.zigzag.base} />
        <path
          d="M-2,15 L8,5 L16,15 L24,5 L34,15"
          fill="none"
          stroke={p.zigzag.motif}
          strokeWidth="5"
          strokeLinejoin="round"
        />
      </pattern>
      <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffe48a" />
        <stop offset="0.45" stopColor="#f2b92c" />
        <stop offset="0.7" stopColor="#ffd75e" />
        <stop offset="1" stopColor="#d99a14" />
      </linearGradient>
      <pattern id={`${uid}-pat-glitter`} width="44" height="44" patternUnits="userSpaceOnUse">
        <rect width="44" height="44" fill={`url(#${uid}-gold)`} />
        <path d={SPARK} transform="translate(10 12)" fill={p.glitter.motif} />
        <path d={SPARK} transform="translate(32 30) scale(0.7)" fill={p.glitter.motif} />
        <circle cx="30" cy="9" r="2" fill="#fff8dc" />
        <circle cx="12" cy="34" r="2.4" fill="#fff8dc" />
        <circle cx="40" cy="40" r="1.6" fill="#ffffff" />
        <circle cx="22" cy="22" r="1.4" fill="#ffffff" />
      </pattern>
      <linearGradient
        id={`${uid}-pat-rainbow`}
        x1="0"
        y1="0"
        x2={span}
        y2="0"
        gradientUnits="userSpaceOnUse"
      >
        {RAINBOW_ORDER.filter((c) => c !== "pink").map((c, i, all) => (
          <stop key={c} offset={i / (all.length - 1)} stopColor={PAINT_COLORS[c].fill} />
        ))}
      </linearGradient>
      <pattern
        id={`${uid}-blank`}
        width="14"
        height="14"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width="14" height="14" fill="#ffffff" />
        <rect width="4" height="14" fill="#e6e9f2" />
      </pattern>
    </defs>
  );
});
