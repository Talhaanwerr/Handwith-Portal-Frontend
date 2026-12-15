/**
 * MAGIC FILL — a colouring book where nothing can look bad. An animal stands
 * on the studio table in black lines; the child picks a paint pot and taps
 * a part, and the paint spreads out from the finger. Any paint on any part —
 * and a part can be painted again. When every part has paint, the animal is
 * named and wiggles with joy (or, in Bring It Alive, runs off into its world).
 *
 * Three lessons (modules), four animals each:
 *   • splash   — Colour Splash: seven colour pots, each colour said aloud;
 *   • patterns — Patterns & Glitter: stripes, dots, stars, hearts, zigzags,
 *                glitter and a rainbow;
 *   • alive    — Bring It Alive: the animal stands in its own world, and when
 *                it is done it swims, flies, hops or walks away.
 */

import type { GameVoice, ModuleInfo } from "@shared/kits/ng/constants/kit";
import type { PicId } from "@shared/kits/paint-studio/constants/pictures";

export type MfModule = "splash" | "patterns" | "alive";

export const TITLE = "Magic Fill";
export const STORE_KEY = "magic-fill-progress";
export const ROUND_TOTAL = 4;

export const MODULES: readonly ModuleInfo<MfModule>[] = [
  {
    id: "splash",
    name: "Colour Splash",
    tag: "Pick a colour and tap the picture to fill it",
    accent: "#E8574F",
    edge: "#B83A34",
    clip: "mf-mode-splash",
  },
  {
    id: "patterns",
    name: "Patterns & Glitter",
    tag: "Fill the picture with stripes, dots, stars and glitter",
    accent: "#9B5DE5",
    edge: "#6F3BB8",
    clip: "mf-mode-patterns",
  },
  {
    id: "alive",
    name: "Bring It Alive",
    tag: "Colour the animal and watch it come alive",
    accent: "#2FA8A0",
    edge: "#1E7A74",
    clip: "mf-mode-alive",
  },
];

export const ROUNDS: Readonly<Record<MfModule, readonly PicId[]>> = {
  splash: ["fish", "owl", "turtle", "lion"],
  patterns: ["butterfly", "whale", "duck", "frog"],
  alive: ["frog", "butterfly", "whale", "lion"],
};

/** What to do, said after the animal's name as it arrives. */
export const PROMPT: Readonly<Record<MfModule, string>> = {
  splash: "mf-tap-splash",
  patterns: "mf-tap-patterns",
  alive: "mf-tap-alive",
};

export const VOICE: GameVoice = { welcome: "mf-welcome", done: "mf-done" };
