"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { ROUTES } from "@/constants";
import "@/features/landing/landing.css";
import { landingFonts } from "@/features/landing/fonts";

type Mode = "idle" | "type" | "lock" | "warp";

/**
 * Sign up / log in: a light split screen (Dec 15: lilac, light blue and neon). The
 * picture half is a live dot-field that reacts to the pointer (dots part around it,
 * wire up in violet and a neon glow follows), ripples on each keystroke, folds into
 * rings while the password is typed and streams out at warp speed on submit. The form
 * sits on the white half.
 */
export function AuthShell({
  title,
  words,
  sub,
  flip = false,
  onSwitch,
  children,
}: {
  /** sign up: form on the left, field on the right */
  flip?: boolean;
  title: string;
  words: string[];
  sub: string;
  tone?: string;
  /** Shows the other form in place (log in <-> sign up); called with its address. */
  onSwitch: (href: string) => void;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mode = useRef<Mode>("idle");
  const ripples = useRef<{ t: number }[]>([]);
  // log in <-> sign up: the two halves slide to the other side (the way they go
  // is fixed when the swap starts), then the other form takes their place
  const [swap, setSwap] = useState<"to-left" | "to-right" | null>(null);
  // the halves have landed: they take their new sides with no transition back
  const [snap, setSnap] = useState(false);
  // after the first swap the intro never plays again; the new form just fades in
  const [still, setStill] = useState(false);
  const swapTimer = useRef<number | null>(null);
  // the address a swap is heading to: a second click (a double click) must not push it again
  const pendingHref = useRef<string | null>(null);
  useEffect(() => () => window.clearTimeout(swapTimer.current ?? undefined), []);

  // the other form is in (the address changed): drop the slide in the same
  // render, so the halves never paint half-way or slide back
  const [shownFlip, setShownFlip] = useState(flip);
  if (shownFlip !== flip) {
    setShownFlip(flip);
    setSwap(null);
    setSnap(true);
  }
  useEffect(() => {
    if (!snap) return;
    const raf = requestAnimationFrame(() => setSnap(false));
    return () => cancelAnimationFrame(raf);
  }, [snap]);

  const onClickCapture = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest("a");
    const href = a?.getAttribute("href");
    if (!href || (href !== ROUTES.LIBRARY_LOGIN && href !== ROUTES.LIBRARY_REGISTER)) return;
    e.preventDefault();
    if (swap || pendingHref.current === href || window.location.pathname === href) return;
    setStill(true);
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pendingHref.current = href;
    if (!wide || reduced) {
      // stacked on a phone (or no motion): the other form shows at once, from the top
      onSwitch(href);
      pendingHref.current = null;
      window.scrollTo({ top: 0 });
      return;
    }
    setSwap(flip ? "to-right" : "to-left");
    swapTimer.current = window.setTimeout(() => {
      onSwitch(href);
      pendingHref.current = null;
    }, 350);
  };

  // the form drives the field
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onFocus = (e: FocusEvent) => {
      const t = e.target as HTMLInputElement;
      if (t.tagName === "INPUT") mode.current = t.type === "password" ? "lock" : "type";
    };
    const onBlur = () => {
      if (mode.current !== "warp") mode.current = "idle";
    };
    const onInput = () => ripples.current.push({ t: performance.now() });
    const onSubmit = () => {
      mode.current = "warp";
      setTimeout(() => (mode.current = "idle"), 1400);
    };
    el.addEventListener("focusin", onFocus);
    el.addEventListener("focusout", onBlur);
    el.addEventListener("input", onInput);
    el.addEventListener("submit", onSubmit);
    return () => {
      el.removeEventListener("focusin", onFocus);
      el.removeEventListener("focusout", onBlur);
      el.removeEventListener("input", onInput);
      el.removeEventListener("submit", onSubmit);
    };
  }, []);

  // the dot field
  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0,
      h = 0,
      dpr = 1,
      raf = 0;
    type P = {
      hx: number;
      hy: number;
      x: number;
      y: number;
      vx: number;
      vy: number;
      a: number;
      r: number;
    };
    let pts: P[] = [];
    const ptr = { x: -9999, y: -9999, on: false };

    const build = () => {
      const box = cv.parentElement!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = box.width;
      h = box.height;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const gap = w < 600 ? 28 : 34;
      pts = [];
      for (let y = gap / 2; y < h; y += gap)
        for (let x = gap / 2; x < w; x += gap) {
          const dx = x - w / 2,
            dy = y - h / 2;
          pts.push({
            hx: x,
            hy: y,
            x,
            y,
            vx: 0,
            vy: 0,
            a: Math.atan2(dy, dx),
            r: Math.hypot(dx, dy),
          });
        }
    };
    build();
    const ro = new ResizeObserver(build);
    ro.observe(cv.parentElement!);
    const move = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      ptr.x = e.clientX - b.left;
      ptr.y = e.clientY - b.top;
      ptr.on = ptr.x >= 0 && ptr.y >= 0 && ptr.x <= w && ptr.y <= h;
    };
    window.addEventListener("pointermove", move);

    const frame = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      const m = mode.current;
      const cx = w / 2,
        cy = h * 0.62;
      ripples.current = ripples.current.filter((r) => now - r.t < 1400);
      const near: P[] = [];

      for (const p of pts) {
        let tx = p.hx,
          ty = p.hy;
        if (m === "lock") {
          // fold onto rings around the centre
          const ring = Math.max(1, Math.round(p.r / 46));
          const rr = Math.min(ring * 46, Math.min(w, h) * 0.42);
          const spin = (now / (2600 + ring * 400)) * (ring % 2 ? 1 : -1);
          tx = cx + Math.cos(p.a + spin) * rr;
          ty = cy + Math.sin(p.a + spin) * rr;
        } else if (m === "warp") {
          tx = p.hx + Math.cos(p.a) * (w * 0.9);
          ty = p.hy + Math.sin(p.a) * (h * 0.9);
        }
        // pointer pushes dots aside
        const dx = p.x - ptr.x,
          dy = p.y - ptr.y,
          d = Math.hypot(dx, dy);
        if (ptr.on && d < 130 && m !== "warp") {
          const f = (1 - d / 130) * 3.2;
          p.vx += (dx / (d || 1)) * f;
          p.vy += (dy / (d || 1)) * f;
          near.push(p);
        }
        // keystroke ripples travel out from the centre
        let lift = 0;
        for (const r of ripples.current) {
          const front = ((now - r.t) / 1400) * Math.max(w, h);
          const off = Math.abs(Math.hypot(p.hx - cx, p.hy - cy) - front);
          if (off < 40) lift = Math.max(lift, 1 - off / 40);
        }
        const k = m === "warp" ? 0.02 : 0.06;
        p.vx += (tx - p.x) * k;
        p.vy += (ty - p.y) * k;
        p.vx *= 0.82;
        p.vy *= 0.82;
        if (!still) {
          p.x += p.vx;
          p.y += p.vy;
        }
        const glow = m === "type" ? 0.25 : 0;
        ctx.fillStyle =
          lift > 0.05 ? `rgba(87,58,255,${0.45 + lift * 0.55})` : `rgba(27,37,71,${0.16 + glow})`;
        const s = 1.3 + lift * 2.2 + (m === "lock" ? 0.6 : 0);
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }

      // wire up the dots around the pointer
      if (near.length > 1) {
        ctx.lineWidth = 1;
        for (let i = 0; i < near.length; i++)
          for (let j = i + 1; j < near.length; j++) {
            const a = near[i],
              b = near[j],
              d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < 52) {
              ctx.strokeStyle = `rgba(87,58,255,${(1 - d / 52) * 0.5})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        const g = ctx.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, 160);
        g.addColorStop(0, "rgba(209,240,117,.6)");
        g.addColorStop(1, "rgba(209,240,117,0)");
        ctx.fillStyle = g;
        ctx.fillRect(ptr.x - 160, ptr.y - 160, 320, 320);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <div
      ref={root}
      onClickCapture={onClickCapture}
      className={`lp lp-auth ${swap ? `lp-auth--${swap}` : ""} ${snap ? "lp-auth--snap" : ""} ${still ? "lp-auth--still" : ""} ${landingFonts} grid min-h-[100svh] overflow-hidden !bg-[var(--color-lib-lilac)] lg:grid-cols-2`}
    >
      {/* the live panel */}
      <section
        data-field
        className={`${flip ? "lg:order-2" : ""} text-lib-ink relative isolate flex flex-col overflow-hidden px-[6vw] pb-6 lg:min-h-0 lg:pb-10`}
      >
        <canvas ref={canvas} aria-hidden className="absolute inset-0 -z-10 h-full w-full" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_25%_15%,rgba(181,220,255,.95),transparent_60%),radial-gradient(ellipse_at_85%_95%,rgba(209,240,117,.45),transparent_55%)]"
        />
        {/* keyed: the other form's words fade in after a swap */}
        <div key={title} className="mt-[136px] lg:mt-[164px]">
          <div data-scan className="mb-6 h-[3px] w-24 origin-left bg-[var(--color-lib-violet)]" />
          <h1 className="font-heading text-[clamp(2rem,min(5vw,8vh),4.25rem)] leading-[1.04] font-semibold">
            {words.map((w, i) => (
              <span key={w} className="block overflow-hidden pb-[0.04em]">
                <span
                  data-w
                  className={`block ${i === words.length - 1 ? "w-fit bg-[linear-gradient(transparent_52%,var(--color-lib-neon)_52%,var(--color-lib-neon)_90%,transparent_90%)] px-1" : ""}`}
                >
                  {w}
                </span>
              </span>
            ))}
          </h1>
          <p
            data-sub
            className="text-lib-ink/75 mt-3 max-w-md text-base font-semibold lg:mt-5 lg:text-lg"
          >
            {sub}
          </p>
        </div>
        <div className="text-lib-ink/70 mt-auto hidden flex-wrap gap-x-8 gap-y-2 pt-10 font-mono text-[11px] tracking-[0.2em] uppercase lg:flex">
          <span data-hud>● Secure sign-in</span>
          <span data-hud>Made with therapists</span>
          <span data-hud className="hidden sm:inline">
            Move your pointer over the field
          </span>
        </div>
      </section>

      {/* the form */}
      <section
        data-form
        className={`${flip ? "lg:order-1 lg:rounded-r-[40px]" : "lg:rounded-l-[40px]"} relative z-10 flex items-center justify-center bg-white px-5 pt-8 pb-12 lg:pt-[168px] lg:shadow-[0_0_60px_-24px_rgba(27,37,71,0.3)]`}
      >
        <div
          key={title}
          data-card
          className="lp-auth-form w-full max-w-[440px] text-[var(--lp-ink)]"
        >
          <h2 className="font-heading text-[clamp(1.9rem,3vw,2.4rem)] leading-tight font-semibold">
            {title}
          </h2>
          <div className="mt-6">{children}</div>
        </div>
      </section>
    </div>
  );
}
