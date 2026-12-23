"use client";

import { memo } from "react";
import { wordSrc, type Word } from "@shared/art/rhyme/words";
import { animalPhoto } from "@shared/art/PictureArt";
import { usePaintedSrc } from "@shared/art/painted";

/** Animals shown as the portal's real photos. Not mouse: its photo is the
 *  rat's, and both words are in the rhyme games. */
const photoOf = (w: Word) => (w === "mouse" ? null : animalPhoto(w));

/** One rhyme word's picture, filling its box: a real photo for an animal,
 *  else the painted picture the toddler games use, else Fluent 3D for the
 *  few words not painted yet. Shared by the rhyme games. */
export const RhymePic = memo(function RhymePic({ word }: { word: Word }) {
  const photo = photoOf(word);
  const painted = usePaintedSrc(word);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo ?? painted ?? wordSrc(word)}
      alt=""
      className={`ryn-pic-img ${photo ? "ryn-pic-img--photo" : ""}`}
      draggable={false}
      aria-hidden="true"
    />
  );
});
