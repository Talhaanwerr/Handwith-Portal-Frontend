"use client";

import { OceanBackdrop } from "@shared/worlds/OceanBackdrop";
import { Diorama, At, Hand, LetterBubble, DottedRoute } from "@shared/components/icons/IconParts";

/* ── 10 · Ocean Hunt: A ? C over the real water, the B dragged home ── */
export function OceanHuntIcon() {
  return (
    <Diorama>
      <div className="absolute inset-0">
        <OceanBackdrop />
      </div>
      <At x={4} y={12} w={25} z={2}>
        <LetterBubble ch="A" />
      </At>
      <At x={71} y={12} w={25} z={2}>
        <LetterBubble ch="C" />
      </At>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" style={{ zIndex: 2 }}>
        <circle
          cx="50"
          cy="24"
          r="12.5"
          fill="none"
          stroke="#FFD93D"
          strokeWidth="2.8"
          strokeDasharray="4.5 5.5"
          strokeLinecap="round"
        />
        <text
          x="50"
          y="30"
          textAnchor="middle"
          fontSize="17"
          fontWeight={900}
          fontFamily="inherit"
          fill="#FFD93D"
        >
          ?
        </text>
      </svg>
      <At x={38} y={58} w={26} z={2}>
        <LetterBubble ch="B" solid />
      </At>
      <DottedRoute d="M52 58 Q54 46 51 38" color="#FFD93D" head={[51, 39, -10]} />
      <At x={52} y={68} w={22} z={4}>
        <Hand />
      </At>
    </Diorama>
  );
}
