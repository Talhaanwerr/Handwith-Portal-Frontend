"use client";

import { memo, type ComponentType, type CSSProperties, type ReactNode } from "react";
import { motion, type Transition } from "framer-motion";
import { OUTLINE_INK, PAINT_COLORS } from "@shared/art/paintColors";
import { bumpy, star } from "@shared/kits/paint-studio/constants/shapes";
import {
  SCENES,
  STROKE_W,
  TYRE,
  type SceneId,
  type Stroke,
} from "@games/brush-strokes/constants/game";

/**
 * The twelve pictures of Brush Strokes, each in the 400 × 300 box: the
 * picture, with its strokes (`strokes`, painted by the round) where they
 * belong among its parts, and what happens once every stroke is painted
 * (`done`). `still` is a lesson card: the finished picture, nothing moving.
 */
export interface SceneProps {
  strokes: ReactNode;
  done: boolean;
  still?: boolean;
}

const C = PAINT_COLORS;
const INK = OUTLINE_INK;
const ink = {
  stroke: INK,
  strokeWidth: 6,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;
/** Rotate or scale an SVG part about its own middle. */
const ABOUT: CSSProperties = { transformBox: "fill-box", transformOrigin: "center" };
const ABOUT_FOOT: CSSProperties = { transformBox: "fill-box", transformOrigin: "50% 100%" };
const loop = (duration: number, delay = 0): Transition => ({
  duration,
  delay,
  repeat: Infinity,
  ease: "easeInOut",
});
const POP: Transition = { type: "spring", stiffness: 300, damping: 16 };

/** One painted stroke: the paint, and a lighter streak down it (the brush's
 *  bristles). */
export function Paint({ d, colour }: { d: string; colour: string }) {
  return (
    <g pointerEvents="none">
      <path
        d={d}
        fill="none"
        stroke={colour}
        strokeWidth={STROKE_W}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={d}
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.3"
        strokeWidth={STROKE_W * 0.22}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

/** The strokes of a picture, every one fully painted (the lesson cards, the
 *  cheer). */
export const AllPainted = memo(function AllPainted({ strokes }: { strokes: readonly Stroke[] }) {
  return (
    <>
      {strokes.map((s) => (
        <Paint key={s.d} d={s.d} colour={s.colour} />
      ))}
    </>
  );
});

/** A shape filled in once the picture is done (the strokes' own outlines). */
function FillIn({ d, fill, opacity = 1 }: { d: string; fill: string; opacity?: number }) {
  return (
    <motion.path
      d={d}
      fill={fill}
      initial={{ opacity: 0 }}
      animate={{ opacity }}
      transition={{ duration: 0.5 }}
    />
  );
}

/** A puffy cloud: its outline drawn under its fill, so the puffs read as one. */
function Cloud({
  x,
  y,
  s = 1,
  fill = "#ffffff",
}: {
  x: number;
  y: number;
  s?: number;
  fill?: string;
}) {
  const puffs = (
    <>
      <circle cx="-52" cy="6" r="32" />
      <circle cx="-4" cy="-14" r="44" />
      <circle cx="48" cy="6" r="32" />
      <rect x="-80" y="0" width="160" height="38" rx="19" />
    </>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g fill={INK} stroke={INK} strokeWidth={12 / s}>
        {puffs}
      </g>
      <g fill={fill}>{puffs}</g>
    </g>
  );
}

/** A flower head: scalloped petals and a round middle. */
function Bloom({
  x,
  y,
  r,
  petals,
  middle,
}: {
  x: number;
  y: number;
  r: number;
  petals: string;
  middle: string;
}) {
  return (
    <g>
      <path d={bumpy(x, y, r, 6, r * 0.3).d} fill={petals} {...ink} />
      <circle cx={x} cy={y} r={r * 0.36} fill={middle} {...ink} />
    </g>
  );
}

/** A little four-point twinkle. */
function Twinkle({
  x,
  y,
  r,
  delay,
  still,
}: {
  x: number;
  y: number;
  r: number;
  delay: number;
  still?: boolean;
}) {
  return (
    <motion.path
      d={star(x, y, r, r * 0.32).d}
      fill="#fff3a6"
      stroke="#f2b92c"
      strokeWidth="2"
      style={ABOUT}
      initial={{ scale: 0, opacity: 0 }}
      animate={
        still
          ? { scale: 1, opacity: 1 }
          : { scale: [0, 1.2, 0.8, 1.2, 0], opacity: [0, 1, 1, 1, 0] }
      }
      transition={still ? { duration: 0 } : loop(1.8, delay)}
    />
  );
}

// ── straight lines ─────────────────────────────────────────────────────────

const DROPS = [
  [138, 0],
  [176, 0.35],
  [214, 0.7],
  [252, 0.2],
  [160, 0.9],
  [232, 0.55],
] as const;
const drop = (x: number) =>
  `M${x},-12 Q${x + 9},2 ${x + 9},7 A9,9 0 1,1 ${x - 9},7 Q${x - 9},2 ${x},-12 Z`;

function Rain({ strokes, done, still }: SceneProps) {
  return (
    <>
      {done && (
        <motion.ellipse
          cx="200"
          cy="280"
          rx="120"
          ry="10"
          fill={C.blue.fill}
          opacity="0.45"
          style={ABOUT}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.8 }}
        />
      )}
      {strokes}
      {done &&
        DROPS.map(([x, delay], i) => (
          <motion.path
            key={i}
            d={drop(x)}
            fill={C.blue.fill}
            stroke={C.blue.shade}
            strokeWidth="2"
            initial={{ y: 150, opacity: 0 }}
            animate={
              still
                ? { y: 170 + (i % 3) * 30, opacity: 1 }
                : { y: [150, 290], opacity: [0, 1, 1, 0] }
            }
            transition={
              still ? { duration: 0 } : { duration: 1.1, delay, repeat: Infinity, ease: "easeIn" }
            }
          />
        ))}
      <Cloud x={200} y={86} s={1.2} fill="#f2f6ff" />
    </>
  );
}

const ICING =
  "M100,186 Q100,170 116,170 L284,170 Q300,170 300,186 L300,196 Q290,212 280,196 Q268,214 256,196 Q244,214 232,196 Q220,214 208,196 Q196,214 184,196 Q172,214 160,196 Q148,214 136,196 Q124,214 112,196 Q104,206 100,196 Z";
const flame = (x: number, y: number) =>
  `M${x},${y - 24} Q${x + 14},${y - 4} ${x + 10},${y + 6} A10,10 0 1,1 ${x - 10},${y + 6} Q${x - 14},${y - 4} ${x},${y - 24} Z`;

function Candles({ strokes, done, still }: SceneProps) {
  return (
    <>
      <ellipse cx="200" cy="270" rx="150" ry="14" fill="#e6e9f2" {...ink} />
      <rect x="100" y="170" width="200" height="94" rx="16" fill="#f6c38f" {...ink} />
      <path d={ICING} fill={C.pink.fill} {...ink} />
      {[
        [130, 230, C.blue.fill],
        [176, 244, C.yellow.fill],
        [222, 228, C.green.fill],
        [262, 246, C.purple.fill],
      ].map(([x, y, f]) => (
        <rect
          key={`${x}`}
          x={x as number}
          y={y as number}
          width="12"
          height="5"
          rx="2.5"
          fill={f as string}
        />
      ))}
      {strokes}
      {done &&
        [
          [150, 82],
          [200, 70],
          [250, 82],
        ].map(([x, y], i) => (
          <motion.g
            key={x}
            style={ABOUT_FOOT}
            initial={{ scale: 0 }}
            animate={still ? { scale: 1 } : { scale: [1, 1.12, 0.94, 1.08, 1] }}
            transition={still ? { duration: 0 } : loop(0.9, i * 0.15)}
          >
            <path d={flame(x, y)} fill={C.orange.fill} {...ink} strokeWidth={4} />
            <path
              d={flame(x, y + 6)}
              fill={C.yellow.fill}
              transform={`translate(${x * 0.45} ${(y + 6) * 0.45}) scale(0.55)`}
            />
          </motion.g>
        ))}
    </>
  );
}

const HEADS = [
  [120, 96, C.pink.fill, C.yellow.fill],
  [200, 82, C.purple.fill, C.orange.fill],
  [280, 96, C.orange.fill, C.yellow.fill],
] as const;

function Flowers({ strokes, done, still }: SceneProps) {
  return (
    <>
      <rect x="0" y="248" width="400" height="52" rx="14" fill="#b5e3a0" {...ink} />
      {strokes}
      {done &&
        HEADS.map(([x], i) => (
          <motion.g
            key={x}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ ...POP, delay: 0.1 * i }}
            style={ABOUT}
          >
            <ellipse
              cx={x + 16}
              cy={206}
              rx="18"
              ry="8"
              fill={C.green.fill}
              transform={`rotate(-30 ${x + 16} 206)`}
              {...ink}
              strokeWidth={4}
            />
            <ellipse
              cx={x - 16}
              cy={176}
              rx="18"
              ry="8"
              fill={C.green.fill}
              transform={`rotate(30 ${x - 16} 176)`}
              {...ink}
              strokeWidth={4}
            />
          </motion.g>
        ))}
      {HEADS.map(([x, y, petals, middle], i) => (
        <motion.g
          key={x}
          style={ABOUT}
          animate={done && !still ? { rotate: [0, -10, 8, -6, 0] } : { rotate: 0 }}
          transition={done && !still ? loop(2.2, i * 0.3) : { duration: 0 }}
        >
          <Bloom x={x} y={y} r={34} petals={petals} middle={middle} />
        </motion.g>
      ))}
    </>
  );
}

// ── curves ─────────────────────────────────────────────────────────────────

function Rainbow({ strokes, done, still }: SceneProps) {
  return (
    <>
      {done && (
        <motion.g
          style={ABOUT}
          initial={{ scale: 0, rotate: -40 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={POP}
        >
          <path d={star(338, 58, 44, 30).d} fill={C.orange.fill} {...ink} strokeWidth={4} />
          <circle cx="338" cy="58" r="24" fill={C.yellow.fill} {...ink} />
        </motion.g>
      )}
      {strokes}
      <Cloud x={72} y={238} s={0.62} />
      <Cloud x={328} y={238} s={0.62} />
      {done &&
        [
          [116, 120, 0],
          [200, 70, 0.4],
          [284, 120, 0.8],
          [200, 150, 1.2],
        ].map(([x, y, d]) => (
          <Twinkle key={`${x}${y}`} x={x} y={y} r={13} delay={d} still={still} />
        ))}
    </>
  );
}

const RAYS = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  const p = (r: number, da: number) =>
    `${(200 + Math.cos(a + da) * r).toFixed(1)},${(150 + Math.sin(a + da) * r).toFixed(1)}`;
  return `M${p(98, -0.13)} L${p(134, 0)} L${p(98, 0.13)} Z`;
});

function Sun({ strokes, done, still }: SceneProps) {
  return (
    <motion.g
      style={ABOUT}
      animate={done && !still ? { scale: [1, 1.05, 1] } : { scale: 1 }}
      transition={done && !still ? loop(1.4) : { duration: 0 }}
    >
      <motion.g
        style={{ transformBox: "view-box", transformOrigin: "200px 150px" }}
        animate={done && !still ? { rotate: 360 } : { rotate: 0 }}
        transition={
          done && !still ? { duration: 14, repeat: Infinity, ease: "linear" } : { duration: 0 }
        }
      >
        {RAYS.map((d) => (
          <path key={d} d={d} fill={C.orange.fill} {...ink} strokeWidth={4} />
        ))}
      </motion.g>
      <circle cx="200" cy="150" r="92" fill={C.yellow.fill} {...ink} />
      <circle cx="140" cy="168" r="14" fill={C.pink.fill} opacity="0.7" />
      <circle cx="260" cy="168" r="14" fill={C.pink.fill} opacity="0.7" />
      {strokes}
    </motion.g>
  );
}

const WATER =
  "M30,226 Q65,202 100,226 T170,226 T240,226 T310,226 T380,226 L380,290 Q380,298 372,298 L38,298 Q30,298 30,290 Z";

function Boat({ strokes, done, still }: SceneProps) {
  return (
    <>
      {done && <FillIn d={WATER} fill={C.blue.fill} opacity={0.35} />}
      <motion.g
        style={ABOUT_FOOT}
        animate={
          done && !still
            ? { rotate: [0, -5, 5, -4, 0, 0], x: [0, 0, 0, 0, 60, 320] }
            : { rotate: 0, x: 0 }
        }
        transition={
          done && !still
            ? { duration: 3.2, times: [0, 0.2, 0.4, 0.55, 0.75, 1], ease: "easeIn" }
            : { duration: 0 }
        }
      >
        <path d="M200,66 L200,182" {...ink} />
        <path d="M206,72 L206,170 L272,170 Z" fill="#ffffff" {...ink} />
        <path d="M194,84 L194,170 L148,170 Z" fill={C.yellow.fill} {...ink} />
        <path d="M200,66 L226,74 L200,82 Z" fill={C.red.fill} {...ink} strokeWidth={4} />
        <path d="M116,182 L284,182 L258,220 L142,220 Z" fill={C.red.fill} {...ink} />
        <circle cx="170" cy="200" r="7" fill="#ffffff" {...ink} strokeWidth={4} />
        <circle cx="230" cy="200" r="7" fill="#ffffff" {...ink} strokeWidth={4} />
      </motion.g>
      {strokes}
    </>
  );
}

// ── zigzags ────────────────────────────────────────────────────────────────

const RANGE = `${SCENES.mountains.strokes[0].d} Z`;
const bird = (x: number, y: number) =>
  `M${x - 14},${y} Q${x - 7},${y - 8} ${x},${y} Q${x + 7},${y - 8} ${x + 14},${y}`;

function Mountains({ strokes, done, still }: SceneProps) {
  return (
    <>
      {done && (
        <motion.g
          initial={{ y: 90 }}
          animate={{ y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        >
          <circle cx="150" cy="96" r="34" fill={C.yellow.fill} {...ink} />
        </motion.g>
      )}
      {done && <FillIn d={RANGE} fill="#c9b6ee" />}
      {strokes}
      {done &&
        [
          [270, 50, 0],
          [310, 70, 0.3],
          [60, 70, 0.6],
        ].map(([x, y, d]) => (
          <motion.path
            key={x}
            d={bird(x, y)}
            fill="none"
            {...ink}
            strokeWidth={4}
            initial={{ x: -40, opacity: 0 }}
            animate={
              still ? { x: 0, opacity: 1 } : { x: [-40, 0, 30], y: [0, -6, 0], opacity: [0, 1, 1] }
            }
            transition={
              still
                ? { duration: 0 }
                : {
                    duration: 2.4,
                    delay: d,
                    repeat: Infinity,
                    repeatType: "mirror",
                    ease: "easeInOut",
                  }
            }
          />
        ))}
    </>
  );
}

const CROWN_TOP = `${SCENES.crown.strokes[0].d} Z`;

function Crown({ strokes, done, still }: SceneProps) {
  return (
    <motion.g
      style={ABOUT_FOOT}
      animate={done && !still ? { rotate: [0, -6, 6, -4, 0] } : { rotate: 0 }}
      transition={done && !still ? { duration: 1.6, ease: "easeInOut" } : { duration: 0 }}
    >
      {done && <FillIn d={CROWN_TOP} fill={C.yellow.fill} />}
      <rect x="106" y="166" width="188" height="64" rx="12" fill={C.orange.fill} {...ink} />
      <circle cx="150" cy="198" r="11" fill={C.red.fill} {...ink} strokeWidth={4} />
      <path d={star(200, 198, 16, 8).d} fill={C.blue.fill} {...ink} strokeWidth={4} />
      <circle cx="250" cy="198" r="11" fill={C.green.fill} {...ink} strokeWidth={4} />
      {strokes}
      {done &&
        [
          [124, 90],
          [200, 74],
          [276, 90],
        ].map(([x, y], i) => (
          <motion.circle
            key={x}
            cx={x}
            cy={y}
            r="11"
            fill={C.pink.fill}
            {...ink}
            strokeWidth={4}
            style={ABOUT}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ ...POP, delay: 0.15 * i }}
          />
        ))}
      {done &&
        [
          [94, 120, 0.2],
          [306, 120, 0.9],
          [200, 40, 0.5],
        ].map(([x, y, d]) => <Twinkle key={x} x={x} y={y} r={14} delay={d} still={still} />)}
    </motion.g>
  );
}

const MEADOW = `${SCENES.grass.strokes[0].d} L360,250 L24,250 Z`;
const POPS = [
  [80, 150, C.red.fill],
  [200, 132, C.yellow.fill],
  [318, 150, C.pink.fill],
] as const;

function Grass({ strokes, done }: SceneProps) {
  return (
    <>
      <rect x="0" y="240" width="400" height="60" rx="14" fill="#c68b59" {...ink} />
      {[70, 170, 260, 340].map((x) => (
        <ellipse key={x} cx={x} cy={272} rx="10" ry="5" fill="#a8703f" />
      ))}
      {done &&
        POPS.map(([x, y, f], i) => (
          <motion.g
            key={x}
            style={ABOUT_FOOT}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ ...POP, delay: 0.25 + 0.2 * i }}
          >
            <path
              d={`M${x},240 L${x},${y + 20}`}
              stroke={C.green.shade}
              strokeWidth="8"
              strokeLinecap="round"
            />
            <Bloom x={x} y={y} r={24} petals={f} middle={C.orange.fill} />
          </motion.g>
        ))}
      {done && <FillIn d={MEADOW} fill={C.green.fill} />}
      {strokes}
    </>
  );
}

// ── circles ────────────────────────────────────────────────────────────────

const WHEELS = [
  [132, 204],
  [286, 204],
] as const;

function Car({ strokes, done, still }: SceneProps) {
  return (
    <motion.g
      animate={done && !still ? { x: [0, -12, -12, 40, 420], y: [0, 2, 0, -2, 0] } : { x: 0 }}
      transition={
        done && !still
          ? { duration: 2.6, times: [0, 0.2, 0.35, 0.6, 1], ease: "easeIn" }
          : { duration: 0 }
      }
    >
      <path
        d="M66,206 L66,162 Q68,146 88,144 L128,142 L160,100 Q166,92 178,92 L262,92 Q274,92 282,102 L314,142 L334,146 Q352,150 352,168 L352,206 Z"
        fill={C.red.fill}
        {...ink}
      />
      <path d="M172,104 L150,138 L210,138 L210,104 Z" fill="#cfe8ff" {...ink} strokeWidth={5} />
      <path d="M224,104 L224,138 L296,138 L272,104 Z" fill="#cfe8ff" {...ink} strokeWidth={5} />
      <circle cx="340" cy="166" r="8" fill={C.yellow.fill} {...ink} strokeWidth={4} />
      <path d="M216,146 L216,196" {...ink} strokeWidth={4} />
      {done &&
        WHEELS.map(([x, y]) => (
          <FillIn
            key={x}
            d={`M${x - 32},${y} a32,32 0 1,0 64,0 a32,32 0 1,0 -64,0 Z`}
            fill={TYRE}
          />
        ))}
      {strokes}
      {done &&
        WHEELS.map(([x, y]) => (
          <motion.circle
            key={x}
            cx={x}
            cy={y}
            r="12"
            fill="#d9dee8"
            {...ink}
            strokeWidth={4}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        ))}
    </motion.g>
  );
}

const BALLOONS = [
  [120, 112, C.red.fill],
  [200, 88, C.yellow.fill],
  [280, 112, C.blue.fill],
] as const;

function Balloons({ strokes, done, still }: SceneProps) {
  return (
    <motion.g
      animate={done && !still ? { y: [0, -14, -6, -360], x: [0, 6, -6, 10] } : { y: 0, x: 0 }}
      transition={
        done && !still
          ? { duration: 3.2, times: [0, 0.3, 0.55, 1], ease: "easeIn" }
          : { duration: 0 }
      }
    >
      {BALLOONS.map(([x, y]) => (
        <path
          key={x}
          d={`M${x},${y + 40} Q${x + (200 - x) * 0.2 + 8},${y + 110} 200,282`}
          fill="none"
          {...ink}
          strokeWidth={3}
        />
      ))}
      {done &&
        BALLOONS.map(([x, y, f]) => (
          <FillIn
            key={x}
            d={`M${x - 40},${y} a40,40 0 1,0 80,0 a40,40 0 1,0 -80,0 Z`}
            fill={f}
            opacity={0.85}
          />
        ))}
      {strokes}
      {done &&
        BALLOONS.map(([x, y]) => (
          <ellipse
            key={x}
            cx={x - 14}
            cy={y - 16}
            rx="8"
            ry="12"
            fill="#ffffff"
            opacity="0.6"
            transform={`rotate(30 ${x - 14} ${y - 16})`}
          />
        ))}
      <path d="M192,282 L208,282 L200,292 Z" fill={INK} />
    </motion.g>
  );
}

const BUBBLES = [
  [196, 178, 26],
  [258, 122, 32],
  [326, 62, 38],
] as const;

function Bubbles({ strokes, done, still }: SceneProps) {
  return (
    <>
      <motion.g
        style={ABOUT}
        animate={done && !still ? { rotate: [0, -6, 6, 0] } : { rotate: 0 }}
        transition={done && !still ? loop(1.2) : { duration: 0 }}
      >
        <path d="M54,224 L16,194 L22,226 L16,258 Z" fill={C.orange.shade} {...ink} />
        <ellipse cx="104" cy="226" rx="58" ry="38" fill={C.orange.fill} {...ink} />
        <path d="M92,190 Q104,176 120,190" fill={C.orange.shade} {...ink} strokeWidth={5} />
        <circle cx="132" cy="216" r="9" fill="#ffffff" {...ink} strokeWidth={4} />
        <circle cx="134" cy="216" r="4" fill={INK} />
        <path d="M152,236 Q160,240 162,232" fill="none" {...ink} strokeWidth={4} />
      </motion.g>
      <motion.g
        animate={done && !still ? { y: [0, -8, -340] } : { y: 0 }}
        transition={
          done && !still ? { duration: 3, times: [0, 0.3, 1], ease: "easeIn" } : { duration: 0 }
        }
      >
        {done &&
          BUBBLES.map(([x, y, r]) => (
            <FillIn
              key={x}
              d={`M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`}
              fill="#cfe8ff"
              opacity={0.7}
            />
          ))}
        {strokes}
        {done &&
          BUBBLES.map(([x, y, r]) => (
            <ellipse
              key={x}
              cx={x - r * 0.35}
              cy={y - r * 0.4}
              rx={r * 0.2}
              ry={r * 0.3}
              fill="#ffffff"
              opacity="0.8"
              transform={`rotate(35 ${x - r * 0.35} ${y - r * 0.4})`}
            />
          ))}
      </motion.g>
    </>
  );
}

export const SCENE_ART: Readonly<Record<SceneId, ComponentType<SceneProps>>> = {
  rain: Rain,
  candles: Candles,
  flowers: Flowers,
  rainbow: Rainbow,
  sun: Sun,
  boat: Boat,
  mountains: Mountains,
  crown: Crown,
  grass: Grass,
  car: Car,
  balloons: Balloons,
  bubbles: Bubbles,
};
