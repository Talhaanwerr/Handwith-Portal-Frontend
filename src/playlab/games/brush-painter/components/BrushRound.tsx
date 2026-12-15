"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { motion } from "framer-motion";
import { playClickSound, playFanfare, playStarPop } from "@shared/audio/sfx";
import { clipText, playClip, playSequence } from "@shared/audio/voice";
import { PAINT_COLORS } from "@shared/art/paintColors";
import { useIdleHand } from "@shared/hooks/useIdleHand";
import { TeachingHand } from "@shared/components/game/TeachingHand";
import { NgStage } from "@shared/kits/ng/components/NgStage";
import { centreIn, useRoundCelebration } from "@shared/kits/ng/components/NgKit";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { PICTURES } from "@shared/kits/paint-studio/constants/pictures";
import { COLOUR_POTS, potClip, type PaintId } from "@shared/kits/paint-studio/constants/paints";
import { EXITS, JOY } from "@shared/kits/paint-studio/constants/alive";
import { PaintPicture } from "@shared/kits/paint-studio/components/PaintPicture";
import { PaintPots } from "@shared/kits/paint-studio/components/PaintPots";
import { BrushPicture, type BrushStyle } from "@shared/kits/paint-studio/components/BrushPicture";
import { BrushCursor, useBrush } from "@shared/kits/paint-studio/components/PaintBrush";
import {
  NightWorld,
  SCENE_WORLD,
  StudioWorld,
} from "@shared/kits/paint-studio/components/PsWorlds";
import { lineText, svgPointIn } from "@shared/kits/paint-studio/components/psKit";
import { useNamedFinish } from "@shared/kits/paint-studio/hooks/useNamedFinish";
import {
  BRUSH,
  DIP_AGAIN,
  DIP_FIRST,
  MODULES,
  PROMPT,
  ROUNDS,
  RUNS_DRY,
  type BpModule,
} from "@games/brush-painter/constants/game";

/** Between two "dip your brush" reminders (a scribbling finger would
 *  otherwise set them off on every stroke). */
const NAG_MS = 2600;

/** A pot's paint as the brush carries it. */
const paintOf = (p: PaintId) =>
  p === "rainbow" ? "rainbow" : PAINT_COLORS[p as keyof typeof PAINT_COLORS].fill;

/**
 * ONE ANIMAL TO PAINT WITH THE BRUSH. It arrives in black lines and is named.
 * A tap on a pot dips the brush (it glides into the pot and dunks); then the
 * finger paints — the brush's tip rides on it, and every stroke stays inside
 * the part it began in. A part is painted once most of it is covered. The
 * brush may run dry (Dip & Paint) or may only carry the part's own colour
 * (Match the Dots); either way the pot to use wiggles and the line says what
 * to do — there is no fail. Every part painted, the animal is named again and
 * comes alive.
 */
function BrushRoundOf({
  module,
  round,
  title,
  onDone,
  onMiss,
  onHome,
  onExitPortal,
}: RoundProps & { module: BpModule }) {
  const pic = PICTURES[ROUNDS[module][round]];
  const pots: readonly PaintId[] = useMemo(() => {
    if (module === "rainbow") return ["rainbow"];
    if (module === "match") return COLOUR_POTS.filter((c) => pic.parts.some((p) => p.colour === c));
    return COLOUR_POTS;
  }, [module, pic]);
  const runsDry = RUNS_DRY.has(module);

  const stageRef = useRef<HTMLDivElement>(null);
  const picRef = useRef<HTMLDivElement>(null);
  const { brushRef, follow, restOn } = useBrush(stageRef);
  const [pot, setPot] = useState<PaintId | null>(null);
  const potRef = useRef<PaintId | null>(null);
  const loadRef = useRef(0);
  const [wet, setWet] = useState(1);
  const [filled, setFilled] = useState<Readonly<Record<string, PaintId>>>({});
  const [hint, setHint] = useState(0);
  const [line, setLine] = useState<readonly string[]>(() => [pic.clip, PROMPT[module]]);
  const [alive, setAlive] = useState(false);
  const touched = useRef(false);
  const nagAt = useRef(0);
  const done = pic.parts.every((p) => filled[p.id]);

  const cast = useMemo(
    () =>
      done
        ? [0, 1].map((i) => (
            <span key={i} className="ng-cast">
              <PaintPicture pic={pic} paint={filled} />
            </span>
          ))
        : [],
    [done, filled, pic]
  );
  const { solved, isSolved, burst, finish, say, overlay } = useRoundCelebration({
    cheerSeed: round + 31 + MODULES.findIndex((m) => m.id === module) * 5,
    stageRef,
    cast,
    onDone,
  });

  useEffect(() => {
    const t = setTimeout(() => void playSequence([pic.clip, PROMPT[module]]), 450);
    return () => clearTimeout(t);
  }, [pic.clip, module]);

  // the brush starts in the first pot, dry (again once the screen has settled)
  useEffect(() => {
    const put = () => {
      if (!touched.current) restOn(stageRef.current?.querySelector(".ps-pot"), false, false);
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
      restOn(stageRef.current?.querySelector(`[data-pot="${potRef.current}"]`));
    },
    onGo: () => {
      setAlive(true);
      playFanfare();
      finish(picRef.current);
    },
  });

  const pick = useCallback(
    (p: PaintId, el: Element) => {
      if (isSolved() || done) return;
      touched.current = true;
      const changed = potRef.current !== p;
      potRef.current = p;
      setPot(p);
      loadRef.current = 1;
      setWet(1);
      restOn(el, true);
      playClickSound();
      if (changed) {
        setLine([potClip(p)]);
        void playClip(potClip(p));
      }
    },
    [isSolved, done, restOn]
  );

  /** The brush on the paper with no paint: wiggle the pots, and say so. */
  const dry = useCallback(() => {
    if (isSolved()) return;
    setWet(0);
    setHint((h) => h + 1);
    const now = performance.now();
    if (now - nagAt.current < NAG_MS) return;
    nagAt.current = now;
    const clip = potRef.current ? DIP_AGAIN : DIP_FIRST;
    setLine([clip]);
    void playClip(clip);
  }, [isSolved]);

  /** Match the Dots: the wrong paint for this part. */
  const wrong = useCallback(
    (id: string) => {
      const want = pic.parts.find((p) => p.id === id)?.colour;
      if (!want || isSolved()) return;
      setHint((h) => h + 1);
      const now = performance.now();
      if (now - nagAt.current < NAG_MS) return;
      nagAt.current = now;
      onMiss();
      setLine([PAINT_COLORS[want].promptClip]);
      void playClip(PAINT_COLORS[want].promptClip);
    },
    [pic, isSolved, onMiss]
  );

  const partDone = useCallback(
    (id: string) => {
      const p = potRef.current;
      if (!p) return;
      setFilled((m) => (m[id] ? m : { ...m, [id]: p }));
      playStarPop();
      burst(picRef.current?.querySelector(`[data-part="${id}"]`));
    },
    [burst]
  );

  const accepts = useMemo(
    () =>
      module === "match"
        ? (id: string) => potRef.current === pic.parts.find((p) => p.id === id)?.colour
        : undefined,
    [module, pic]
  );
  const dots = useMemo(
    () =>
      module === "match"
        ? Object.fromEntries(pic.parts.map((p) => [p.id, PAINT_COLORS[p.colour].fill]))
        : undefined,
    [module, pic]
  );
  const fills = useMemo(
    () => Object.fromEntries(Object.entries(filled).map(([id, p]) => [id, paintOf(p)])),
    [filled]
  );
  const style: BrushStyle | null = useMemo(
    () =>
      pot ? { kind: BRUSH[module], colour: pot === "rainbow" ? "#ffffff" : paintOf(pot) } : null,
    [pot, module]
  );

  // the hand: from the pot to dip in to the next part still to paint
  const next = pic.parts.find((p) => !filled[p.id]);
  const idle = useIdleHand(!!next && !solved && !done, Object.keys(filled).length);
  const [hand, setHand] = useState<{ fx: number; fy: number; tx: number; ty: number } | null>(null);
  useEffect(() => {
    if (!idle || !next) return;
    const raf = requestAnimationFrame(() => {
      const root = stageRef.current;
      const use = module === "match" ? next.colour : (pot ?? pots[0]);
      const from = centreIn(root, root?.querySelector(`[data-pot="${use}"]`));
      const to = svgPointIn(root, picRef.current?.querySelector("svg"), next.at);
      if (to) setHand({ fx: from.x, fy: from.y, tx: to.x, ty: to.y });
    });
    return () => cancelAnimationFrame(raf);
  }, [idle, next, pot, pots, module]);

  const World =
    module === "rainbow" ? SCENE_WORLD[pic.scene] : module === "sparkle" ? NightWorld : StudioWorld;

  return (
    <NgStage
      stageRef={stageRef}
      playClass={`ps-play bp-play bp-play--${module}`}
      world={<World />}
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
            paint={pot ? paintOf(pot) : null}
            wet={runsDry ? wet : 1}
          />
        </>
      }
    >
      <div className="ps-board">
        <div
          ref={picRef}
          className="ps-frame"
          onPointerDown={(e) => {
            touched.current = true;
            follow.onPointerDown(e);
          }}
          onPointerMove={follow.onPointerMove}
        >
          {module !== "rainbow" && <span className="ps-easel" aria-hidden="true" />}
          <motion.div
            className="ps-pic"
            initial={{ scale: 0.6, opacity: 0, y: "8%" }}
            animate={
              alive
                ? module === "rainbow"
                  ? EXITS[pic.motion]
                  : JOY
                : { scale: 1, opacity: 1, y: "0%" }
            }
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
          >
            <BrushPicture
              pic={pic}
              brush={style}
              filled={fills}
              load={runsDry ? loadRef : undefined}
              dots={dots}
              accepts={accepts}
              onWrong={wrong}
              onPartDone={partDone}
              onDry={dry}
              onWet={setWet}
            />
          </motion.div>
        </div>
        <PaintPots pots={pots} selected={pot} hint={hint} onPick={pick} />
      </div>
    </NgStage>
  );
}

/** Each lesson's round, for NgShell's `rounds`. */
export const BRUSH_ROUNDS = Object.fromEntries(
  MODULES.map((m) => {
    function BrushRound(props: RoundProps) {
      return <BrushRoundOf {...props} module={m.id} />;
    }
    return [m.id, BrushRound];
  })
) as Record<BpModule, ComponentType<RoundProps>>;
