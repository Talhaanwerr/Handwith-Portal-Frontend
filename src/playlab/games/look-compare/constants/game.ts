/**
 * LOOK & COMPARE — opposites and comparisons for three-to-five-year-olds,
 * with Zara as the guide. Three lessons (modules), six pages each: first a
 * WATCH page that shows the lesson's two words, then five questions, every
 * one the same move — tap the right thing.
 *
 *   • large — Large & Small: the same thing at two, three or four sizes (and
 *             in different colours, so colour is not the clue): tap the large
 *             one, the largest, the smallest.
 *   • same  — Same & Different: a picture on top and four below; tap the one
 *             that is just the same. Some are other things, some are the same
 *             thing in another colour.
 *   • long  — Long & Short: pencils, trains, caterpillars and ribbons lying
 *             one under another, left ends level; tap the long one, the
 *             longest, the shortest.
 *
 * Every page is data here; `checkRounds()` proves each has exactly one right
 * answer and that the answer moves from page to page.
 */

import { fluentSrc } from "@shared/constants/fluent3d";
import { distinct, type GameVoice, type ModuleInfo } from "@shared/kits/ng/constants/kit";
import type { LongKind } from "@shared/kits/compare/components/CmpArt";

export type LcModule = "large" | "same" | "long";

export const TITLE = "Look & Compare";
export const STORE_KEY = "look-compare-progress";
/** The watch page and five questions. */
export const ROUND_TOTAL = 6;

export const VOICE: GameVoice = { welcome: "lkc-welcome", done: "lkc-done" };

export const MODULES: readonly ModuleInfo<LcModule>[] = [
  {
    id: "large",
    name: "Large & Small",
    tag: "Find the large one, the largest and the smallest",
    accent: "#3A8EDB",
    edge: "#1F5C9C",
    clip: "lkc-mode-large",
  },
  {
    id: "same",
    name: "Same & Different",
    tag: "Find the one that looks just the same",
    accent: "#4CAF6A",
    edge: "#2E7D46",
    clip: "lkc-mode-same",
  },
  {
    id: "long",
    name: "Long & Short",
    tag: "Find the long one, the longest and the shortest",
    accent: "#F0A223",
    edge: "#BE7A0C",
    clip: "lkc-mode-long",
  },
];

/** Each lesson's room (a `LessonWorld` scene). */
export const SCENE: Readonly<Record<LcModule, "living" | "park" | "bedroom">> = {
  large: "living",
  same: "park",
  long: "bedroom",
};

/* ─── The lines (see NEW-CLIPS.json) ──────────────────────────────────── */

export const WATCH: Readonly<Record<LcModule, string>> = {
  large: "lkc-watch-large",
  same: "lkc-watch-same",
  long: "lkc-watch-long",
};

/** The words: shown on the watch pages, said after a right tap. */
export const WORD = {
  large: "lkc-large",
  small: "lkc-small",
  largest: "lkc-largest",
  smallest: "lkc-smallest",
  same: "lkc-same",
  different: "lkc-different",
  long: "lkc-long",
  short: "lkc-short",
  longest: "lkc-longest",
  shortest: "lkc-shortest",
} as const;

export type SizeAsk = "large" | "largest" | "smallest";
export type LongAsk = "long" | "short" | "longest" | "shortest";

export const ASK = {
  large: "lkc-ask-large",
  largest: "lkc-ask-largest",
  smallest: "lkc-ask-smallest",
  same: "lkc-ask-same",
  long: "lkc-ask-long",
  short: "lkc-ask-short",
  longest: "lkc-ask-longest",
  shortest: "lkc-ask-shortest",
} as const;

/* ─── Large & Small ───────────────────────────────────────────────────── */

export interface SizePage {
  ask: SizeAsk;
  thing: string;
  /** Each card's size (1 = fills its card). */
  sizes: readonly number[];
  /** Each card's colour turn (hue-rotate degrees); none = all as drawn. */
  hues?: readonly number[];
}

/** The watch page: a teddy, large then small. */
export const SIZE_WATCH = { thing: "toys", sizes: [1, 0.5] } as const;

export const SIZE_PAGES: readonly SizePage[] = [
  { ask: "large", thing: "duck", sizes: [0.55, 1] },
  { ask: "largest", thing: "heart", sizes: [1, 0.45, 0.7], hues: [0, 130, 230] },
  { ask: "smallest", thing: "shirt", sizes: [0.72, 0.45, 1], hues: [0, 170, 280] },
  { ask: "largest", thing: "umbrella", sizes: [0.62, 0.45, 0.8, 1], hues: [0, 120, 200, 300] },
  { ask: "smallest", thing: "star", sizes: [0.8, 1, 0.45, 0.62], hues: [0, 90, 180, 270] },
];

export const sizeAnswer = (pg: SizePage): number => {
  const want = pg.ask === "smallest" ? Math.min(...pg.sizes) : Math.max(...pg.sizes);
  return pg.sizes.indexOf(want);
};

/* ─── Same & Different ────────────────────────────────────────────────── */

/** A picture, maybe in another colour. */
export interface Look {
  thing: string;
  hue?: number;
}

export interface SamePage {
  target: Look;
  choices: readonly Look[];
}

/** The watch page: two owls just alike, then a cake and a ball. */
export const SAME_WATCH = {
  same: ["owl", "owl"],
  different: ["cake", "ball"],
} as const;

export const SAME_PAGES: readonly SamePage[] = [
  {
    target: { thing: "fish" },
    choices: [
      { thing: "fish", hue: 120 },
      { thing: "fish" },
      { thing: "fish", hue: 220 },
      { thing: "fish", hue: 300 },
    ],
  },
  {
    target: { thing: "shirt" },
    choices: [{ thing: "hat" }, { thing: "jacket" }, { thing: "cap" }, { thing: "shirt" }],
  },
  {
    target: { thing: "pizza" },
    choices: [{ thing: "pizza" }, { thing: "cake" }, { thing: "cheese" }, { thing: "apple" }],
  },
  {
    target: { thing: "dog" },
    choices: [{ thing: "fox" }, { thing: "cat" }, { thing: "dog" }, { thing: "panda" }],
  },
  {
    target: { thing: "flower" },
    choices: [
      { thing: "flower", hue: 100 },
      { thing: "flower" },
      { thing: "flower", hue: 220 },
      { thing: "flower", hue: 300 },
    ],
  },
];

const sameLook = (a: Look, b: Look) => a.thing === b.thing && (a.hue ?? 0) === (b.hue ?? 0);
export const sameAnswer = (pg: SamePage): number =>
  pg.choices.findIndex((c) => sameLook(c, pg.target));

/* ─── Long & Short ────────────────────────────────────────────────────── */

export interface LongPage {
  ask: LongAsk;
  kind: LongKind;
  /** Each thing's length, in units. */
  lens: readonly number[];
  colors: readonly string[];
}

/** The watch page: two pencils, long then short. */
export const LONG_WATCH = { kind: "pencil", lens: [4, 2], colors: ["#3A8EDB", "#E8554E"] } as const;

export const LONG_PAGES: readonly LongPage[] = [
  { ask: "long", kind: "pencil", lens: [2, 4], colors: ["#F0A223", "#4CAF6A"] },
  { ask: "short", kind: "train", lens: [2, 4], colors: ["#3A8EDB", "#8A63D2"] },
  {
    ask: "longest",
    kind: "caterpillar",
    lens: [3, 5, 2],
    colors: ["#4CAF6A", "#2FA3A0", "#7FBF3F"],
  },
  { ask: "shortest", kind: "ribbon", lens: [4, 5, 2], colors: ["#E24FB0", "#8A63D2", "#E8554E"] },
  { ask: "longest", kind: "pencil", lens: [5, 3, 4], colors: ["#E8554E", "#3A8EDB", "#F0A223"] },
];

export const longAnswer = (pg: LongPage): number => {
  const short = pg.ask === "short" || pg.ask === "shortest";
  return pg.lens.indexOf(short ? Math.min(...pg.lens) : Math.max(...pg.lens));
};

/** The longest thing a page lays down (its unit is sized to fit it). */
export const LONGEST = 5;

/* ─── Self-check ──────────────────────────────────────────────────────── */

export function checkRounds(has: (clip: string) => boolean = () => true): string[] {
  const problems: string[] = [];
  const need = (ok: boolean, msg: string) => {
    if (!ok) problems.push(msg);
  };
  const clips = [
    VOICE.welcome,
    VOICE.done,
    ...MODULES.map((m) => m.clip),
    ...Object.values(WATCH),
    ...Object.values(WORD),
    ...Object.values(ASK),
  ];
  for (const c of clips) need(has(c), `no clip ${c}`);
  need(SIZE_PAGES.length + 1 === ROUND_TOTAL, "Large & Small: wrong page count");
  need(SAME_PAGES.length + 1 === ROUND_TOTAL, "Same & Different: wrong page count");
  need(LONG_PAGES.length + 1 === ROUND_TOTAL, "Long & Short: wrong page count");

  let last = -1;
  SIZE_PAGES.forEach((pg, k) => {
    need(!!fluentSrc(pg.thing), `size ${k}: no picture ${pg.thing}`);
    need(distinct(pg.sizes.map(String)), `size ${k}: two the same size`);
    need(Math.min(...pg.sizes) >= 0.42, `size ${k}: too small to tap`);
    need(!pg.hues || pg.hues.length === pg.sizes.length, `size ${k}: hues do not match`);
    const a = sizeAnswer(pg);
    need(a !== last, `size ${k}: the answer did not move`);
    last = a;
  });
  last = -1;
  SAME_PAGES.forEach((pg, k) => {
    for (const c of [pg.target, ...pg.choices])
      need(!!fluentSrc(c.thing), `same ${k}: no picture ${c.thing}`);
    const right = pg.choices.filter((c) => sameLook(c, pg.target)).length;
    need(right === 1, `same ${k}: ${right} right answers`);
    need(
      distinct(pg.choices.map((c) => `${c.thing}/${c.hue ?? 0}`)),
      `same ${k}: two choices alike`
    );
    const a = sameAnswer(pg);
    need(a !== last, `same ${k}: the answer did not move`);
    last = a;
  });
  last = -1;
  LONG_PAGES.forEach((pg, k) => {
    need(distinct(pg.lens.map(String)), `long ${k}: two the same length`);
    need(Math.max(...pg.lens) <= LONGEST, `long ${k}: longer than the board`);
    need(pg.colors.length === pg.lens.length, `long ${k}: colours do not match`);
    const a = longAnswer(pg);
    need(a !== last, `long ${k}: the answer did not move`);
    last = a;
  });
  return problems;
}
