"use client";

import { memo, useId } from "react";
import { motion } from "framer-motion";
import { OUTLINE_INK } from "@shared/art/paintColors";
import { bumpy } from "@shared/kits/paint-studio/constants/shapes";

/** The palette's drawing box. */
export const DISH_W = 300;
export const DISH_H = 220;

/** An artist's wooden palette, with its thumb hole. */
const BOARD =
  "M38,112 C34,46 112,16 180,20 C252,24 292,70 288,120 C284,172 232,202 172,198 C142,196 130,178 110,178 C86,178 84,202 56,198 C28,194 40,152 38,112 Z";
const HOLE = { x: 74, y: 150, r: 16 };
/** Where the two paints are dabbed, and where they meet once mixed. */
export const SPOT_A = [118, 82] as const;
export const SPOT_B = [204, 84] as const;
const SPOT_MIX = [176, 138] as const;

const blob = (at: readonly [number, number], r: number) => bumpy(at[0], at[1], r, 7, 4).d;

function hexRgb(h: string): [number, number, number] {
  const s = h.replace("#", "");
  const f = s.length === 3 ? s.replace(/./g, (c) => c + c) : s;
  const n = parseInt(f, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** The colour between two others (t = 0 is `a`, 1 is `b`). */
export function blend(a: string, b: string, t: number): string {
  const x = hexRgb(a);
  const y = hexRgb(b);
  return `#${x
    .map((v, i) =>
      Math.round(v + (y[i] - v) * t)
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
}

/** One dab of paint on the palette: it plops down, then is pulled into the
 *  mix as the swirling goes on. */
function Dab({
  at,
  fill,
  pull,
}: {
  at: readonly [number, number];
  fill: string;
  /** 0 … 1: how far it has gone into the mix. */
  pull: number;
}) {
  const x = at[0] + (SPOT_MIX[0] - at[0]) * pull;
  const y = at[1] + (SPOT_MIX[1] - at[1]) * pull;
  const s = 1 - pull * 0.85;
  return (
    <g transform={`translate(${x - at[0]} ${y - at[1]})`} opacity={1 - pull * 0.6}>
      <motion.path
        d={blob(at, 30)}
        fill={fill}
        stroke={OUTLINE_INK}
        strokeWidth="4"
        strokeLinejoin="round"
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
        initial={{ scale: 0 }}
        animate={{ scale: s }}
        transition={{ type: "spring", stiffness: 420, damping: 18 }}
      />
      <ellipse cx={at[0] - 9} cy={at[1] - 10} rx="7" ry="4" fill="#ffffff" opacity={0.55 * s} />
    </g>
  );
}

/**
 * THE PALETTE. Up to two dabs of paint on a wooden palette; as the finger
 * swirls them (`progress`), they slide together into one blob of the new
 * colour, and the swirl itself is painted in it (`trail`, palette units).
 * Taps and swirls are the round's: this only draws.
 */
export const MixDish = memo(function MixDish({
  a,
  b,
  hasA,
  hasB,
  make,
  progress,
  trail,
}: {
  /** The two paints' colours. */
  a: string;
  b: string;
  hasA: boolean;
  hasB: boolean;
  /** The colour they make. */
  make: string;
  progress: number;
  trail: readonly (readonly [number, number])[];
}) {
  const uid = `mx${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  // what the swirl is: the two paints' halfway colour, turning into the new one
  const now = blend(blend(a, b, 0.5), make, Math.min(1, progress * 1.2));
  const trailD =
    trail.length > 1
      ? `M${trail.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L")}`
      : "";
  const mixed = progress >= 1;
  return (
    <svg viewBox={`0 0 ${DISH_W} ${DISH_H}`} className="mx-dish-svg" aria-hidden="true">
      <defs>
        <clipPath id={`${uid}-board`}>
          <path d={BOARD} />
        </clipPath>
        <linearGradient id={`${uid}-wood`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#f6dcaa" />
          <stop offset="1" stopColor="#e7bf7d" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="208" rx="120" ry="9" fill="rgba(40, 30, 20, 0.18)" />
      <path
        d={BOARD}
        fill={`url(#${uid}-wood)`}
        stroke={OUTLINE_INK}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {/* the grain of the wood */}
      <g clipPath={`url(#${uid}-board)`} stroke="#d4a462" strokeWidth="3" fill="none" opacity="0.5">
        <path d="M40,70 Q150,52 290,88" />
        <path d="M40,124 Q160,108 290,140" />
        <path d="M90,176 Q170,160 260,186" />
      </g>
      <circle
        cx={HOLE.x}
        cy={HOLE.y}
        r={HOLE.r}
        fill="#cfa56a"
        stroke={OUTLINE_INK}
        strokeWidth="4"
      />
      {/* the swirl, painted in what the paints are becoming */}
      {trailD && (
        <g clipPath={`url(#${uid}-board)`}>
          <path
            d={trailD}
            fill="none"
            stroke={now}
            strokeWidth="20"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.9"
          />
        </g>
      )}
      {hasA && <Dab at={SPOT_A} fill={a} pull={progress} />}
      {hasB && <Dab at={SPOT_B} fill={b} pull={progress} />}
      {progress > 0 && (
        <g opacity={Math.min(1, progress * 1.4)}>
          <path
            d={blob(SPOT_MIX, 22 + 18 * progress)}
            fill={mixed ? make : now}
            stroke={OUTLINE_INK}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <ellipse
            cx={SPOT_MIX[0] - 12}
            cy={SPOT_MIX[1] - 12}
            rx="9"
            ry="5"
            fill="#ffffff"
            opacity="0.55"
          />
        </g>
      )}
    </svg>
  );
});
