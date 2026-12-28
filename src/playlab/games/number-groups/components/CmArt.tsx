"use client";

import { memo } from "react";
import type { Thing } from "@shared/art/numbers/matchRounds";
import type { Fruit } from "@games/number-groups/constants/rounds";

/**
 * Count & Match's pictures — painted art, one small WebP each, in
 * `public/games/number-groups/` (the pieces have transparent backgrounds).
 * Every picture is decorative: the button or card around it carries the
 * words a screen reader needs.
 */
export const ART = "/games/number-groups/";

function Pic({ name, className = "" }: { name: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small static game art, sized by CSS
    <img src={`${ART}${name}.webp`} alt="" draggable={false} className={`cm-pic ${className}`} />
  );
}

export const FruitPic = memo(function FruitPic({ fruit }: { fruit: Fruit }) {
  return <Pic name={fruit} className={`cm-pic--${fruit}`} />;
});

export const ThingPic = memo(function ThingPic({ thing }: { thing: Thing }) {
  return <Pic name={thing} />;
});

export const PlatePic = memo(function PlatePic() {
  return <Pic name="plate" className="cm-pic--plate" />;
});

export const GiftPic = memo(function GiftPic() {
  return <Pic name="gift" className="cm-pic--gift" />;
});

export const SunPic = memo(function SunPic() {
  return <Pic name="sun" className="cm-sun" />;
});

export const TablePic = memo(function TablePic() {
  return <Pic name="table" className="cm-table" />;
});

/** Mei, standing in the prompt card. */
export const MeiPortrait = memo(function MeiPortrait() {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small static game art
    <img src="/games/asset/kids/mei.webp" alt="" draggable={false} />
  );
});
