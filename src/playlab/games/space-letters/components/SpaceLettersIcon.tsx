"use client";

import { Diorama, At, Hand, LetterTile, DottedRoute } from "@shared/components/icons/IconParts";

/* ── 8 · Space ABC: the real cosmos, the letter with one piece to place ── */
export function SpaceLettersIcon() {
  return (
    <Diorama className="bg-gradient-to-b from-[#101A42] to-[#0B1330]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <circle cx="14" cy="14" r="1.6" fill="#FFFFFF" opacity="0.9" />
        <circle cx="86" cy="10" r="1.2" fill="#FFFFFF" opacity="0.7" />
        <circle cx="10" cy="56" r="1.2" fill="#FFFFFF" opacity="0.6" />
        <circle cx="92" cy="46" r="1.5" fill="#FFFFFF" opacity="0.6" />
        <circle cx="84" cy="86" r="8" fill="#5B7FFF" opacity="0.55" />
        <ellipse
          cx="84"
          cy="86"
          rx="14"
          ry="3.6"
          fill="none"
          stroke="#8FA8FF"
          strokeWidth="1.6"
          opacity="0.7"
          transform="rotate(-16 84 86)"
        />
      </svg>
      <At x={12} y={12} w={54} z={2}>
        <LetterTile ch="P" color="#5B7FFF" border="#5B7FFF" />
      </At>
      {/* the missing slice, pulled aside — a corner of the tile itself */}
      <At x={64} y={54} w={26} z={2} r={10}>
        <svg viewBox="0 0 100 100" className="block h-auto w-full drop-shadow-md">
          <path
            d="M8 30 Q40 12 92 20 L92 88 Q60 96 12 88 Z"
            fill="#FFFFFF"
            stroke="#5B7FFF"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path
            d="M34 70 L52 40 L70 70 M40 60 L64 60"
            fill="none"
            stroke="#5B7FFF"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </At>
      <DottedRoute d="M72 58 Q64 48 56 42" color="#5B7FFF" head={[56, 43, -40]} />
      <At x={74} y={74} w={22} z={4}>
        <Hand />
      </At>
    </Diorama>
  );
}
