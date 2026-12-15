"use client";

import { IconFrame } from "@shared/kits/paint-studio/components/IconFrame";
import { PICTURES, type PicId } from "@shared/kits/paint-studio/constants/pictures";
import type { PaintId } from "@shared/kits/paint-studio/constants/paints";
import { PaintPicture } from "@shared/kits/paint-studio/components/PaintPicture";
import { PaintBrushArt, type BrushPaint } from "@shared/kits/paint-studio/components/PaintBrush";
import { PAINT_COLORS } from "@shared/art/paintColors";
import type { BpModule } from "@games/brush-painter/constants/game";

/** Each lesson's card: an animal half painted, the brush lying across it. */
const MINIS: Readonly<
  Record<BpModule, { pic: PicId; paint: Record<string, PaintId>; brush: BrushPaint; bg: string }>
> = {
  dip: {
    pic: "fish",
    paint: { tail: "orange", fins: "red" },
    brush: PAINT_COLORS.yellow.fill,
    bg: "#fff1e0",
  },
  match: {
    pic: "frog",
    paint: { legs: "green", eyes: "yellow" },
    brush: PAINT_COLORS.green.fill,
    bg: "#e8f4ff",
  },
  rainbow: {
    pic: "whale",
    paint: { tail: "rainbow", fin: "rainbow", spout: "rainbow" },
    brush: "rainbow",
    bg: "#ffe9f5",
  },
  sparkle: {
    pic: "owl",
    paint: { wings: "glitter", eyes: "orange", beak: "red" },
    brush: PAINT_COLORS.purple.fill,
    bg: "#ece9ff",
  },
};

export function BpMini({ id }: { id: BpModule }) {
  const m = MINIS[id];
  return (
    <span className={`ps-mini bp-mini bp-mini--${id}`}>
      <PaintPicture pic={PICTURES[m.pic]} paint={m.paint} className="ps-mini-pic" />
      <span className="bp-mini-brush" aria-hidden="true">
        <PaintBrushArt paint={m.brush} />
      </span>
    </span>
  );
}

/** The Library card of each lesson (inline-styled: no playlab.css there). */
function BpIcon({ id }: { id: BpModule }) {
  const m = MINIS[id];
  return (
    <IconFrame bg={m.bg}>
      <PaintPicture pic={PICTURES[m.pic]} paint={m.paint} />
      <div
        style={{
          position: "absolute",
          right: "2%",
          top: "6%",
          width: "22%",
          height: "66%",
          transform: "rotate(32deg)",
          transformOrigin: "50% 97%",
        }}
      >
        <PaintBrushArt paint={m.brush} />
      </div>
    </IconFrame>
  );
}
export const BrushPainterDipIcon = () => <BpIcon id="dip" />;
export const BrushPainterMatchIcon = () => <BpIcon id="match" />;
export const BrushPainterRainbowIcon = () => <BpIcon id="rainbow" />;
export const BrushPainterSparkleIcon = () => <BpIcon id="sparkle" />;
