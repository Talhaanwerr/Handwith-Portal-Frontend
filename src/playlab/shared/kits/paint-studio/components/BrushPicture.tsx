"use client";

import {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  type MutableRefObject,
  type PointerEvent,
} from "react";
import { motion } from "framer-motion";
import { OUTLINE_INK, PAINT_COLORS } from "@shared/art/paintColors";
import { unit } from "@shared/utils/hash";
import { PIC_H, PIC_W, type Picture } from "@shared/kits/paint-studio/constants/pictures";

/** The colouring-book line, in drawing units (as PaintPicture). */
const INK_W = 8;
/** The brush's width in drawing units: three or four strokes cover a body. */
export const BRUSH_W = 34;
/** Share of a part the brush must cover before it counts as painted: well
 *  under all of it — a small child scribbles the middle and calls it done. */
const DONE_AT = 0.6;
/** Coverage is counted on a grid this fine (drawing units). */
const GRID = 8;
/** How far a stroke can start outside a part and still belong to it. */
const NEAR = 16;
/** Stroke length one dip of paint lasts (drawing units). */
export const LOAD_LENGTH = 1300;

const RAINBOW = (["red", "orange", "yellow", "green", "blue", "purple"] as const).map(
  (c) => PAINT_COLORS[c].fill
);

/** How the brush lays paint down. */
export type BrushKind = "solid" | "rainbow" | "sparkle";
export interface BrushStyle {
  kind: BrushKind;
  /** The paint (ignored by the rainbow brush). */
  colour: string;
}

/** What a finished part shows under its brush strokes. */
export type PartFill = string | "rainbow";

type Pt = { x: number; y: number };
interface Seg {
  a: Pt;
  b: Pt;
  colour: string;
  alpha: number;
  sparkle: boolean;
  /** A deterministic seed for the sparkles along this bit of stroke. */
  seed: number;
}
interface PartMask {
  path: Path2D;
  /** Clip region: the part minus every part drawn over it. */
  over: Path2D[];
  xs: Float32Array;
  ys: Float32Array;
  hit: Uint8Array;
  count: number;
  box: readonly [number, number, number, number];
}

/** One stroke's bit of paint, with a bristly edge and (sparkle) glitter. */
function drawSeg(g: CanvasRenderingContext2D, s: Seg) {
  const dx = s.b.x - s.a.x;
  const dy = s.b.y - s.a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.globalAlpha = s.alpha;
  g.strokeStyle = s.colour;
  g.lineWidth = BRUSH_W;
  g.beginPath();
  g.moveTo(s.a.x, s.a.y);
  g.lineTo(s.b.x, s.b.y);
  g.stroke();
  // bristle streaks: a lighter and a darker thread along the stroke
  for (const [off, shade] of [
    [-0.28, "rgba(255,255,255,0.28)"],
    [0.3, "rgba(0,0,0,0.10)"],
    [0.05, "rgba(255,255,255,0.16)"],
  ] as const) {
    g.strokeStyle = shade;
    g.lineWidth = BRUSH_W * 0.12;
    g.beginPath();
    g.moveTo(s.a.x + nx * off * BRUSH_W, s.a.y + ny * off * BRUSH_W);
    g.lineTo(s.b.x + nx * off * BRUSH_W, s.b.y + ny * off * BRUSH_W);
    g.stroke();
  }
  if (s.sparkle) {
    // two little four-point stars somewhere across the stroke
    for (let k = 0; k < 2; k++) {
      const t = unit(s.seed * 7 + k);
      const side = (unit(s.seed * 13 + k) - 0.5) * BRUSH_W * 0.8;
      const x = s.a.x + dx * t + nx * side;
      const y = s.a.y + dy * t + ny * side;
      const r = 3 + unit(s.seed * 5 + k) * 4;
      g.globalAlpha = Math.min(1, s.alpha + 0.2);
      g.fillStyle = k === 0 ? "#ffffff" : "#fff3a6";
      g.beginPath();
      g.moveTo(x, y - r);
      g.quadraticCurveTo(x, y, x + r, y);
      g.quadraticCurveTo(x, y, x, y + r);
      g.quadraticCurveTo(x, y, x - r, y);
      g.quadraticCurveTo(x, y, x, y - r);
      g.fill();
    }
  }
  g.globalAlpha = 1;
}

/** The squared distance from p to the segment a–b. */
function dist2(px: number, py: number, a: Pt, b: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l2)) : 0;
  const x = a.x + dx * t - px;
  const y = a.y + dy * t - py;
  return x * x + y * y;
}

/**
 * ONE PICTURE TO PAINT WITH A BRUSH. Three layers in the picture's box: the
 * paper (each part on lined paper, or its finished colour fading in under the
 * strokes), a canvas the brush paints on, and the colouring-book ink on top.
 *
 * Forgiving by construction: a stroke belongs to the part it STARTS in (or
 * starts near) and is clipped to it — paint never spills onto the next part
 * or outside the line. A part counts as painted once the brush has covered
 * most of it; its colour then fills in beneath the strokes, so a scribble
 * becomes a neat painted part that still shows its brushwork.
 *
 * Paint runs out (`load`): each stroke uses some, the paint thins as it goes,
 * and with none left the brush lays nothing down and `onDry` fires. Without a
 * `load` the paint never runs out.
 *
 * No animation loop: the canvas changes only when the finger moves. Strokes
 * are kept, so a resize or a rotation redraws them.
 */
export const BrushPicture = memo(function BrushPicture({
  pic,
  brush,
  filled,
  locked,
  load,
  onPartDone,
  onDry,
  onWet,
  onPaint,
  dots,
  accepts,
  onWrong,
  className,
}: {
  pic: Picture;
  /** What the brush holds; null — nothing yet (strokes do nothing). */
  brush: BrushStyle | null;
  /** Finished parts: what each shows under its strokes. */
  filled: Readonly<Record<string, PartFill | undefined>>;
  /** Parts painted already and not for painting (Mix & Paint's other parts). */
  locked?: Readonly<Record<string, string | undefined>>;
  /** Paint left on the brush, 0 … 1 (the caller refills it on a dip). */
  load?: MutableRefObject<number>;
  onPartDone: (partId: string, fill: PartFill) => void;
  /** The brush ran out of paint (once each time it does), or touched the
   *  paper with no paint on it at all. */
  onDry?: () => void;
  /** The paint left changed noticeably (for the brush's bristles). */
  onWet?: (left: number) => void;
  /** The brush touched paper (a stroke began on a part). */
  onPaint?: () => void;
  /** A colour dot on each part still to paint: the paint it wants. */
  dots?: Readonly<Record<string, string | undefined>>;
  /** Whether the brush as it is may paint this part (false: the stroke lays
   *  nothing and `onWrong` is told, once a stroke). Default: any part. */
  accepts?: (partId: string) => boolean;
  onWrong?: (partId: string) => void;
  className?: string;
}) {
  const uid = `bp${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const segs = useRef<Seg[][]>([]);
  const masks = useRef<PartMask[]>([]);
  const probeRef = useRef<CanvasRenderingContext2D | null>(null);
  const active = useRef(-1);
  const last = useRef<Pt | null>(null);
  const travelled = useRef(0);
  const segCount = useRef(0);
  const reported = useRef<Set<string>>(new Set());
  const dry = useRef(false);
  const shownWet = useRef(1);
  const cbs = useRef({ onPartDone, onDry, onWet, onPaint, brush, locked, load, accepts, onWrong });
  useEffect(() => {
    cbs.current = { onPartDone, onDry, onWet, onPaint, brush, locked, load, accepts, onWrong };
  });

  // the parts' masks and coverage grids, once per picture
  useEffect(() => {
    const probe = document.createElement("canvas").getContext("2d");
    if (!probe) return;
    probeRef.current = probe;
    const paths = pic.parts.map((p) => new Path2D(p.shape.d));
    masks.current = pic.parts.map((p, i) => {
      const over = paths.slice(i + 1);
      const xs: number[] = [];
      const ys: number[] = [];
      const [x0, y0, x1, y1] = p.shape.box;
      for (let y = y0 + GRID / 2; y < y1; y += GRID)
        for (let x = x0 + GRID / 2; x < x1; x += GRID)
          if (
            probe.isPointInPath(paths[i], x, y) &&
            !over.some((o) => probe.isPointInPath(o, x, y))
          ) {
            xs.push(x);
            ys.push(y);
          }
      return {
        path: paths[i],
        over: over.map((o) => {
          const cut = new Path2D();
          cut.rect(-20, -20, PIC_W + 40, PIC_H + 40);
          cut.addPath(o);
          return cut;
        }),
        xs: Float32Array.from(xs),
        ys: Float32Array.from(ys),
        hit: new Uint8Array(xs.length),
        count: 0,
        box: p.shape.box,
      };
    });
    segs.current = pic.parts.map(() => []);
    reported.current = new Set();
  }, [pic]);

  /** Draw one bit of paint into part `i`, clipped to what of it shows. */
  const paintInto = useCallback((g: CanvasRenderingContext2D, i: number, s: Seg) => {
    const m = masks.current[i];
    if (!m) return;
    g.save();
    g.clip(m.path);
    for (const cut of m.over) g.clip(cut, "evenodd");
    drawSeg(g, s);
    g.restore();
  }, []);

  // the canvas: sized to its box at the screen's density, in drawing units
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(c.clientWidth * dpr));
      const h = Math.max(1, Math.round(c.clientHeight * dpr));
      if (c.width === w && c.height === h) return;
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      if (!g) return;
      g.setTransform(w / PIC_W, 0, 0, h / PIC_H, 0, 0);
      segs.current.forEach((list, i) => list.forEach((s) => paintInto(g, i, s)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => ro.disconnect();
  }, [paintInto, pic]);

  /** A pointer's place in drawing units. */
  const unitsOf = (e: PointerEvent<HTMLDivElement>): Pt => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * PIC_W,
      y: ((e.clientY - r.top) / r.height) * PIC_H,
    };
  };

  /** The part a stroke starting at p belongs to: the top one under it, or
   *  failing that the one with paper nearest to it. */
  const partAt = (p: Pt): number => {
    const probe = probeRef.current;
    const ms = masks.current;
    const lockedIds = cbs.current.locked ?? {};
    if (probe) {
      for (let i = ms.length - 1; i >= 0; i--)
        if (probe.isPointInPath(ms[i].path, p.x, p.y)) return lockedIds[pic.parts[i].id] ? -1 : i;
    }
    let best = -1;
    let bestD = NEAR * NEAR;
    ms.forEach((m, i) => {
      if (lockedIds[pic.parts[i].id]) return;
      for (let k = 0; k < m.xs.length; k++) {
        const d = (m.xs[k] - p.x) ** 2 + (m.ys[k] - p.y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
    });
    return best;
  };

  /** Mark the grid points the brush passed over; report a part once covered. */
  const cover = (i: number, s: Seg) => {
    const m = masks.current[i];
    if (!m) return;
    const r2 = (BRUSH_W / 2 + 2) ** 2;
    const lo = { x: Math.min(s.a.x, s.b.x) - BRUSH_W, y: Math.min(s.a.y, s.b.y) - BRUSH_W };
    const hi = { x: Math.max(s.a.x, s.b.x) + BRUSH_W, y: Math.max(s.a.y, s.b.y) + BRUSH_W };
    for (let k = 0; k < m.xs.length; k++) {
      if (m.hit[k]) continue;
      const x = m.xs[k];
      const y = m.ys[k];
      if (x < lo.x || x > hi.x || y < lo.y || y > hi.y) continue;
      if (dist2(x, y, s.a, s.b) <= r2) {
        m.hit[k] = 1;
        m.count++;
      }
    }
    const id = pic.parts[i].id;
    if (!reported.current.has(id) && (m.xs.length === 0 || m.count >= m.xs.length * DONE_AT)) {
      reported.current.add(id);
      const b = cbs.current.brush;
      cbs.current.onPartDone(id, b?.kind === "rainbow" ? "rainbow" : (b?.colour ?? s.colour));
    }
  };

  const lay = (a: Pt, b: Pt) => {
    const i = active.current;
    const brushNow = cbs.current.brush;
    const g = canvasRef.current?.getContext("2d");
    if (i < 0 || !brushNow || !g) return;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const loadRef = cbs.current.load;
    let alpha = 0.92;
    if (loadRef) {
      if (loadRef.current <= 0) {
        if (!dry.current) {
          dry.current = true;
          cbs.current.onDry?.();
        }
        return;
      }
      loadRef.current = Math.max(0, loadRef.current - len / LOAD_LENGTH);
      alpha = 0.35 + 0.6 * Math.min(1, loadRef.current * 1.6);
      if (Math.abs(shownWet.current - loadRef.current) > 0.08 || loadRef.current === 0) {
        shownWet.current = loadRef.current;
        cbs.current.onWet?.(loadRef.current);
      }
    }
    travelled.current += len;
    const n = ++segCount.current;
    const colour =
      brushNow.kind === "rainbow"
        ? RAINBOW[Math.floor(travelled.current / 46) % RAINBOW.length]
        : brushNow.colour;
    const s: Seg = { a, b, colour, alpha, sparkle: brushNow.kind === "sparkle", seed: n };
    segs.current[i]?.push(s);
    paintInto(g, i, s);
    cover(i, s);
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    const p = unitsOf(e);
    const i = partAt(p);
    active.current = -1;
    last.current = p;
    if (i < 0) return;
    // a bare brush on the paper: the round says to dip it
    if (!cbs.current.brush) {
      cbs.current.onDry?.();
      return;
    }
    const id = pic.parts[i].id;
    if (cbs.current.accepts && !cbs.current.accepts(id)) {
      cbs.current.onWrong?.(id);
      return;
    }
    active.current = i;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (cbs.current.load && cbs.current.load.current > 0) dry.current = false;
    cbs.current.onPaint?.();
    lay(p, { x: p.x + 0.5, y: p.y + 0.5 });
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const a = last.current;
    if (!a || active.current < 0) return;
    const p = unitsOf(e);
    if (Math.hypot(p.x - a.x, p.y - a.y) < 2) return;
    lay(a, p);
    last.current = p;
  };
  const up = () => {
    last.current = null;
    active.current = -1;
  };

  /** The keyboard's brush: Enter (or Space) on a part paints all of it. */
  const keyPaint = (i: number) => {
    const { brush: b, accepts: ok, load: l } = cbs.current;
    const id = pic.parts[i].id;
    if (!b || reported.current.has(id)) return;
    if (ok && !ok(id)) {
      cbs.current.onWrong?.(id);
      return;
    }
    if (l && l.current <= 0) {
      cbs.current.onDry?.();
      return;
    }
    if (l) {
      l.current = Math.max(0, l.current - 0.4);
      cbs.current.onWet?.(l.current);
    }
    cbs.current.onPaint?.();
    reported.current.add(id);
    cbs.current.onPartDone(id, b.kind === "rainbow" ? "rainbow" : b.colour);
  };

  const rainbowDefs = useMemo(
    () =>
      pic.parts.map((p) => (
        <linearGradient
          key={p.id}
          id={`${uid}-rb-${p.id}`}
          x1={p.shape.box[0]}
          x2={p.shape.box[2]}
          y1="0"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          {RAINBOW.map((c, k) => (
            <stop key={c} offset={k / (RAINBOW.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
      )),
    [pic, uid]
  );

  return (
    <div
      className={`ps-brushpic ${className ?? ""}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      role="group"
      aria-label={`Paint the ${pic.name}`}
    >
      {/* the paper, and each finished part's colour under its strokes */}
      <svg
        viewBox={`0 0 ${PIC_W} ${PIC_H}`}
        className="ps-brushpic-layer"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={`${uid}-blank`}
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="14" height="14" fill="#ffffff" />
            <rect width="4" height="14" fill="#e6e9f2" />
          </pattern>
          {rainbowDefs}
        </defs>
        <ellipse cx="200" cy="292" rx="150" ry="7" fill="rgba(40, 40, 70, 0.14)" />
        {pic.parts.map((p) => {
          const lockedFill = locked?.[p.id];
          const done = filled[p.id];
          return (
            <g key={p.id}>
              <path d={p.shape.d} fill={lockedFill ?? `url(#${uid}-blank)`} />
              {!lockedFill && done && (
                <motion.path
                  d={p.shape.d}
                  fill={done === "rainbow" ? `url(#${uid}-rb-${p.id})` : done}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              )}
            </g>
          );
        })}
      </svg>
      <canvas ref={canvasRef} className="ps-brushpic-layer ps-brushpic-canvas" />
      {/* the ink, over the paint */}
      <svg
        viewBox={`0 0 ${PIC_W} ${PIC_H}`}
        className="ps-brushpic-layer"
        preserveAspectRatio="none"
        overflow="visible"
      >
        {pic.parts.map((p, i) => {
          const open = !locked?.[p.id] && !filled[p.id];
          return (
            <path
              key={p.id}
              d={p.shape.d}
              data-part={p.id}
              fill="none"
              stroke={OUTLINE_INK}
              strokeWidth={INK_W}
              strokeLinejoin="round"
              role={open ? "button" : undefined}
              tabIndex={open ? 0 : undefined}
              aria-label={open ? `paint the ${p.name}` : undefined}
              onKeyDown={
                open
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        keyPaint(i);
                      }
                    }
                  : undefined
              }
            />
          );
        })}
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
        {pic.trims.map((t, k) => (
          <path key={k} d={t.d} fill={t.fill} opacity={t.opacity} />
        ))}
        {dots &&
          pic.parts.map((p) => {
            const c = dots[p.id];
            return (
              c &&
              !filled[p.id] && (
                <circle
                  key={p.id}
                  cx={p.at[0]}
                  cy={p.at[1]}
                  r="15"
                  fill={c}
                  stroke="#ffffff"
                  strokeWidth="5"
                  className="ps-brushpic-dot"
                />
              )
            );
          })}
      </svg>
    </div>
  );
});
