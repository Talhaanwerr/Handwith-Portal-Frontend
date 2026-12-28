"use client";

import { memo } from "react";
import { fluentSrc } from "@shared/constants/fluent3d";
import { paintedSrc } from "@shared/kits/tot-kit/components/TotArt";
import { cssVars } from "@shared/styles/cssVars";

/**
 * COMPARE ART — the things these games measure, drawn so that their SIZE is
 * the data: a pencil, a train, a caterpillar and a ribbon `len` units long; a
 * tower `n` blocks tall; a row of unit cubes; the balance scale; and two
 * tools the picture set lacks (a scale and a thermometer). One unit is
 * `--cmp-u` (set by the page), so two things on one page always compare
 * truly: a 4-unit pencil is exactly twice a 2-unit one, and a 3-unit train
 * covers exactly three cubes.
 */

/** A thing's picture, painted where the toddler set has it, else Fluent 3D;
 *  `hue` turns its colour (Same & Different). */
export function Pic({ thing, hue = 0, cls = "" }: { thing: string; hue?: number; cls?: string }) {
  const src = paintedSrc(thing) ?? fluentSrc(thing);
  if (!src) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      className={`cmp-pic ${hue ? "is-hued" : ""} ${cls}`}
      style={hue ? cssVars({ "--cmp-hue": `${hue}deg` }) : undefined}
      draggable={false}
    />
  );
}

/* ─── Long things ──────────────────────────────────────────────────────── */

export type LongKind = "pencil" | "train" | "caterpillar" | "ribbon";

/** Each long thing is drawn in a viewBox `len × 100` wide and 100 tall, edge
 *  to edge, so its length on screen is exactly `len` units. */
const U = 100;

function Pencil({ len, color }: { len: number; color: string }) {
  const w = len * U;
  const tip = Math.min(42, w * 0.3);
  return (
    <>
      {/* eraser, band, body, wood, lead */}
      <rect x="2" y="32" width="20" height="36" rx="8" fill="#F49AB4" />
      <rect x="18" y="30" width="14" height="40" fill="#C9CFD8" />
      <rect x="21" y="30" width="3" height="40" fill="#A7AFBB" />
      <rect x="32" y="30" width={w - 32 - tip} height="40" fill={color} />
      <rect x="32" y="30" width={w - 32 - tip} height="11" fill="#FFFFFF" opacity="0.28" />
      <path d={`M${w - tip} 30 L${w - 2} 50 L${w - tip} 70 Z`} fill="#F2C994" />
      <path d={`M${w - tip * 0.36} 42 L${w - 2} 50 L${w - tip * 0.36} 58 Z`} fill="#3A3A46" />
    </>
  );
}

function Train({ len, color }: { len: number; color: string }) {
  const wagons = Math.max(0, len - 1);
  const w = len * U;
  return (
    <>
      <rect x="2" y="80" width={w - 4} height="6" rx="3" fill="#8A6A4A" />
      {Array.from({ length: wagons }, (_, i) => {
        const x = i * U;
        return (
          <g key={i}>
            <rect x={x + 6} y="34" width={U - 12} height="40" rx="8" fill={color} />
            <rect x={x + 16} y="42" width="26" height="16" rx="4" fill="#DDF2FF" />
            <rect x={x + 56} y="42" width="26" height="16" rx="4" fill="#DDF2FF" />
            <circle cx={x + 26} cy="78" r="10" fill="#2F3442" />
            <circle cx={x + 74} cy="78" r="10" fill="#2F3442" />
            <circle cx={x + 26} cy="78" r="4" fill="#B9C0CC" />
            <circle cx={x + 74} cy="78" r="4" fill="#B9C0CC" />
            <rect x={x + U - 8} y="60" width="16" height="5" fill="#5A4A3A" />
          </g>
        );
      })}
      {/* the engine, at the front (right) */}
      <g transform={`translate(${wagons * U} 0)`}>
        <rect x="6" y="20" width="40" height="54" rx="6" fill="#E8554E" />
        <rect x="14" y="28" width="24" height="18" rx="4" fill="#DDF2FF" />
        <rect x="40" y="40" width="50" height="34" rx="10" fill="#E8554E" />
        <rect x="62" y="22" width="14" height="22" rx="3" fill="#2F3442" />
        <rect x="58" y="18" width="22" height="7" rx="3" fill="#2F3442" />
        <circle cx="92" cy="60" r="5" fill="#FFD84A" />
        <circle cx="26" cy="78" r="12" fill="#2F3442" />
        <circle cx="70" cy="78" r="10" fill="#2F3442" />
        <circle cx="26" cy="78" r="5" fill="#B9C0CC" />
        <circle cx="70" cy="78" r="4" fill="#B9C0CC" />
      </g>
    </>
  );
}

function Caterpillar({ len, color }: { len: number; color: string }) {
  const segs = len * 2;
  const r = U / 4 + 2;
  return (
    <>
      {Array.from({ length: segs - 1 }, (_, i) => {
        const cx = r + i * (U / 2);
        const up = i % 2 === 0 ? 0 : -6;
        return (
          <g key={i}>
            <line x1={cx - 8} y1="76" x2={cx - 10} y2="90" stroke="#3D6B2F" strokeWidth="5" />
            <line x1={cx + 8} y1="76" x2={cx + 10} y2="90" stroke="#3D6B2F" strokeWidth="5" />
            <circle cx={cx} cy={58 + up} r={r} fill={i % 2 === 0 ? color : "#8BD45A"} />
            <circle cx={cx - 7} cy={50 + up} r="7" fill="#FFFFFF" opacity="0.3" />
          </g>
        );
      })}
      {/* the head, at the front */}
      <g transform={`translate(${len * U - r - 2} 0)`}>
        <line x1="-6" y1="24" x2="-14" y2="6" stroke="#3D6B2F" strokeWidth="4" />
        <line x1="8" y1="24" x2="14" y2="6" stroke="#3D6B2F" strokeWidth="4" />
        <circle cx="-14" cy="6" r="5" fill="#E8554E" />
        <circle cx="14" cy="6" r="5" fill="#E8554E" />
        <circle cx="0" cy="48" r={r + 2} fill="#F0B43C" />
        <circle cx="-8" cy="42" r="5" fill="#2F3442" />
        <circle cx="8" cy="42" r="5" fill="#2F3442" />
        <path d="M-9 56 Q0 64 9 56" stroke="#2F3442" strokeWidth="4" fill="none" />
      </g>
    </>
  );
}

function Ribbon({ len, color }: { len: number; color: string }) {
  const w = len * U;
  const waves = len * 2;
  const step = (w - 8) / waves;
  let top = `M4 38`;
  let bottom = ``;
  for (let i = 0; i < waves; i++) {
    const x = 4 + (i + 1) * step;
    const cy = i % 2 === 0 ? 22 : 54;
    top += ` Q${x - step / 2} ${cy} ${x} 38`;
  }
  for (let i = waves - 1; i >= 0; i--) {
    const x = 4 + i * step;
    const cy = i % 2 === 0 ? 46 : 78;
    bottom += ` Q${x + step / 2} ${cy} ${x} 62`;
  }
  return (
    <>
      <path d={`${top} L${w - 4} 62 ${bottom} Z`} fill={color} />
      <path d={top} stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="4" fill="none" />
    </>
  );
}

/** A long thing, `len` units long, lying on its side. */
/** Where nested art sits inside another SVG (a Library card's picture). */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const LongThing = memo(function LongThing({
  kind,
  len,
  color,
  box,
}: {
  kind: LongKind;
  len: number;
  color: string;
  box?: Box;
}) {
  return (
    <svg
      x={box?.x}
      y={box?.y}
      width={box?.w}
      height={box?.h}
      viewBox={`0 0 ${len * U} ${U}`}
      className="cmp-long"
      style={cssVars({ "--cmp-len": String(len) })}
      aria-hidden="true"
    >
      {kind === "pencil" && <Pencil len={len} color={color} />}
      {kind === "train" && <Train len={len} color={color} />}
      {kind === "caterpillar" && <Caterpillar len={len} color={color} />}
      {kind === "ribbon" && <Ribbon len={len} color={color} />}
    </svg>
  );
});

/* ─── Towers, cubes ────────────────────────────────────────────────────── */

/** One block: a face, a lighter top edge and a darker side. */
function Block({ y, color, edge }: { y: number; color: string; edge: string }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <rect x="4" y="4" width="92" height="92" rx="10" fill={edge} />
      <rect x="4" y="4" width="84" height="84" rx="10" fill={color} />
      <rect x="14" y="14" width="40" height="12" rx="6" fill="#FFFFFF" opacity="0.35" />
    </g>
  );
}

/** A tower `n` blocks tall, standing on its own bottom edge. */
export const Tower = memo(function Tower({
  n,
  color,
  edge,
  box,
}: {
  n: number;
  color: string;
  edge: string;
  box?: Box;
}) {
  return (
    <svg
      x={box?.x}
      y={box?.y}
      width={box?.w}
      height={box?.h}
      viewBox={`0 0 ${U} ${n * U}`}
      className="cmp-tower"
      style={cssVars({ "--cmp-len": String(n) })}
      aria-hidden="true"
    >
      {Array.from({ length: n }, (_, i) => (
        <Block key={i} y={i * U} color={color} edge={edge} />
      ))}
    </svg>
  );
});

/** A flower `n` units tall: a stem with two leaves and a head at the top,
 *  standing on its own bottom edge (same box as a tower, so they compare). */
export const Flower = memo(function Flower({
  n,
  color,
  box,
}: {
  n: number;
  color: string;
  box?: Box;
}) {
  const h = n * U;
  const petals = [0, 60, 120, 180, 240, 300];
  return (
    <svg
      x={box?.x}
      y={box?.y}
      width={box?.w}
      height={box?.h}
      viewBox={`0 0 ${U} ${h}`}
      className="cmp-tower cmp-flower"
      style={cssVars({ "--cmp-len": String(n) })}
      aria-hidden="true"
    >
      <rect x="45" y="50" width="10" height={h - 50} rx="5" fill="#3E9B4F" />
      {Array.from({ length: Math.max(1, n - 1) }, (_, i) => {
        const y = h - 34 - i * 78;
        const side = i % 2 ? -1 : 1;
        return (
          <path
            key={i}
            d={`M50 ${y} Q${50 + side * 40} ${y - 30} ${50 + side * 44} ${y - 4} Q${
              50 + side * 22
            } ${y + 8} 50 ${y}`}
            fill="#58B868"
          />
        );
      })}
      {petals.map((a) => (
        <ellipse
          key={a}
          cx="50"
          cy="22"
          rx="13"
          ry="21"
          fill={color}
          transform={`rotate(${a} 50 44)`}
        />
      ))}
      <circle cx="50" cy="44" r="15" fill="#8A5A2B" />
      <circle cx="45" cy="39" r="4" fill="#B07A43" />
    </svg>
  );
});

const CUBE_COLORS = ["#3A8EDB", "#F0A223", "#4CAF6A", "#E8554E", "#8A63D2", "#2FA3A0"] as const;

/** A row of `n` unit cubes; the first `lit` of them glow (being counted). */
export function Cubes({ n, lit }: { n: number; lit: number }) {
  return (
    <span className="cmp-cubes" style={cssVars({ "--cmp-len": String(n) })} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <span
          key={i}
          className={`cmp-cube ${i < lit ? "is-lit" : ""}`}
          style={cssVars({ "--cmp-cube": CUBE_COLORS[i % CUBE_COLORS.length] })}
        >
          {i < lit && <span className="cmp-cube-n font-rounded font-black">{i + 1}</span>}
        </span>
      ))}
    </span>
  );
}

/* ─── The balance scale ────────────────────────────────────────────────── */

/** The scale's geometry, in its 600 × 400 viewBox. */
export const SCALE = { w: 600, h: 400, pivotX: 300, pivotY: 112, arm: 210, drop: 150 } as const;
/** How far it tips, degrees: the heavy side goes down by `arm · sin(TILT)`. */
export const TILT = 11;
/** How far a pan moves at full tilt, as a share of the scale's height (%). */
export const PAN_DROP_PCT = ((SCALE.arm * Math.sin((TILT * Math.PI) / 180)) / SCALE.h) * 100;

/**
 * The balance itself — post, beam, strings and pans. `tilt` is -1 (left pan
 * down), 0 (level) or 1 (right pan down); the beam turns and the pans drop
 * and rise by CSS transitions (see compare.css), so a change animates.
 * `still` draws the tilt with SVG attributes instead, for a Library card
 * (which has no playlab.css).
 */
export const ScaleArt = memo(function ScaleArt({
  tilt,
  box,
  still = false,
}: {
  tilt: -1 | 0 | 1;
  box?: Box;
  still?: boolean;
}) {
  const { pivotX: px, pivotY: py, arm, drop } = SCALE;
  const dy = arm * Math.sin((TILT * Math.PI) / 180);
  const pan = (side: -1 | 1) => {
    const x = px + side * arm;
    return (
      <g
        className={`cmp-pan cmp-pan--${side < 0 ? "left" : "right"}`}
        transform={still && tilt ? `translate(0 ${side === tilt ? dy : -dy})` : undefined}
      >
        <line x1={x} y1={py} x2={x - 70} y2={py + drop} stroke="#8C6A3E" strokeWidth="4" />
        <line x1={x} y1={py} x2={x + 70} y2={py + drop} stroke="#8C6A3E" strokeWidth="4" />
        <path
          d={`M${x - 92} ${py + drop} Q${x} ${py + drop + 46} ${x + 92} ${py + drop} Z`}
          fill="#E9B949"
        />
        <ellipse cx={x} cy={py + drop} rx="92" ry="10" fill="#F6D27A" />
      </g>
    );
  };
  return (
    <svg
      x={box?.x}
      y={box?.y}
      width={box?.w}
      height={box?.h}
      viewBox={`0 0 ${SCALE.w} ${SCALE.h}`}
      className={`cmp-scale-svg is-tilt-${tilt === 0 ? "level" : tilt < 0 ? "left" : "right"}`}
      aria-hidden="true"
    >
      <ellipse cx={px} cy="388" rx="120" ry="12" fill="rgba(60,40,20,0.22)" />
      <path
        d={`M${px - 92} 384 L${px + 92} 384 L${px + 60} 350 L${px - 60} 350 Z`}
        fill="#B07A3E"
      />
      <rect x={px - 13} y={py} width="26" height="245" rx="10" fill="#C98E4A" />
      <rect x={px - 13} y={py} width="9" height="245" rx="4" fill="#FFFFFF" opacity="0.22" />
      {pan(-1)}
      {pan(1)}
      <g
        className="cmp-beam"
        transform={still && tilt ? `rotate(${tilt * TILT} ${px} ${py})` : undefined}
      >
        <rect x={px - arm - 8} y={py - 9} width={arm * 2 + 16} height="18" rx="9" fill="#9A6A34" />
        <circle cx={px - arm} cy={py} r="9" fill="#6E4A22" />
        <circle cx={px + arm} cy={py} r="9" fill="#6E4A22" />
      </g>
      <circle cx={px} cy={py} r="20" fill="#E9B949" />
      <circle cx={px} cy={py} r="8" fill="#9A6A34" />
    </svg>
  );
});

/* ─── Tools the picture set does not have ─────────────────────────────── */

/** A small kitchen scale with a dial (the "how heavy?" tool). */
export function ScaleTool({ box }: { box?: Box } = {}) {
  return (
    <svg
      x={box?.x}
      y={box?.y}
      width={box?.w}
      height={box?.h}
      viewBox="0 0 100 100"
      className="cmp-pic"
      aria-hidden="true"
    >
      <ellipse cx="50" cy="20" rx="34" ry="8" fill="#B9C0CC" />
      <rect x="47" y="20" width="6" height="14" fill="#8A93A3" />
      <rect x="16" y="32" width="68" height="56" rx="14" fill="#E8554E" />
      <rect x="16" y="32" width="68" height="14" rx="7" fill="#FFFFFF" opacity="0.2" />
      <circle cx="50" cy="62" r="20" fill="#FFFFFF" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const a = (-120 + i * 40) * (Math.PI / 180);
        return (
          <line
            key={i}
            x1={50 + Math.sin(a) * 15}
            y1={62 - Math.cos(a) * 15}
            x2={50 + Math.sin(a) * 19}
            y2={62 - Math.cos(a) * 19}
            stroke="#2F3442"
            strokeWidth="2.4"
          />
        );
      })}
      <line
        x1="50"
        y1="62"
        x2="61"
        y2="52"
        stroke="#E8554E"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <circle cx="50" cy="62" r="3" fill="#2F3442" />
    </svg>
  );
}

/** A thermometer (the "how hot or cold?" tool). */
export function Thermometer({ box }: { box?: Box } = {}) {
  return (
    <svg
      x={box?.x}
      y={box?.y}
      width={box?.w}
      height={box?.h}
      viewBox="0 0 100 100"
      className="cmp-pic"
      aria-hidden="true"
    >
      <rect x="38" y="6" width="24" height="70" rx="12" fill="#E8EEF6" />
      <rect
        x="38"
        y="6"
        width="24"
        height="70"
        rx="12"
        fill="none"
        stroke="#9AA6B8"
        strokeWidth="3"
      />
      <rect x="45" y="30" width="10" height="50" rx="5" fill="#E8554E" />
      <circle cx="50" cy="80" r="16" fill="#E8554E" />
      <circle cx="45" cy="75" r="5" fill="#FFFFFF" opacity="0.45" />
      {[18, 30, 42, 54].map((y) => (
        <line key={y} x1="64" y1={y} x2="74" y2={y} stroke="#6B7688" strokeWidth="3" />
      ))}
    </svg>
  );
}
