/**
 * Candy Land sweets — the few pieces of the Candy Land illustration system
 * still in use (Color & Paint's sparkles, Sort Two Ways' peppermint and
 * gumdrop). One light (upper-left): every body is a lit gradient from
 * CandyDefs, glossy sweets add a specular + sheen, everything casts a soft
 * shadow. No outlines — forms separate by value, not by line.
 *
 * These are illustration colours (art direction), so per GAME_DEV / tokens.ts
 * they live as a named palette next to the drawing, not as design tokens.
 * Every piece is width-driven (`ltw-svg`: `width: 100%`, intrinsic aspect
 * ratio), so its wrapper sizes it from CSS.
 */

import { PALETTE, F, Spec, Sheen, Shade } from "@shared/art/candy/CandyDefs";

/** The world palette - re-exported from CandyDefs so older imports keep working. */
export const CANDY = PALETTE;

/** Picks the lit gradient for a palette colour, or falls back to the flat
 *  colour for callers passing an arbitrary hex. */
function lit(color: string): string {
  const key = (Object.keys(PALETTE) as (keyof typeof PALETTE)[]).find((k) => PALETTE[k] === color);
  return key ? F[key] : color;
}

export function Peppermint({ color = CANDY.candyRed }: { color?: string }) {
  return (
    <svg viewBox="0 0 60 60" className="ltw-svg">
      <Shade x={30} y={57} rx={22} ry={3} />
      <circle cx="30" cy="30" r="28" fill={F.white} />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <path
          key={deg}
          d="M30 30 L30 2 A28 28 0 0 1 44 5.7 Z"
          fill={color}
          transform={`rotate(${deg} 30 30)`}
        />
      ))}
      <circle cx="30" cy="30" r="28" fill="url(#cg-shadow)" opacity="0.45" />
      <circle cx="30" cy="30" r="28" fill="none" stroke={CANDY.pinkLight} strokeWidth="2" />
      <Sheen d="M4 24 A28 28 0 0 1 56 24 Q30 16 4 24 Z" opacity={0.9} />
      <Spec x={19} y={15} rx={7} ry={5} rotate={-30} />
    </svg>
  );
}

export function Gumdrop({ color = CANDY.purple }: { color?: string }) {
  return (
    <svg viewBox="0 0 60 52" className="ltw-svg">
      <Shade x={30} y={49} rx={22} ry={3} />
      <path d="M30 4 C 12 4, 6 30, 8 48 H 52 C 54 30, 48 4, 30 4 Z" fill={lit(color)} />
      <path d="M30 4 C 12 4, 6 30, 8 48 H 52 C 54 30, 48 4, 30 4 Z" fill="url(#cg-sugar)" />
      <path d="M8 48 C 20 41, 40 41, 52 48 Z" fill="#6B2D5C" opacity="0.16" />
      <Spec x={20} y={17} rx={6} ry={8} rotate={-10} />
    </svg>
  );
}

export function Sparkle({ color = CANDY.white }: { color?: string }) {
  return (
    <svg viewBox="0 0 20 20" className="ltw-svg">
      <path d="M10 0 Q11 9 20 10 Q11 11 10 20 Q9 11 0 10 Q9 9 10 0 Z" fill={color} />
      <circle cx="10" cy="10" r="2.2" fill="#FFFFFF" opacity="0.9" />
    </svg>
  );
}
