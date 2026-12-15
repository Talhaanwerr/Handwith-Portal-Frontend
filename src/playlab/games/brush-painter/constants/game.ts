/**
 * BRUSH PAINTER — painting with a real brush. An animal stands on the easel
 * in black lines; the child dips the brush in a paint pot and paints it with
 * the finger, stroke by stroke. Each stroke stays inside the part it began in,
 * so nothing spills, and a part counts as painted once most of it is covered
 * (its colour then settles in under the brushwork). Every part painted, the
 * animal is named and comes alive.
 *
 * Four lessons (modules), four animals each:
 *   • dip     — Dip & Paint: any paint on any part, but the brush runs dry —
 *               dip it again (the bristles fade as the paint runs out);
 *   • match   — Match the Dots: each part has a colour dot; only that paint
 *               will go on it (the pot to use wiggles and is named);
 *   • rainbow — Rainbow Brush: one magic pot, and every stroke is a rainbow;
 *               the animal stands in its own world and runs off into it;
 *   • sparkle — Sparkle Brush: glitter in every stroke, under the night sky.
 */

import type { GameVoice, ModuleInfo } from "@shared/kits/ng/constants/kit";
import type { PicId } from "@shared/kits/paint-studio/constants/pictures";
import type { BrushKind } from "@shared/kits/paint-studio/components/BrushPicture";

export type BpModule = "dip" | "match" | "rainbow" | "sparkle";

export const TITLE = "Brush Painter";
export const STORE_KEY = "brush-painter-progress";
export const ROUND_TOTAL = 4;

export const MODULES: readonly ModuleInfo<BpModule>[] = [
  {
    id: "dip",
    name: "Dip & Paint",
    tag: "Dip the brush in paint and paint the animal",
    accent: "#F28C28",
    edge: "#B8651A",
    clip: "bp-mode-dip",
  },
  {
    id: "match",
    name: "Match the Dots",
    tag: "Paint each part the colour of its dot",
    accent: "#2F8FCB",
    edge: "#1F6A99",
    clip: "bp-mode-match",
  },
  {
    id: "rainbow",
    name: "Rainbow Brush",
    tag: "Paint with a magic rainbow brush and watch the animal come alive",
    accent: "#E24FB0",
    edge: "#A8327F",
    clip: "bp-mode-rainbow",
  },
  {
    id: "sparkle",
    name: "Sparkle Brush",
    tag: "Paint with glittery paint under the night sky",
    accent: "#7B6CF2",
    edge: "#5447B8",
    clip: "bp-mode-sparkle",
  },
];

export const ROUNDS: Readonly<Record<BpModule, readonly PicId[]>> = {
  dip: ["fish", "turtle", "duck", "lion"],
  match: ["butterfly", "frog", "whale", "owl"],
  rainbow: ["whale", "butterfly", "fish", "frog"],
  sparkle: ["owl", "lion", "turtle", "duck"],
};

/** What the brush lays down in each lesson. */
export const BRUSH: Readonly<Record<BpModule, BrushKind>> = {
  dip: "solid",
  match: "solid",
  rainbow: "rainbow",
  sparkle: "sparkle",
};

/** Lessons whose brush runs out of paint and must be dipped again. */
export const RUNS_DRY: ReadonlySet<BpModule> = new Set(["dip"]);

/** What to do, said after the animal's name as it arrives. */
export const PROMPT: Readonly<Record<BpModule, string>> = {
  dip: "bp-tap-dip",
  match: "bp-tap-match",
  rainbow: "bp-tap-rainbow",
  sparkle: "bp-tap-sparkle",
};

/** The brush touched the paper with no paint on it (or ran dry). */
export const DIP_AGAIN = "bp-dip-again";
/** The first touch of the paper before any pot. */
export const DIP_FIRST = "bp-dip-first";

export const VOICE: GameVoice = { welcome: "bp-welcome", done: "bp-done" };
