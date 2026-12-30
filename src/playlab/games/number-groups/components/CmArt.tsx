"use client";

import { memo } from "react";
import type { Thing } from "@shared/art/numbers/matchRounds";
import { PHOTO_BASE } from "@shared/art/painted";
import type { Fruit } from "@games/number-groups/constants/rounds";

/**
 * Count & Match's pictures — painted art, one small WebP each, in
 * `public/games/number-groups/` (the pieces have transparent backgrounds);
 * the fruit are the photos every game shares.
 * Every picture is decorative: the button or card around it carries the
 * words a screen reader needs.
 */
export const ART = "/games/number-groups/";

function Pic({
  name,
  base = ART,
  className = "",
}: {
  name: string;
  base?: string;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small static game art, sized by CSS
    <img src={`${base}${name}.webp`} alt="" draggable={false} className={`cm-pic ${className}`} />
  );
}

export const FruitPic = memo(function FruitPic({ fruit }: { fruit: Fruit }) {
  return <Pic base={PHOTO_BASE} name={fruit} className={`cm-pic--${fruit}`} />;
});

export const ThingPic = memo(function ThingPic({ thing }: { thing: Thing }) {
  return <Pic name={thing} />;
});

export const PlatePic = memo(function PlatePic() {
  return <Pic name="plate" className="cm-pic--plate" />;
});

export const SunPic = memo(function SunPic() {
  return <Pic name="sun" className="cm-sun" />;
});

export const TablePic = memo(function TablePic() {
  return <Pic name="table" className="cm-table" />;
});
