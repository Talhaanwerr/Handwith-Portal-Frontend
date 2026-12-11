"use client";

import { BirdArt } from "@shared/art/SesameArt";
import { Diorama, At, Hand, Art } from "@shared/components/icons/IconParts";

/**
 * PLAY STREET PALS —Percy the bird beside the coloured balls of his matching
 * game, the target ball ringed and a hand about to tap the match. Original
 * art; colours inline because the Library page does not load playlab.css.
 */
export function SesameActivitiesIcon() {
  return (
    <Diorama className="bg-[linear-gradient(#BFE4FF,#D7F0CF)]">
      <At x={2} y={20} w={52} z={2}>
        <Art>
          <BirdArt happy />
        </Art>
      </At>
      {/* the ball row */}
      <At x={54} y={22} w={20} z={2}>
        <svg viewBox="0 0 60 60" className="block h-auto w-full drop-shadow-md">
          <circle cx="30" cy="30" r="24" fill="#E4572E" stroke="#B83A18" strokeWidth="3" />
        </svg>
      </At>
      <At x={76} y={20} w={20} z={2}>
        <svg viewBox="0 0 60 60" className="block h-auto w-full drop-shadow-md">
          <circle cx="30" cy="30" r="24" fill="#3DA5F4" stroke="#1476C0" strokeWidth="3" />
        </svg>
      </At>
      <At x={62} y={52} w={24} z={2}>
        <svg viewBox="0 0 60 60" className="block h-auto w-full drop-shadow-md">
          <circle cx="30" cy="30" r="24" fill="#5FCB52" stroke="#38982F" strokeWidth="3" />
        </svg>
      </At>
      {/* the match, ringed */}
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" style={{ zIndex: 3 }}>
        <circle
          cx="74"
          cy="62"
          r="18"
          fill="none"
          stroke="#FFD23F"
          strokeWidth="3.6"
          strokeDasharray="6 5"
          strokeLinecap="round"
        />
      </svg>
      <At x={74} y={66} w={20} z={4}>
        <Hand />
      </At>
    </Diorama>
  );
}
