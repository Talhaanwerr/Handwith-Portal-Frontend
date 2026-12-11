"use client";

import { Toro } from "@games/dino-dig/components/DinoArt";
import { Diorama, At, LetterTile, DottedRoute } from "@shared/components/icons/IconParts";

/* ── 5 · Dino Dig: Toro himself waits for the letter crossing the stones ── */
export function DinoDigIcon() {
  return (
    <Diorama className="bg-gradient-to-b from-[#E2F7F9] to-[#8FDCE2]">
      {/* the river */}
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <path d="M0 74 Q50 66 100 74 L100 100 L0 100 Z" fill="#00C4CC" opacity="0.4" />
        <ellipse
          cx="26"
          cy="82"
          rx="13"
          ry="5.5"
          fill="#C9CDD2"
          stroke="#8C99A6"
          strokeWidth="1.8"
        />
        <ellipse
          cx="52"
          cy="87"
          rx="13"
          ry="5.5"
          fill="#C9CDD2"
          stroke="#8C99A6"
          strokeWidth="1.8"
        />
      </svg>
      <At x={52} y={30} w={48} z={2}>
        <Toro mood="happy" />
      </At>
      <At x={10} y={26} w={30} z={2} r={-6}>
        <LetterTile ch="D" color="#0A1A3A" border="#00C4CC" />
      </At>
      <DottedRoute d="M40 40 Q50 34 58 40" color="#0A1A3A" head={[57, 39, 110]} />
    </Diorama>
  );
}
