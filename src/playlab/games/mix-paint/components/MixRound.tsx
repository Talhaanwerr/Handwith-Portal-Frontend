"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type PointerEvent,
} from "react";
import { motion } from "framer-motion";
import { playChime, playClickSound, playFanfare, playStarPop } from "@shared/audio/sfx";
import { clipText, playClip, playSequence } from "@shared/audio/voice";
import { PAINT_COLORS, type PaintColorId } from "@shared/art/paintColors";
import { useIdleHand } from "@shared/hooks/useIdleHand";
import { TeachingHand } from "@shared/components/game/TeachingHand";
import { NgStage } from "@shared/kits/ng/components/NgStage";
import { centreIn, useRoundCelebration } from "@shared/kits/ng/components/NgKit";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { PICTURES } from "@shared/kits/paint-studio/constants/pictures";
import { JOY } from "@shared/kits/paint-studio/constants/alive";
import { PaintPicture } from "@shared/kits/paint-studio/components/PaintPicture";
import { PaintPots } from "@shared/kits/paint-studio/components/PaintPots";
import { BrushPicture, type BrushStyle } from "@shared/kits/paint-studio/components/BrushPicture";
import { BrushCursor, useBrush } from "@shared/kits/paint-studio/components/PaintBrush";
import { StudioWorld } from "@shared/kits/paint-studio/components/PsWorlds";
import { lineText, svgPointIn } from "@shared/kits/paint-studio/components/psKit";
import { useNamedFinish } from "@shared/kits/paint-studio/hooks/useNamedFinish";
import { toRootPoint } from "@shared/utils/pointer";
import { DISH_H, DISH_W, MixDish } from "@games/mix-paint/components/MixDish";
import {
  MIXES,
  MODULES,
  ROUNDS,
  SAY,
  SOURCE_FILL,
  SWIRL_LEN,
  type MxModule,
  type Source,
} from "@games/mix-paint/constants/game";

type Stage = "dab" | "swirl" | "paint";
type Held = Source | "mix" | null;

/** Between two reminders of what to do next. */
const NAG_MS = 2600;
/** The swirl's painted trail keeps this many of its last points. */
const TRAIL = 90;

/**
 * ONE MIX, THEN ONE ANIMAL. The animal waits on the easel with all but its
 * new-colour parts painted. Dip the brush in a pot and dab it on the palette;
 * the other pot, the other dab; then swirl the two dabs together until they
 * are one new colour, which is named ("Red and yellow make orange!"). The
 * brush is full of it: paint the empty parts (dip in the palette again when
 * it runs dry). There is no wrong move — each step only waits for the next,
 * and says what it is.
 */
function MixRoundOf({
  module,
  round,
  title,
  onDone,
  onHome,
  onExitPortal,
}: RoundProps & { module: MxModule }) {
  const mix = MIXES[module];
  const spec = ROUNDS[module][round];
  const pic = PICTURES[spec.pic];
  const makeFill = PAINT_COLORS[mix.make].fill;

  const stageRef = useRef<HTMLDivElement>(null);
  const picRef = useRef<HTMLDivElement>(null);
  const dishRef = useRef<HTMLDivElement>(null);
  const { brushRef, follow, restOn } = useBrush(stageRef);
  const [stage, setStage] = useState<Stage>("dab");
  const stageNow = useRef<Stage>("dab");
  const [dabs, setDabs] = useState({ a: false, b: false });
  const [held, setHeld] = useState<Held>(null);
  const heldRef = useRef<Held>(null);
  const [progress, setProgress] = useState(0);
  const [trail, setTrail] = useState<readonly (readonly [number, number])[]>([]);
  const swirl = useRef({
    len: 0,
    last: null as [number, number] | null,
    pts: [] as [number, number][],
  });
  const loadRef = useRef(0);
  const [wet, setWet] = useState(1);
  const [filled, setFilled] = useState<ReadonlySet<string>>(() => new Set());
  const [hint, setHint] = useState(0);
  const [line, setLine] = useState<readonly string[]>(() => [pic.clip, mix.intro]);
  const [alive, setAlive] = useState(false);
  const nagAt = useRef(0);
  const touched = useRef(false);
  const done = spec.parts.every((id) => filled.has(id));

  const hold = useCallback((h: Held) => {
    heldRef.current = h;
    setHeld(h);
  }, []);
  const goTo = useCallback((s: Stage) => {
    stageNow.current = s;
    setStage(s);
  }, []);

  // the finished animal: its own colours, and the new one where it went
  const finished = useMemo(() => {
    const paint: Record<string, PaintColorId> = {};
    for (const p of pic.parts) paint[p.id] = spec.parts.includes(p.id) ? mix.make : p.colour;
    return paint;
  }, [pic, spec, mix.make]);
  const cast = useMemo(
    () =>
      done
        ? [0, 1].map((i) => (
            <span key={i} className="ng-cast">
              <PaintPicture pic={pic} paint={finished} />
            </span>
          ))
        : [],
    [done, finished, pic]
  );
  const { solved, isSolved, burst, finish, say, overlay } = useRoundCelebration({
    cheerSeed: round + 41 + MODULES.findIndex((m) => m.id === module) * 4,
    stageRef,
    cast,
    onDone,
  });

  useEffect(() => {
    const t = setTimeout(() => void playSequence([pic.clip, mix.intro]), 450);
    return () => clearTimeout(t);
  }, [pic.clip, mix.intro]);

  // the brush starts on the palette, clean
  useEffect(() => {
    const put = () => {
      if (!touched.current) restOn(dishRef.current, false, false);
    };
    const raf = requestAnimationFrame(put);
    const t = setTimeout(put, 650);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, [restOn]);

  useNamedFinish({
    done,
    clip: pic.clip,
    onName: () => {
      setLine([pic.clip]);
      restOn(dishRef.current);
    },
    onGo: () => {
      setAlive(true);
      playFanfare();
      finish(picRef.current);
    },
  });

  /** Say what to do next — not again and again while a finger scribbles. */
  const nag = useCallback((clip: string, wiggle: "pots" | "dish") => {
    if (wiggle === "pots") setHint((h) => h + 1);
    else
      dishRef.current?.animate(
        [
          { transform: "rotate(0deg)" },
          { transform: "rotate(-5deg)" },
          { transform: "rotate(5deg)" },
          { transform: "rotate(0deg)" },
        ],
        { duration: 500, iterations: 2, easing: "ease-in-out" }
      );
    const now = performance.now();
    if (now - nagAt.current < NAG_MS) return;
    nagAt.current = now;
    setLine([clip]);
    void playClip(clip);
  }, []);

  const pickPot = useCallback(
    (src: Source, el: Element) => {
      if (isSolved() || done) return;
      touched.current = true;
      if (stageNow.current !== "dab") {
        nag(stageNow.current === "swirl" ? SAY.swirl : SAY.dipAgain, "dish");
        return;
      }
      hold(src);
      restOn(el, true);
      playClickSound();
      const dabbed = src === mix.a ? dabs.a : dabs.b;
      const clip = dabbed ? SAY.other : SAY.dab;
      setLine([clip]);
      void playClip(clip);
    },
    [isSolved, done, nag, restOn, mix.a, dabs, hold]
  );

  const mixed = useCallback(() => {
    goTo("paint");
    hold("mix");
    loadRef.current = 1;
    setWet(1);
    setProgress(1);
    playChime();
    burst(dishRef.current);
    restOn(dishRef.current, true);
    setLine([mix.made, SAY.paintNow]);
    void playSequence([mix.made, SAY.paintNow]);
  }, [burst, restOn, mix.made, goTo, hold]);

  const tapDish = useCallback(() => {
    if (isSolved() || done) return;
    touched.current = true;
    const dish = dishRef.current;
    const s = stageNow.current;
    if (s === "paint") {
      // dip again in the new colour
      hold("mix");
      loadRef.current = 1;
      setWet(1);
      restOn(dish, true);
      playClickSound();
      return;
    }
    if (s === "swirl") return;
    const h = heldRef.current;
    if (!h || h === "mix") {
      nag(SAY.dipFirst, "pots");
      return;
    }
    const which = h === mix.a ? "a" : "b";
    restOn(dish, true);
    if (dabs[which]) {
      nag(SAY.other, "pots");
      return;
    }
    const next = { ...dabs, [which]: true };
    setDabs(next);
    hold(null);
    playStarPop();
    const clip = next.a && next.b ? SAY.swirl : SAY.other;
    if (next.a && next.b) goTo("swirl");
    setLine([clip]);
    void playClip(clip);
  }, [isSolved, done, nag, restOn, mix.a, dabs, hold, goTo]);

  // ── the swirl: a finger going round the palette ─────────────────────────
  const dishPoint = (e: PointerEvent<HTMLDivElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * DISH_W, ((e.clientY - r.top) / r.height) * DISH_H];
  };
  const swirlDown = (e: PointerEvent<HTMLDivElement>) => {
    if (stageNow.current !== "swirl") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    swirl.current.last = dishPoint(e);
    follow.onPointerDown(e);
  };
  const swirlMove = (e: PointerEvent<HTMLDivElement>) => {
    const sw = swirl.current;
    if (stageNow.current !== "swirl" || !sw.last) return;
    follow.onPointerMove(e);
    const p = dishPoint(e);
    const d = Math.hypot(p[0] - sw.last[0], p[1] - sw.last[1]);
    if (d < 3) return;
    sw.len += d;
    sw.last = p;
    sw.pts.push(p);
    if (sw.pts.length > TRAIL) sw.pts.splice(0, sw.pts.length - TRAIL);
    const t = Math.min(1, sw.len / SWIRL_LEN);
    setTrail([...sw.pts]);
    setProgress(Math.floor(t * 40) / 40);
    if (t >= 1) {
      sw.last = null;
      mixed();
    }
  };
  const swirlUp = () => {
    swirl.current.last = null;
    if (stageNow.current === "swirl") restOn(dishRef.current);
  };
  /** The keyboard's swirl: each press stirs a third of the way. */
  const swirlKey = () => {
    const sw = swirl.current;
    sw.len += SWIRL_LEN / 3;
    const t = Math.min(1, sw.len / SWIRL_LEN);
    setProgress(t);
    if (t >= 1) mixed();
  };

  // ── painting ────────────────────────────────────────────────────────────
  const dry = useCallback(() => {
    if (isSolved()) return;
    const s = stageNow.current;
    if (s === "paint") {
      setWet(0);
      nag(SAY.dipAgain, "dish");
    } else nag(SAY.mixFirst, s === "dab" && !heldRef.current ? "pots" : "dish");
  }, [isSolved, nag]);

  const partDone = useCallback(
    (id: string) => {
      setFilled((m) => (m.has(id) ? m : new Set([...m, id])));
      playStarPop();
      burst(picRef.current?.querySelector(`[data-part="${id}"]`));
    },
    [burst]
  );

  const locked = useMemo(
    () =>
      Object.fromEntries(
        pic.parts
          .filter((p) => !spec.parts.includes(p.id))
          .map((p) => [p.id, PAINT_COLORS[p.colour].fill])
      ),
    [pic, spec]
  );
  const fills = useMemo(
    () => Object.fromEntries([...filled].map((id) => [id, makeFill])),
    [filled, makeFill]
  );
  const style: BrushStyle | null = useMemo(
    () => (stage === "paint" && held === "mix" ? { kind: "solid", colour: makeFill } : null),
    [stage, held, makeFill]
  );

  // ── the hand ────────────────────────────────────────────────────────────
  const nextPart = spec.parts.find((id) => !filled.has(id));
  const want: Source | null = !dabs.a ? mix.a : !dabs.b ? mix.b : null;
  const idle = useIdleHand(!solved && !done, `${stage}${dabs.a}${dabs.b}${filled.size}`);
  const [hand, setHand] = useState<{ fx: number; fy: number; tx: number; ty: number } | null>(null);
  useEffect(() => {
    if (!idle) return;
    const raf = requestAnimationFrame(() => {
      const root = stageRef.current;
      const dish = dishRef.current;
      if (!root || !dish) return;
      if (stage === "dab" && want) {
        const from = centreIn(root, root.querySelector(`[data-pot="${want}"]`));
        const to = centreIn(root, dish);
        setHand({ fx: from.x, fy: from.y, tx: to.x, ty: to.y });
      } else if (stage === "swirl") {
        const r = dish.getBoundingClientRect();
        const from = toRootPoint(root, r.left + r.width * 0.3, r.top + r.height * 0.45);
        const to = toRootPoint(root, r.left + r.width * 0.72, r.top + r.height * 0.55);
        setHand({ fx: from.x, fy: from.y, tx: to.x, ty: to.y });
      } else if (stage === "paint" && nextPart) {
        const at = pic.parts.find((p) => p.id === nextPart)?.at;
        const from = centreIn(root, dish);
        const to = at && svgPointIn(root, picRef.current?.querySelector("svg"), at);
        if (to) setHand({ fx: from.x, fy: from.y, tx: to.x, ty: to.y });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [idle, stage, want, nextPart, pic]);

  const cursorPaint = held === "mix" ? makeFill : held ? SOURCE_FILL[held] : null;

  return (
    <NgStage
      stageRef={stageRef}
      playClass={`ps-play mx-play mx-play--${module}`}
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
          <BrushCursor brushRef={brushRef} paint={cursorPaint} wet={stage === "paint" ? wet : 1} />
        </>
      }
    >
      <div className="ps-board mx-board">
        <div
          ref={picRef}
          className="ps-frame"
          onPointerDown={(e) => {
            touched.current = true;
            follow.onPointerDown(e);
          }}
          onPointerMove={follow.onPointerMove}
        >
          <span className="ps-easel" aria-hidden="true" />
          <motion.div
            className="ps-pic"
            initial={{ scale: 0.6, opacity: 0, y: "8%" }}
            animate={alive ? JOY : { scale: 1, opacity: 1, y: "0%" }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
          >
            <BrushPicture
              pic={pic}
              brush={style}
              filled={fills}
              locked={locked}
              load={loadRef}
              onPartDone={partDone}
              onDry={dry}
              onWet={setWet}
            />
          </motion.div>
        </div>
        <div className="mx-side">
          <PaintPots
            pots={[mix.a, mix.b]}
            selected={held === "mix" ? null : held}
            colours={SOURCE_FILL}
            hint={hint}
            onPick={pickPot}
          />
          <div
            ref={dishRef}
            className={`mx-dish is-${stage}`}
            role="button"
            tabIndex={0}
            aria-label={
              stage === "swirl"
                ? "the palette: swirl the paints together"
                : stage === "paint"
                  ? "the palette: dip the brush in the new colour"
                  : "the palette: dab the paint on it"
            }
            onClick={tapDish}
            onKeyDown={(e) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              if (stageNow.current === "swirl") swirlKey();
              else tapDish();
            }}
            onPointerDown={swirlDown}
            onPointerMove={swirlMove}
            onPointerUp={swirlUp}
            onPointerCancel={swirlUp}
          >
            <MixDish
              a={SOURCE_FILL[mix.a]}
              b={SOURCE_FILL[mix.b]}
              hasA={dabs.a}
              hasB={dabs.b}
              make={makeFill}
              progress={progress}
              trail={trail}
            />
          </div>
        </div>
      </div>
    </NgStage>
  );
}

/** Each lesson's round, for NgShell's `rounds`. */
export const MIX_ROUNDS = Object.fromEntries(
  MODULES.map((m) => {
    function MixRound(props: RoundProps) {
      return <MixRoundOf {...props} module={m.id} />;
    }
    return [m.id, MixRound];
  })
) as Record<MxModule, ComponentType<RoundProps>>;
