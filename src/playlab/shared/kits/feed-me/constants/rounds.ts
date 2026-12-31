/**
 * FEED ME — three lessons about what animals eat, each its own game
 * (`feed-me-farm`, `-jungle`, `-wild`; this folder is their kit). A hungry
 * animal and three foods: the child taps the one it eats, and it munches.
 * Four animals a lesson; two of them come back with other foods beside
 * theirs, so six pages.
 *
 * `checkRounds()` proves every animal and food has a picture and a recorded
 * name, and that the right food is never in the same seat twice running.
 */

import { artSrc } from "@shared/art/painted";
import { wordClip } from "@shared/audio/wordClips";
import { distinct, type GameVoice, type ModuleInfo } from "@shared/kits/ng/constants/kit";

export type ModuleId = "farm" | "jungle" | "wild";
export const MODULE_IDS: readonly ModuleId[] = ["farm", "jungle", "wild"];

export const VOICE: GameVoice = { welcome: "fdm-welcome", done: "fdm-done" };

/** An animal and the food it eats. */
export type Meal = readonly [animal: string, food: string];

export interface Lesson {
  title: string;
  tag: string;
  accent: string;
  edge: string;
  scene: "barn" | "park";
  meals: readonly [Meal, Meal, Meal, Meal];
}

export const LESSONS: Record<ModuleId, Lesson> = {
  farm: {
    title: "Feed Me: Farm Friends",
    tag: "What do the farm animals eat?",
    accent: "#F0A223",
    edge: "#BE7A0C",
    scene: "barn",
    meals: [
      // a cat laps milk from a bowl: the bowl's photo, still called "milk"
      ["cat", "milk-bowl"],
      ["hen", "cob"],
      ["pup", "meat"],
      ["mouse", "cheese"],
    ],
  },
  jungle: {
    title: "Feed Me: Jungle Friends",
    tag: "What do the jungle animals eat?",
    accent: "#4CAF6A",
    edge: "#2E7D46",
    scene: "park",
    meals: [
      ["monkey", "banana"],
      ["panda", "leaf"],
      ["elephant", "nut"],
      ["bear", "fish"],
    ],
  },
  wild: {
    title: "Feed Me: Wild Friends",
    tag: "What do these animals eat?",
    accent: "#3A8EDB",
    edge: "#1F5C9C",
    scene: "park",
    meals: [
      ["frog", "bug"],
      ["rabbit", "apple"],
      ["penguin", "fish"],
      ["giraffe", "leaf"],
    ],
  },
};

export const MODULES: readonly ModuleInfo<ModuleId>[] = MODULE_IDS.map((id) => ({
  id,
  name: LESSONS[id].title.replace("Feed Me: ", ""),
  tag: LESSONS[id].tag,
  accent: LESSONS[id].accent,
  edge: LESSONS[id].edge,
  clip: `fdm-mode-${id}`,
}));

/** Which animal each page feeds: all four, then two again. */
const ORDER = [0, 1, 2, 3, 2, 0] as const;
export const ROUNDS = ORDER.length;

/** "What does it eat?" */
export const ASK = "fdm-ask";
/** "Yum yum!" */
export const YUM = "fdm-yum";
export const TRY = "instr-try-again";

/** A picture that is not called by its own id. */
const CALLED: Readonly<Record<string, string>> = { "milk-bowl": "milk" };
/** What a thing is called: its spoken word, and its label for a screen reader. */
export const nameOf = (thing: string): string => CALLED[thing] ?? thing;
export const sayOf = (thing: string): string => wordClip(nameOf(thing)) ?? "";

/** A page: the animal, the three foods offered, and the seat of its own. */
export function pageOf(
  l: Lesson,
  round: number
): { animal: string; foods: string[]; answer: number } {
  const r = round % ROUNDS;
  const a = ORDER[r];
  const step = r < 4 ? 1 : 2;
  const foods = [l.meals[(a + step) % 4][1], l.meals[(a + step + 1) % 4][1]];
  const answer = r % 3;
  foods.splice(answer, 0, l.meals[a][1]);
  return { animal: l.meals[a][0], foods, answer };
}

/** Self-check: every lesson is playable and fair on every page. */
export function checkRounds(has: (clip: string) => boolean = () => true): string[] {
  const problems: string[] = [];
  const need = (ok: boolean, msg: string) => {
    if (!ok) problems.push(msg);
  };
  for (const c of [ASK, YUM, VOICE.welcome, VOICE.done]) need(has(c), `no clip ${c}`);
  for (const m of MODULE_IDS) {
    const l = LESSONS[m];
    need(has(`fdm-mode-${m}`), `${m}: no clip for the lesson`);
    need(distinct(l.meals.map((x) => x[0])), `${m}: an animal twice`);
    need(distinct(l.meals.map((x) => x[1])), `${m}: a food twice`);
    for (const t of l.meals.flat()) {
      need(!!artSrc(t), `${m}: ${t} has no picture`);
      need(!!sayOf(t), `${m}: ${t} has no recording`);
    }
    let last = -1;
    for (let r = 0; r < ROUNDS; r++) {
      const pg = pageOf(l, r);
      const own = l.meals.find((x) => x[0] === pg.animal);
      need(pg.foods.length === 3 && distinct(pg.foods), `${m} page ${r}: bad foods`);
      need(!!own && pg.foods[pg.answer] === own[1], `${m} page ${r}: wrong answer`);
      need(pg.answer !== last, `${m} page ${r}: the answer did not move`);
      last = pg.answer;
    }
  }
  return problems;
}
