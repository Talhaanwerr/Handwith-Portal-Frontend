"use client";

/**
 * Motion primitives for the library landing page.
 *
 * The vocabulary is borrowed from the Maxima Therapy site: lines of text that
 * slide up out of a mask, shapes that rotate in with an elastic overshoot,
 * buttons that bounce, and a scroll position that scrubs a scene. Everything
 * here collapses to a static render when the visitor prefers reduced motion.
 */

import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  Children,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/** The curves that give the page its character. */
export const EASE_EXPO = [0.16, 1, 0.3, 1] as const;
export const SPRING_SOFT = { type: "spring", stiffness: 120, damping: 18, mass: 0.9 } as const;
export const SPRING_BOUNCY = { type: "spring", stiffness: 420, damping: 16, mass: 0.8 } as const;
export const SPRING_ELASTIC = { type: "spring", stiffness: 260, damping: 11, mass: 0.9 } as const;

export function useMotionOK(): boolean {
  const reduced = useReducedMotion();
  return !reduced;
}

/* ───────────────────────── text ───────────────────────── */

type SplitWordsProps = {
  text: string;
  className?: string;
  /** Delay before the first word, seconds. */
  delay?: number;
  /** Gap between words, seconds. */
  stagger?: number;
  /** Play once when scrolled into view (default) or immediately on mount. */
  trigger?: "view" | "mount";
  as?: "h1" | "h2" | "h3" | "p" | "span";
  /** Applied to each word; use it for gradient text, which must sit on the leaf. */
  wordClassName?: string;
};

/**
 * Each word sits in an overflow-hidden mask and slides up into place,
 * staggered. Words that end a line in the source (`\n`) force a break.
 */
export function SplitWords({
  text,
  className,
  delay = 0,
  stagger = 0.045,
  trigger = "view",
  as = "span",
  wordClassName,
}: SplitWordsProps) {
  const ok = useMotionOK();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const play = trigger === "mount" ? true : inView;
  // Rendered tags share the span's props for our purposes; keep one ref type.
  const Tag = motion[as] as typeof motion.span;

  const lines = text.split("\n");
  let index = 0;

  return (
    <Tag ref={ref} className={cn("inline-block", className)} aria-label={text}>
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line.split(" ").map((word, wi) => {
            const i = index++;
            return (
              <span
                key={`${li}-${wi}`}
                className="inline-block overflow-hidden pb-[0.08em] align-bottom"
                aria-hidden
              >
                <motion.span
                  className={cn("inline-block will-change-transform", wordClassName)}
                  initial={ok ? { y: "110%", rotate: 4, opacity: 0 } : false}
                  animate={play ? { y: "0%", rotate: 0, opacity: 1 } : undefined}
                  transition={{
                    duration: 0.9,
                    ease: EASE_EXPO,
                    delay: delay + i * stagger,
                  }}
                >
                  {word}
                </motion.span>
                {wi < line.split(" ").length - 1 ? " " : null}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}

/* ───────────────────────── reveal ───────────────────────── */

type RevealProps = ComponentProps<typeof motion.div> & {
  delay?: number;
  y?: number;
  once?: boolean;
};

/** Fades and lifts a block into place when it scrolls into view. */
export function Reveal({ delay = 0, y = 28, once = true, children, ...rest }: RevealProps) {
  const ok = useMotionOK();
  return (
    <motion.div
      initial={ok ? { opacity: 0, y } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "-12% 0px" }}
      transition={{ duration: 0.9, ease: EASE_EXPO, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Children pop in one after another, each with an elastic rotate-and-scale. */
export function PopStagger({
  children,
  className,
  stagger = 0.08,
  delay = 0,
  from = -14,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
  from?: number;
}) {
  const ok = useMotionOK();
  const items = Children.toArray(children);
  return (
    <div className={className}>
      {items.map((child, i) => (
        <motion.div
          key={i}
          className="contents"
          initial={ok ? { opacity: 0, scale: 0.6, rotate: from } : false}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ ...SPRING_ELASTIC, delay: delay + i * stagger }}
        >
          {child}
        </motion.div>
      ))}
    </div>
  );
}

/* ───────────────────────── pointer ───────────────────────── */

/**
 * The element leans toward the cursor while hovered and springs back when it
 * leaves. Maxima's round CTAs do this; it reads as the button being alive.
 */
export function Magnetic({
  children,
  className,
  strength = 0.35,
  radius = 120,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
  radius?: number;
}) {
  const ok = useMotionOK();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 18, mass: 0.6 });

  useEffect(() => {
    if (!ok) return;
    const el = ref.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < radius + Math.max(r.width, r.height) / 2) {
        x.set(dx * strength);
        y.set(dy * strength);
      } else {
        x.set(0);
        y.set(0);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [ok, radius, strength, x, y]);

  return (
    <motion.div ref={ref} style={{ x: sx, y: sy }} className={cn("inline-block", className)}>
      {children}
    </motion.div>
  );
}

/** Card that tilts in 3D toward the cursor and lifts with a shadow. */
export function TiltCard({
  children,
  className,
  max = 10,
  lift = -8,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  lift?: number;
}) {
  const ok = useMotionOK();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 16 });
  const sry = useSpring(ry, { stiffness: 200, damping: 16 });

  function onMove(e: MouseEvent<HTMLDivElement>) {
    if (!ok) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * max * 2);
    rx.set(-py * max * 2);
  }
  function onLeave() {
    rx.set(0);
    ry.set(0);
  }

  return (
    <motion.div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      whileHover={ok ? { y: lift, scale: 1.02 } : undefined}
      transition={SPRING_SOFT}
      style={{
        rotateX: srx,
        rotateY: sry,
        transformPerspective: 900,
        transformStyle: "preserve-3d",
      }}
      className={cn("will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}

/* ───────────────────────── numbers ───────────────────────── */

/** Counts from 0 to `value` the first time it scrolls into view. */
export function CountUp({
  value,
  duration = 1.4,
  className,
  suffix = "",
}: {
  value: number;
  duration?: number;
  className?: string;
  suffix?: string;
}) {
  const ok = useMotionOK();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const [n, setN] = useState(ok ? 0 : value);

  useEffect(() => {
    if (!ok || !inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - p, 4);
      setN(Math.round(eased * value));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ok, inView, value, duration]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {n.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ───────────────────────── scroll helpers ───────────────────────── */

/** Maps a 0..1 progress to a translateY in px, for parallax layers. */
export function useParallax(progress: MotionValue<number>, distance: number) {
  return useTransform(progress, [0, 1], [0, distance]);
}

/** Smoothed version of a scroll progress value. */
export function useSmooth(progress: MotionValue<number>) {
  return useSpring(progress, { stiffness: 90, damping: 24, mass: 0.6, restDelta: 0.0005 });
}
