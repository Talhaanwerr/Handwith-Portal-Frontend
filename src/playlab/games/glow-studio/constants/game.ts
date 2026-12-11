/**
 * GLOW STUDIO — neon painting on a dark board under the night sky, where
 * every line glows and nothing can look bad.
 *
 * Three lessons (modules), four rounds each:
 *   • trace  — Trace & Glow: follow a dotted shape with a neon finger; each
 *              dot lights up as it is passed, and the finished shape fills
 *              with light (a star, a heart, a moon, a fish);
 *   • mirror — Mirror Magic: draw anywhere and every line is mirrored round
 *              the board into a butterfly, a flower, a snowflake, a star;
 *              the colour changes as the line goes; a tick when it is done;
 *   • stamp  — Stamp the Night: stamp glowing stars, moons, fireflies and
 *              planets into the sky, counting the ones asked for out loud.
 */

import type { GameVoice, ModuleInfo } from "@shared/kits/ng/constants/kit";
import { circle, path, star } from "@shared/kits/paint-studio/constants/shapes";

export type GsModule = "trace" | "mirror" | "stamp";

export const TITLE = "Glow Studio";
export const STORE_KEY = "glow-studio-progress";
export const ROUND_TOTAL = 4;

export const MODULES: readonly ModuleInfo<GsModule>[] = [
  {
    id: "trace",
    name: "Trace & Glow",
    tag: "Trace the dots with a glowing finger",
    accent: "#21C6E8",
    edge: "#1590AA",
    clip: "gs-mode-trace",
  },
  {
    id: "mirror",
    name: "Mirror Magic",
    tag: "Draw and watch your lines turn into magic patterns",
    accent: "#E24FB0",
    edge: "#A8327F",
    clip: "gs-mode-mirror",
  },
  {
    id: "stamp",
    name: "Stamp the Night",
    tag: "Stamp glowing stars and moons into the night sky",
    accent: "#7B6CF2",
    edge: "#5447B8",
    clip: "gs-mode-stamp",
  },
];

/** The board's drawing box (both canvases and their SVGs). */
export const BOX = 300;

export interface TraceShape {
  id: string;
  name: string;
  clip: string;
  d: string;
  /** Its neon. */
  glow: string;
}

export const TRACE_SHAPES: readonly TraceShape[] = [
  {
    id: "star",
    name: "star",
    clip: "name-star",
    d: star(150, 160, 128, 54).d,
    glow: "#ffe14d",
  },
  {
    id: "heart",
    name: "heart",
    clip: "name-heart",
    d: path(
      "M150,262 C66,204 18,144 36,92 C54,40 124,36 150,94 C176,36 246,40 264,92 C282,144 234,204 150,262 Z"
    ).d,
    glow: "#ff5fa8",
  },
  {
    id: "moon",
    name: "moon",
    clip: "name-moon",
    d: "M196,30 A124,124 0 1,0 196,270 A100,100 0 1,1 196,30 Z",
    glow: "#7df9ff",
  },
  {
    id: "fish",
    name: "fish",
    clip: "name-fish",
    d: path("M30,150 Q100,50 196,84 L272,40 L250,150 L272,260 L196,216 Q100,250 30,150 Z").d,
    glow: "#7dff8a",
  },
];

/** Dots along a traced shape. */
export const TRACE_DOTS = 40;
/** How near the finger must pass a dot to light it (board units). */
export const TRACE_REACH = 24;
/** Share of the dots that finishes the shape. */
export const TRACE_DONE = 0.9;

export interface MirrorSpec {
  id: string;
  name: string;
  /** Said when it is done: its name. */
  clip: string;
  /** Copies round the centre. */
  folds: number;
  /** Each copy mirrored too (a butterfly is one fold, mirrored). */
  mirror: boolean;
}

export const MIRRORS: readonly MirrorSpec[] = [
  { id: "butterfly", name: "butterfly", clip: "name-butterfly", folds: 1, mirror: true },
  { id: "flower", name: "flower", clip: "name-flower", folds: 6, mirror: false },
  { id: "snowflake", name: "snowflake", clip: "gs-name-snowflake", folds: 6, mirror: true },
  { id: "star", name: "star", clip: "name-star", folds: 8, mirror: true },
];

/** Ink (board units of line drawn) before the tick appears. */
export const MIRROR_INK = 700;

export type StampKind = "star" | "moon" | "firefly" | "planet";
export const STAMP_KINDS: readonly StampKind[] = ["star", "moon", "firefly", "planet"];

export interface StampSpec {
  kind: StampKind;
  count: number;
  /** "Stamp three stars in the sky!" */
  clip: string;
}

export const STAMP_ROUNDS: readonly StampSpec[] = [
  { kind: "star", count: 3, clip: "gs-stamp-star-3" },
  { kind: "moon", count: 4, clip: "gs-stamp-moon-4" },
  { kind: "firefly", count: 5, clip: "gs-stamp-firefly-5" },
  { kind: "planet", count: 6, clip: "gs-stamp-planet-6" },
];

/** The most stamps one sky takes. */
export const STAMP_MAX = 30;

/** The stamps' own drawings (a 100 × 100 box), glowing. */
export const STAMP_ART: Readonly<Record<StampKind, { d: string; fill: string; glow: string }>> = {
  star: { d: star(50, 54, 44, 19).d, fill: "#ffe14d", glow: "#ffd23a" },
  moon: { d: "M62,8 A44,44 0 1,0 62,92 A36,36 0 1,1 62,8 Z", fill: "#fff3b0", glow: "#ffe98a" },
  firefly: { d: circle(50, 54, 22).d, fill: "#c8ff4d", glow: "#b6ff3a" },
  planet: { d: circle(50, 50, 28).d, fill: "#c38bff", glow: "#a86bff" },
};

export const PROMPT: Readonly<Record<"trace" | "mirror", string>> = {
  trace: "gs-tap-trace",
  mirror: "gs-tap-mirror",
};
/** Mirror Magic: the tick has appeared. */
export const TAP_DONE = "gs-tap-done";

export const VOICE: GameVoice = { welcome: "gs-welcome", done: "gs-done" };
