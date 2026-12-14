/**
 * The paints in Paint Studio's pots: Color & Paint's seven colours (the same
 * swatches, so a pot and its word match the rest of the portal), and the
 * pattern pots of Magic Fill's Patterns & Glitter — a colour with something
 * on it (stripes, dots, stars, hearts, zigzags), glitter, and a rainbow.
 */

import { PAINT_COLORS, RAINBOW_ORDER, type PaintColorId } from "@shared/art/paintColors";

export type PatternId = "stripes" | "dots" | "stars" | "hearts" | "zigzag" | "glitter" | "rainbow";
/** What a pot holds: a plain colour or a pattern. */
export type PaintId = PaintColorId | PatternId;

export interface PatternInfo {
  id: PatternId;
  label: string;
  /** "Stripes!" — said when its pot is picked. */
  clip: string;
  /** The ground colour and the motif's colour. */
  base: string;
  motif: string;
}

export const PATTERNS: Readonly<Record<PatternId, PatternInfo>> = {
  stripes: {
    id: "stripes",
    label: "stripes",
    clip: "mf-pat-stripes",
    base: PAINT_COLORS.red.fill,
    motif: "#ffffff",
  },
  dots: {
    id: "dots",
    label: "dots",
    clip: "mf-pat-dots",
    base: PAINT_COLORS.blue.fill,
    motif: "#ffffff",
  },
  stars: {
    id: "stars",
    label: "stars",
    clip: "mf-pat-stars",
    base: PAINT_COLORS.purple.fill,
    motif: "#ffe066",
  },
  hearts: {
    id: "hearts",
    label: "hearts",
    clip: "mf-pat-hearts",
    base: PAINT_COLORS.pink.fill,
    motif: "#ffffff",
  },
  zigzag: {
    id: "zigzag",
    label: "zigzags",
    clip: "mf-pat-zigzag",
    base: PAINT_COLORS.green.fill,
    motif: "#fff3a6",
  },
  glitter: {
    id: "glitter",
    label: "glitter",
    clip: "mf-pat-glitter",
    base: "#f2b92c",
    motif: "#ffffff",
  },
  rainbow: {
    id: "rainbow",
    label: "rainbow",
    clip: "mf-pat-rainbow",
    base: PAINT_COLORS.red.fill,
    motif: "#ffffff",
  },
};

export const PATTERN_POTS: readonly PatternId[] = [
  "stripes",
  "dots",
  "stars",
  "hearts",
  "zigzag",
  "glitter",
  "rainbow",
];

/** The plain pots, in rainbow order. */
export const COLOUR_POTS: readonly PaintColorId[] = RAINBOW_ORDER;

export const isPattern = (p: PaintId): p is PatternId => p in PATTERNS;

/** Said when a plain pot is picked: "That one is red." (Color & Shape
 *  Friends' recorded lines — every colour has one). */
export const colourWordClip = (c: PaintColorId) => `friends-is-${c}`;

/** The clip for a pot. */
export const potClip = (p: PaintId) => (isPattern(p) ? PATTERNS[p].clip : colourWordClip(p));

/** The label for a pot (screen readers). A pot of a colour that is not one
 *  of the paints (Mix & Paint's white) is called by its own name. */
export const potLabel = (p: PaintId) =>
  isPattern(p) ? PATTERNS[p].label : (PAINT_COLORS[p]?.label ?? String(p));

/** A pot's paint as an SVG fill: a colour, or the pattern defined under `uid`. */
export function paintFill(p: PaintId, uid: string): string {
  return isPattern(p) ? `url(#${uid}-pat-${p})` : PAINT_COLORS[p].fill;
}
