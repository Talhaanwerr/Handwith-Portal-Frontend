"use client";

import {
  TotWorld,
  totPhoto,
  paintedSrc,
  type TotSceneId,
} from "@shared/kits/tot-kit/components/TotArt";
import type { Scene, Theme } from "@shared/art/counting-numbers/levels";

/**
 * NUMBERS 1 – 5's pictures: the portal's painted things and scenes, and the
 * real animal photos. (The doors are still drawn: they are a whole station.)
 */

/** One thing to count. */
export function CnThing({ theme }: { theme: Theme }) {
  const photo = theme === "ant" ? null : totPhoto(theme);
  const src = photo ?? paintedSrc(theme === "ant" ? "bug" : theme);
  if (!src) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      className={`cn-thing-pic ${photo ? "cn-thing-pic--photo" : ""}`}
      draggable={false}
      aria-hidden="true"
    />
  );
}

const SCENES: Record<Scene | "final", TotSceneId> = {
  field: "garden",
  park: "park",
  hall: "hall",
  classroom: "artroom",
  board: "living",
  panel: "sky",
  final: "party",
};

/** The painted scene behind a level. */
export function CnWorld({ scene }: { scene: Scene | "final" }) {
  return <TotWorld scene={SCENES[scene]} />;
}
