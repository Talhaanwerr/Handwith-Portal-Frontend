/**
 * PAINT BY NUMBER — colours and counting. An animal on the studio table has a
 * mark on every part; the child picks the matching pot and taps the part.
 * The right pot fills it; the wrong one makes the part flash and the line
 * says to look again (a miss — fewer stars, never a dead end).
 *
 * Three lessons (modules), four pictures each:
 *   • dots    — Match the Dot: each part has a dot of its colour; 2–3 pots;
 *   • numbers — Numbers 1–5: each part has a number, each pot its number and
 *               colour; the number is said when a pot is picked;
 *   • mosaic  — Numbers 1–10: a board of numbered squares hides a picture;
 *               one tap on a square fills every square of that number, and
 *               the picture appears.
 */

import { RAINBOW_ORDER, type PaintColorId } from "@games/color-paint/constants/colors";
import type { GameVoice, ModuleInfo } from "@games/number-groups/constants/kit";
import { PICTURES, type PicId } from "@games/paint-studio/constants/pictures";
import { checkMosaics } from "@games/paint-number/constants/mosaics";

export type PnModule = "dots" | "numbers" | "mosaic";

export const TITLE = "Paint by Number";
export const STORE_KEY = "paint-number-progress";
export const ROUND_TOTAL = 4;

export const MODULES: readonly ModuleInfo<PnModule>[] = [
  {
    id: "dots",
    name: "Match the Dot",
    tag: "Pick the colour of the dot and paint that part",
    accent: "#F2A516",
    edge: "#B97A08",
    clip: "pn-mode-dots",
  },
  {
    id: "numbers",
    name: "Numbers 1 to 5",
    tag: "Find the number and paint with its colour",
    accent: "#2F8FCB",
    edge: "#1F6C9C",
    clip: "pn-mode-numbers",
  },
  {
    id: "mosaic",
    name: "Numbers 1 to 10",
    tag: "Paint the numbers to find the hidden picture",
    accent: "#4CAF50",
    edge: "#2E7D32",
    clip: "pn-mode-mosaic",
  },
];

/** A picture with its own colours for a lesson (default: the picture's). */
export interface PnPicture {
  pic: PicId;
  colours?: Readonly<Record<string, PaintColorId>>;
}

/** Match the Dot: no more than three colours a picture. */
export const DOT_ROUNDS: readonly PnPicture[] = [
  { pic: "duck", colours: { body: "yellow", head: "yellow", beak: "orange", wing: "blue" } },
  { pic: "fish", colours: { tail: "red", fins: "red", body: "yellow", stripe: "blue" } },
  { pic: "frog", colours: { legs: "green", body: "green", eyes: "yellow", belly: "orange" } },
  { pic: "butterfly" },
];

/** Numbers 1–5: three to five colours, one number each. */
export const NUMBER_ROUNDS: readonly PnPicture[] = [
  { pic: "lion" },
  { pic: "turtle" },
  { pic: "whale" },
  { pic: "owl" },
];

/** A part's colour in a lesson's picture. */
export function colourOf(r: PnPicture, part: string): PaintColorId {
  const p = PICTURES[r.pic].parts.find((x) => x.id === part);
  return r.colours?.[part] ?? p?.colour ?? "red";
}

/** The picture's colours in rainbow order — its pots, and (from 1) its numbers. */
export function coloursOf(r: PnPicture): PaintColorId[] {
  const used = new Set(PICTURES[r.pic].parts.map((p) => colourOf(r, p.id)));
  return RAINBOW_ORDER.filter((c) => used.has(c));
}

export const PROMPT: Readonly<Record<PnModule, string>> = {
  dots: "pn-tap-dots",
  numbers: "pn-tap-numbers",
  mosaic: "pn-tap-mosaic",
};
/** A wrong pot: "Oops! Look at the dot." / "…at the number." */
export const TRY_AGAIN: Readonly<Record<PnModule, string>> = {
  dots: "pn-try-dot",
  numbers: "pn-try-number",
  mosaic: "pn-try-number",
};
/** A part tapped before any pot is picked. */
export const PICK_FIRST = "pn-pick-first";

export const VOICE: GameVoice = { welcome: "pn-welcome", done: "pn-done" };

/** Self-check: dots rounds have 2–3 colours, numbers rounds 3–5 and between
 *  them every number 1–5. */
export function checkRounds(): string[] {
  const problems: string[] = [];
  for (const r of DOT_ROUNDS) {
    const n = coloursOf(r).length;
    if (n < 2 || n > 3) problems.push(`dots ${r.pic}: ${n} colours`);
  }
  let most = 0;
  for (const r of NUMBER_ROUNDS) {
    const n = coloursOf(r).length;
    if (n < 3 || n > 5) problems.push(`numbers ${r.pic}: ${n} colours`);
    most = Math.max(most, n);
  }
  if (most < 5) problems.push("numbers: 5 never appears");
  problems.push(...checkMosaics());
  return problems;
}
