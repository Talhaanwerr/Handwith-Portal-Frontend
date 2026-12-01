/**
 * GOES TOGETHER — three lessons about things that belong together, each its
 * own game (`goes-together-weather`, `-homes`, `-things`; this folder is
 * their kit). One thing, a plus and an empty place: the child taps which of
 * three goes with it (rain + umbrella, hen + nest, key + door). Four pairs a
 * lesson; two come back the other way round, so six pages.
 *
 * `checkRounds()` proves every thing has a picture and a recorded name and
 * that the answer is never in the same seat twice running.
 */

import { fluentSrc } from "@shared/constants/fluent3d";
import { wordClip } from "@shared/audio/wordClips";
import { distinct, type GameVoice, type ModuleInfo } from "@games/number-groups/constants/kit";

export type ModuleId = "weather" | "homes" | "things";
export const MODULE_IDS: readonly ModuleId[] = ["weather", "homes", "things"];

export const VOICE: GameVoice = { welcome: "gtg-welcome", done: "gtg-done" };

export type Pair = readonly [first: string, second: string];

export interface Lesson {
  title: string;
  tag: string;
  accent: string;
  edge: string;
  scene: "park" | "barn" | "living";
  pairs: readonly [Pair, Pair, Pair, Pair];
}

export const LESSONS: Record<ModuleId, Lesson> = {
  weather: {
    title: "Goes Together: Weather",
    tag: "Rain and umbrella, sun and cap",
    accent: "#3A8EDB",
    edge: "#1F5C9C",
    scene: "park",
    pairs: [
      ["rain", "umbrella"],
      ["sun", "cap"],
      ["wind", "kite"],
      ["moon", "bed"],
    ],
  },
  homes: {
    title: "Goes Together: Homes",
    tag: "Who lives where?",
    accent: "#4CAF6A",
    edge: "#2E7D46",
    scene: "barn",
    pairs: [
      ["hen", "nest"],
      ["fish", "ocean"],
      ["kid", "house"],
      ["monkey", "tree"],
    ],
  },
  things: {
    title: "Goes Together: My Things",
    tag: "Key and door, spoon and soup",
    accent: "#8A63D2",
    edge: "#5E3BA6",
    scene: "living",
    pairs: [
      ["key", "door"],
      ["spoon", "soup"],
      ["toes", "shoe"],
      ["ball", "net"],
    ],
  },
};

export const MODULES: readonly ModuleInfo<ModuleId>[] = MODULE_IDS.map((id) => ({
  id,
  name: LESSONS[id].title.replace("Goes Together: ", ""),
  tag: LESSONS[id].tag,
  accent: LESSONS[id].accent,
  edge: LESSONS[id].edge,
  clip: `gtg-mode-${id}`,
}));

/** Each page's pair, and whether it is asked the other way round. */
const ORDER: readonly { pair: number; back: boolean }[] = [
  { pair: 0, back: false },
  { pair: 1, back: false },
  { pair: 2, back: false },
  { pair: 3, back: false },
  { pair: 1, back: true },
  { pair: 3, back: true },
];
export const ROUNDS = ORDER.length;

/** "What goes with it?" */
export const ASK = "gtg-ask";
export const TRY = "instr-try-again";

export const sayOf = (thing: string): string => wordClip(thing) ?? "";

/** A page: the thing shown, the three offered, and the seat of its partner. */
export function pageOf(
  l: Lesson,
  round: number
): { shown: string; choices: string[]; answer: number } {
  const r = round % ROUNDS;
  const { pair, back } = ORDER[r];
  const side = back ? 0 : 1;
  const choices = [l.pairs[(pair + 1) % 4][side], l.pairs[(pair + 2) % 4][side]];
  const answer = (r + 1) % 3;
  choices.splice(answer, 0, l.pairs[pair][side]);
  return { shown: l.pairs[pair][1 - side], choices, answer };
}

/** Self-check: every lesson is playable and fair on every page. */
export function checkRounds(has: (clip: string) => boolean = () => true): string[] {
  const problems: string[] = [];
  const need = (ok: boolean, msg: string) => {
    if (!ok) problems.push(msg);
  };
  for (const c of [ASK, VOICE.welcome, VOICE.done]) need(has(c), `no clip ${c}`);
  for (const m of MODULE_IDS) {
    const l = LESSONS[m];
    need(has(`gtg-mode-${m}`), `${m}: no clip for the lesson`);
    need(distinct(l.pairs.flat()), `${m}: a thing is in two pairs`);
    for (const t of l.pairs.flat()) {
      need(!!fluentSrc(t), `${m}: ${t} has no picture`);
      need(!!wordClip(t), `${m}: ${t} has no recording`);
    }
    let last = -1;
    for (let r = 0; r < ROUNDS; r++) {
      const pg = pageOf(l, r);
      const pair = l.pairs.find((x) => x.includes(pg.shown));
      need(pg.choices.length === 3 && distinct(pg.choices), `${m} page ${r}: bad choices`);
      need(!!pair && pair.includes(pg.choices[pg.answer]), `${m} page ${r}: wrong answer`);
      need(!pg.choices.includes(pg.shown), `${m} page ${r}: offers the thing itself`);
      need(pg.answer !== last, `${m} page ${r}: the answer did not move`);
      last = pg.answer;
    }
  }
  return problems;
}
