/**
 * MAKE IT — three pictures to make, each its own game (`make-it-garden`,
 * `-sky`, `-party`; this folder is their kit). A scene and four stamps: the
 * child picks a stamp and taps anywhere to put it there. There is no wrong
 * picture, and it grows from page to page:
 *
 *   1   three taps with the first stamp ("Tap the picture!")
 *   2   five more, with any stamp ("Pick one and tap!")
 *   3   free: as many as they like, then Done
 *
 * `checkRounds()` proves every stamp has a picture and a recorded name.
 */

import { fluentSrc } from "@shared/constants/fluent3d";
import { wordClip } from "@shared/audio/wordClips";
import { distinct, type GameVoice, type ModuleInfo } from "@games/number-groups/constants/kit";

export type ModuleId = "garden" | "sky" | "party";
export const MODULE_IDS: readonly ModuleId[] = ["garden", "sky", "party"];

export const VOICE: GameVoice = { welcome: "mki-welcome", done: "mki-done" };

export interface Lesson {
  title: string;
  tag: string;
  accent: string;
  edge: string;
  stamps: readonly [string, string, string, string];
}

export const LESSONS: Record<ModuleId, Lesson> = {
  garden: {
    title: "Make It: My Garden",
    tag: "Make your own garden",
    accent: "#4CAF6A",
    edge: "#2E7D46",
    stamps: ["flower", "tree", "butterfly", "bug"],
  },
  sky: {
    title: "Make It: Night Sky",
    tag: "Make your own night sky",
    accent: "#3A4FA8",
    edge: "#232F6B",
    stamps: ["star", "moon", "cloud", "rocket"],
  },
  party: {
    title: "Make It: My Party",
    tag: "Make your own party",
    accent: "#D9468A",
    edge: "#9C2A5E",
    stamps: ["cake", "heart", "crown", "toys"],
  },
};

export const MODULES: readonly ModuleInfo<ModuleId>[] = MODULE_IDS.map((id) => ({
  id,
  name: LESSONS[id].title.replace("Make It: ", ""),
  tag: LESSONS[id].tag,
  accent: LESSONS[id].accent,
  edge: LESSONS[id].edge,
  clip: `mki-mode-${id}`,
}));

/** Each page's line, how many stamps win it (0 = free, with Done), and
 *  whether the child may change stamp. */
export const PAGES: readonly { say: string; need: number; pick: boolean }[] = [
  { say: "mki-tap", need: 3, pick: false },
  { say: "mki-pick", need: 5, pick: true },
  { say: "mki-free", need: 0, pick: true },
];
export const ROUNDS = PAGES.length;
/** The most stamps a picture keeps: the oldest go first. */
export const MAX_STAMPS = 36;

export const sayOf = (thing: string): string => wordClip(thing) ?? "";

/** A stamp on the picture: which one, where (fractions of the picture), and
 *  its tilt and size (so no two look machine-made). */
export interface Stamp {
  n: number;
  pic: string;
  x: number;
  y: number;
  tilt: number;
  size: number;
}

/** The n-th stamp's tilt (degrees) and size (× the base size). */
export const lookOf = (n: number): { tilt: number; size: number } => ({
  tilt: ((n * 37) % 31) - 15,
  size: [1, 0.78, 1.2][n % 3],
});

/** Self-check. */
export function checkRounds(has: (clip: string) => boolean = () => true): string[] {
  const problems: string[] = [];
  const need = (ok: boolean, msg: string) => {
    if (!ok) problems.push(msg);
  };
  for (const c of [VOICE.welcome, VOICE.done, ...PAGES.map((pg) => pg.say)])
    need(has(c), `no clip ${c}`);
  need(PAGES[ROUNDS - 1].need === 0, "the last page is not free");
  for (const m of MODULE_IDS) {
    const l = LESSONS[m];
    need(has(`mki-mode-${m}`), `${m}: no clip for the lesson`);
    need(distinct(l.stamps), `${m}: a stamp twice`);
    for (const t of l.stamps) {
      need(!!fluentSrc(t), `${m}: ${t} has no picture`);
      need(!!wordClip(t), `${m}: ${t} has no recording`);
    }
  }
  return problems;
}
