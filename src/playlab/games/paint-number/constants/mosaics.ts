/**
 * Numbers 1–10's hidden pictures: boards of 9 × 7 numbered squares. One tap
 * on a square of the picked number fills every square of that number, so a
 * picture is a handful of taps however many squares it has — and as the
 * numbers go in, the picture appears.
 *
 * Each row is nine characters, a digit per square ("0" is 10). The numbers'
 * colours are the same in every picture, and between them the four pictures
 * use every number from 1 to 10.
 */

import { PAINT_COLORS } from "@games/color-paint/constants/colors";

export const COLS = 9;
export const ROWS = 7;
export const CELL = 40;

/** Each number's colour (the pot and its squares). */
export const NUM_COLOURS: Readonly<Record<number, string>> = {
  1: PAINT_COLORS.red.fill,
  2: PAINT_COLORS.orange.fill,
  3: PAINT_COLORS.yellow.fill,
  4: PAINT_COLORS.green.fill,
  5: PAINT_COLORS.blue.fill,
  6: PAINT_COLORS.purple.fill,
  7: PAINT_COLORS.pink.fill,
  8: "#a8733f",
  9: "#9fdcff",
  10: "#ffffff",
};

export interface Mosaic {
  id: string;
  name: string;
  /** Said when the picture is found. */
  clip: string;
  rows: readonly string[];
}

export const MOSAICS: readonly Mosaic[] = [
  {
    id: "heart",
    name: "heart",
    clip: "name-heart",
    rows: [
      "391199119",
      "917119111",
      "917111111",
      "911111119",
      "991111199",
      "999111993",
      "999919999",
    ],
  },
  {
    id: "sun",
    name: "sun",
    clip: "name-sun",
    rows: [
      "999939999",
      "939222939",
      "992333299",
      "392333293",
      "992333299",
      "939222939",
      "009939900",
    ],
  },
  {
    id: "tree",
    name: "tree",
    clip: "name-tree",
    rows: [
      "999444999",
      "994414499",
      "941444149",
      "944441449",
      "994444499",
      "999989999",
      "444484444",
    ],
  },
  {
    id: "boat",
    name: "sailboat",
    clip: "mgc-name-boat",
    rows: [
      "999969933",
      "999669933",
      "996669999",
      "966669999",
      "111111119",
      "511111155",
      "555555555",
    ],
  },
];

/** A square's number ("0" is 10). */
export const numAt = (m: Mosaic, r: number, c: number) => {
  const n = Number(m.rows[r][c]);
  return n === 0 ? 10 : n;
};

/** The numbers in a picture, smallest first. */
export function numbersOf(m: Mosaic): number[] {
  const s = new Set<number>();
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) s.add(numAt(m, r, c));
  return [...s].sort((a, b) => a - b);
}

/** Self-check: every board 9 × 7 of digits, every number 1–10 used somewhere. */
export function checkMosaics(): string[] {
  const problems: string[] = [];
  const all = new Set<number>();
  for (const m of MOSAICS) {
    if (m.rows.length !== ROWS) problems.push(`${m.id}: ${m.rows.length} rows`);
    for (const row of m.rows)
      if (row.length !== COLS || !/^\d+$/.test(row)) problems.push(`${m.id}: bad row ${row}`);
    numbersOf(m).forEach((n) => all.add(n));
  }
  for (let n = 1; n <= 10; n++) if (!all.has(n)) problems.push(`number ${n} never appears`);
  return problems;
}
