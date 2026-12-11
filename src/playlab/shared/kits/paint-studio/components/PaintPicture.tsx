"use client";

import { memo, useId, type MouseEvent } from "react";
import { motion } from "framer-motion";
import { OUTLINE_INK, PAINT_COLORS } from "@shared/art/paintColors";
import {
  PIC_H,
  PIC_W,
  type PicPart,
  type Picture,
} from "@shared/kits/paint-studio/constants/pictures";
import { paintFill, type PaintId } from "@shared/kits/paint-studio/constants/paints";
import { PatternDefs } from "@shared/kits/paint-studio/components/PatternDefs";

/** The colouring-book line, in drawing units. */
const INK_W = 8;
/** A rainbow fill's bands, red to purple. */
const RAINBOW = (["red", "orange", "yellow", "green", "blue", "purple"] as const).map(
  (c) => PAINT_COLORS[c].fill
);

/** How long paint takes to spread through a part from the finger. */
const POP_S = 0.45;

export type At = readonly [number, number];

/** A part's latest paint: where the finger was, what was under it before. */
export interface Pop {
  at: At;
  /** Bumped on every repaint, so a repaint spreads again. */
  key: number;
  prev?: PaintId;
}

/** What a part shows while it waits: a dot of its colour, or its number. */
export type PartLabel = { kind: "dot"; fill: string } | { kind: "num"; n: number; fill: string };

/** How far paint must spread from `at` to reach every corner of the part. */
function reach(p: PicPart, [x, y]: At): number {
  const [x0, y0, x1, y1] = p.shape.box;
  return Math.hypot(Math.max(x - x0, x1 - x), Math.max(y - y0, y1 - y)) + INK_W;
}

/** A click's point in the drawing's own units (a key press: the part's hand point). */
function pointIn(e: MouseEvent<SVGPathElement>, p: PicPart): At {
  const svg = e.currentTarget.ownerSVGElement;
  const m = svg?.getScreenCTM();
  if (!svg || !m || e.detail === 0) return p.at;
  const pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const q = pt.matrixTransform(m.inverse());
  return [q.x, q.y];
}

/**
 * One picture to paint. Every part is lined paper with a thick ink line; a
 * painted part is filled with its paint, and a part just painted (`pops`)
 * has the paint spread out from the finger as a circle clipped to the part,
 * over whatever was there before — so repainting a part is as lively as the
 * first time. The line is drawn over the paint, like a real colouring book.
 * Without `onTap` it is a still picture (a card's miniature, the cheer).
 */
export const PaintPicture = memo(function PaintPicture({
  pic,
  paint,
  pops,
  labels,
  wrong,
  onTap,
  className,
}: {
  pic: Picture;
  paint: Readonly<Record<string, PaintId | undefined>>;
  pops?: Readonly<Record<string, Pop>>;
  labels?: Readonly<Record<string, PartLabel | undefined>>;
  /** A part just tapped with the wrong paint: it flashes red (key re-runs it). */
  wrong?: { id: string; key: number } | null;
  onTap?: (part: PicPart, at: At, el: Element) => void;
  className?: string;
}) {
  const uid = `ps${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const blank = `url(#${uid}-blank)`;
  /** A part's paint; a rainbow runs across that part alone, red to purple. */
  const fillOf = (paint: PaintId, p: PicPart) =>
    paint === "rainbow" ? `url(#${uid}-rb-${p.id})` : paintFill(paint, uid);
  return (
    <svg
      viewBox={`0 0 ${PIC_W} ${PIC_H}`}
      className={className}
      role={onTap ? "group" : undefined}
      aria-label={onTap ? `the ${pic.name}` : undefined}
      aria-hidden={onTap ? undefined : true}
      focusable="false"
      overflow="visible"
    >
      <PatternDefs uid={uid} />
      <defs>
        {pic.parts.map((p) => (
          <linearGradient
            key={p.id}
            id={`${uid}-rb-${p.id}`}
            x1={p.shape.box[0]}
            x2={p.shape.box[2]}
            y1="0"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            {RAINBOW.map((c, i) => (
              <stop key={c} offset={i / (RAINBOW.length - 1)} stopColor={c} />
            ))}
          </linearGradient>
        ))}
      </defs>
      <ellipse cx="200" cy="292" rx="150" ry="7" fill="rgba(40, 40, 70, 0.14)" />
      {pic.parts.map((p) => {
        const now = paint[p.id];
        const pop = pops?.[p.id];
        const under = pop ? pop.prev : now;
        const clip = `${uid}-${p.id}`;
        return (
          <g key={p.id}>
            <path
              d={p.shape.d}
              fill={under ? fillOf(under, p) : blank}
              data-at={p.id}
              role={onTap ? "button" : undefined}
              tabIndex={onTap ? 0 : undefined}
              aria-label={onTap ? `paint the ${p.name}` : undefined}
              style={{ cursor: onTap ? "pointer" : "default", outline: "none" }}
              onClick={onTap ? (e) => onTap(p, pointIn(e, p), e.currentTarget) : undefined}
              onKeyDown={
                onTap
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onTap(p, p.at, e.currentTarget);
                      }
                    }
                  : undefined
              }
            />
            {pop && now && (
              <>
                <clipPath id={clip}>
                  <path d={p.shape.d} />
                </clipPath>
                <motion.circle
                  key={pop.key}
                  cx={pop.at[0]}
                  cy={pop.at[1]}
                  fill={fillOf(now, p)}
                  clipPath={`url(#${clip})`}
                  pointerEvents="none"
                  initial={{ r: 0 }}
                  animate={{ r: reach(p, pop.at) }}
                  transition={{ duration: POP_S, ease: "easeOut" }}
                />
              </>
            )}
            <path
              d={p.shape.d}
              fill="none"
              stroke={OUTLINE_INK}
              strokeWidth={INK_W}
              strokeLinejoin="round"
              pointerEvents="none"
            />
            {wrong?.id === p.id && (
              <motion.path
                key={wrong.key}
                d={p.shape.d}
                fill="rgba(255, 90, 90, 0.35)"
                stroke="#ff4d4d"
                strokeWidth={INK_W + 2}
                pointerEvents="none"
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              />
            )}
          </g>
        );
      })}
      <g pointerEvents="none">
        {pic.details.map((d) => (
          <path
            key={d}
            d={d}
            fill="none"
            stroke={OUTLINE_INK}
            strokeWidth={INK_W - 2}
            strokeLinecap="round"
          />
        ))}
        {pic.trims.map((t, i) => (
          <path key={i} d={t.d} fill={t.fill} opacity={t.opacity} />
        ))}
      </g>
      {/* the dots and numbers last, so no part ever covers one */}
      {pic.parts.map((p) => {
        const label = labels?.[p.id];
        return (
          label && (
            <g key={p.id} pointerEvents="none" className="ps-label">
              {label.kind === "dot" ? (
                <circle
                  cx={p.at[0]}
                  cy={p.at[1]}
                  r="15"
                  fill={label.fill}
                  stroke="#ffffff"
                  strokeWidth="5"
                />
              ) : (
                <>
                  <circle
                    cx={p.at[0]}
                    cy={p.at[1]}
                    r="21"
                    fill="#ffffff"
                    stroke={label.fill}
                    strokeWidth="6"
                  />
                  <text
                    x={p.at[0]}
                    y={p.at[1] + 9}
                    textAnchor="middle"
                    fontSize="26"
                    fontWeight="900"
                    fill={OUTLINE_INK}
                  >
                    {label.n}
                  </text>
                </>
              )}
            </g>
          )
        );
      })}
    </svg>
  );
});
