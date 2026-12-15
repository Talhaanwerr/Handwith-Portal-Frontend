"use client";

import { Diorama, At, Hand, LetterTile, DottedRoute } from "@shared/components/icons/IconParts";

/* ── 1 · ABC (tracing): the letter with its dotted route, hand mid-stroke ── */
export function LetterTracingIcon() {
  return (
    <Diorama className="bg-gradient-to-b from-[#EFE9FC] to-[#C7B6EE]">
      <At x={14} y={6} w={72}>
        <LetterTile ch="A" color="#7C5CBF" border="#A882E8" />
      </At>
      <DottedRoute d="M50 16 Q41 42 30 66" color="#FFD93D" head={[29, 60, -200]} />
      <At x={26} y={58} w={22} z={4}>
        <Hand />
      </At>
      {/* finished-stroke sparkles */}
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <path d="M78 22 Q79 26 83 27 Q79 28 78 32 Q77 28 73 27 Q77 26 78 22 Z" fill="#FFD93D" />
        <path
          d="M18 34 Q18.8 37 22 37.8 Q18.8 38.6 18 42 Q17.2 38.6 14 37.8 Q17.2 37 18 34 Z"
          fill="#FFFFFF"
        />
      </svg>
      <At x={8} y={78} w={30} z={2} r={-8}>
        <div className="h-2.5 w-full rounded-full bg-white/50" />
      </At>
    </Diorama>
  );
}
