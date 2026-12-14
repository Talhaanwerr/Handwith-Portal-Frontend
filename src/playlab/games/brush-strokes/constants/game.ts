/**
 * BRUSH STROKES — the strokes that writing is made of, painted with a brush.
 * A picture waits on the easel with something missing, and dotted lines show
 * where it goes: the rain under a cloud, the candles on a cake, the arches of
 * a rainbow, a car's wheels. The brush sits on the big dot where each stroke
 * begins; the finger takes it along the dots and paint follows. Every stroke
 * painted, the picture comes to life (the rain falls, the candles light, the
 * car drives away).
 *
 * Four lessons (modules), the pre-writing strokes in the order children learn
 * them, three pictures each:
 *   • lines   — straight down: rain, candles, flower stems;
 *   • curves  — arches and waves: a rainbow, a sun's happy face, the sea;
 *   • zigzags — up and down: mountains, a crown, grass;
 *   • circles — round and round (from the top, the way an o is written):
 *               wheels, balloons, bubbles.
 *
 * Forgiving by construction: paint goes wherever the finger passes close to
 * the dots, in any direction, and a stroke is done once most of it is painted.
 */

import { PAINT_COLORS } from "@shared/art/paintColors";
import type { GameVoice, ModuleInfo } from "@shared/kits/ng/constants/kit";

export type BsModule = "lines" | "curves" | "zigzags" | "circles";
export type SceneId =
  | "rain"
  | "candles"
  | "flowers"
  | "rainbow"
  | "sun"
  | "boat"
  | "mountains"
  | "crown"
  | "grass"
  | "car"
  | "balloons"
  | "bubbles";

export const TITLE = "Brush Strokes";
export const STORE_KEY = "brush-strokes-progress";
export const ROUND_TOTAL = 3;

/** The drawing box every picture is drawn in. */
export const BOX_W = 400;
export const BOX_H = 300;

export const MODULES: readonly ModuleInfo<BsModule>[] = [
  {
    id: "lines",
    name: "Straight Lines",
    tag: "Paint straight lines down the dots",
    accent: "#2F8FCB",
    edge: "#1F6A99",
    clip: "bs-mode-lines",
  },
  {
    id: "curves",
    name: "Curves",
    tag: "Paint curvy lines along the dots",
    accent: "#E8574F",
    edge: "#B83A34",
    clip: "bs-mode-curves",
  },
  {
    id: "zigzags",
    name: "Zigzags",
    tag: "Paint zigzags up and down the dots",
    accent: "#3BAA5C",
    edge: "#267A40",
    clip: "bs-mode-zigzags",
  },
  {
    id: "circles",
    name: "Circles",
    tag: "Paint round and round the circles",
    accent: "#9B5DE5",
    edge: "#6F3BB8",
    clip: "bs-mode-circles",
  },
];

export interface Stroke {
  d: string;
  colour: string;
}

export interface StrokeScene {
  id: SceneId;
  /** For screen readers: "the rain". */
  name: string;
  /** Said as it arrives and again when it is finished. */
  clip: string;
  strokes: readonly Stroke[];
}

/** A circle as one stroke: from its top, round to the left (the way an o is
 *  written), back to the top. */
export const ring = (cx: number, cy: number, r: number) =>
  `M${cx},${cy - r} A${r},${r} 0 1,0 ${cx},${cy + r} A${r},${r} 0 1,0 ${cx},${cy - r}`;

const C = PAINT_COLORS;
export const BROWN = "#8a5a3c";
export const TYRE = "#4a4458";

export const SCENES: Readonly<Record<SceneId, StrokeScene>> = {
  // ── straight lines, top to bottom ────────────────────────────────────────
  rain: {
    id: "rain",
    name: "rain",
    clip: "treat-word-rain",
    strokes: [
      { d: "M150,142 L150,256", colour: C.blue.fill },
      { d: "M200,142 L200,256", colour: C.blue.shade },
      { d: "M250,142 L250,256", colour: C.blue.fill },
    ],
  },
  candles: {
    id: "candles",
    name: "cake",
    clip: "name-cake",
    strokes: [
      { d: "M150,96 L150,164", colour: C.blue.fill },
      { d: "M200,84 L200,164", colour: C.pink.fill },
      { d: "M250,96 L250,164", colour: C.green.fill },
    ],
  },
  flowers: {
    id: "flowers",
    name: "flowers",
    clip: "treat-word-flower",
    strokes: [
      { d: "M120,130 L120,252", colour: C.green.shade },
      { d: "M200,116 L200,252", colour: C.green.shade },
      { d: "M280,130 L280,252", colour: C.green.shade },
    ],
  },
  // ── curves, left to right ────────────────────────────────────────────────
  rainbow: {
    id: "rainbow",
    name: "rainbow",
    clip: "mf-pat-rainbow",
    strokes: [
      { d: "M60,232 A140,140 0 0,1 340,232", colour: C.red.fill },
      { d: "M88,232 A112,112 0 0,1 312,232", colour: C.yellow.fill },
      { d: "M116,232 A84,84 0 0,1 284,232", colour: C.blue.fill },
    ],
  },
  sun: {
    id: "sun",
    name: "sun",
    clip: "name-sun",
    strokes: [
      { d: "M146,128 Q164,104 182,128", colour: BROWN },
      { d: "M218,128 Q236,104 254,128", colour: BROWN },
      { d: "M144,170 Q200,234 256,170", colour: C.red.fill },
    ],
  },
  boat: {
    id: "boat",
    name: "boat",
    clip: "mgc-name-boat",
    strokes: [
      { d: "M30,226 Q65,202 100,226 T170,226 T240,226 T310,226 T380,226", colour: C.blue.fill },
      { d: "M30,264 Q65,240 100,264 T170,264 T240,264 T310,264 T380,264", colour: C.blue.shade },
    ],
  },
  // ── zigzags, left to right ───────────────────────────────────────────────
  mountains: {
    id: "mountains",
    name: "mountains",
    clip: "treat-word-mountain",
    strokes: [
      { d: "M30,252 L95,132 L150,206 L215,86 L280,196 L330,142 L374,252", colour: C.purple.fill },
    ],
  },
  crown: {
    id: "crown",
    name: "crown",
    clip: "blend-word-level4-crown",
    strokes: [
      { d: "M112,172 L124,92 L162,138 L200,76 L238,138 L276,92 L288,172", colour: "#F2B92C" },
    ],
  },
  grass: {
    id: "grass",
    name: "grass",
    clip: "bs-name-grass",
    strokes: [
      {
        d: "M24,242 L48,196 L72,242 L96,196 L120,242 L144,196 L168,242 L192,196 L216,242 L240,196 L264,242 L288,196 L312,242 L336,196 L360,242",
        colour: C.green.shade,
      },
    ],
  },
  // ── circles, from the top round to the left ──────────────────────────────
  car: {
    id: "car",
    name: "car",
    clip: "name-car",
    strokes: [
      { d: ring(132, 204, 32), colour: TYRE },
      { d: ring(286, 204, 32), colour: TYRE },
    ],
  },
  balloons: {
    id: "balloons",
    name: "balloons",
    clip: "bs-name-balloons",
    strokes: [
      { d: ring(120, 112, 40), colour: C.red.fill },
      { d: ring(200, 88, 40), colour: C.yellow.fill },
      { d: ring(280, 112, 40), colour: C.blue.fill },
    ],
  },
  bubbles: {
    id: "bubbles",
    name: "bubbles",
    clip: "bs-name-bubbles",
    strokes: [
      { d: ring(196, 178, 26), colour: C.blue.fill },
      { d: ring(258, 122, 32), colour: C.blue.fill },
      { d: ring(326, 62, 38), colour: C.blue.fill },
    ],
  },
};

export const ROUNDS: Readonly<Record<BsModule, readonly SceneId[]>> = {
  lines: ["rain", "candles", "flowers"],
  curves: ["rainbow", "sun", "boat"],
  zigzags: ["mountains", "crown", "grass"],
  circles: ["car", "balloons", "bubbles"],
};

/** What to do, said after the picture's name as it arrives. */
export const PROMPT: Readonly<Record<BsModule, string>> = {
  lines: "bs-tap-lines",
  curves: "bs-tap-curves",
  zigzags: "bs-tap-zigzags",
  circles: "bs-tap-circles",
};

/** The painted stroke's width, and how near the dots the finger must pass
 *  (drawing units). */
export const STROKE_W = 22;
export const REACH = 28;
/** One dot of the guide every this many units. */
export const STEP = 7;
/** Share of a stroke painted for it to be done. */
export const STROKE_DONE = 0.88;

export const VOICE: GameVoice = { welcome: "bs-welcome", done: "bs-done" };

/** Every lesson has its three pictures, each with strokes. */
export function checkRounds(): string[] {
  const out: string[] = [];
  for (const [m, ids] of Object.entries(ROUNDS)) {
    if (ids.length !== ROUND_TOTAL) out.push(`${m}: ${ids.length} pictures`);
    for (const id of ids) if (!SCENES[id].strokes.length) out.push(`${m}/${id}: no strokes`);
  }
  return out;
}
