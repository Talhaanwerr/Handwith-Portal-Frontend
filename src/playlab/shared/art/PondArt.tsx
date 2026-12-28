"use client";

import { cssVars } from "@shared/styles/cssVars";
import { Picture } from "@shared/art/PictureArt";
import { DICE } from "@shared/art/pond-numbers/rounds";

/**
 * Pond Numbers' pieces: the lily pad, the frog, and the Quick Look card's
 * dot face and back. The pond itself is now a painted picture.
 */

/** A lily pad with its notch, optionally with a pink flower on it. */
export function LilyPad({ flower = false }: { flower?: boolean }) {
  return (
    <svg viewBox="0 0 100 60" className="pn-svg">
      <path
        d="M50 30 L95.3 25.5 A46 26 0 1 1 85.2 13.3 Z"
        fill="#5DBB63"
        stroke="#3E9A4A"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M50 30 L20 22 M50 30 L28 44 M50 30 L64 50" stroke="#48A452" strokeWidth="2" />
      {flower && (
        <g>
          <circle cx="34" cy="24" r="7" fill="#FF9EC4" />
          <circle cx="42" cy="21" r="7" fill="#FFB8D4" />
          <circle cx="38" cy="15" r="7" fill="#FF9EC4" />
          <circle cx="38" cy="21" r="4" fill="#FFD93D" />
        </g>
      )}
    </svg>
  );
}

/** A frog — the Twemoji frog the word games already ship. */
export function Frog() {
  return (
    <span className="pn-frog-art" aria-hidden="true">
      <Picture id="frog" />
    </span>
  );
}

/** The face of the Quick Look card: `count` dots in the die pattern. */
export function DotFace({ count, color }: { count: number; color: string }) {
  return (
    <span className="pn-card-face pn-card-face--dots" style={cssVars({ "--dot": color })}>
      {(DICE[count] ?? []).map(([x, y], i) => (
        <span
          key={i}
          className="pn-dot"
          style={cssVars({ "--pl-x": `${x}%`, "--pl-y": `${y}%` })}
        />
      ))}
    </span>
  );
}

/** The back of the card — what the child sees once the dots are hidden. */
export function CardBack() {
  return (
    <span className="pn-card-face pn-card-face--back">
      <span className="pn-card-q font-rounded font-black">?</span>
    </span>
  );
}
