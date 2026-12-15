/**
 * THE LANDING PALETTE — the user's six swatches (Dec 5 2026):
 * cream #F6F6EE, glacier (light blue) #95CAC8, teal #4BA998, blush #ECA9C2,
 * navy #29386A, red #B11620. Ink (#1B2547, a deeper navy) is the text colour.
 *
 * Scenes are painted only in cream, glacier, teal and navy. Blush and red
 * live inside cards and icons. Ink text on cream / glacier / teal / blush;
 * white text on navy and red. Glacier is the action colour (buttons).
 */
export const C = {
  cream: "#F6F6EE",
  glacier: "#95CAC8",
  glacierDeep: "#5E9C9A",
  teal: "#4BA998",
  tealDeep: "#2E7D6F",
  blush: "#ECA9C2",
  navy: "#FF7017", // Nex orange, in place of navy
  red: "#573AFF", // electric violet (Nex "portal"), in place of red
  neon: "#C6FF1A",
  ink: "#1B2547",
  white: "#FFFFFF",
} as const;

/** The scenes, in order: their name for the side dots, colour and text colour. */
export const SCENES = [
  { id: "hero", label: "Welcome", bg: C.glacier, fg: C.ink },
  { id: "skills", label: "Skills", bg: C.cream, fg: C.ink },
  { id: "meet", label: "Why it works", bg: C.teal, fg: C.ink },
  { id: "friends", label: "Meet the friends", bg: "#FFDCEB", fg: C.ink },
  { id: "games", label: "Games", bg: C.navy, fg: C.white },
  { id: "steps", label: "How it works", bg: C.cream, fg: C.ink },
  { id: "parents", label: "For parents", bg: C.glacier, fg: C.ink },
  { id: "promise", label: "Our promise", bg: C.navy, fg: C.white },
  { id: "close", label: "The library", bg: C.teal, fg: C.ink },
] as const;

export type SceneId = (typeof SCENES)[number]["id"];

export const sceneOf = (id: SceneId) => SCENES.find((s) => s.id === id) ?? SCENES[0];

/** Accents for cards, icons and charts, each with the text colour that reads on it. */
export const ACCENTS = [
  { bg: C.red, fg: C.white },
  { bg: C.navy, fg: C.white },
  { bg: C.blush, fg: C.ink },
  { bg: C.teal, fg: C.ink },
  { bg: C.glacier, fg: C.ink },
] as const;
