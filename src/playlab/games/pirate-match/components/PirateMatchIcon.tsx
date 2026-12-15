"use client";

import { PirateShip } from "@shared/worlds/pirate/PirateShip";
import { TreasureChest, GoldCoin } from "@shared/worlds/pirate/PirateTreasure";
import { Diorama, At, LetterTile, DottedRoute } from "@shared/components/icons/IconParts";

/* ── 11 · Pirate Match: the real ship, the open chest, letter meets treasure ── */
export function PirateMatchIcon() {
  return (
    <Diorama className="bg-gradient-to-b from-[#8FCBE8] to-[#2E86AB]">
      <At x={-8} y={16} w={72} z={1}>
        <PirateShip />
      </At>
      <At x={58} y={58} w={40} z={2}>
        <TreasureChest state="open" />
      </At>
      <At x={8} y={62} w={28} z={2} r={-6}>
        <LetterTile ch="A" color="#0d3a5c" border="#E9B44C" />
      </At>
      <DottedRoute d="M38 72 Q52 62 62 70" color="#E9B44C" head={[61, 68, 120]} />
      <At x={44} y={10} w={12} z={2}>
        <GoldCoin />
      </At>
    </Diorama>
  );
}

/* ── 12 · Key Quest: the corridor itself — one door standing open on
        the apples it hides, the brass knob that answers, and the key won ── */
