/**
 * PAINT STUDIO'S PICTURES — eight chunky animals drawn as colouring-book line
 * art in one 400 × 300 box, shared by Magic Fill and Paint by Number.
 *
 * A picture is a short list of PARTS painted in order (a later part sits on
 * top of an earlier one, so a belly sits on a body). Each part is one closed
 * shape — or several that fill together, like two ears — with the colour it
 * "really" is (the finished picture, the Paint by Number colour), and `at`, a
 * point inside it where the teaching hand taps and the number sits.
 * `details` are ink lines never coloured (a mouth); `trims` are small shapes
 * drawn already filled and never tapped (an eye).
 *
 * Every part is at least 40 units across its narrowest way, so it is a real
 * tap target on a 568 × 320 phone. `checkPictures()` holds the data to that.
 */

import type { PaintColorId } from "@games/color-paint/constants/colors";
import {
  bumpy,
  circle,
  ellipse,
  merge,
  path,
  rrect,
  type Shape,
} from "@games/paint-studio/constants/shapes";

export const PIC_W = 400;
export const PIC_H = 300;

export interface PicPart {
  id: string;
  /** For screen readers: "the tail". */
  name: string;
  colour: PaintColorId;
  shape: Shape;
  at: readonly [number, number];
}

export interface Trim {
  d: string;
  fill: string;
  opacity?: number;
}

/** How a finished animal comes alive and leaves (Bring It Alive). */
export type Motion = "swim" | "fly" | "hop" | "walk";
/** The scene it lives in. */
export type Scene = "sea" | "sky" | "park";

export type PicId = "fish" | "butterfly" | "turtle" | "owl" | "frog" | "whale" | "duck" | "lion";

export interface Picture {
  id: PicId;
  name: string;
  /** Its name, said as it arrives and again when it is finished. */
  clip: string;
  parts: readonly PicPart[];
  details: readonly string[];
  trims: readonly Trim[];
  motion: Motion;
  scene: Scene;
}

const INK = "#3a3247";
const WHITE = "#ffffff";

/** A friendly eye: white, a dark pupil looking forward, a glint. */
function eye(x: number, y: number, r: number, look = 0.25): Trim[] {
  return [
    { d: circle(x, y, r).d, fill: WHITE },
    { d: circle(x + r * look, y, r * 0.55).d, fill: INK },
    { d: circle(x + r * look + r * 0.18, y - r * 0.2, r * 0.18).d, fill: WHITE },
  ];
}
/** A dot eye with a glint, for faces drawn small. */
function dotEye(x: number, y: number, r: number): Trim[] {
  return [
    { d: circle(x, y, r).d, fill: INK },
    { d: circle(x + r * 0.35, y - r * 0.35, r * 0.35).d, fill: WHITE },
  ];
}

export const PICTURES: Readonly<Record<PicId, Picture>> = {
  fish: {
    id: "fish",
    name: "fish",
    clip: "name-fish",
    motion: "swim",
    scene: "sea",
    parts: [
      {
        id: "tail",
        name: "tail",
        colour: "orange",
        shape: path("M132,150 Q92,118 30,74 Q58,150 30,226 Q92,182 132,150 Z"),
        at: [70, 150],
      },
      {
        id: "fins",
        name: "fins",
        colour: "red",
        shape: merge(
          path("M150,112 Q176,20 286,58 Q302,90 292,112 Z"),
          path("M178,186 Q204,272 264,266 Q274,232 262,186 Z")
        ),
        at: [236, 62],
      },
      {
        id: "body",
        name: "body",
        colour: "yellow",
        shape: ellipse(220, 150, 122, 76),
        at: [150, 150],
      },
      {
        id: "stripe",
        name: "stripe",
        colour: "blue",
        shape: path("M198,80 Q226,150 198,220 L248,220 Q276,150 248,80 Z"),
        at: [236, 150],
      },
    ],
    details: ["M342,160 Q330,172 316,164", "M276,112 Q292,150 276,188"],
    trims: eye(304, 126, 17),
  },

  butterfly: {
    id: "butterfly",
    name: "butterfly",
    clip: "name-butterfly",
    motion: "fly",
    scene: "sky",
    parts: [
      {
        id: "wing-tl",
        name: "top left wing",
        colour: "pink",
        shape: path("M194,140 C150,26 58,20 50,88 C44,144 116,168 194,152 Z"),
        at: [118, 118],
      },
      {
        id: "wing-tr",
        name: "top right wing",
        colour: "pink",
        shape: path("M206,140 C250,26 342,20 350,88 C356,144 284,168 206,152 Z"),
        at: [282, 118],
      },
      {
        id: "wing-bl",
        name: "bottom left wing",
        colour: "purple",
        shape: path("M194,158 C130,154 72,186 92,240 C112,288 180,256 194,176 Z"),
        at: [124, 232],
      },
      {
        id: "wing-br",
        name: "bottom right wing",
        colour: "purple",
        shape: path("M206,158 C270,154 328,186 308,240 C288,288 220,256 206,176 Z"),
        at: [276, 232],
      },
      {
        id: "body",
        name: "body",
        colour: "blue",
        shape: merge(rrect(178, 84, 44, 176, 22), circle(200, 72, 28)),
        at: [200, 180],
      },
    ],
    details: ["M190,48 Q178,22 160,14", "M210,48 Q222,22 240,14", "M191,74 Q200,82 209,74"],
    trims: [
      { d: circle(104, 80, 16).d, fill: WHITE, opacity: 0.7 },
      { d: circle(296, 80, 16).d, fill: WHITE, opacity: 0.7 },
      { d: circle(132, 232, 11).d, fill: WHITE, opacity: 0.7 },
      { d: circle(268, 232, 11).d, fill: WHITE, opacity: 0.7 },
      { d: circle(160, 14, 8).d, fill: INK },
      { d: circle(240, 14, 8).d, fill: INK },
      ...dotEye(189, 62, 5),
      ...dotEye(211, 62, 5),
    ],
  },

  turtle: {
    id: "turtle",
    name: "turtle",
    clip: "name-turtle",
    motion: "walk",
    scene: "park",
    parts: [
      {
        id: "legs",
        name: "legs",
        colour: "green",
        shape: merge(
          rrect(92, 196, 52, 66, 24),
          rrect(256, 196, 52, 66, 24),
          path("M80,194 L36,214 L84,224 Z")
        ),
        at: [118, 248],
      },
      {
        id: "head",
        name: "head",
        colour: "green",
        shape: circle(338, 176, 42),
        at: [344, 196],
      },
      {
        id: "shell",
        name: "shell",
        colour: "orange",
        shape: path("M64,212 Q66,84 200,80 Q334,84 336,212 Z"),
        at: [100, 172],
      },
      {
        id: "panel",
        name: "pattern",
        colour: "yellow",
        shape: path("M166,110 L234,110 L268,156 L234,198 L166,198 L132,156 Z"),
        at: [200, 156],
      },
      {
        id: "rim",
        name: "shell's edge",
        colour: "red",
        shape: rrect(52, 196, 296, 32, 16),
        at: [200, 212],
      },
    ],
    details: [
      "M166,110 L132,90",
      "M234,110 L268,90",
      "M132,156 L70,168",
      "M268,156 L330,168",
      "M350,194 Q360,202 372,192",
    ],
    trims: dotEye(350, 166, 8),
  },

  owl: {
    id: "owl",
    name: "owl",
    clip: "name-owl",
    motion: "fly",
    scene: "sky",
    parts: [
      {
        id: "wings",
        name: "wings",
        colour: "purple",
        shape: merge(
          path("M120,128 Q14,202 112,274 Q150,206 140,128 Z"),
          path("M280,128 Q386,202 288,274 Q250,206 260,128 Z")
        ),
        at: [84, 204],
      },
      {
        id: "body",
        name: "body",
        colour: "blue",
        shape: path(
          "M112,122 L118,40 L166,74 Q200,64 234,74 L282,40 L288,122 Q300,284 200,288 Q100,284 112,122 Z"
        ),
        at: [126, 238],
      },
      {
        id: "belly",
        name: "tummy",
        colour: "yellow",
        shape: ellipse(200, 214, 60, 64),
        at: [200, 242],
      },
      {
        id: "eyes",
        name: "eyes",
        colour: "orange",
        shape: merge(circle(158, 126, 38), circle(242, 126, 38)),
        at: [130, 126],
      },
      {
        id: "beak",
        name: "beak",
        colour: "red",
        shape: path("M176,154 L224,154 L200,200 Z"),
        at: [200, 168],
      },
    ],
    details: [
      "M176,214 Q186,224 196,214",
      "M204,214 Q214,224 224,214",
      "M190,244 Q200,254 210,244",
    ],
    trims: [...dotEye(166, 126, 18), ...dotEye(234, 126, 18)],
  },

  frog: {
    id: "frog",
    name: "frog",
    clip: "name-frog",
    motion: "hop",
    scene: "park",
    parts: [
      {
        id: "legs",
        name: "legs",
        colour: "green",
        shape: merge(
          ellipse(102, 236, 58, 34),
          ellipse(298, 236, 58, 34),
          ellipse(150, 280, 36, 16),
          ellipse(250, 280, 36, 16)
        ),
        at: [68, 236],
      },
      {
        id: "body",
        name: "body",
        colour: "green",
        shape: ellipse(200, 194, 124, 86),
        at: [104, 180],
      },
      {
        id: "eyes",
        name: "eyes",
        colour: "yellow",
        shape: merge(circle(142, 110, 42), circle(258, 110, 42)),
        at: [112, 90],
      },
      {
        id: "belly",
        name: "tummy",
        colour: "yellow",
        shape: ellipse(200, 230, 74, 46),
        at: [200, 242],
      },
    ],
    details: ["M146,172 Q200,206 254,172"],
    trims: [...eye(142, 104, 18, 0.1), ...eye(258, 104, 18, 0.1)],
  },

  whale: {
    id: "whale",
    name: "whale",
    clip: "name-whale",
    motion: "swim",
    scene: "sea",
    parts: [
      {
        id: "tail",
        name: "tail",
        colour: "blue",
        shape: path(
          "M136,176 Q90,170 70,132 Q40,120 22,82 Q70,82 96,110 Q96,72 124,52 Q150,110 146,176 Z"
        ),
        at: [100, 134],
      },
      {
        id: "body",
        name: "body",
        colour: "blue",
        shape: path("M112,170 Q112,80 240,80 Q352,80 364,168 Q366,244 240,244 Q128,244 112,170 Z"),
        at: [190, 126],
      },
      {
        id: "belly",
        name: "tummy",
        colour: "yellow",
        shape: path("M126,186 Q240,222 356,182 Q352,242 240,243 Q138,242 126,186 Z"),
        at: [300, 222],
      },
      {
        id: "fin",
        name: "flipper",
        colour: "purple",
        shape: path("M196,200 Q206,266 270,270 Q262,226 250,198 Z"),
        at: [236, 244],
      },
      {
        id: "spout",
        name: "water spout",
        colour: "green",
        shape: path("M250,86 Q236,40 196,32 Q246,18 268,50 Q290,18 340,32 Q300,40 286,86 Z"),
        at: [268, 64],
      },
    ],
    details: ["M326,196 Q348,194 360,178"],
    trims: dotEye(312, 148, 10),
  },

  duck: {
    id: "duck",
    name: "duck",
    clip: "name-duck",
    motion: "swim",
    scene: "sea",
    parts: [
      {
        id: "body",
        name: "body",
        colour: "yellow",
        shape: path(
          "M64,136 Q102,172 146,166 Q222,156 292,166 Q346,176 334,210 Q318,262 200,262 Q90,262 76,208 Q66,176 64,136 Z"
        ),
        at: [118, 226],
      },
      {
        id: "head",
        name: "head",
        colour: "yellow",
        shape: circle(286, 104, 56),
        at: [268, 76],
      },
      {
        id: "beak",
        name: "beak",
        colour: "orange",
        shape: path("M324,88 Q396,94 390,124 Q358,146 320,130 Z"),
        at: [362, 114],
      },
      {
        id: "wing",
        name: "wing",
        colour: "green",
        shape: path("M144,192 Q200,156 262,184 Q238,244 168,232 Z"),
        at: [204, 206],
      },
    ],
    details: [],
    trims: dotEye(298, 92, 10),
  },

  lion: {
    id: "lion",
    name: "lion",
    clip: "name-lion",
    motion: "walk",
    scene: "park",
    parts: [
      {
        id: "mane",
        name: "mane",
        colour: "orange",
        shape: bumpy(200, 152, 124, 12, 10),
        at: [96, 196],
      },
      {
        id: "ears",
        name: "ears",
        colour: "yellow",
        shape: merge(circle(136, 76, 32), circle(264, 76, 32)),
        at: [120, 62],
      },
      {
        id: "face",
        name: "face",
        colour: "yellow",
        shape: circle(200, 160, 82),
        at: [150, 116],
      },
      {
        id: "muzzle",
        name: "nose and mouth",
        colour: "pink",
        shape: ellipse(200, 200, 50, 36),
        at: [174, 210],
      },
    ],
    details: ["M200,194 L200,206", "M200,206 Q188,218 176,210", "M200,206 Q212,218 224,210"],
    trims: [
      { d: circle(136, 78, 14).d, fill: "#f7b6c8" },
      { d: circle(264, 78, 14).d, fill: "#f7b6c8" },
      ...dotEye(170, 142, 10),
      ...dotEye(230, 142, 10),
      { d: path("M182,176 L218,176 L200,196 Z").d, fill: INK },
    ],
  },
};

/** The narrowest a part may be, in drawing units. */
export const MIN_PART = 40;

/** Self-check: unique part ids, parts big enough and on the page, the hand's
 *  point inside each part's box, a name line for every picture. */
export function checkPictures(has: (id: string) => boolean): string[] {
  const problems: string[] = [];
  for (const pic of Object.values(PICTURES)) {
    if (!has(pic.clip)) problems.push(`${pic.id}: no name line ${pic.clip}`);
    const ids = pic.parts.map((p) => p.id);
    if (new Set(ids).size !== ids.length) problems.push(`${pic.id}: two parts share an id`);
    for (const p of pic.parts) {
      const [x0, y0, x1, y1] = p.shape.box;
      if (Math.min(x1 - x0, y1 - y0) < MIN_PART) problems.push(`${pic.id}.${p.id}: too small`);
      if (x0 < 0 || y0 < 0 || x1 > PIC_W || y1 > PIC_H)
        problems.push(`${pic.id}.${p.id}: off page`);
      const [ax, ay] = p.at;
      if (!(ax > x0 && ax < x1 && ay > y0 && ay < y1))
        problems.push(`${pic.id}.${p.id}: hand point outside`);
    }
  }
  return problems;
}
