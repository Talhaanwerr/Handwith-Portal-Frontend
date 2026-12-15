"use client";

import type { ReactNode } from "react";
import { fluentSrc } from "@shared/constants/fluent3d";
import { KID_SRC, type KidId } from "@shared/kits/compare/components/KidGuide";

/**
 * A Library card for a lesson of the clay-kid games: the lesson's colour,
 * its guide standing on the left, and the lesson's own picture on the right
 * (`children`, drawn in the 100 × 100 box, right of x = 40). Inline SVG and
 * inline style only, like the painting lessons' IconFrame — the Library page
 * does not load playlab.css.
 */
export function KidIcon({
  kid,
  bg,
  floor,
  children,
}: {
  kid: KidId;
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
        {children}
        <image
          href={KID_SRC[kid]}
          x="-2"
          y="22"
          width="44"
          height="76"
          preserveAspectRatio="xMidYMax meet"
        />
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
      href={fluentSrc(thing) ?? ""}
      x={x}
      y={y}
      width={size}
      height={size}
      style={hue ? { filter: `hue-rotate(${hue}deg)` } : undefined}
    />
  );
}
