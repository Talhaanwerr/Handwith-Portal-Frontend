"use client";

import { memo } from "react";
import { animalPhoto } from "@shared/art/PictureArt";
import { PAINTED_BASE as ART } from "@shared/art/painted";

// the painted pictures and their switch live in @shared/art/painted
export { paintedSrc, PaintedArt, usePainted } from "@shared/art/painted";

/**
 * TOT ART — the painted look of the six toddler series (Feed Me, Big and
 * Small, Goes Together, Peek-a-Boo, Make It, Our World): painted scenes and
 * painted pictures in Count & Match's style, under the `tot-wood` skin.
 * Animals are not here on purpose: they keep their photos and 3D pictures.
 */

/** An animal's real photo cropped square round the animal, so a lion lying
 *  down or a small dog fills its card (the portal's own photos are wide, with
 *  the animal small in the middle). Same photos, in `toddler/photos`. */
export const totPhoto = (thing: string): string | null => {
  const photo = animalPhoto(thing);
  if (!photo) return null;
  const name = photo.slice(photo.lastIndexOf("/") + 1, -".jpg".length);
  return `${ART}photos/${name}.webp`;
};

export type TotSceneId =
  | "barn"
  | "park"
  | "kitchen"
  | "living"
  | "garden"
  | "party"
  | "night"
  | "camp"
  | "station"
  | "garage"
  | "hall"
  | "street"
  | "sky"
  | "space"
  | "site"
  | "harbour"
  | "artroom"
  | "dubai";

const FILE: Record<TotSceneId, string> = {
  barn: "farm",
  park: "park",
  kitchen: "kitchen",
  living: "living",
  garden: "garden",
  party: "party",
  night: "night",
  camp: "camp",
  station: "station",
  garage: "garage",
  hall: "hall",
  street: "street",
  sky: "sky",
  space: "space",
  site: "site",
  harbour: "harbour",
  artroom: "artroom",
  dubai: "dubai",
};

/** A painted scene, full-bleed: a tall one on a phone held upright. */
export const TotWorld = memo(function TotWorld({ scene }: { scene: TotSceneId }) {
  const f = FILE[scene];
  return (
    <div className="tw-world" aria-hidden="true">
      <picture>
        <source media="(orientation: portrait)" srcSet={`${ART}bg-${f}-tall.webp`} />
        <img src={`${ART}bg-${f}.webp`} alt="" draggable={false} />
      </picture>
    </div>
  );
});
