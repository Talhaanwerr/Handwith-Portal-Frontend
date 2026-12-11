"use client";

import { ANIMAL_ART } from "@shared/components/illustrations/AnimalArt";
import { Diorama, At, Hand, LetterTile } from "@shared/components/icons/IconParts";

const Monkey = ANIMAL_ART["monkey"] ?? ANIMAL_ART["lion"];

/* ── 2 · Jungle Spy: the game's real animal peeking through real foliage ── */
export function JungleSpyIcon() {
  return (
    <Diorama className="bg-gradient-to-b from-[#DFF7E8] to-[#8FD9B4]">
      {/* the animal the child spies */}
      <At x={30} y={26} w={52} z={1}>
        {Monkey ? <Monkey /> : null}
      </At>
      {/* hiding letters */}
      <At x={10} y={16} w={26} z={2} r={-10}>
        <LetterTile ch="B" color="#3DAA72" border="#66CC94" />
      </At>
      <At x={68} y={64} w={22} z={2} r={9}>
        <LetterTile ch="K" color="#3DAA72" border="#66CC94" />
      </At>
      {/* foliage over the corners, in front */}
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" style={{ zIndex: 3 }}>
        <path d="M-4 -4 Q34 4 22 34 Q-4 28 -4 -4 Z" fill="#4DBF85" />
        <path
          d="M6 6 Q22 10 18 26"
          fill="none"
          stroke="#2F8F5F"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M104 -6 Q68 6 80 32 Q104 28 104 -6 Z" fill="#66CC94" />
        <path d="M-6 104 Q26 96 18 74 Q-6 80 -6 104 Z" fill="#66CC94" />
        <path d="M104 106 Q72 98 82 76 Q106 82 104 106 Z" fill="#4DBF85" />
      </svg>
      <At x={58} y={12} w={26} z={4}>
        <Hand />
      </At>
    </Diorama>
  );
}
