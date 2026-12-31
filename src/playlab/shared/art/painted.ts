"use client";

import { createContext, useContext } from "react";
import { fluentSrc } from "@shared/constants/fluent3d";

/**
 * PAINTED ART — the painted pictures in Count & Match's style, and the switch
 * that turns them on. GamePlayer turns it on for every game but the few that
 * keep their own look (UNPAINTED_GAMES); the shared picture components
 * (Picture, WordPicture, VocabArt…) then show a thing's painted picture when
 * it has one and their own picture when it does not.
 */

export const PAINTED_BASE = "/games/toddler/";

/** Every thing with a painted picture, by the same names as the 3D set. */
const PAINTED = new Set([
  "apple",
  "apple-green",
  "ball",
  "balloon",
  "banana",
  "bed",
  "bell",
  "bike",
  "bin",
  "boat",
  "bone",
  "book",
  "bowl",
  "box",
  "bug",
  "bus",
  "butterfly",
  "cake",
  "can",
  "cap",
  "car",
  "chair",
  "cheese",
  "clock",
  "cloud",
  "cob",
  "crab",
  "crown",
  "cup",
  "cupcake",
  "doll",
  "door",
  "drum",
  "egg",
  "engine",
  "eye",
  "fan",
  "fish",
  "flag",
  "flower",
  "grapes",
  "hand",
  "hat",
  "heart",
  "house",
  "jacket",
  "jam",
  "jar",
  "jelly",
  "juice",
  "kettle",
  "key",
  "kid",
  "kite",
  "lamp",
  "leaf",
  "leg",
  "lemon",
  "log",
  "map",
  "meat",
  "milk",
  "moon",
  "mountain",
  "mug",
  "nest",
  "net",
  "nose",
  "nut",
  "ocean",
  "octopus",
  "orange",
  "pan",
  "pen",
  "pencil",
  "pin",
  "pineapple",
  "pizza",
  "pot",
  "rain",
  "robot",
  "rocket",
  "shirt",
  "shoe",
  "soup",
  "spoon",
  "star",
  "sun",
  "ten",
  "thumb",
  "tie",
  "toes",
  "toys",
  "train",
  "tree",
  "umbrella",
  "van",
  "vest",
  "wind",
  "zucchini",
]);

/**
 * REAL PHOTOS — the pictures in `public/games/photos/` (cut-outs, transparent
 * round the thing). Wherever a food has one it is shown instead of any drawing
 * of it, in every game: the painted look or not. To swap in another food, drop
 * `<name>.webp` in that folder and add the name here.
 */
export const PHOTO_BASE = "/games/photos/";
const FOOD_PHOTO = new Set([
  "apple",
  "apple-green",
  "banana",
  "cob",
  "icecream",
  "juice",
  "lemon",
  "milk",
  "milk-bowl",
  "orange",
  "pineapple",
  "soup",
]);

/** A food's real photo, or undefined when there is none yet. */
export const foodPhoto = (thing: string): string | undefined =>
  FOOD_PHOTO.has(thing) ? `${PHOTO_BASE}${thing}.webp` : undefined;

/** A food's photo, else a thing's painted picture, else undefined. */
export const paintedSrc = (thing: string): string | undefined =>
  foodPhoto(thing) ?? (PAINTED.has(thing) ? `${PAINTED_BASE}${thing}.webp` : undefined);

/** Games that keep their own pictures and scenes (the user's choice, Dec 22):
 *  the sea games, the pirate games and Dino Dig, and — back on their earlier
 *  look — the plane games, the brick games and Shape Scenes. Keyed by
 *  GamePlayer's base game id. */
export const UNPAINTED_GAMES: ReadonlySet<string> = new Set([
  "feed-the-shark",
  "ocean-abc",
  "ocean-hunt",
  "feed-the-fish",
  "pirate-match",
  "whats-inside",
  "dino-dig",
  "plane-trip",
  "plane-seats",
  "plane-snacks",
  "brick-lab",
  "brick-build-steps",
  "brick-pattern-wall",
  "brick-spell-words",
  "brick-count-sort",
  "brick-first-sound",
  "brick-abc-tower",
  "brick-plus-tower",
  "shape-match",
]);

/** True inside a game that wears the painted look. */
const PaintedCtx = createContext(false);
export const PaintedArt = PaintedCtx.Provider;
export const usePainted = () => useContext(PaintedCtx);

/** A food's photo in every game; any other thing's painted picture when the
 *  game wears the painted look and the thing has one; else undefined (the
 *  caller keeps its own picture). */
export const usePaintedSrc = (thing: string): string | undefined => {
  const on = usePainted();
  return on ? paintedSrc(thing) : foodPhoto(thing);
};

/** A thing's photo or painted picture, else its Fluent 3D one — for pictures
 *  in games that always wear the painted look (the switch is not read here). */
export const artSrc = (thing: string): string | null => paintedSrc(thing) ?? fluentSrc(thing);
