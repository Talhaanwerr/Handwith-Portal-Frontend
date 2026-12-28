/**
 * The Arctic World's art palette — the named colours the penguin
 * (ArcticAnimals.tsx) is drawn with. ART DIRECTION, local to the artwork per
 * the tokens.ts rule; outlines are a darker shade of the fill, never black.
 */
export const A = {
  // snow
  WHITE: "#FFFFFF",
  SNOW_LINE: "#8FB8D4",

  // ice
  ICE_CORE: "#2B6C9A",

  // animals
  PENGUIN_INK: "#2E3A48",
  PENGUIN_DEEP: "#1F2833",
  OWL_MARK: "#C9D6E2",

  // warm accents — the cozy exceptions
  FIRE_DEEP: "#E2712B",
  CARROT: "#F0A63C",

  // shared ink for eyes
  INK: "#2D2A32",
} as const;
