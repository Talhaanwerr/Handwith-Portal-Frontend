"use client";

import { FriendlyShark, LetterFish } from "@shared/art/SharkArt";
import { OceanBackdrop } from "@shared/worlds/OceanBackdrop";
import { Diorama, At, DottedRoute } from "@shared/components/icons/IconParts";

/* ── 7 · Feed the Shark: the game's shark, letter card and all, fish inbound ── */
export function FeedTheSharkIcon() {
  return (
    <Diorama>
      <div className="absolute inset-0">
        <OceanBackdrop />
      </div>
      <At x={30} y={8} w={68} z={2}>
        <FriendlyShark letter="A" />
      </At>
      <At x={2} y={56} w={34} z={2}>
        <LetterFish letter="a" />
      </At>
      <DottedRoute d="M36 68 Q46 64 54 60" color="#FFFFFF" head={[53, 59, 110]} />
    </Diorama>
  );
}
