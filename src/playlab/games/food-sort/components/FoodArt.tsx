"use client";

import { VOCAB_ART } from "@shared/art/candy/VocabArt";
import { ShapeGlyph } from "@shared/art/shapes/ShapeArt";
import type { ShapeId } from "@shared/art/shapes/shapes";
import type { ArtId } from "@games/food-sort/constants/activities";
import { paintedSrc } from "@shared/kits/tot-kit/components/TotArt";

/**
 * THE PICTURES — and this game draws none of them.
 *
 *  - Every food and toy is the toddler series' painted picture (it falls
 *    back to Letter Treats' vocabulary art only for a word with no painting).
 *  - Cookies and blue shapes are Leo's Puzzles' shapes: a blue shape is the
 *    sky paint, a cookie is the same outline in baked-orange paint with a few
 *    chocolate chips dropped on it — so a triangle cookie and a blue triangle
 *    are the SAME triangle, which is the point of the shapes round.
 *
 * Every drawing fills its box; the board decides how big it is.
 */

/** Where the chips sit on each cookie, inside Leo's 40 x 40 shape box. */
const CHIPS: Record<"circle" | "square" | "triangle" | "rectangle", readonly [number, number][]> = {
  circle: [
    [14, 15],
    [24, 13],
    [20, 22],
    [13, 26],
    [27, 25],
  ],
  square: [
    [13, 14],
    [25, 13],
    [19, 21],
    [12, 27],
    [27, 26],
  ],
  triangle: [
    [20, 18],
    [14, 28],
    [25, 27],
  ],
  rectangle: [
    [10, 17],
    [20, 15],
    [29, 18],
    [15, 24],
    [26, 24],
  ],
};

function Cookie({ shape }: { shape: keyof typeof CHIPS }) {
  return (
    <span className="sf-art-stack">
      <ShapeGlyph piece={{ shape: shape as ShapeId, hue: "mango" }} />
      <svg viewBox="0 0 40 40" className="sf-art-chips" aria-hidden="true">
        {CHIPS[shape].map(([x, y]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="2.1" ry="1.7" fill="#6B3A1E" />
        ))}
      </svg>
    </span>
  );
}

/** A painted picture (the toddler series' set) in the same 100 x 100 box as
 *  the 3D ones, with the same soft shadow pool under it. */
function Painted({ src }: { src: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="50" cy="93" rx="28" ry="5" fill="rgba(60, 40, 20, 0.14)" />
      <image href={src} x="4" y="2" width="92" height="92" preserveAspectRatio="xMidYMid meet" />
    </svg>
  );
}

export function FoodArt({ art }: { art: ArtId }) {
  const word = art === "apple-red" ? "apple" : art;
  // painted first (a food with no painting yet keeps its old picture)
  const painted = paintedSrc(word);
  if (painted) return <Painted src={painted} />;
  switch (art) {
    case "cookie-round":
      return <Cookie shape="circle" />;
    case "cookie-square":
      return <Cookie shape="square" />;
    case "cookie-triangle":
      return <Cookie shape="triangle" />;
    case "cookie-rectangle":
      return <Cookie shape="rectangle" />;
    case "shape-circle":
      return <ShapeGlyph piece={{ shape: "circle", hue: "sky" }} />;
    case "shape-square":
      return <ShapeGlyph piece={{ shape: "square", hue: "sky" }} />;
    case "shape-triangle":
      return <ShapeGlyph piece={{ shape: "triangle", hue: "sky" }} />;
    case "shape-rectangle":
      return <ShapeGlyph piece={{ shape: "rectangle", hue: "sky" }} />;
    default: {
      const Draw = VOCAB_ART[word];
      return Draw ? <Draw /> : null;
    }
  }
}
