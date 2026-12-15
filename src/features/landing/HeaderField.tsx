"use client";

import { useEffect, useRef } from "react";

type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number };

const GAP = 13; // grid step, px
const REACH = 70; // how far the pointer pushes, px
const WIRE = 30; // dots closer than this wire up near the pointer, px

/**
 * The header's dot field (Dec 15), a quiet cousin of the sign-in screen's: a very faint ink
 * dot grid over the gradient. Under the pointer the dots part a little, wire up in light
 * violet and a pale neon glow follows (barely showing on purpose: the user asked twice). It only animates while the pointer is over the header (and
 * until the dots settle back), and holds still for reduced motion.
 */
export function HeaderField() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    const host = cv?.parentElement?.parentElement; // the <header>
    const ctx = cv?.getContext("2d");
    if (!cv || !host || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0,
      h = 0,
      dots: Dot[] = [],
      raf = 0,
      running = false;
    const ptr = { x: -999, y: -999, on: false };

    const build = () => {
      const b = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = b.width;
      h = b.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = GAP / 2; y < h; y += GAP)
        for (let x = GAP / 2; x < w; x += GAP) dots.push({ hx: x, hy: y, x, y, vx: 0, vy: 0 });
      draw();
    };

    // one frame; returns true while anything still moves
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      if (ptr.on) {
        const g = ctx.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, REACH * 1.4);
        g.addColorStop(0, "rgba(209,240,117,.18)");
        g.addColorStop(1, "rgba(209,240,117,0)");
        ctx.fillStyle = g;
        ctx.fillRect(ptr.x - REACH * 1.4, ptr.y - REACH * 1.4, REACH * 2.8, REACH * 2.8);
      }
      let moving = false;
      const near: Dot[] = [];
      for (const p of dots) {
        const dx = p.x - ptr.x,
          dy = p.y - ptr.y,
          d = Math.hypot(dx, dy);
        if (ptr.on && d < REACH) {
          const f = (1 - d / REACH) * 0.8;
          p.vx += (dx / (d || 1)) * f;
          p.vy += (dy / (d || 1)) * f;
          near.push(p);
        }
        p.vx = (p.vx + (p.hx - p.x) * 0.08) * 0.8;
        p.vy = (p.vy + (p.hy - p.y) * 0.08) * 0.8;
        if (!still) {
          p.x += p.vx;
          p.y += p.vy;
        }
        if (Math.abs(p.vx) + Math.abs(p.vy) > 0.02) moving = true;
        const hot = ptr.on && d < REACH;
        ctx.fillStyle = hot
          ? `rgba(87,58,255,${0.08 + (1 - d / REACH) * 0.14})`
          : "rgba(27,37,71,.04)";
        const s = hot ? 1.3 + (1 - d / REACH) * 0.5 : 1.2;
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }
      if (near.length > 1) {
        ctx.lineWidth = 1;
        for (let i = 0; i < near.length; i++)
          for (let j = i + 1; j < near.length; j++) {
            const a = near[i],
              b = near[j],
              d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < WIRE) {
              ctx.strokeStyle = `rgba(87,58,255,${(1 - d / WIRE) * 0.1})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
      }
      return moving || ptr.on;
    };

    const loop = () => {
      running = draw() && !still;
      raf = running ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => {
      if (!running && !still) {
        running = true;
        raf = requestAnimationFrame(loop);
      } else if (still) draw();
    };
    const move = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      ptr.x = e.clientX - b.left;
      ptr.y = e.clientY - b.top;
      ptr.on = true;
      wake();
    };
    const leave = () => {
      ptr.on = false;
      wake();
    };

    build();
    const ro = new ResizeObserver(build);
    ro.observe(cv);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      <canvas ref={canvas} className="h-full w-full" />
    </span>
  );
}
