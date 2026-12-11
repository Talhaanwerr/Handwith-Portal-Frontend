"use client";

import { IconFrame } from "@shared/kits/paint-studio/components/IconFrame";
import { PICTURES } from "@shared/kits/paint-studio/constants/pictures";
import type { PaintId } from "@shared/kits/paint-studio/constants/paints";
import { PaintPicture } from "@shared/kits/paint-studio/components/PaintPicture";
import type { MfModule } from "@games/magic-fill/constants/game";

/** Each lesson's card: its first animal, half painted the lesson's way. */
const MINIS: Readonly<
  Record<MfModule, { pic: keyof typeof PICTURES; paint: Record<string, PaintId> }>
> = {
  splash: { pic: "fish", paint: { tail: "orange", body: "yellow", stripe: "blue" } },
  patterns: {
    pic: "butterfly",
    paint: { "wing-tl": "stars", "wing-tr": "hearts", "wing-bl": "glitter", body: "rainbow" },
  },
  alive: { pic: "frog", paint: { legs: "green", body: "green", eyes: "yellow" } },
};

export function MfMini({ id }: { id: MfModule }) {
  const m = MINIS[id];
  return (
    <span className={`ps-mini ps-mini--${id}`}>
      <PaintPicture pic={PICTURES[m.pic]} paint={m.paint} className="ps-mini-pic" />
    </span>
  );
}

/** The Library card of each lesson (inline-styled: no playlab.css there). */
function MfIcon({ id }: { id: MfModule }) {
  const m = MINIS[id];
  return (
    <IconFrame bg="#fff4e2">
      <PaintPicture pic={PICTURES[m.pic]} paint={m.paint} />
    </IconFrame>
  );
}
export const MagicFillSplashIcon = () => <MfIcon id="splash" />;
export const MagicFillPatternsIcon = () => <MfIcon id="patterns" />;
export const MagicFillAliveIcon = () => <MfIcon id="alive" />;
