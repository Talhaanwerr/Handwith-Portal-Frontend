"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { motion, type TargetAndTransition } from "framer-motion";
import { playClickSound, playFanfare, playChime } from "@shared/audio/sfx";
import { clipText, playClip, playSequence, sayAfter } from "@shared/audio/voice";
import { useIdleHand } from "@shared/hooks/useIdleHand";
import { TeachingHand } from "@shared/components/game/TeachingHand";
import { NgStage } from "@games/number-groups/components/NgStage";
import { centreIn, useRoundCelebration } from "@games/number-groups/components/NgKit";
import type { RoundProps } from "@games/number-groups/components/roundProps";
import { NightWorld } from "@games/paint-studio/components/PsWorlds";
import { lineText, svgPointIn } from "@games/paint-studio/components/psKit";
import {
  BOX,
  MIRRORS,
  MIRROR_INK,
  PROMPT,
  TAP_DONE,
  type MirrorSpec,
} from "@games/glow-studio/constants/game";
import {
  boardPoint,
  neonLine,
  useNeonCanvas,
  wipe,
  type Pt,
} from "@games/glow-studio/components/neon";

const NAME_MS = 300;
const DONE_MIN_MS = 1800;
const DONE_LATEST_MS = 3800;
/** Hue gained per board unit of line: a long line runs through the rainbow. */
const HUE_PER_UNIT = 0.7;

interface Line {
  pts: Pt[];
  hues: number[];
}

const hsl = (h: number) => `hsl(${Math.round(h) % 360}, 100%, 62%)`;

/** Every copy of the segment a → b round the board's centre. */
function drawMirrored(
  g: CanvasRenderingContext2D,
  spec: MirrorSpec,
  a: Pt,
  b: Pt,
  hue: number,
  px: number
) {
  const c = BOX / 2;
  for (let k = 0; k < spec.folds; k++) {
    const t = (k * Math.PI * 2) / spec.folds;
    const cos = Math.cos(t);
    const sin = Math.sin(t);
    for (const m of spec.mirror ? [1, -1] : [1]) {
      const f = ([x, y]: Pt): Pt => {
        const dx = (x - c) * m;
        const dy = y - c;
        return [c + dx * cos - dy * sin, c + dx * sin + dy * cos];
      };
      neonLine(g, f(a), f(b), hsl(hue), 7, 12 * px);
    }
  }
}

/** The finished board, how it comes alive: a butterfly flaps, the rest spin. */
function finale(spec: MirrorSpec): TargetAndTransition {
  return spec.folds === 1
    ? {
        scaleX: [1, 0.55, 1, 0.55, 1],
        transition: { duration: 1.6, ease: "easeInOut" },
      }
    : {
        rotate: [0, 360],
        scale: [1, 1.06],
        transition: { duration: 2.2, ease: "easeInOut" },
      };
}

/**
 * ONE MIRROR PICTURE. The board shows faint guide lines from its centre.
 * Draw anywhere: the line glows, its colour runs through the rainbow as it
 * goes, and every stroke appears again round the board — mirrored left to
 * right for a butterfly, six times for a flower or a snowflake, eight times
 * for a star. Undo takes the last line away. Once there is enough glow a big
 * tick appears; tap it and the picture spins (or flaps) and is named.
 */
export function MirrorRound({ round, title, onDone, onHome, onExitPortal }: RoundProps) {
  const spec = MIRRORS[round];
  const stageRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const lines = useRef<Line[]>([]);
  const last = useRef<Pt | null>(null);
  const hue = useRef(round * 80);
  /** Ink drawn so far lives in a ref (no render per finger move); only
   *  crossing the line for the tick is state. */
  const inkRef = useRef(0);
  const [ready, setReady] = useState(false);
  const [count, setCount] = useState(0);
  const [line, setLine] = useState<readonly string[]>(() => [PROMPT.mirror]);
  const [over, setOver] = useState(false);

  /** The finished board as a picture, for the cheer's rain. */
  const [snap, setSnap] = useState<string | null>(null);
  const cast = useMemo(
    () =>
      snap
        ? [0, 1].map((i) => (
            <span key={i} className="ng-cast">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={snap} alt="" className="gs-snap" />
            </span>
          ))
        : [],
    [snap]
  );
  const { solved, isSolved, finish, say, overlay } = useRoundCelebration({
    cheerSeed: round + 41,
    stageRef,
    cast,
    onDone,
  });

  const { canvasRef, ctx } = useNeonCanvas((g, px) => {
    wipe(g);
    for (const l of lines.current)
      for (let i = 1; i < l.pts.length; i++)
        drawMirrored(g, spec, l.pts[i - 1], l.pts[i], l.hues[i], px);
  });

  useEffect(() => {
    const t = setTimeout(() => void playSequence([PROMPT.mirror]), 450);
    return () => clearTimeout(t);
  }, []);

  // the tick appears: say so, once
  const toldReady = useRef(false);
  useEffect(() => {
    if (!ready || toldReady.current) return;
    toldReady.current = true;
    setLine([TAP_DONE]);
    playChime();
    void playClip(TAP_DONE);
  }, [ready]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (isSolved() || over) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = boardPoint(e.currentTarget, e.clientX, e.clientY);
    last.current = p;
    lines.current.push({ pts: [p], hues: [hue.current] });
    setCount(lines.current.length);
    const c = ctx();
    if (c) drawMirrored(c.ctx, spec, p, p, hue.current, c.px);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const a = last.current;
    if (!a || isSolved() || over) return;
    const p = boardPoint(e.currentTarget, e.clientX, e.clientY);
    const d = Math.hypot(p[0] - a[0], p[1] - a[1]);
    if (d < 1.5) return;
    hue.current += d * HUE_PER_UNIT;
    const l = lines.current[lines.current.length - 1];
    l?.pts.push(p);
    l?.hues.push(hue.current);
    last.current = p;
    const c = ctx();
    if (c) drawMirrored(c.ctx, spec, a, p, hue.current, c.px);
    inkRef.current += d;
    // one render when the tick appears, none per move
    if (inkRef.current >= MIRROR_INK && !ready) setReady(true);
  };
  const up = () => {
    last.current = null;
  };

  const undo = useCallback(() => {
    if (isSolved() || over) return;
    const l = lines.current.pop();
    if (!l) return;
    playClickSound();
    for (let i = 1; i < l.pts.length; i++)
      inkRef.current -= Math.hypot(l.pts[i][0] - l.pts[i - 1][0], l.pts[i][1] - l.pts[i - 1][1]);
    inkRef.current = Math.max(0, inkRef.current);
    if (inkRef.current < MIRROR_INK && ready) {
      // the tick goes away again: so does its line
      setReady(false);
      toldReady.current = false;
      setLine([PROMPT.mirror]);
    }
    setCount(lines.current.length);
    const c = ctx();
    if (c) {
      wipe(c.ctx);
      for (const k of lines.current)
        for (let i = 1; i < k.pts.length; i++)
          drawMirrored(c.ctx, spec, k.pts[i - 1], k.pts[i], k.hues[i], c.px);
    }
  }, [ctx, isSolved, over, spec, ready]);

  const doneTap = useCallback(() => {
    if (isSolved() || over) return;
    setSnap(canvasRef.current?.toDataURL() ?? null);
    setOver(true);
    playClickSound();
  }, [canvasRef, isSolved, over]);

  useEffect(() => {
    if (!over) return;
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
      setLine([spec.clip]);
      void sayAfter(spec.clip).then(() => {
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
  }, [over, finish, spec.clip]);

  // the hand: a stroke across the board until the first line, then the tick
  const idle = useIdleHand(!solved && !over && (count === 0 || ready), count + (ready ? 100 : 0));
  const [hand, setHand] = useState<{ fx: number; fy: number; tx: number; ty: number } | null>(null);
  useEffect(() => {
    if (!idle) return;
    const raf = requestAnimationFrame(() => {
      const root = stageRef.current;
      if (ready) {
        const p = centreIn(root, root?.querySelector(".gs-tick"));
        setHand({ fx: p.x, fy: p.y, tx: p.x, ty: p.y });
        return;
      }
      const svg = boardRef.current?.querySelector("svg");
      const from = svgPointIn(root, svg, [BOX * 0.36, BOX * 0.3]);
      const to = svgPointIn(root, svg, [BOX * 0.22, BOX * 0.62]);
      if (from && to) setHand({ fx: from.x, fy: from.y, tx: to.x, ty: to.y });
    });
    return () => cancelAnimationFrame(raf);
  }, [idle, ready]);

  const c = BOX / 2;
  return (
    <NgStage
      stageRef={stageRef}
      playClass="ps-play gs-play gs-play--mirror"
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
          initial={{ scale: 0.8, opacity: 0 }}
          animate={over ? finale(spec) : { scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 18 }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          role="img"
          aria-label={`Draw a ${spec.name}: every line is mirrored`}
        >
          <svg viewBox={`0 0 ${BOX} ${BOX}`} className="gs-guide" aria-hidden="true">
            {Array.from({ length: spec.mirror ? spec.folds * 2 : spec.folds }, (_, i) => {
              const n = spec.mirror ? spec.folds * 2 : spec.folds;
              const t = (i * Math.PI * 2) / n + (spec.folds === 1 ? -Math.PI / 2 : 0);
              return (
                <line
                  key={i}
                  x1={c}
                  y1={c}
                  x2={c + Math.cos(t) * c * 0.96}
                  y2={c + Math.sin(t) * c * 0.96}
                  className="gs-fold"
                />
              );
            })}
            <circle cx={c} cy={c} r="5" className="gs-centre" />
          </svg>
          <canvas ref={canvasRef} className="gs-canvas" />
        </motion.div>
        <div className="gs-tools">
          <button
            type="button"
            className="gs-tool gs-undo"
            onClick={undo}
            disabled={count === 0 || over}
            aria-label="Undo the last line"
          >
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <path
                d="M18,12 L8,22 L18,32 M9,22 L30,22 Q40,22 40,32 Q40,40 30,40 L22,40"
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          {ready && (
            <motion.button
              type="button"
              className="gs-tool gs-tick"
              onClick={doneTap}
              disabled={over}
              aria-label="I'm done"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 14 }}
            >
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <path
                  d="M10,25 L20,35 L38,13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.button>
          )}
        </div>
      </div>
    </NgStage>
  );
}
