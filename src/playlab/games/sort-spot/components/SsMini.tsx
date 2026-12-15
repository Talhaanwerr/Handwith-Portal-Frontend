"use client";

import { cssVars } from "@shared/styles/cssVars";
import { Pic } from "@shared/kits/compare/components/CmpArt";
import { IconPic, KidIcon } from "@shared/kits/compare/components/KidIcon";
import type { SsModule } from "@games/sort-spot/constants/game";

/** Two or three of each lesson's things, for its home card and star card. */
const MINI: Readonly<Record<SsModule, readonly string[]>> = {
  kind: ["cat", "apple"],
  type: ["juice", "banana"],
  colour: ["apple", "banana"],
  odd: ["cap", "toys"],
};

export function SsMini({ id }: { id: SsModule }) {
  return (
    <span className="cmp-mini cmp-mini--floor ssp-mini">
      {MINI[id].map((t) => (
        <span key={t} className="cmp-mini-pic" style={cssVars({ "--cmp-s": "0.8" })}>
          <Pic thing={t} />
        </span>
      ))}
    </span>
  );
}

/* ─── Library cards ───────────────────────────────────────────────────── */

/** Two boxes in the lesson's colours, a thing over each. */
function Boxes({ a, b, ta, tb }: { a: string; b: string; ta: string; tb: string }) {
  return (
    <>
      <rect x={42} y={58} width={26} height={24} rx={5} fill={a} />
      <rect x={71} y={58} width={26} height={24} rx={5} fill={b} />
      <IconPic thing={ta} x={45} y={34} size={21} />
      <IconPic thing={tb} x={74} y={34} size={21} />
    </>
  );
}

export function SortSpotKindIcon() {
  return (
    <KidIcon kid="mei" bg="#E6DCFA" floor="#C7B4EE">
      <Boxes a="#4CAF6A" b="#F0A223" ta="cat" tb="apple" />
    </KidIcon>
  );
}

export function SortSpotTypeIcon() {
  return (
    <KidIcon kid="mei" bg="#D3F0EE" floor="#9ED9D5">
      <Boxes a="#E8554E" b="#3A8EDB" ta="banana" tb="juice" />
    </KidIcon>
  );
}

export function SortSpotColourIcon() {
  return (
    <KidIcon kid="mei" bg="#FBDAD8" floor="#F2AEAA">
      <Boxes a="#E8554E" b="#F2C230" ta="apple" tb="lemon" />
    </KidIcon>
  );
}

export function SortSpotOddIcon() {
  return (
    <KidIcon kid="mei" bg="#FDEBC8" floor="#F5CF8C">
      <IconPic thing="cap" x={44} y={26} size={24} />
      <IconPic thing="gem" x={71} y={26} size={24} />
      <IconPic thing="bowl" x={44} y={56} size={24} />
      <circle cx={83} cy={68} r={14} fill="none" stroke="#E8554E" strokeWidth={3} />
      <IconPic thing="toys" x={71} y={56} size={24} />
    </KidIcon>
  );
}
