/**
 * SORT & SPOT — sorting for three-to-five-year-olds, with Mei as the guide.
 * Four easy lessons (modules), four pages each, every page of a lesson the
 * same move:
 *
 *   • kind   — Sort by Kind: two signed boxes (Animals, Food, Toys, Clothes,
 *              Things that go); drag the four things into their boxes.
 *   • type   — Sort by Type: the same, one step finer — fruit or drinks,
 *              sea or farm animals, in the sky or on the water, on your head
 *              or on your hands.
 *   • colour — Sort by Colour: a red box and a yellow one, a green and a blue.
 *   • odd    — Which One Doesn't Belong?: four things, three alike; tap the
 *              one that is not. The question names what the three share.
 *
 * The sorting pages are Our World's sort page (its boxes, drag, hand and
 * cheer), each fed a lesson of its own; the odd-one-out page is the compare
 * kit's tap page. `checkRounds()` proves the data.
 */

import { fluentSrc } from "@shared/constants/fluent3d";
import { wordClip } from "@shared/audio/wordClips";
import { distinct, type GameVoice, type ModuleInfo } from "@shared/kits/ng/constants/kit";
import type { Lesson, Place } from "@shared/kits/our-world/constants/rounds";

export type SsModule = "kind" | "type" | "colour" | "odd";
export type SortModule = Exclude<SsModule, "odd">;

export const TITLE = "Sort & Spot";
export const STORE_KEY = "sort-spot-progress";
/** Four pages a lesson. */
export const ROUND_TOTAL = 4;

export const VOICE: GameVoice = { welcome: "ssp-welcome", done: "ssp-done" };

export const MODULES: readonly ModuleInfo<SsModule>[] = [
  {
    id: "kind",
    name: "Sort by Kind",
    tag: "Animals, food, toys and clothes, each in its box",
    accent: "#8A63D2",
    edge: "#5E3BA6",
    clip: "ssp-mode-kind",
  },
  {
    id: "type",
    name: "Sort by Type",
    tag: "Look closely: which kind is it?",
    accent: "#2FA3A0",
    edge: "#1D6E6C",
    clip: "ssp-mode-type",
  },
  {
    id: "colour",
    name: "Sort by Colour",
    tag: "Red, yellow, green and blue",
    accent: "#E8554E",
    edge: "#B43A34",
    clip: "ssp-mode-colour",
  },
  {
    id: "odd",
    name: "Which One Doesn't Belong?",
    tag: "Three go together. Find the one that doesn't",
    accent: "#F0A223",
    edge: "#BE7A0C",
    clip: "ssp-mode-odd",
  },
];

/** Each lesson's room (a `LessonWorld` scene). */
export const SCENE: Readonly<Record<SsModule, "living" | "park" | "bedroom" | "kitchen">> = {
  kind: "living",
  type: "park",
  colour: "bedroom",
  odd: "kitchen",
};

/* ─── Sorting ──────────────────────────────────────────────────────────── */

const C = {
  green: { accent: "#4CAF6A", edge: "#2E7D46" },
  amber: { accent: "#F0A223", edge: "#BE7A0C" },
  blue: { accent: "#3A8EDB", edge: "#1F5C9C" },
  violet: { accent: "#8A63D2", edge: "#5E3BA6" },
  red: { accent: "#E8554E", edge: "#B43A34" },
  teal: { accent: "#2FA3A0", edge: "#1D6E6C" },
  yellow: { accent: "#F2C230", edge: "#B8901A" },
} as const;

/** One box: its clip `ssp-place-<key>` says its name. A box with a `label`
 *  shows the word on its colour (the colour boxes); the others show `sign`. */
interface Box {
  key: string;
  sign?: string;
  label?: string;
  color: { accent: string; edge: string };
  things: readonly [string, string];
}

type SortPageData = readonly [Box, Box];

const ANIMALS = { key: "animals", sign: "lion", color: C.green };
const FOOD = { key: "food", sign: "pizza", color: C.amber };
const TOYS = { key: "toys", sign: "toys", color: C.blue };
const CLOTHES = { key: "clothes", sign: "shirt", color: C.violet };
const GO = { key: "go", sign: "car", color: C.red };

export const SORTS: Readonly<Record<SortModule, readonly SortPageData[]>> = {
  kind: [
    [
      { ...ANIMALS, things: ["cat", "duck"] },
      { ...FOOD, things: ["apple", "cake"] },
    ],
    [
      { ...TOYS, things: ["ball", "kite"] },
      { ...CLOTHES, things: ["hat", "shoe"] },
    ],
    [
      { ...GO, things: ["bus", "train"] },
      { ...ANIMALS, things: ["monkey", "frog"] },
    ],
    [
      { ...FOOD, things: ["banana", "cheese"] },
      { ...CLOTHES, things: ["jacket", "cap"] },
    ],
  ],
  type: [
    [
      { key: "fruit", sign: "grapes", color: C.red, things: ["apple", "banana"] },
      { key: "drinks", sign: "cup", color: C.blue, things: ["juice", "milk"] },
    ],
    [
      { key: "sea", sign: "crab", color: C.teal, things: ["whale", "octopus"] },
      { key: "farm", sign: "hen", color: C.green, things: ["cow", "goat"] },
    ],
    [
      { key: "sky", sign: "cloud", color: C.blue, things: ["jet", "rocket"] },
      { key: "water", sign: "ocean", color: C.teal, things: ["ship", "yacht"] },
    ],
    [
      { key: "head", sign: "hat", color: C.amber, things: ["cap", "crown"] },
      { key: "hands", sign: "hand", color: C.violet, things: ["ring", "watch"] },
    ],
  ],
  // no animals here: they are photos, and a photo's colour is not a clear one
  colour: [
    [
      { key: "red", label: "Red", color: C.red, things: ["apple", "heart"] },
      { key: "yellow", label: "Yellow", color: C.yellow, things: ["banana", "lemon"] },
    ],
    [
      { key: "green", label: "Green", color: C.green, things: ["zucchini", "tree"] },
      { key: "blue", label: "Blue", color: C.blue, things: ["cap", "bowl"] },
    ],
    [
      { key: "red", label: "Red", color: C.red, things: ["car", "flag"] },
      { key: "yellow", label: "Yellow", color: C.yellow, things: ["star", "cheese"] },
    ],
    [
      { key: "green", label: "Green", color: C.green, things: ["shirt", "zucchini"] },
      { key: "blue", label: "Blue", color: C.blue, things: ["gem", "yarn"] },
    ],
  ],
};

export const placeClip = (key: string): string => `ssp-place-${key}`;

const placeOf = (b: Box): Place => ({
  key: b.key,
  clip: placeClip(b.key),
  label: b.label,
  sign: b.sign ?? "",
  accent: b.color.accent,
  edge: b.color.edge,
  // the sort page takes two things a box from each half; both halves are these
  things: [b.things[0], b.things[1], b.things[0], b.things[1]],
});

/** A sorting page as the Our World lesson its sort page reads. */
export function lessonOf(m: SortModule, k: number): Lesson {
  const [a, b] = SORTS[m][k];
  const mod = MODULES.find((x) => x.id === m)!;
  return {
    title: mod.name,
    tag: mod.tag,
    accent: mod.accent,
    edge: mod.edge,
    places: [placeOf(a), placeOf(b)],
  };
}

/* ─── Which One Doesn't Belong? ───────────────────────────────────────── */

export interface OddPage {
  /** "Which one is not an animal?" — names what the other three share. */
  ask: string;
  things: readonly [string, string, string, string];
  odd: number;
}

export const ODD_PAGES: readonly OddPage[] = [
  { ask: "ssp-odd-blue", things: ["cap", "gem", "bowl", "toys"], odd: 3 },
  { ask: "ssp-odd-animal", things: ["cat", "bike", "dog", "rabbit"], odd: 1 },
  { ask: "ssp-odd-food", things: ["lamp", "apple", "cake", "pizza"], odd: 0 },
  { ask: "ssp-odd-wear", things: ["hat", "shirt", "spoon", "shoe"], odd: 2 },
];

/* ─── The check ────────────────────────────────────────────────────────── */

/** Every problem with the data, as a sentence; empty when all is well. */
export function checkRounds(has: (clip: string) => boolean = () => true): string[] {
  const problems: string[] = [];
  const need = (ok: boolean, msg: string) => {
    if (!ok) problems.push(msg);
  };
  const clips = [VOICE.welcome, VOICE.done, ...MODULES.map((m) => m.clip), "owd-sort"];
  for (const c of clips) need(has(c), `no clip ${c}`);

  for (const m of ["kind", "type", "colour"] as const) {
    need(SORTS[m].length === ROUND_TOTAL, `${m}: wrong page count`);
    SORTS[m].forEach(([a, b], k) => {
      const all = [...a.things, ...b.things];
      need(distinct(all) && all.length === 4, `${m} ${k + 1}: a thing twice`);
      need(a.key !== b.key, `${m} ${k + 1}: the same box twice`);
      for (const box of [a, b]) {
        need(has(placeClip(box.key)), `${m} ${k + 1}: no clip for ${box.key}`);
        need(!!box.label || !!fluentSrc(box.sign ?? ""), `${m} ${k + 1}: no sign for ${box.key}`);
        need(!all.includes(box.sign ?? "-"), `${m} ${k + 1}: ${box.key}'s sign is a thing`);
        for (const t of box.things) {
          need(!!fluentSrc(t), `${m} ${k + 1}: no picture ${t}`);
          need(!!wordClip(t), `${m} ${k + 1}: no word clip ${t}`);
        }
      }
    });
  }

  need(ODD_PAGES.length === ROUND_TOTAL, "odd: wrong page count");
  ODD_PAGES.forEach((pg, k) => {
    need(has(pg.ask), `odd ${k + 1}: no clip ${pg.ask}`);
    need(distinct([...pg.things]), `odd ${k + 1}: a thing twice`);
    need(pg.odd >= 0 && pg.odd < 4, `odd ${k + 1}: no odd one`);
    for (const t of pg.things) {
      need(!!fluentSrc(t), `odd ${k + 1}: no picture ${t}`);
      need(!!wordClip(t), `odd ${k + 1}: no word clip ${t}`);
    }
    if (k > 0) need(pg.odd !== ODD_PAGES[k - 1].odd, `odd ${k + 1}: the answer did not move`);
  });
  return problems;
}
