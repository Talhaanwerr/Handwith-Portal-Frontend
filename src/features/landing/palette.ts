/**
 * THE LANDING PALETTE (Dec 16 2026): the colourful set the landing story had
 * before the light Library accents, with two swaps the user asked for:
 * sunshine yellow where the neon lime was, and blue where the dark teal was.
 *
 * Scenes are painted in cream, glacier (the light teal), blue, pink and orange.
 * Ink text on cream / glacier / blue / blush / sun; white text on orange,
 * violet and deep blue. The other Library pages do not use this file's bright
 * set: they are white with the lib-* accents in globals.css.
 */
export const C = {
  cream: "#F6F6EE",
  glacier: "#95CAC8",
  glacierDeep: "#5E9C9A",
  blue: "#5FA5F5",
  blueDeep: "#2B5FD9",
  blush: "#ECA9C2",
  orange: "#FF7017",
  violet: "#573AFF",
  sun: "#7BE0A8", // mint accent (Dec 16; was yellow #FFD23F)
  ink: "#1B2547",
  white: "#FFFFFF",
} as const;

/** The scenes, in order: their name for the side dots, colour and text colour. */
export const SCENES = [
  { id: "hero", label: "Welcome", bg: C.glacier, fg: C.ink },
  { id: "skills", label: "Skills", bg: C.cream, fg: C.ink },
  { id: "meet", label: "Why it works", bg: C.blue, fg: C.ink },
  { id: "friends", label: "Meet the friends", bg: "#FFDCEB", fg: C.ink },
  { id: "steps", label: "How it works", bg: C.cream, fg: C.ink },
  { id: "parents", label: "For parents", bg: C.glacier, fg: C.ink },
  { id: "promise", label: "Our promise", bg: C.orange, fg: C.white },
  { id: "close", label: "The library", bg: C.blue, fg: C.ink },
] as const;

export type SceneId = (typeof SCENES)[number]["id"];

export const sceneOf = (id: SceneId) => SCENES.find((s) => s.id === id) ?? SCENES[0];

/** Accents for cards, icons and charts, each with the text colour that reads on it. */
export const ACCENTS = [
  { bg: C.violet, fg: C.white },
  { bg: C.orange, fg: C.white },
  { bg: C.blush, fg: C.ink },
  { bg: C.blue, fg: C.ink },
  { bg: C.glacier, fg: C.ink },
] as const;
