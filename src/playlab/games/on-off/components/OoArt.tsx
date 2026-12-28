"use client";

import { memo } from "react";
import { cssVars } from "@shared/styles/cssVars";
import { Picture } from "@shared/art/PictureArt";
import { Rug } from "@shared/worlds/SceneDecor";
import { PerchTreeArt } from "@shared/art/SesameArt";
import { TableAndChair } from "@shared/art/counting/CountingArt";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import type { BackdropId, Box, SurfaceId } from "@games/on-off/constants/scenes";

/**
 * On & Off draws NOTHING of its own: every world and every piece of
 * furniture is shared art, imported as is.
 *
 *   worlds    the toddler series' painted rooms: the park for the tree,
 *             the living room for every indoor world (room, playroom,
 *             dining) — its wooden floor is low and deep, so furniture
 *             stands on it at every size
 *   surfaces  bed, box, chair — Twemoji via Picture; tree — Street Pals'
 *             PerchTreeArt; table — Numbers 1 – 5's TableAndChair; rug —
 *             Rainbow Shapes' Rug
 */
export const Backdrop = memo(function Backdrop({ id }: { id: BackdropId }) {
  return <TotWorld scene={id === "park" ? "park" : "living"} />;
});

/** One surface drawing, filling its box. */
export const SurfaceArt = memo(function SurfaceArt({ id }: { id: SurfaceId }) {
  switch (id) {
    case "tree":
      return <PerchTreeArt />;
    case "table":
      return <TableAndChair />;
    case "rug":
      return <Rug />;
    default:
      return <Picture id={id} />;
  }
});

/**
 * A box's landscape and portrait placement as CSS custom properties, read by
 * `.oo-at` (on-off.css), which turns them into left/top/width/height in u.
 */
export function boxVars(land: Box, port: Box) {
  return cssVars({
    "--oo-lx": land.x,
    "--oo-ly": land.y,
    "--oo-lw": land.w,
    "--oo-lh": land.h,
    "--oo-px": port.x,
    "--oo-py": port.y,
    "--oo-pw": port.w,
    "--oo-ph": port.h,
  });
}
