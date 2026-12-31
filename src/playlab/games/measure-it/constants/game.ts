/**
 * MEASURE IT! — first measuring for three-to-five-year-olds. Four lessons
 * (modules), six pages each: a WATCH page that shows the lesson's idea, then
 * five questions, every one the same move — tap the right thing.
 *
 *   • tall   — Tall & Short: block towers and flowers standing on one shelf,
 *              bottoms level; tap the tall one, the tallest, the shortest.
 *   • heavy  — Heavy & Light: two things on a balance; tap the heavier (or
 *              the lighter) one, and the balance tips to show it.
 *   • blocks — Measure with Blocks: a pencil, a train, a caterpillar or a
 *              ribbon lying on a row of blocks; tap how many blocks long.
 *   • tools  — Measuring Tools: a ruler, a scale, a clock, a thermometer;
 *              first each lights up in turn and says its name when tapped,
 *              then tap the tool for "how long", "how heavy", "what time"…
 *
 * Every page is data here; `checkRounds()` proves each has exactly one right
 * answer and that the answer moves from page to page.
 */

import { fluentSrc } from "@shared/constants/fluent3d";
import { distinct, type GameVoice, type ModuleInfo } from "@shared/kits/ng/constants/kit";
import type { LongKind } from "@shared/kits/compare/components/CmpArt";

export type MiModule = "tall" | "heavy" | "blocks" | "tools";

export const TITLE = "Measure It!";
export const STORE_KEY = "measure-it-progress";
/** The watch page and five questions. */
export const ROUND_TOTAL = 6;

export const VOICE: GameVoice = { welcome: "msr-welcome", done: "msr-done" };

export const MODULES: readonly ModuleInfo<MiModule>[] = [
  {
    id: "tall",
    name: "Tall & Short",
    tag: "Find the tall one, the tallest and the shortest",
    accent: "#E8742A",
    edge: "#A8501A",
    clip: "msr-mode-tall",
  },
  {
    id: "heavy",
    name: "Heavy & Light",
    tag: "Find which one is heavier and which is lighter",
    accent: "#8A63D2",
    edge: "#5E3BA6",
    clip: "msr-mode-heavy",
  },
  {
    id: "blocks",
    name: "Measure with Blocks",
    tag: "Count how many blocks long it is",
    accent: "#2FA3A0",
    edge: "#1D6E6C",
    clip: "msr-mode-blocks",
  },
  {
    id: "tools",
    name: "Measuring Tools",
    tag: "Find the right tool to measure with",
    accent: "#E8554E",
    edge: "#B43A34",
    clip: "msr-mode-tools",
  },
];

/** Each lesson's room (a `LessonWorld` scene). */
export const SCENE: Readonly<Record<MiModule, "park" | "kitchen" | "bedroom" | "living">> = {
  tall: "park",
  heavy: "kitchen",
  blocks: "bedroom",
  tools: "living",
};

/* ─── The lines (see NEW-CLIPS.json) ──────────────────────────────────── */

export const WATCH: Readonly<Record<MiModule, string>> = {
  tall: "msr-watch-tall",
  heavy: "msr-watch-heavy",
  blocks: "msr-watch-blocks",
  tools: "msr-watch-tools",
};

/** The words: shown on the watch pages, said after a right tap. */
export const WORD = {
  tall: "msr-tall",
  short: "msr-short",
  tallest: "msr-tallest",
  shortest: "msr-shortest",
  heavy: "msr-heavy",
  light: "msr-light",
  heavier: "msr-heavier",
  lighter: "msr-lighter",
} as const;

/** The questions. */
export const ASK = {
  tall: "msr-ask-tall",
  short: "msr-ask-short",
  tallest: "msr-ask-tallest",
  shortest: "msr-ask-shortest",
  heavier: "msr-ask-heavier",
  lighter: "msr-ask-lighter",
  blocks: "msr-ask-blocks",
} as const;

/* ─── Tall & Short ─────────────────────────────────────────────────────── */

export type TallKind = "tower" | "flower";
export type TallAsk = "tall" | "short" | "tallest" | "shortest";

export interface TallPage {
  kind: TallKind;
  /** Each one's height, in units (blocks). */
  heights: readonly number[];
  /** One colour each. */
  colors: readonly string[];
  ask: TallAsk;
}

/** The watch page: a tall tower and a short one. */
export const TALL_WATCH: TallPage = {
  kind: "tower",
  heights: [4, 2],
  colors: ["#3A8EDB", "#F0A223"],
  ask: "tall",
};

export const TALL_PAGES: readonly TallPage[] = [
  { kind: "tower", heights: [2, 4], colors: ["#E8554E", "#4CAF6A"], ask: "tall" },
  { kind: "flower", heights: [2, 4], colors: ["#F2C230", "#E86A9E"], ask: "short" },
  { kind: "tower", heights: [3, 5, 2], colors: ["#8A63D2", "#3A8EDB", "#F0A223"], ask: "tallest" },
  {
    kind: "flower",
    heights: [4, 5, 2],
    colors: ["#E8554E", "#F2C230", "#8A63D2"],
    ask: "shortest",
  },
  { kind: "tower", heights: [2, 5, 3], colors: ["#4CAF6A", "#E8554E", "#3A8EDB"], ask: "tallest" },
];

export const TOWER_EDGE: Readonly<Record<string, string>> = {
  "#3A8EDB": "#1F5C9C",
  "#F0A223": "#BE7A0C",
  "#E8554E": "#B43A34",
  "#4CAF6A": "#2E7D46",
  "#8A63D2": "#5E3BA6",
};

export function tallAnswer(pg: TallPage): number {
  const pick = pg.ask === "tall" || pg.ask === "tallest" ? Math.max : Math.min;
  return pg.heights.indexOf(pick(...pg.heights));
}

/* ─── Heavy & Light ────────────────────────────────────────────────────── */

export interface HeavyPage {
  /** Left pan, right pan (Fluent picture ids). */
  pair: readonly [string, string];
  /** Which of the two is heavier. */
  heavy: 0 | 1;
  ask: "heavier" | "lighter";
}

/** The watch page: an elephant and a mouse; the balance tips to the elephant. */
export const HEAVY_WATCH: HeavyPage = { pair: ["elephant", "mouse"], heavy: 0, ask: "heavier" };

export const HEAVY_PAGES: readonly HeavyPage[] = [
  { pair: ["car", "ball"], heavy: 0, ask: "heavier" },
  { pair: ["spoon", "kettle"], heavy: 1, ask: "heavier" },
  { pair: ["leaf", "anchor"], heavy: 1, ask: "lighter" },
  { pair: ["bus", "bike"], heavy: 0, ask: "lighter" },
  { pair: ["bear", "butterfly"], heavy: 0, ask: "heavier" },
];

export const heavyAnswer = (pg: HeavyPage): number =>
  pg.ask === "heavier" ? pg.heavy : 1 - pg.heavy;

/** The balance tips to the heavy side: -1 left pan down, 1 right pan down. */
export const tiltOf = (pg: HeavyPage): -1 | 1 => (pg.heavy === 0 ? -1 : 1);

/* ─── Measure with Blocks ──────────────────────────────────────────────── */

export interface BlocksPage {
  kind: LongKind;
  /** How many blocks long it is. */
  len: number;
  color: string;
  /** The three numbers to choose from. */
  nums: readonly [number, number, number];
}

/** The watch page: a pencil three blocks long, counted block by block. */
export const BLOCKS_WATCH = { kind: "pencil" as LongKind, len: 3, color: "#3A8EDB" };
/** Said once the watch page's blocks are counted. */
export const BLOCKS_DONE = "msr-blocks-3";

export const BLOCKS_PAGES: readonly BlocksPage[] = [
  { kind: "pencil", len: 2, color: "#E8554E", nums: [2, 3, 4] },
  { kind: "train", len: 4, color: "#3A8EDB", nums: [3, 4, 5] },
  { kind: "caterpillar", len: 3, color: "#4CAF6A", nums: [4, 2, 3] },
  { kind: "ribbon", len: 5, color: "#E86A9E", nums: [5, 3, 4] },
  { kind: "pencil", len: 4, color: "#F0A223", nums: [3, 4, 2] },
];

export const blocksAnswer = (pg: BlocksPage): number => pg.nums.indexOf(pg.len);
/** The number a tile says (recorded: "number-1" … "number-10"). */
export const numberClip = (n: number): string => `number-${n}`;

/* ─── Measuring Tools ──────────────────────────────────────────────────── */

export type Tool = "ruler" | "scale" | "clock" | "thermometer";

/** Each tool's name, said on the watch page and after a right tap. */
export const TOOL_WORD: Readonly<Record<Tool, string>> = {
  ruler: "msr-ruler",
  scale: "msr-scale",
  clock: "msr-clock",
  thermometer: "msr-thermometer",
};

export const TOOLS_WATCH: readonly Tool[] = ["ruler", "scale", "clock", "thermometer"];

export interface ToolsPage {
  /** The question (a clip id). */
  ask: string;
  tool: Tool;
  /** The four tools in this page's order. */
  order: readonly [Tool, Tool, Tool, Tool];
}

export const TOOLS_PAGES: readonly ToolsPage[] = [
  { ask: "msr-ask-tool-long", tool: "ruler", order: ["scale", "ruler", "clock", "thermometer"] },
  { ask: "msr-ask-tool-heavy", tool: "scale", order: ["ruler", "clock", "scale", "thermometer"] },
  { ask: "msr-ask-tool-time", tool: "clock", order: ["clock", "thermometer", "ruler", "scale"] },
  {
    ask: "msr-ask-tool-hot",
    tool: "thermometer",
    order: ["ruler", "scale", "thermometer", "clock"],
  },
  { ask: "msr-ask-tool-tall", tool: "ruler", order: ["thermometer", "clock", "scale", "ruler"] },
];

export const toolsAnswer = (pg: ToolsPage): number => pg.order.indexOf(pg.tool);

/* ─── The check ────────────────────────────────────────────────────────── */

/** Every problem with the data, as a sentence; empty when all is well. */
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
    ...Object.values(TOOL_WORD),
    BLOCKS_DONE,
    ...TOOLS_PAGES.map((p) => p.ask),
    ...[1, 2, 3, 4, 5].map(numberClip),
  ];
  for (const c of clips) need(has(c), `no clip ${c}`);
  for (const [name, n] of [
    ["Tall & Short", TALL_PAGES.length],
    ["Heavy & Light", HEAVY_PAGES.length],
    ["Measure with Blocks", BLOCKS_PAGES.length],
    ["Measuring Tools", TOOLS_PAGES.length],
  ] as const)
    need(n + 1 === ROUND_TOTAL, `${name}: wrong page count`);

  const moves = (name: string, answers: readonly number[]) => {
    for (let k = 1; k < answers.length; k++)
      need(answers[k] !== answers[k - 1], `${name} ${k + 1}: the answer did not move`);
  };

  [TALL_WATCH, ...TALL_PAGES].forEach((pg, k) => {
    need(distinct(pg.heights.map(String)), `Tall ${k}: two the same height`);
    need(
      pg.heights.every((h) => h >= 2 && h <= 5),
      `Tall ${k}: a height out of 2–5`
    );
    need(pg.colors.length === pg.heights.length, `Tall ${k}: colours do not match`);
    if (pg.kind === "tower")
      need(
        pg.colors.every((c) => TOWER_EDGE[c]),
        `Tall ${k}: a tower colour has no edge`
      );
    const two = pg.heights.length === 2;
    need(
      two === (pg.ask === "tall" || pg.ask === "short"),
      `Tall ${k}: ask does not fit the count`
    );
  });
  moves("Tall", TALL_PAGES.map(tallAnswer));

  [HEAVY_WATCH, ...HEAVY_PAGES].forEach((pg, k) => {
    for (const t of pg.pair) need(!!fluentSrc(t), `Heavy ${k}: no picture ${t}`);
    need(pg.pair[0] !== pg.pair[1], `Heavy ${k}: the same thing twice`);
  });
  moves("Heavy", HEAVY_PAGES.map(heavyAnswer));

  BLOCKS_PAGES.forEach((pg, k) => {
    need(distinct(pg.nums.map(String)), `Blocks ${k}: a number twice`);
    need(pg.nums.filter((n) => n === pg.len).length === 1, `Blocks ${k}: not one right number`);
    need(pg.len >= 2 && pg.len <= 5, `Blocks ${k}: length out of 2–5`);
  });
  moves("Blocks", BLOCKS_PAGES.map(blocksAnswer));

  TOOLS_PAGES.forEach((pg, k) => {
    need(distinct([...pg.order]) && pg.order.length === 4, `Tools ${k}: not the four tools`);
  });
  moves("Tools", TOOLS_PAGES.map(toolsAnswer));
  need(!!fluentSrc("ruler") && !!fluentSrc("clock"), "Tools: no ruler or clock picture");
  return problems;
}
