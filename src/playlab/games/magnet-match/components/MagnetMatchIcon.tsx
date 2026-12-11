"use client";

import { ChefArt, PuzzleMagnet } from "@games/magnet-match/components/MagnetArt";
import { Diorama, At, DottedRoute } from "@shared/components/icons/IconParts";

/* ── 4 · Magnet Match: the game's chef and a real letter magnet ── */
export function MagnetMatchIcon() {
  return (
    <Diorama className="bg-gradient-to-b from-[#FDF2CB] to-[#F2CE6B]">
      <At x={-4} y={26} w={58} z={1}>
        <ChefArt happy />
      </At>
      <At x={50} y={16} w={40} z={2} r={6}>
        <PuzzleMagnet letter="S" colorIndex={2} size="100%" />
      </At>
      <DottedRoute d="M72 46 Q78 62 68 76" color="#8A5A2E" head={[68, 72, 190]} />
      <At x={58} y={72} w={34} z={2} r={-4}>
        <svg viewBox="0 0 120 80" className="block h-auto w-full drop-shadow-md">
          <rect
            x="4"
            y="4"
            width="112"
            height="72"
            rx="16"
            fill="#FFFFFF"
            stroke="#E8B33D"
            strokeWidth="6"
          />
          <text
            x="60"
            y="60"
            textAnchor="middle"
            fontSize="48"
            fontWeight={900}
            fontFamily="inherit"
            fill="#C8A24A"
            opacity="0.7"
          >
            S
          </text>
        </svg>
      </At>
    </Diorama>
  );
}
