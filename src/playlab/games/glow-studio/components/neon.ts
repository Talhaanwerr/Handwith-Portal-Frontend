"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { BOX } from "@games/glow-studio/constants/game";

export type Pt = readonly [number, number];
export interface Stroke {
  pts: Pt[];
  /** Hue at the stroke's start (Mirror Magic's colour changes along it). */
  hue: number;
  /** A fixed colour (Trace & Glow); otherwise the hue runs. */
  colour?: string;
}

/** A pointer's position in the board's own units (0 … BOX). */
export function boardPoint(el: Element, clientX: number, clientY: number): Pt {
  const r = el.getBoundingClientRect();
  return [((clientX - r.left) / r.width) * BOX, ((clientY - r.top) / r.height) * BOX];
}

/** Neon: a wide blurred line of the colour, a thin white-hot core over it. */
export function neonLine(
  ctx: CanvasRenderingContext2D,
  a: Pt,
  b: Pt,
  colour: string,
  width: number,
  blur: number
) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  // the glow ADDS light: the next bit of line brightens the last one's white
  // core instead of painting over it (which left the line looking dashed)
  ctx.globalCompositeOperation = "lighter";
  ctx.shadowColor = colour;
  ctx.shadowBlur = blur;
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.globalCompositeOperation = "source-over";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.lineWidth = width * 0.34;
  ctx.stroke();
}

/**
 * A canvas the size of its box, drawn in board units: it keeps its backing
 * store at the screen's pixel density and calls `redraw` whenever it is
 * resized (a rotation, a resize) — the strokes live in the caller's ref, so
 * nothing the child drew is lost.
 *
 * No animation loop: the canvas changes only when the finger moves.
 */
export function useNeonCanvas(redraw: (ctx: CanvasRenderingContext2D, px: number) => void): {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  ctx: () => { ctx: CanvasRenderingContext2D; px: number } | null;
} {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const redrawRef = useRef(redraw);
  useEffect(() => {
    redrawRef.current = redraw;
  });

  const ctx = useCallback(() => {
    const c = canvasRef.current;
    const g = c?.getContext("2d");
    if (!c || !g) return null;
    /** Device pixels per board unit — for blur, which ignores the transform. */
    const px = c.width / BOX;
    return { ctx: g, px };
  }, []);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const fit = () => {
      // layout size, not the on-screen box: the board grows in with a scale,
      // and a store sized mid-animation would stay blurry
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(c.clientWidth * dpr));
      const h = Math.max(1, Math.round(c.clientHeight * dpr));
      if (c.width === w && c.height === h) return;
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      if (!g) return;
      g.setTransform(w / BOX, 0, 0, h / BOX, 0, 0);
      redrawRef.current(g, w / BOX);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  return { canvasRef, ctx };
}

/** Clear the board (keeping its transform). */
export function wipe(ctx: CanvasRenderingContext2D) {
  ctx.clearRect(0, 0, BOX, BOX);
}
