"use client";

import { memo, type ReactNode } from "react";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { animalPhoto } from "@shared/art/PictureArt";
import { fluentSrc } from "@shared/constants/fluent3d";
import { usePaintedSrc } from "@shared/art/painted";

/**
 * THE STUDIO — the toddler series' painted party stage: red curtains,
 * balloons and bunting. All still — nothing behind the letters moves.
 * Memoised: no question can change it.
 */
export const ShowStage = memo(function ShowStage() {
  return <TotWorld scene="party" />;
});

/**
 * The lit sign: a deep-blue screen in a gold frame studded with bulbs — the
 * show's one signature prop. Anything can go on the screen: the title on the
 * splash, the picture during a question.
 */
export function LitSign({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`pgs-sign ${className}`}>
      <span className="pgs-sign-bulbs" aria-hidden="true" />
      <div className="pgs-sign-screen">{children}</div>
    </div>
  );
}

/**
 * The picture for a word: a real photo for an animal (Jungle Spy's and the
 * word games'), otherwise the portal's Fluent 3D picture.
 */
export function ShowPicture({ word }: { word: string }) {
  const painted = usePaintedSrc(word);
  const src = animalPhoto(word) ?? painted ?? fluentSrc(word);
  if (!src) return null;
  const photo = animalPhoto(word) !== null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      className={`pgs-pic ${photo ? "pgs-pic--photo" : ""}`}
      draggable={false}
      aria-hidden="true"
    />
  );
}
