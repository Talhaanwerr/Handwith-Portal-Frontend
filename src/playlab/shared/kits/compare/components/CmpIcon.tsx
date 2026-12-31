"use client";

import { artSrc } from "@shared/art/painted";
import type { ReactNode } from "react";

/** A lesson draws its picture in the box x 40–98, y 22–90 of the card's
 *  100 × 100; the frame puts that box in the middle of the card, 1.3 times
 *  the size. (A guide stood left of it until Dec 30, 2026.) */
const PICTURE = "translate(50 50) scale(1.3) translate(-69 -56)";

/**
 * A Library card for a lesson of the compare games: the lesson's colour, a
 * floor, and the lesson's own picture (`children`). Inline SVG and inline
 * style only, like the painting lessons' IconFrame — the Library page does
 * not load playlab.css.
 */
export function CmpIcon({
  bg,
  floor,
  children,
}: {
  bg: string;
  floor: string;
  children: ReactNode;
}) {
  return (
    <div
      className="pointer-events-none relative aspect-square h-full max-h-full w-full max-w-full overflow-hidden rounded-[22%]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 block h-full w-full">
        <rect width="100" height="100" fill={bg} />
        <ellipse cx="50" cy="98" rx="74" ry="20" fill={floor} />
        <g transform={PICTURE}>{children}</g>
      </svg>
    </div>
  );
}

/** A Fluent picture inside an icon's SVG. */
export function IconPic({
  thing,
  x,
  y,
  size,
  hue = 0,
}: {
  thing: string;
  x: number;
  y: number;
  size: number;
  hue?: number;
}) {
  return (
    <image
      href={artSrc(thing) ?? ""}
      x={x}
      y={y}
      width={size}
      height={size}
      style={hue ? { filter: `hue-rotate(${hue}deg)` } : undefined}
    />
  );
}
