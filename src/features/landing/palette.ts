/**
 * THE LANDING PALETTE (Dec 15 2026): the Library's own light accents, so the
 * landing and the Library read as one product (same values as the lib-*
 * tokens in globals.css).
 *
 * White page. Lilac, sky and soft neon, each with a deeper tone, paint the
 * scenes, cards and highlights. Violet is only for buttons and "you are here".
 * Ink is the text colour on every colour here; only violet takes white text.
 */
export const C = {
  white: "#FFFFFF",
  lilac: "#ECE6FF",
  lilacDeep: "#D3C6FF",
  sky: "#DFF0FF",
  skyDeep: "#B5DCFF",
  neon: "#D1F075",
  neonSoft: "#F0FAD1",
  violet: "#573AFF",
  ink: "#1B2547",
  /** old name for violet, still used by browse/catalog.ts */
  red: "#573AFF",
} as const;

/** The scenes, in order: their name for the side dots, colour and text colour. */
export const SCENES = [
  { id: "hero", label: "Welcome", bg: C.lilac, fg: C.ink },
  { id: "skills", label: "Skills", bg: C.white, fg: C.ink },
  { id: "meet", label: "Why it works", bg: C.sky, fg: C.ink },
  { id: "friends", label: "Meet the friends", bg: C.neonSoft, fg: C.ink },
  { id: "games", label: "Games", bg: C.lilacDeep, fg: C.ink },
  { id: "steps", label: "How it works", bg: C.white, fg: C.ink },
  { id: "parents", label: "For parents", bg: C.sky, fg: C.ink },
  { id: "promise", label: "Our promise", bg: C.neonSoft, fg: C.ink },
  { id: "close", label: "The library", bg: C.lilac, fg: C.ink },
] as const;

export type SceneId = (typeof SCENES)[number]["id"];

export const sceneOf = (id: SceneId) => SCENES.find((s) => s.id === id) ?? SCENES[0];

/** Accents for cards, icons and charts, each with the text colour that reads on it. */
export const ACCENTS = [
  { bg: C.lilacDeep, fg: C.ink },
  { bg: C.skyDeep, fg: C.ink },
  { bg: C.neon, fg: C.ink },
  { bg: C.lilac, fg: C.ink },
  { bg: C.sky, fg: C.ink },
] as const;
