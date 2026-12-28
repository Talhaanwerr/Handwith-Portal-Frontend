"use client";

/**
 * PICTURE ART — one picture per id, for the word-matching grid.
 *
 * Every picture (`cat`, `unicorn`, `crown`, ...) is a Twemoji SVG — Twitter's
 * open-source emoji set (CC-BY 4.0, https://twemoji.twitter.com — attribution
 * required if this game is published) — served as a static file from
 * `public/games/blend-read/icons/<id>.svg`, the same "game images live under
 * public/games/<game-id>/" convention every other PlayLab game already uses.
 * Twemoji was chosen over hand-drawn art because it is professionally
 * illustrated and internally consistent across all ~70 pictures this game
 * needs — cat, cake, unicorn and crown all read as the same polished family
 * of icons, which no small set of new sketches was going to match. It is a
 * deliberate exception to reusing the portal's own pastel illustrations
 * (AnimalArt, DoorArt): mixing Twemoji's bolder outline style with the
 * portal's softer flat style in the SAME grid would look inconsistent, so
 * this game does not reuse lion/snake/whale/apple/star from those files
 * anymore even though it did in an earlier pass.
 *
 * Two exceptions still render inline:
 *   - `glue` has no Twemoji glyph, so it keeps a small hand-drawn stand-in.
 *   - `mice` reuses the single mouse-face icon three times (Twemoji has one
 *     mouse, not a crowd) so the picture still reads as plural.
 */

import { fluentSrc } from "@shared/constants/fluent3d";
import { usePaintedSrc } from "@shared/art/painted";

const ICON_BASE = "/games/blend-read/icons";

/** The Fluent 3D picture when there is one, else the old Twemoji file. */
const iconSrc = (id: string) => fluentSrc(id) ?? `${ICON_BASE}/${id}.svg`;

/**
 * Real animal PHOTOS — Jungle Spy's own (public/games/jungle-spy/animals/)
 * plus the word games' extra ones (public/games/word-photos/).
 * The word games (Word Site, Blend & Seek, Spell Bricks, First Sound) ask for
 * them with `photo`, so a child sees a real cat, not a drawing. Games where an
 * animal is a TOY (Tiny Toy Shop's teddy bear and horse) keep the picture.
 */
const SPY = "/games/jungle-spy/animals";
const WORD = "/games/word-photos";
const ANIMAL_PHOTO: Readonly<Record<string, string>> = {
  ant: `${SPY}/ant.jpg`,
  bear: `${SPY}/bear.jpg`,
  bird: `${WORD}/bird.jpg`,
  bug: `${WORD}/bug.jpg`,
  cat: `${SPY}/cat.jpg`,
  cow: `${WORD}/cow.jpg`,
  crab: `${WORD}/crab.jpg`,
  dog: `${SPY}/dog.jpg`,
  pup: `${SPY}/dog.jpg`,
  duck: `${WORD}/duck.jpg`,
  elephant: `${SPY}/elephant.jpg`,
  fish: `${SPY}/fish.jpg`,
  fox: `${WORD}/fox.jpg`,
  frog: `${SPY}/frog.jpg`,
  giraffe: `${SPY}/giraffe.jpg`,
  goat: `${WORD}/goat.jpg`,
  hen: `${WORD}/hen.jpg`,
  horse: `${SPY}/horse.jpg`,
  jellyfish: `${SPY}/jellyfish.jpg`,
  koala: `${SPY}/koala.jpg`,
  lion: `${SPY}/lion.jpg`,
  monkey: `${SPY}/monkey.jpg`,
  // one photo serves rat, mouse and mice
  mouse: `${WORD}/rat.jpg`,
  mice: `${WORD}/rat.jpg`,
  octopus: `${SPY}/octopus.jpg`,
  penguin: `${SPY}/penguin.jpg`,
  rabbit: `${SPY}/rabbit.jpg`,
  rat: `${WORD}/rat.jpg`,
  snake: `${SPY}/snake.jpg`,
  spider: `${WORD}/spider.jpg`,
  tiger: "/games/letter-tracing/objects/tiger.jpg",
  turtle: `${SPY}/turtle.jpg`,
  whale: `${SPY}/whale.jpg`,
  zebra: `${SPY}/zebra.jpg`,
};

/** The photo for an animal word, or null when there is no photo of it. */
export const animalPhoto = (id: string): string | null => ANIMAL_PHOTO[id] ?? null;

export type PictureId =
  // level 1
  | "cat"
  | "dog"
  | "sun"
  | "hat"
  | "fox"
  | "bed"
  | "cup"
  | "box"
  | "bus"
  | "hen"
  // level 2
  | "ship"
  | "frog"
  | "star"
  | "crab"
  | "plum"
  | "drum"
  | "flag"
  | "shell"
  | "nest"
  | "clam"
  // level 3
  | "cake"
  | "house"
  | "spoon"
  | "juice"
  | "mice"
  | "toes"
  | "bowl"
  | "blue"
  | "train"
  | "mouse"
  // level 4
  | "clock"
  | "thumb"
  | "cheese"
  | "queen"
  | "whale"
  | "brush"
  | "chair"
  | "crown"
  | "teeth"
  | "shoe"
  // level 5
  | "lion"
  | "snake"
  | "toys"
  | "cloud"
  | "meat"
  | "bike"
  | "cube"
  | "chef"
  | "tie"
  | "unicorn"
  // distractor pool
  | "ball"
  | "horse"
  | "bone"
  | "acorn"
  | "ruler"
  | "telephone"
  | "medal"
  | "cupcake"
  | "paper"
  | "mountain"
  | "dolphin"
  | "girl"
  | "apple"
  | "bear"
  | "family"
  | "bird"
  | "glue"
  | "trophy"
  | "spider"
  | "planet";

/** Every id EXCEPT the two special-cased below is a plain Twemoji file. */
function IconImg({ id }: { id: PictureId }) {
  // a game in the painted look shows the painted picture when there is one
  const painted = usePaintedSrc(id);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={painted ?? iconSrc(id)}
      alt=""
      className="br-pic-img"
      draggable={false}
      aria-hidden="true"
    />
  );
}

/** No Twemoji glyph exists for "glue" — a small hand-drawn stand-in. */
function GlueArt() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="50" cy="90" rx="20" ry="4" fill="#1A1A2E" opacity="0.13" />
      <rect
        x="32"
        y="30"
        width="36"
        height="56"
        rx="6"
        fill="#5FAF3A"
        stroke="#3D8A28"
        strokeWidth="2.2"
      />
      <rect x="38" y="16" width="24" height="18" rx="3" fill="#3D8A28" />
      <rect
        x="42"
        y="8"
        width="16"
        height="10"
        rx="2"
        fill="#E8E8E8"
        stroke="#C9C2D6"
        strokeWidth="1.4"
      />
      <rect x="36" y="40" width="28" height="34" rx="3" fill="#FFFFFF" opacity="0.9" />
      <text x="50" y="60" textAnchor="middle" fontSize="13" fontWeight="900" fill="#3D8A28">
        glue
      </text>
    </svg>
  );
}

/** Twemoji has one mouse face, not a crowd — three of it, for the plural. */
function MiceArt() {
  return (
    <div className="br-pic-group" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={iconSrc("mice")} alt="" className="br-pic-group-item" draggable={false} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={iconSrc("mice")} alt="" className="br-pic-group-item" draggable={false} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={iconSrc("mice")} alt="" className="br-pic-group-item" draggable={false} />
    </div>
  );
}

/** The picture for one card. `photo`: a real photo for animals that have one. */
export function Picture({ id, photo = false }: { id: PictureId; photo?: boolean }) {
  const src = photo ? animalPhoto(id) : null;
  if (src)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        className="br-pic-img br-pic-photo"
        draggable={false}
        aria-hidden="true"
      />
    );
  if (id === "glue") return <GlueArt />;
  if (id === "mice") return <MiceArt />;
  return <IconImg id={id} />;
}
