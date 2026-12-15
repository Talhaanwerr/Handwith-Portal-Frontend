"use client";

/**
 * The shared drawing pieces of the Library card pictures (the system is
 * described in GameSceneIcons.tsx): the rounded diorama, a placed layer, the
 * pointing hand, letter tiles and bubbles, a dotted route… Each game's own
 * card picture lives in its folder (components/<Name>Icon.tsx) and is built
 * from these. Inline styles only: the Library page does not load playlab.css.
 */

import { type ReactNode } from "react";

export function Diorama({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={`pointer-events-none relative aspect-square w-full overflow-hidden rounded-[22%] ${className}`}
      aria-hidden="true"
    >
      {children}
    </div>
  );
}

/** An absolutely-placed layer; positions in % of the diorama. */
export function At({
  x,
  y,
  w,
  r = 0,
  z = 1,
  children,
}: {
  x: number;
  y: number;
  w: number;
  r?: number;
  z?: number;
  children: ReactNode;
}) {
  return (
    <div
      className="absolute [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: `${w}%`,
        zIndex: z,
        transform: r ? `rotate(${r}deg)` : undefined,
      }}
    >
      {children}
    </div>
  );
}

/** The portal's one pointing hand, reused on every card that taps/drags. */
export function Hand() {
  return (
    <svg viewBox="0 0 30 30" className="block h-full w-full">
      <path
        d="M8 4 Q7 -4 12 -4.6 Q16.6 -4.6 16.6 3 L16.6 9 Q23 7 25 12.6 Q26 18 19.6 20 L10 21 Q3.6 20 3.6 12.6 Z"
        transform="translate(1 6)"
        fill="#F2C49A"
        stroke="#C68A57"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M11 26.6 L20.6 26 Q24 27.6 22.6 30 L13 30 Q9.6 29 11 26.6 Z"
        fill="#4A7FB5"
        stroke="#35608C"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A letter on a rounded white tile — SVG throughout, so the glyph scales
 *  with the tile at every card size. */
export function LetterTile({
  ch,
  color = "#0d3a5c",
  border = "#A882E8",
}: {
  ch: string;
  color?: string;
  border?: string;
}) {
  return (
    <svg viewBox="0 0 100 100" className="block h-auto w-full drop-shadow-md">
      <rect
        x="4"
        y="4"
        width="92"
        height="92"
        rx="24"
        fill="#FFFFFF"
        stroke={border}
        strokeWidth="7"
      />
      <text
        x="50"
        y="72"
        textAnchor="middle"
        fontSize="60"
        fontWeight={900}
        fontFamily="inherit"
        fill={color}
      >
        {ch}
      </text>
    </svg>
  );
}

/** A letter in a translucent bubble — the ocean games' letter surface. */
export function LetterBubble({
  ch,
  solid = false,
  color = "#FFFFFF",
}: {
  ch: string;
  solid?: boolean;
  color?: string;
}) {
  return (
    <svg viewBox="0 0 100 100" className="block h-auto w-full drop-shadow-md">
      <circle
        cx="50"
        cy="50"
        r="45"
        fill={solid ? "#FFFFFF" : "rgba(255,255,255,0.22)"}
        stroke={solid ? "none" : "rgba(255,255,255,0.9)"}
        strokeWidth="5"
      />
      <path
        d="M28 34 Q36 22 50 20"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.7"
      />
      <text
        x="50"
        y="70"
        textAnchor="middle"
        fontSize="54"
        fontWeight={900}
        fontFamily="inherit"
        fill={solid ? "#0E5A86" : color}
      >
        {ch}
      </text>
    </svg>
  );
}

/** A dotted route with an arrowhead — the "this moves there" cue. */
export function DottedRoute({
  d,
  color = "#FFD93D",
  head,
}: {
  d: string;
  color?: string;
  head: [number, number, number];
}) {
  const [hx, hy, hr] = head;
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" style={{ zIndex: 3 }}>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeDasharray="0.6 7.5"
      />
      <g transform={`translate(${hx} ${hy}) rotate(${hr})`}>
        <path d="M-5 3 L0 -6 L5 3 Z" fill={color} />
      </g>
    </svg>
  );
}

/**
 * Art borrowed from a game, forced to fill its slot.
 *
 * The four newest cards reuse art whose OWN sizing lives in its game's
 * stylesheet (`cn-thing-svg`, `br-pic-img`, `pl-art`) — and the Library page
 * does not load playlab.css, so none of those rules exist here. Sizing on the
 * wrapper with utilities that DO exist is what keeps these cards correct off
 * the play route.
 */
export function Art({ children }: { children: ReactNode }) {
  return (
    <span className="block [&>img]:block [&>img]:h-full [&>img]:w-full [&>img]:object-contain [&>svg]:block [&>svg]:h-auto [&>svg]:w-full">
      {children}
    </span>
  );
}
