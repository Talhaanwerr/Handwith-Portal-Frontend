"use client";

import { OceanBackdrop } from "@shared/worlds/OceanBackdrop";
import { Diorama, At, Hand, LetterBubble } from "@shared/components/icons/IconParts";

/* ── 9 · Ocean ABC: the game's water, the B bubble mid-pop ── */
export function OceanAbcIcon() {
  return (
    <Diorama>
      <div className="absolute inset-0">
        <OceanBackdrop />
      </div>
      <At x={4} y={22} w={26} z={2}>
        <LetterBubble ch="A" />
      </At>
      <At x={70} y={26} w={26} z={2}>
        <LetterBubble ch="C" />
      </At>
      {/* B bursting free */}
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" style={{ zIndex: 2 }}>
        <g stroke="#BFE9FF" strokeWidth="3" strokeLinecap="round">
          <path d="M50 30 L50 22" />
          <path d="M36 38 L30 32" />
          <path d="M64 38 L70 32" />
          <path d="M38 62 L32 68" />
          <path d="M62 62 L68 68" />
        </g>
        <text
          x="50"
          y="62"
          textAnchor="middle"
          fontSize="34"
          fontWeight={900}
          fontFamily="inherit"
          fill="#FFD93D"
          stroke="#C79A18"
          strokeWidth="1"
        >
          B
        </text>
      </svg>
      <At x={54} y={58} w={22} z={4}>
        <Hand />
      </At>
    </Diorama>
  );
}
