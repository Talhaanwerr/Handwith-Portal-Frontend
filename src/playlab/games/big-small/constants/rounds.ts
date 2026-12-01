/**
 * BIG AND SMALL — three lessons about size, each its own game
 * (`big-small-animals`, `-food`, `-toys`; this folder is their kit). The same
 * picture at two or three sizes: the child taps the big one or the small one.
 *
 *   1     WATCH  nothing to do: the big one grows and "Big!" is said, then
 *                the small one and "Small!"
 *   2–3   two sizes: tap the big one, then the small one
 *   4–6   three sizes: the small one, the big one, the big one
 *
 * `checkRounds()` proves every picture exists, that each page has exactly one
 * biggest and one smallest, and that the answer moves from page to page.
 */

import { fluentSrc } from "@shared/constants/fluent3d";
import { distinct, type GameVoice, type ModuleInfo } from "@games/number-groups/constants/kit";

export type ModuleId = "animals" | "food" | "toys";
export const MODULE_IDS: readonly ModuleId[] = ["animals", "food", "toys"];

export const VOICE: GameVoice = { welcome: "bgs-welcome", done: "bgs-done" };

export interface Lesson {
  title: string;
  tag: string;
  accent: string;
  edge: string;
  scene: "barn" | "kitchen" | "living";
  /** The pictures, one a page (the first is also the demo's). */
  things: readonly [string, string, string, string, string];
}

export const LESSONS: Record<ModuleId, Lesson> = {
  animals: {
    title: "Big and Small: Animals",
    tag: "Big animals and small animals",
    accent: "#F0A223",
    edge: "#BE7A0C",
    scene: "barn",
    things: ["elephant", "bear", "cat", "duck", "cow"],
  },
  food: {
    title: "Big and Small: Food",
    tag: "Big food and small food",
    accent: "#E8554E",
    edge: "#B43A34",
    scene: "kitchen",
    things: ["apple", "cake", "banana", "pizza", "orange"],
  },
  toys: {
    title: "Big and Small: Toys",
    tag: "Big toys and small toys",
    accent: "#8A63D2",
    edge: "#5E3BA6",
    scene: "living",
    things: ["ball", "robot", "drum", "toys", "kite"],
  },
};

export const MODULES: readonly ModuleInfo<ModuleId>[] = MODULE_IDS.map((id) => ({
  id,
  name: LESSONS[id].title.replace("Big and Small: ", ""),
  tag: LESSONS[id].tag,
  accent: LESSONS[id].accent,
  edge: LESSONS[id].edge,
  clip: `bgs-mode-${id}`,
}));

/* The game's own lines (see NEW-CLIPS.json). */
/** "Look! Big and small." */
export const WATCH = "bgs-watch";
/** "Big!" / "Small!" */
export const WORD = { big: "bgs-big", small: "bgs-small" } as const;
/** "Tap the big one!" / "Tap the small one!" */
export const ASK = { big: "bgs-ask-big", small: "bgs-ask-small" } as const;
export const TRY = "instr-try-again";

export type Size = "big" | "small";

/** The asking pages: what is asked, and each seat's size (1 = full size). */
const PAGES: readonly { ask: Size; sizes: readonly number[] }[] = [
  { ask: "big", sizes: [0.5, 1] },
  { ask: "small", sizes: [0.5, 1] },
  { ask: "small", sizes: [1, 0.45, 0.7] },
  { ask: "big", sizes: [0.7, 0.45, 1] },
  { ask: "big", sizes: [1, 0.7, 0.45] },
];
/** The demo, then the asking pages. */
export const ROUNDS = 1 + PAGES.length;
/** The demo's two sizes: big on the left, small on the right. */
export const DEMO_SIZES = [1, 0.5] as const;

/** An asking page (rounds 1…): its picture, the sizes, what is asked, and the
 *  seat that is right. Round 0 is the demo and has no page. */
export function pageOf(
  l: Lesson,
  round: number
): { thing: string; ask: Size; sizes: readonly number[]; answer: number } | null {
  if (round % ROUNDS === 0) return null;
  const k = (round % ROUNDS) - 1;
  const { ask, sizes } = PAGES[k];
  const want = ask === "big" ? Math.max(...sizes) : Math.min(...sizes);
  return { thing: l.things[k], ask, sizes, answer: sizes.indexOf(want) };
}

/** Self-check: every lesson is playable and fair on every page. */
export function checkRounds(has: (clip: string) => boolean = () => true): string[] {
  const problems: string[] = [];
  const need = (ok: boolean, msg: string) => {
    if (!ok) problems.push(msg);
  };
  for (const c of [WATCH, WORD.big, WORD.small, ASK.big, ASK.small, VOICE.welcome, VOICE.done])
    need(has(c), `no clip ${c}`);
  PAGES.forEach((pg, k) => {
    need(distinct(pg.sizes.map(String)), `page ${k}: two the same size`);
    need(Math.max(...pg.sizes) === 1, `page ${k}: nothing is full size`);
    need(Math.min(...pg.sizes) >= 0.45, `page ${k}: too small to tap`);
  });
  for (const m of MODULE_IDS) {
    const l = LESSONS[m];
    need(has(`bgs-mode-${m}`), `${m}: no clip for the lesson`);
    need(distinct(l.things), `${m}: a picture twice`);
    for (const t of l.things) need(!!fluentSrc(t), `${m}: ${t} has no picture`);
    need(pageOf(l, 0) === null, `${m}: the demo is not first`);
    let last = -1;
    for (let r = 1; r < ROUNDS; r++) {
      const pg = pageOf(l, r);
      need(!!pg, `${m} page ${r}: missing`);
      if (!pg) continue;
      need(pg.answer !== last, `${m} page ${r}: the answer did not move`);
      last = pg.answer;
    }
  }
  return problems;
}
