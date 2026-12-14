"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type PointerEvent,
} from "react";
import { motion } from "framer-motion";
import { playChime, playFanfare } from "@shared/audio/sfx";
import { clipText, playSequence } from "@shared/audio/voice";
import { useIdleHand } from "@shared/hooks/useIdleHand";
import { TeachingHand } from "@shared/components/game/TeachingHand";
import { NgStage } from "@shared/kits/ng/components/NgStage";
import { useRoundCelebration } from "@shared/kits/ng/components/NgKit";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { BrushCursor, useBrush } from "@shared/kits/paint-studio/components/PaintBrush";
import { StudioWorld } from "@shared/kits/paint-studio/components/PsWorlds";
import { lineText, svgPointIn } from "@shared/kits/paint-studio/components/psKit";
import { useNamedFinish } from "@shared/kits/paint-studio/hooks/useNamedFinish";
import { AllPainted, Paint, SCENE_ART } from "@games/brush-strokes/components/StrokeScenes";
import {
  BOX_H,
  BOX_W,
  MODULES,
  PROMPT,
  REACH,
  ROUNDS,
  SCENES,
  STEP,
  STROKE_DONE,
  type BsModule,
  type Stroke,
  type StrokeScene,
} from "@games/brush-strokes/constants/game";

type Pt = readonly [number, number];

/** The squared distance from p to the segment a–b. */
function dist2(p: Pt, a: Pt, b: Pt): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
  const x = a[0] + dx * t - p[0];
  const y = a[1] + dy * t - p[1];
  return x * x + y * y;
}

/** The painted bits of a stroke: every run of painted dots, joined up. */
function paintedPath(dots: readonly Pt[], hit: Uint8Array): string {
  let d = "";
  for (let i = 0; i < dots.length; i++) {
    if (!hit[i]) continue;
    const [x, y] = dots[i];
    d += hit[i - 1]
      ? ` L${x.toFixed(1)},${y.toFixed(1)}`
      : ` M${x.toFixed(1)},${y.toFixed(1)} l0.1,0`;
  }
  return d.trim();
}

/** Where a stroke starts (a big pulsing dot) and which way it goes. */
function Start({ at, toward, colour }: { at: Pt; toward: Pt; colour: string }) {
  const a = (Math.atan2(toward[1] - at[1], toward[0] - at[0]) * 180) / Math.PI;
  return (
    <g pointerEvents="none">
      <circle cx={at[0]} cy={at[1]} r="17" className="bs-start-ring" stroke={colour} />
      <circle
        cx={at[0]}
        cy={at[1]}
        r="12"
        fill={colour}
        stroke="#ffffff"
        strokeWidth="4"
        data-start=""
      />
      <path
        d="M-7,-9 L6,0 L-7,9"
        fill="none"
        stroke="#3a3247"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform={`translate(${toward[0]} ${toward[1]}) rotate(${a})`}
        opacity="0.75"
      />
    </g>
  );
}

/** A finished picture, still — for the cheer. */
function Finished({ scene }: { scene: StrokeScene }) {
  const Art = SCENE_ART[scene.id];
  return (
    <svg viewBox={`0 0 ${BOX_W} ${BOX_H}`} className="bs-cast" aria-hidden="true">
      <Art strokes={<AllPainted strokes={scene.strokes} />} done still />
    </svg>
  );
}

/**
 * ONE PICTURE, A FEW STROKES. The picture waits on the easel with dotted
 * lines where something is missing. The brush sits on the big dot where the
 * next stroke starts, loaded with its colour; the finger takes the brush along
 * the dots and paint follows it (anywhere near the dots, either way round).
 * Most of a stroke painted, it is done — the rest fills in — and the brush
 * moves to the next one. All of them painted, the picture is named and comes
 * to life.
 */
function StrokeRoundOf({
  module,
  round,
  title,
  onDone,
  onHome,
  onExitPortal,
}: RoundProps & { module: BsModule }) {
  const scene = SCENES[ROUNDS[module][round]];
  const Art = SCENE_ART[scene.id];
  const stageRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const probeRef = useRef<SVGPathElement>(null);
  const { brushRef, follow, restOn } = useBrush(stageRef);
  const [cur, setCur] = useState(0);
  const stroke: Stroke | undefined = scene.strokes[cur];
  const [dots, setDots] = useState<readonly Pt[]>([]);
  const hit = useRef<Uint8Array>(new Uint8Array(0));
  const hitCount = useRef(0);
  const [painted, setPainted] = useState("");
  const last = useRef<Pt | null>(null);
  const touched = useRef(false);
  const [line, setLine] = useState<readonly string[]>(() => [scene.clip, PROMPT[module]]);
  const [shown, setShown] = useState(false);
  const done = cur >= scene.strokes.length;

  const cast = useMemo(
    () =>
      [0, 1].map((i) => (
        <span key={i} className="ng-cast">
          <Finished scene={scene} />
        </span>
      )),
    [scene]
  );
  const { solved, isSolved, burst, finish, say, overlay } = useRoundCelebration({
    cheerSeed: round + 51 + MODULES.findIndex((m) => m.id === module) * 4,
    stageRef,
    cast,
    onDone,
  });

  useEffect(() => {
    const t = setTimeout(() => void playSequence([scene.clip, PROMPT[module]]), 450);
    return () => clearTimeout(t);
  }, [scene.clip, module]);

  // the dots of the stroke being painted, evenly along it
  useLayoutEffect(() => {
    const g = probeRef.current;
    if (!g || !stroke) {
      setDots([]);
      return;
    }
    const len = g.getTotalLength();
    const n = Math.max(12, Math.ceil(len / STEP));
    const pts = Array.from({ length: n }, (_, i) => {
      const p = g.getPointAtLength((i / (n - 1)) * len);
      return [p.x, p.y] as const;
    });
    hit.current = new Uint8Array(n);
    hitCount.current = 0;
    setPainted("");
    setDots(pts);
  }, [stroke]);

  // the brush waits on the start of the stroke (and glides to each next one)
  useEffect(() => {
    if (!dots.length) return;
    const first = !touched.current;
    const put = () => restOn(svgRef.current?.querySelector("[data-start]"), false, !first);
    const raf = requestAnimationFrame(put);
    const t = first ? setTimeout(() => !touched.current && put(), 650) : 0;
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, [dots, restOn]);

  useNamedFinish({
    done,
    clip: scene.clip,
    onName: () => {
      setShown(true);
      setLine([scene.clip]);
    },
    onGo: () => {
      playFanfare();
      finish(boardRef.current);
    },
    nameMs: 500,
    minMs: 2000,
    latestMs: 4200,
  });

  /** The finger's place in drawing units. */
  const unitsOf = (e: PointerEvent<HTMLDivElement>): Pt | null => {
    const m = svgRef.current?.getScreenCTM();
    const svg = svgRef.current;
    if (!m || !svg) return null;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const q = pt.matrixTransform(m.inverse());
    return [q.x, q.y];
  };

  /** Paint every dot the brush passed near, from `a` to `b`. */
  const reach = useCallback(
    (a: Pt, b: Pt) => {
      const h = hit.current;
      if (!stroke || !dots.length) return;
      const r2 = REACH * REACH;
      let added = 0;
      dots.forEach((d, i) => {
        if (!h[i] && dist2(d, a, b) <= r2) {
          h[i] = 1;
          added++;
        }
      });
      if (!added) return;
      hitCount.current += added;
      if (hitCount.current >= dots.length * STROKE_DONE) {
        // done: the rest fills in, and on to the next stroke
        last.current = null;
        playChime();
        burst(svgRef.current?.querySelector("[data-end]"));
        setCur((c) => c + 1);
        return;
      }
      setPainted(paintedPath(dots, h));
    },
    [stroke, dots, burst]
  );

  const down = (e: PointerEvent<HTMLDivElement>) => {
    touched.current = true;
    follow.onPointerDown(e);
    if (isSolved() || done) return;
    const p = unitsOf(e);
    if (!p) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    last.current = p;
    reach(p, p);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    follow.onPointerMove(e);
    const a = last.current;
    if (!a || isSolved() || done) return;
    const p = unitsOf(e);
    if (!p || Math.hypot(p[0] - a[0], p[1] - a[1]) < 1.5) return;
    last.current = p;
    reach(a, p);
  };
  const up = () => {
    last.current = null;
  };
  /** The keyboard's brush: Enter paints the whole stroke. */
  const keyPaint = () => {
    if (isSolved() || done || !dots.length) return;
    playChime();
    setCur((c) => c + 1);
  };

  // the hand: along the stroke, from its start dot
  const idle = useIdleHand(!done && !solved && dots.length > 0, cur);
  const [hand, setHand] = useState<{ fx: number; fy: number; tx: number; ty: number } | null>(null);
  useEffect(() => {
    if (!idle || !dots.length) return;
    const raf = requestAnimationFrame(() => {
      const a = svgPointIn(stageRef.current, svgRef.current, dots[0]);
      const b = svgPointIn(stageRef.current, svgRef.current, dots[Math.floor(dots.length * 0.45)]);
      if (a && b) setHand({ fx: a.x, fy: a.y, tx: b.x, ty: b.y });
    });
    return () => cancelAnimationFrame(raf);
  }, [idle, dots]);

  const strokes = (
    <>
      {scene.strokes.map((s, i) =>
        i < cur ? (
          <Paint key={s.d} d={s.d} colour={s.colour} />
        ) : (
          <path
            key={s.d}
            d={s.d}
            fill="none"
            className={i === cur ? "bs-guide is-now" : "bs-guide"}
            pointerEvents="none"
          />
        )
      )}
      {stroke && painted && <Paint d={painted} colour={stroke.colour} />}
      {stroke && dots.length > 1 && (
        <>
          <Start at={dots[0]} toward={dots[Math.min(dots.length - 1, 4)]} colour={stroke.colour} />
          <circle
            cx={dots[dots.length - 1][0]}
            cy={dots[dots.length - 1][1]}
            r="1"
            fill="none"
            data-end=""
          />
        </>
      )}
    </>
  );

  return (
    <NgStage
      stageRef={stageRef}
      playClass={`ps-play bs-play bs-play--${module}`}
      world={<StudioWorld />}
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
          <BrushCursor
            brushRef={brushRef}
            paint={stroke?.colour ?? scene.strokes[scene.strokes.length - 1].colour}
          />
        </>
      }
    >
      <div className="bs-wrap">
        <div ref={boardRef} className="ps-frame bs-frame">
          <span className="ps-easel" aria-hidden="true" />
          <motion.div
            className="bs-board"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 240, damping: 20 }}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            role="button"
            tabIndex={0}
            aria-label={done ? `The ${scene.name}` : `Paint the next line of the ${scene.name}`}
            onKeyDown={(e) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              keyPaint();
            }}
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${BOX_W} ${BOX_H}`}
              className="bs-svg"
              aria-hidden="true"
            >
              {stroke && <path ref={probeRef} d={stroke.d} fill="none" stroke="none" />}
              <Art strokes={strokes} done={shown} />
            </svg>
          </motion.div>
        </div>
      </div>
    </NgStage>
  );
}

/** Each lesson's round, for NgShell's `rounds`. */
export const STROKE_ROUNDS = Object.fromEntries(
  MODULES.map((m) => {
    function StrokeRound(props: RoundProps) {
      return <StrokeRoundOf {...props} module={m.id} />;
    }
    return [m.id, StrokeRound];
  })
) as Record<BsModule, ComponentType<RoundProps>>;
