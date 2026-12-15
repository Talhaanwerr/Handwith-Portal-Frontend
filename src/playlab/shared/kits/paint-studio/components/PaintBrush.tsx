"use client";

import {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { toRootPoint } from "@shared/utils/pointer";
import { OUTLINE_INK, PAINT_COLORS } from "@shared/art/paintColors";

/** What is on the bristles: a colour, the rainbow, or nothing yet. */
export type BrushPaint = string | "rainbow" | null;

const RAINBOW = (["red", "orange", "yellow", "green", "blue", "purple"] as const).map(
  (c) => PAINT_COLORS[c].fill
);

/** The bristles' tuft: wide at the metal band, a soft point at the tip. */
const TUFT = "M20,150 C18,178 30,214 40,236 C50,214 62,178 60,150 Z";
/** The part of the tuft that carries paint (the lower two thirds). */
const WET = "M21,170 C22,190 31,216 40,236 C49,216 58,190 59,170 Z";

/**
 * A chunky child's paintbrush, drawn upright with its tip at the bottom
 * (80 × 240 units, the tip at 40, 236). A sunny handle, a silver band and a
 * tuft of bristles whose lower part carries the paint: `wet` (0 … 1) is how
 * much is left, so a brush running dry fades back to bare bristles.
 */
export const PaintBrushArt = memo(function PaintBrushArt({
  paint,
  wet = 1,
  handle = "#FFC93C",
  handleEdge = "#E0A21E",
}: {
  paint: BrushPaint;
  wet?: number;
  handle?: string;
  handleEdge?: string;
}) {
  const uid = `pb${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const fill = paint === "rainbow" ? `url(#${uid}-rb)` : (paint ?? "transparent");
  return (
    <svg viewBox="0 0 80 240" aria-hidden="true" focusable="false" overflow="visible">
      <defs>
        <linearGradient
          id={`${uid}-rb`}
          x1="0"
          x2="0"
          y1="170"
          y2="236"
          gradientUnits="userSpaceOnUse"
        >
          {RAINBOW.map((c, i) => (
            <stop key={c} offset={i / (RAINBOW.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      {/* the handle: round-ended, a stripe of shade down one side */}
      <rect
        x="27"
        y="4"
        width="26"
        height="122"
        rx="13"
        fill={handle}
        stroke={OUTLINE_INK}
        strokeWidth="4"
      />
      <rect x="42" y="14" width="6" height="104" rx="3" fill={handleEdge} opacity="0.7" />
      <rect x="32" y="16" width="4" height="60" rx="2" fill="#ffffff" opacity="0.55" />
      {/* the metal band, crimped twice */}
      <path
        d="M22,118 L58,118 L60,154 L20,154 Z"
        fill="#d9dee8"
        stroke={OUTLINE_INK}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M22,130 L58,130 M21,142 L59,142" stroke="#9aa3b5" strokeWidth="3" />
      <rect x="26" y="121" width="5" height="30" rx="2.5" fill="#ffffff" opacity="0.7" />
      {/* bare bristles, then the paint on them */}
      <path d={TUFT} fill="#efd6a8" stroke={OUTLINE_INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M33,158 L36,214 M47,158 L44,214" stroke="#c9a56b" strokeWidth="2.5" />
      {paint && (
        <path
          d={WET}
          fill={fill}
          opacity={Math.max(0, Math.min(1, wet))}
          style={{ transition: "opacity 0.25s ease" }}
        />
      )}
      <path d={TUFT} fill="none" stroke={OUTLINE_INK} strokeWidth="4" strokeLinejoin="round" />
      {paint && wet > 0.05 && (
        <ellipse cx="34" cy="188" rx="3" ry="9" fill="#ffffff" opacity={0.45 * wet} />
      )}
    </svg>
  );
});

/**
 * The child's paintbrush, over the stage. `follow` goes on the board: the
 * brush's tip sits under the finger (or the mouse) while it is there.
 * `restOn(el, dip, glide)` lays it in a paint pot (or on the palette) — it
 * glides there (or, the first time, simply is there) and, with `dip`, dunks
 * into the paint. It stays where it was last put,
 * and a resize puts it back on what it rests on.
 */
export function useBrush(stageRef: RefObject<HTMLDivElement | null>) {
  const ref = useRef<HTMLDivElement>(null);
  const rest = useRef<Element | null>(null);
  const to = useCallback((x: number, y: number, glide: boolean) => {
    const el = ref.current;
    if (!el) return;
    el.classList.toggle("is-gliding", glide);
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -97%) rotate(26deg)`;
    el.style.opacity = "1";
  }, []);
  const place = useCallback(
    (on: Element, glide: boolean) => {
      const r = on.getBoundingClientRect();
      const p = toRootPoint(stageRef.current, r.left + r.width / 2, r.top + r.height * 0.42);
      to(p.x, p.y, glide);
    },
    [stageRef, to]
  );
  const restOn = useCallback(
    (on: Element | null | undefined, dip = false, glide = true) => {
      if (!on) return;
      rest.current = on;
      place(on, glide);
      const el = ref.current;
      if (!dip || !el) return;
      el.classList.remove("is-dipping");
      // restart the dunk (a class put back in the same frame would not replay)
      void el.offsetWidth;
      el.classList.add("is-dipping");
    },
    [place]
  );
  useEffect(() => {
    const again = () => {
      if (rest.current?.isConnected) place(rest.current, false);
    };
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  }, [place]);
  const follow = useMemo(() => {
    const at = (e: ReactPointerEvent<HTMLElement>) => {
      rest.current = null;
      const p = toRootPoint(stageRef.current, e.clientX, e.clientY);
      to(p.x, p.y, false);
    };
    return { onPointerDown: at, onPointerMove: at };
  }, [stageRef, to]);
  return { brushRef: ref, follow, restOn };
}

/**
 * The brush the child paints with, floating over the stage (NgStage's
 * overlay), placed by `useBrush`. It never takes a tap.
 */
export const BrushCursor = memo(function BrushCursor({
  brushRef,
  paint,
  wet,
}: {
  /** `useBrush`'s `brushRef`: the brush is moved through it. */
  brushRef: RefObject<HTMLDivElement | null>;
  paint: BrushPaint;
  wet?: number;
}) {
  return (
    <div ref={brushRef} className="ps-brush" aria-hidden="true">
      <PaintBrushArt paint={paint} wet={wet} />
    </div>
  );
});
