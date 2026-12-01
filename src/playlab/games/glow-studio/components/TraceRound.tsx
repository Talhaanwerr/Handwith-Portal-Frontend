"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { motion } from "framer-motion";
import { playChime, playFanfare } from "@shared/audio/sfx";
import { clipText, playSequence, sayAfter } from "@shared/audio/voice";
import { useIdleHand } from "@shared/hooks/useIdleHand";
import { TeachingHand } from "@shared/components/game/TeachingHand";
import { NgStage } from "@games/number-groups/components/NgStage";
import { useRoundCelebration } from "@games/number-groups/components/NgKit";
import type { RoundProps } from "@games/number-groups/components/roundProps";
import { NightWorld } from "@games/paint-studio/components/PsWorlds";
import { lineText, svgPointIn } from "@games/paint-studio/components/psKit";
import {
  BOX,
  PROMPT,
  TRACE_DONE,
  TRACE_DOTS,
  TRACE_REACH,
  TRACE_SHAPES,
  type TraceShape,
} from "@games/glow-studio/constants/game";
import {
  boardPoint,
  neonLine,
  useNeonCanvas,
  wipe,
  type Pt,
} from "@games/glow-studio/components/neon";

const NAME_MS = 500;
const DONE_MIN_MS = 1500;
const DONE_LATEST_MS = 3600;

/** The finished shape, filled with its light — the cheer's rain. */
function LitShape({ shape }: { shape: TraceShape }) {
  return (
    <svg viewBox={`0 0 ${BOX} ${BOX}`} className="gs-lit" aria-hidden="true">
      <path d={shape.d} fill={shape.glow} stroke="#ffffff" strokeWidth="8" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * ONE SHAPE TO TRACE. A dotted shape glows faintly on the dark board, a big
 * pulsing ring on the first dot still dark. Drag a finger along it: a neon
 * line follows the finger, and every dot it passes lights up with a chime.
 * Most of the dots lit, the shape fills with light, it is named, and it
 * shines. Lines off the shape are just more glow — nothing is wrong.
 */
export function TraceRound({ round, title, onDone, onHome, onExitPortal }: RoundProps) {
  const shape = TRACE_SHAPES[round];
  const stageRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const guideRef = useRef<SVGPathElement>(null);
  const [dots, setDots] = useState<readonly Pt[]>([]);
  const [lit, setLit] = useState<ReadonlySet<number>>(() => new Set());
  const litRef = useRef<Set<number>>(new Set());
  const strokes = useRef<Pt[][]>([]);
  const last = useRef<Pt | null>(null);
  const [line, setLine] = useState<readonly string[]>(() => [shape.clip, PROMPT.trace]);
  const [shining, setShining] = useState(false);
  const done = dots.length > 0 && lit.size >= Math.ceil(dots.length * TRACE_DONE);

  // the dots, evenly along the shape's line
  useLayoutEffect(() => {
    const g = guideRef.current;
    if (!g) return;
    const len = g.getTotalLength();
    setDots(
      Array.from({ length: TRACE_DOTS }, (_, i) => {
        const p = g.getPointAtLength((i / TRACE_DOTS) * len);
        return [p.x, p.y] as const;
      })
    );
  }, [shape.d]);

  const cast = useMemo(
    () =>
      [0, 1].map((i) => (
        <span key={i} className="ng-cast">
          <LitShape shape={shape} />
        </span>
      )),
    [shape]
  );
  const { solved, isSolved, finish, say, overlay } = useRoundCelebration({
    cheerSeed: round + 23,
    stageRef,
    cast,
    onDone,
  });

  const { canvasRef, ctx } = useNeonCanvas((g, px) => {
    wipe(g);
    for (const s of strokes.current)
      for (let i = 1; i < s.length; i++) neonLine(g, s[i - 1], s[i], shape.glow, 9, 14 * px);
  });

  useEffect(() => {
    const t = setTimeout(() => void playSequence([shape.clip, PROMPT.trace]), 450);
    return () => clearTimeout(t);
  }, [shape.clip]);

  useEffect(() => {
    if (!done) return;
    let gone = false;
    let went = false;
    let said = false;
    let shown = false;
    const go = () => {
      if (gone || went) return;
      went = true;
      playFanfare();
      finish(boardRef.current);
    };
    const show = setTimeout(() => {
      setShining(true);
      setLine([shape.clip]);
      void sayAfter(shape.clip).then(() => {
        said = true;
        if (shown) go();
      });
    }, NAME_MS);
    const least = setTimeout(() => {
      shown = true;
      if (said) go();
    }, NAME_MS + DONE_MIN_MS);
    const latest = setTimeout(go, NAME_MS + DONE_LATEST_MS);
    return () => {
      gone = true;
      clearTimeout(show);
      clearTimeout(least);
      clearTimeout(latest);
    };
  }, [done, finish, shape.clip]);

  /** Light every dot near `p`. */
  const reach = useCallback(
    (p: Pt) => {
      let added = false;
      dots.forEach((d, i) => {
        if (!litRef.current.has(i) && Math.hypot(d[0] - p[0], d[1] - p[1]) <= TRACE_REACH) {
          litRef.current.add(i);
          added = true;
        }
      });
      if (added) {
        setLit(new Set(litRef.current));
        playChime();
      }
    },
    [dots]
  );

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (isSolved() || done) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = boardPoint(e.currentTarget, e.clientX, e.clientY);
    last.current = p;
    strokes.current.push([p]);
    const c = ctx();
    if (c) neonLine(c.ctx, p, p, shape.glow, 9, 14 * c.px);
    reach(p);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const a = last.current;
    if (!a || isSolved() || done) return;
    const p = boardPoint(e.currentTarget, e.clientX, e.clientY);
    if (Math.hypot(p[0] - a[0], p[1] - a[1]) < 1.5) return;
    strokes.current[strokes.current.length - 1]?.push(p);
    last.current = p;
    const c = ctx();
    if (c) neonLine(c.ctx, a, p, shape.glow, 9, 14 * c.px);
    reach(p);
  };
  const up = () => {
    last.current = null;
  };

  // the first dot still dark: where the ring pulses and the hand starts
  const nextDot = dots.findIndex((_, i) => !lit.has(i));
  const idle = useIdleHand(nextDot >= 0 && !solved && !done, lit.size);
  const [hand, setHand] = useState<{ fx: number; fy: number; tx: number; ty: number } | null>(null);
  useEffect(() => {
    if (!idle || nextDot < 0) return;
    const raf = requestAnimationFrame(() => {
      const svg = boardRef.current?.querySelector("svg");
      const a = dots[nextDot];
      const b = dots[(nextDot + 5) % dots.length];
      const from = svgPointIn(stageRef.current, svg, a);
      const to = svgPointIn(stageRef.current, svg, b);
      if (from && to) setHand({ fx: from.x, fy: from.y, tx: to.x, ty: to.y });
    });
    return () => cancelAnimationFrame(raf);
  }, [idle, nextDot, dots]);

  return (
    <NgStage
      stageRef={stageRef}
      playClass="ps-play gs-play gs-play--trace"
      world={<NightWorld />}
      round={round}
      solved={solved}
      say={say(lineText(line, clipText))}
      title={title}
      onHome={onHome}
      onExitPortal={onExitPortal}
      overlay={
        <>
          {overlay}
          {idle && hand && <TeachingHand fx={hand.fx} fy={hand.fy} tx={hand.tx} ty={hand.ty} />}
        </>
      }
    >
      <div className="gs-wrap">
        <motion.div
          ref={boardRef}
          className="gs-board"
          style={{ "--gs-glow": shape.glow } as CSSProperties}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={shining ? { scale: 1.05, opacity: 1 } : { scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 16 }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          role="img"
          aria-label={`Trace the ${shape.name}`}
        >
          <canvas ref={canvasRef} className="gs-canvas" />
          <svg viewBox={`0 0 ${BOX} ${BOX}`} className="gs-guide" aria-hidden="true">
            <path ref={guideRef} d={shape.d} fill="none" stroke="none" />
            {shining && (
              <motion.path
                d={shape.d}
                fill={shape.glow}
                stroke="#ffffff"
                strokeWidth="6"
                strokeLinejoin="round"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.9 }}
                transition={{ duration: 0.6 }}
              />
            )}
            {!shining &&
              dots.map((d, i) => (
                <circle
                  key={i}
                  cx={d[0]}
                  cy={d[1]}
                  r={lit.has(i) ? 6.5 : 4.5}
                  className={lit.has(i) ? "gs-dot is-lit" : "gs-dot"}
                />
              ))}
            {!shining && nextDot >= 0 && (
              <circle cx={dots[nextDot][0]} cy={dots[nextDot][1]} r="15" className="gs-next" />
            )}
          </svg>
        </motion.div>
      </div>
    </NgStage>
  );
}
