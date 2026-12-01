/**
 * TRY IT! — four little experiments, each its own game (`try-it-float`,
 * `-roll`, `-grow`, `-wind`; this folder is their kit). The child is first
 * SHOWN what the two words mean, then GUESSES what a thing will do, and the
 * experiment runs and shows the truth. A wrong guess is never a mistake here:
 * finding out is the point.
 *
 *   1     WATCH  nothing to do: one thing does each, and its word is said
 *   2–5   TEST   one thing: tap a guess, watch it happen
 *   6     SORT   the four things just tested: drag each to what it did
 *   7–11         TEST and SORT again with the lesson's other four things
 *
 * A lesson is shaped like an Our World lesson (two "places" = the two things
 * that can happen, four things each), so SORT is Our World's own page and the
 * order of the tests is its `sortItems`. `checkRounds()` proves every thing
 * has a picture and a recorded name and is tested once and sorted once.
 */

import { fluentSrc } from "@shared/constants/fluent3d";
import { wordClip } from "@shared/audio/wordClips";
import { distinct, type GameVoice, type ModuleInfo } from "@games/number-groups/constants/kit";
import {
  placeClip,
  sortItems,
  type Item,
  type Lesson as SortLesson,
  type Place,
} from "@games/our-world/constants/rounds";

export type ModuleId = "float" | "roll" | "grow" | "wind";
export const MODULE_IDS: readonly ModuleId[] = ["float", "roll", "grow", "wind"];

export const VOICE: GameVoice = { welcome: "tri-welcome", done: "tri-done" };

/** A lesson: an Our World lesson (the two outcomes) and its question. */
export interface Lesson extends SortLesson {
  /** "Will it float or sink?" */
  ask: string;
}

type Four = readonly [string, string, string, string];
/** One thing that can happen: the word on its button, the thing that shows it
 *  in the demo (`sign` — never one of the eight), and its four things. */
const outcome = (
  key: string,
  label: string,
  sign: string,
  accent: string,
  edge: string,
  things: Four
): Place => ({ key, label, clip: `tri-is-${key}`, sign, accent, edge, things });

const BLUE = ["#3A8EDB", "#1F5C9C"] as const;
const AMBER = ["#F0A223", "#BE7A0C"] as const;
const GREEN = ["#4CAF6A", "#2E7D46"] as const;
const VIOLET = ["#8A63D2", "#5E3BA6"] as const;
const RED = ["#E8554E", "#B43A34"] as const;
const TEAL = ["#2FA3A0", "#1C7573"] as const;

export const LESSONS: Record<ModuleId, Lesson> = {
  float: {
    title: "Try It! Float or Sink",
    tag: "Drop it in the water and see",
    accent: BLUE[0],
    edge: BLUE[1],
    ask: "tri-ask-float",
    places: [
      outcome("floats", "Float", "ship", ...TEAL, ["duck", "ball", "leaf", "log"]),
      outcome("sinks", "Sink", "shell", ...BLUE, ["key", "spoon", "anchor", "gem"]),
    ],
  },
  roll: {
    title: "Try It! Roll or Stay",
    tag: "Put it on the hill and see",
    accent: RED[0],
    edge: RED[1],
    ask: "tri-ask-roll",
    places: [
      outcome("rolls", "Roll", "lemon", ...RED, ["ball", "orange", "can", "apple"]),
      outcome("stays", "Stay", "house", ...AMBER, ["box", "cube", "shoe", "envelope"]),
    ],
  },
  grow: {
    title: "Try It! Grow or Not",
    tag: "Give it water and sun and see",
    accent: GREEN[0],
    edge: GREEN[1],
    ask: "tri-ask-grow",
    places: [
      outcome("grows", "Grow", "rabbit", ...GREEN, ["flower", "tree", "pup", "kid"]),
      outcome("same", "Not grow", "box", ...VIOLET, ["robot", "doll", "car", "drum"]),
    ],
  },
  wind: {
    title: "Try It! Fly or Stay",
    tag: "Let the wind blow and see",
    accent: VIOLET[0],
    edge: VIOLET[1],
    ask: "tri-ask-wind",
    places: [
      outcome("flies", "Fly", "cloud", ...VIOLET, ["leaf", "kite", "cap", "envelope"]),
      outcome("put", "Stay", "mountain", ...AMBER, ["bed", "pot", "log", "bus"]),
    ],
  },
};

export const MODULES: readonly ModuleInfo<ModuleId>[] = MODULE_IDS.map((id) => ({
  id,
  name: LESSONS[id].title.replace("Try It! ", ""),
  tag: LESSONS[id].tag,
  accent: LESSONS[id].accent,
  edge: LESSONS[id].edge,
  clip: `tri-mode-${id}`,
}));

/** "Watch!" */
export const WATCH = "tri-watch";

/** The demo, then four tests and a sort — twice. */
const BLOCK = 5;
export const ROUNDS = 1 + BLOCK * 2;
/** The break card comes after the first sort. */
export const BREAK_AFTER = 1 + BLOCK;

/** The page a round plays: the demo first, then which half of the lesson and
 *  which of its four things is tested (`null` on the SORT page). */
export function pageOf(
  l: Lesson,
  round: number
): { demo: boolean; half: number; item: Item | null } {
  if (round === 0) return { demo: true, half: 0, item: null };
  const r = round - 1;
  const half = Math.floor(r / BLOCK) % 2;
  const k = r % BLOCK;
  return { demo: false, half, item: k < BLOCK - 1 ? sortItems(l, half)[k] : null };
}

/** Self-check: every lesson is playable and fair. */
export function checkRounds(has: (clip: string) => boolean = () => true): string[] {
  const problems: string[] = [];
  const need = (ok: boolean, msg: string) => {
    if (!ok) problems.push(msg);
  };
  need(has(WATCH), `no clip ${WATCH}`);
  for (const m of MODULE_IDS) {
    const l = LESSONS[m];
    const all = l.places.flatMap((p) => [...p.things]);
    need(distinct(all), `${m}: a thing is in both outcomes`);
    need(has(l.ask), `${m}: no clip for the question`);
    need(has(`tri-mode-${m}`), `${m}: no clip for the lesson`);
    for (const p of l.places) {
      need(!!p.label, `${m}: ${p.key} has no word`);
      need(!!fluentSrc(p.sign), `${m}: no picture for the ${p.key} demo`);
      need(!all.includes(p.sign), `${m}: the ${p.key} demo is one of the things`);
      need(has(placeClip(p)), `${m}: no clip for ${p.key}`);
    }
    need(l.places[0].label !== l.places[1].label, `${m}: both buttons say the same word`);
    for (const t of all) {
      need(!!fluentSrc(t), `${m}: ${t} has no picture`);
      need(!!wordClip(t), `${m}: ${t} has no recording`);
    }
    const tested: string[] = [];
    need(pageOf(l, 0).demo, `${m}: the demo is not first`);
    for (let r = 1; r < ROUNDS; r++) {
      const { item, demo } = pageOf(l, r);
      if (item) tested.push(item.thing);
      need(!demo && (r % BLOCK === 0) === (item === null), `${m} round ${r}: wrong page`);
    }
    need(tested.length === 8 && distinct(tested), `${m}: not every thing is tested once`);
    for (const h of [0, 1]) {
      const order = sortItems(l, h).map((i) => i.place);
      need(
        order.join("") !== "0101" && order.join("") !== "1010",
        `${m} half ${h}: answers alternate`
      );
      need(order.filter((x) => x === 0).length === 2, `${m} half ${h}: not two of each`);
    }
    need(
      sortItems(l, 0)[0].place !== sortItems(l, 1)[0].place,
      `${m}: both halves open with the same answer`
    );
  }
  return problems;
}
