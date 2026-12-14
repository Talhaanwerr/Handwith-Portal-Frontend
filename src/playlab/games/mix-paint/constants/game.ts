/**
 * MIX & PAINT — where new colours come from. Two paint pots and a wooden
 * palette stand by the easel. The child dips the brush in one paint and dabs
 * it on the palette, then the other, then swirls the two together — and a new
 * colour appears ("Red and yellow make orange!"). Then the brush paints with
 * it: the animal waits with its other parts already painted, and only the
 * empty ones are for the new colour.
 *
 * Four lessons (modules), one mix each, three animals each:
 *   • orange — red and yellow;
 *   • green  — blue and yellow;
 *   • purple — red and blue;
 *   • pink   — red and white.
 */

import { PAINT_COLORS, type PaintColorId } from "@shared/art/paintColors";
import type { GameVoice, ModuleInfo } from "@shared/kits/ng/constants/kit";
import { PICTURES, type PicId } from "@shared/kits/paint-studio/constants/pictures";

export type MxModule = "orange" | "green" | "purple" | "pink";
/** A paint that goes on the palette to be mixed. */
export type Source = "red" | "yellow" | "blue" | "white";

export const TITLE = "Mix & Paint";
export const STORE_KEY = "mix-paint-progress";
export const ROUND_TOTAL = 3;

export const MODULES: readonly ModuleInfo<MxModule>[] = [
  {
    id: "orange",
    name: "Make Orange",
    tag: "Mix red and yellow to make orange, then paint with it",
    accent: "#F28C28",
    edge: "#B8651A",
    clip: "mx-mode-orange",
  },
  {
    id: "green",
    name: "Make Green",
    tag: "Mix blue and yellow to make green, then paint with it",
    accent: "#3BAA5C",
    edge: "#267A40",
    clip: "mx-mode-green",
  },
  {
    id: "purple",
    name: "Make Purple",
    tag: "Mix red and blue to make purple, then paint with it",
    accent: "#8A5CD6",
    edge: "#6140A0",
    clip: "mx-mode-purple",
  },
  {
    id: "pink",
    name: "Make Pink",
    tag: "Mix red and white to make pink, then paint with it",
    accent: "#E8609C",
    edge: "#B03F72",
    clip: "mx-mode-pink",
  },
];

/** The paints on the palette, as the pots and the blobs show them. */
export const SOURCE_FILL: Readonly<Record<Source, string>> = {
  red: PAINT_COLORS.red.fill,
  yellow: PAINT_COLORS.yellow.fill,
  blue: PAINT_COLORS.blue.fill,
  white: "#ffffff",
};

export interface Mix {
  a: Source;
  b: Source;
  make: PaintColorId;
  /** "Let's make orange! Put red and yellow on the palette." */
  intro: string;
  /** "Red and yellow make orange!" */
  made: string;
}

export const MIXES: Readonly<Record<MxModule, Mix>> = {
  orange: { a: "red", b: "yellow", make: "orange", intro: "mx-mix-orange", made: "mx-made-orange" },
  green: { a: "blue", b: "yellow", make: "green", intro: "mx-mix-green", made: "mx-made-green" },
  purple: { a: "red", b: "blue", make: "purple", intro: "mx-mix-purple", made: "mx-made-purple" },
  pink: { a: "red", b: "white", make: "pink", intro: "mx-mix-pink", made: "mx-made-pink" },
};

/** One round: an animal, and its parts that wait for the new colour (the
 *  rest come already painted in their own colours). */
export interface MixPicture {
  pic: PicId;
  parts: readonly string[];
}

export const ROUNDS: Readonly<Record<MxModule, readonly MixPicture[]>> = {
  orange: [
    { pic: "fish", parts: ["tail"] },
    { pic: "turtle", parts: ["shell"] },
    { pic: "lion", parts: ["mane"] },
  ],
  green: [
    { pic: "frog", parts: ["legs", "body"] },
    { pic: "turtle", parts: ["legs", "head"] },
    { pic: "duck", parts: ["wing"] },
  ],
  purple: [
    { pic: "butterfly", parts: ["wing-bl", "wing-br"] },
    { pic: "owl", parts: ["wings"] },
    { pic: "whale", parts: ["fin"] },
  ],
  pink: [
    { pic: "butterfly", parts: ["wing-tl", "wing-tr"] },
    { pic: "owl", parts: ["belly"] },
    { pic: "lion", parts: ["muzzle"] },
  ],
};

/** How far the finger swirls (palette units, about two turns) to mix. */
export const SWIRL_LEN = 640;

/** The lines said along the way. */
export const SAY = {
  dab: "mx-dab",
  other: "mx-other",
  swirl: "mx-swirl",
  paintNow: "mx-paint-now",
  /** Brush Painter's line ("Dip your brush in a paint first!"). */
  dipFirst: "bp-dip-first",
  mixFirst: "mx-mix-first",
  dipAgain: "mx-dip-again",
} as const;

export const VOICE: GameVoice = { welcome: "mx-welcome", done: "mx-done" };

/** Every round names real parts of its animal, and none of the new colour's
 *  parts is the whole animal (there must be something already painted). */
export function checkRounds(): string[] {
  const out: string[] = [];
  for (const [m, rounds] of Object.entries(ROUNDS)) {
    if (rounds.length !== ROUND_TOTAL) out.push(`${m}: ${rounds.length} rounds`);
    for (const r of rounds) {
      const ids = PICTURES[r.pic].parts.map((p) => p.id);
      for (const id of r.parts) if (!ids.includes(id)) out.push(`${m}/${r.pic}: no part ${id}`);
      if (r.parts.length >= ids.length) out.push(`${m}/${r.pic}: nothing left painted`);
    }
  }
  return out;
}
