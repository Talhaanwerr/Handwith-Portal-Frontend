"use client";

import { PencilPal } from "@games/letter-hunt/components/PennyArt";
import { Diorama, At, Hand, LetterTile } from "@shared/components/icons/IconParts";

/* ── 3 · Letter Hunt: Penny the pencil points out the matching letter ── */
export function LetterHuntIcon() {
  return (
    <Diorama className="bg-gradient-to-b from-[#FFECF3] to-[#FFC0D5]">
      <At x={4} y={18} w={34} z={2}>
        <PencilPal pointing />
      </At>
      {/* the letter crowd, the match ringed */}
      <At x={44} y={10} w={24} r={-8}>
        <LetterTile ch="E" color="#D14D82" border="#FF8FA3" />
      </At>
      <At x={72} y={30} w={20} r={7}>
        <LetterTile ch="F" color="#E8A0B8" border="#FFC0D5" />
      </At>
      <At x={46} y={46} w={20} r={5}>
        <LetterTile ch="L" color="#E8A0B8" border="#FFC0D5" />
      </At>
      <At x={64} y={64} w={26} r={-4} z={2}>
        <LetterTile ch="E" color="#D14D82" border="#FFD93D" />
      </At>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" style={{ zIndex: 3 }}>
        <circle
          cx="78"
          cy="78"
          r="17"
          fill="none"
          stroke="#FFD93D"
          strokeWidth="3.6"
          strokeDasharray="6 5"
          strokeLinecap="round"
        />
      </svg>
      <At x={78} y={82} w={20} z={4}>
        <Hand />
      </At>
    </Diorama>
  );
}
