"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { motion, type TargetAndTransition } from "framer-motion";
import { playFanfare, playStarPop, playClickSound } from "@shared/audio/sfx";
import { clipText, playClip, playSequence, sayAfter } from "@shared/audio/voice";
import { useIdleHand } from "@shared/hooks/useIdleHand";
import { TeachingHand } from "@shared/components/game/TeachingHand";
import { NgStage } from "@shared/kits/ng/components/NgStage";
import { centreIn, useRoundCelebration } from "@shared/kits/ng/components/NgKit";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { PICTURES, type Motion, type PicPart } from "@shared/kits/paint-studio/constants/pictures";
import {
  COLOUR_POTS,
  PATTERN_POTS,
  potClip,
  type PaintId,
} from "@shared/kits/paint-studio/constants/paints";
import { PaintPicture, type At, type Pop } from "@shared/kits/paint-studio/components/PaintPicture";
import { PaintPots } from "@shared/kits/paint-studio/components/PaintPots";
import { SCENE_WORLD, StudioWorld } from "@shared/kits/paint-studio/components/PsWorlds";
import { lineText, svgPointIn } from "@shared/kits/paint-studio/components/psKit";
import { MODULES, PROMPT, ROUNDS, type MfModule } from "@games/magic-fill/constants/game";

/** From the last paint to the animal's name. */
const NAME_MS = 700;
/** The name is said at least this long before it comes alive. */
const ALIVE_MIN_MS = 1500;
/** If the name cannot be heard, come alive anyway. */
const ALIVE_LATEST_MS = 3800;

/** A finished picture on the table: a happy wiggle and a hop. */
const JOY: TargetAndTransition = {
  rotate: [0, -5, 5, -4, 3, 0],
  y: ["0%", "-8%", "0%", "-5%", "0%", "0%"],
  scale: [1, 1.06, 1.04, 1.06, 1.02, 1],
  transition: { duration: 1.4, ease: "easeInOut" },
};

/** Bring It Alive: how each animal leaves into its world. Tweens (many keyframes). */
const EXITS: Readonly<Record<Motion, TargetAndTransition>> = {
  swim: {
    x: ["0%", "-4%", "8%", "40%", "140%"],
    y: ["0%", "3%", "-3%", "3%", "-2%"],
    rotate: [0, 3, -3, 3, 0],
    transition: { duration: 2.4, times: [0, 0.2, 0.45, 0.7, 1], ease: "easeIn" },
  },
  fly: {
    x: ["0%", "4%", "-6%", "30%", "120%"],
    y: ["0%", "-10%", "-4%", "-30%", "-110%"],
    scale: [1, 1.05, 0.95, 0.85, 0.6],
    transition: { duration: 2.4, times: [0, 0.2, 0.45, 0.7, 1], ease: "easeIn" },
  },
  hop: {
    x: ["0%", "15%", "30%", "50%", "70%", "140%"],
    y: ["0%", "-35%", "0%", "-35%", "0%", "-30%"],
    transition: { duration: 2.4, times: [0, 0.18, 0.36, 0.54, 0.72, 1], ease: "easeInOut" },
  },
  walk: {
    x: ["0%", "20%", "45%", "75%", "140%"],
    y: ["0%", "-4%", "0%", "-4%", "0%"],
    rotate: [0, -3, 3, -3, 0],
    transition: { duration: 2.6, times: [0, 0.25, 0.5, 0.75, 1], ease: "easeIn" },
  },
};

/**
 * ONE ANIMAL TO FILL. It arrives in black lines and is named ("Fish! Pick a
 * paint, then tap the picture."). A tap on a pot picks it (its colour or
 * pattern is said); a tap on a part spreads that paint out from the finger.
 * Any paint fits any part, and a painted part can be painted again — there is
 * no wrong tap. When every part has paint the animal is named again and comes
 * alive: a happy wiggle on the studio table, or — in Bring It Alive — off it
 * goes into its world.
 */
function FillRoundOf({
  module,
  round,
  title,
  onDone,
  onHome,
  onExitPortal,
}: RoundProps & { module: MfModule }) {
  const pic = PICTURES[ROUNDS[module][round]];
  const pots = module === "patterns" ? PATTERN_POTS : COLOUR_POTS;
  const stageRef = useRef<HTMLDivElement>(null);
  const picRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<PaintId>(() => pots[(round * 3) % pots.length]);
  const [paint, setPaint] = useState<Readonly<Record<string, PaintId>>>({});
  const [pops, setPops] = useState<Readonly<Record<string, Pop>>>({});
  const popKey = useRef(0);
  const [line, setLine] = useState<readonly string[]>(() => [pic.clip, PROMPT[module]]);
  const [alive, setAlive] = useState(false);
  const done = pic.parts.every((p) => paint[p.id]);

  // the finished picture, as the child painted it, raining in the cheer
  const cast = useMemo(
    () =>
      done
        ? [0, 1].map((i) => (
            <span key={i} className="ng-cast">
              <PaintPicture pic={pic} paint={paint} />
            </span>
          ))
        : [],
    [done, paint, pic]
  );
  const { solved, isSolved, burst, finish, say, overlay } = useRoundCelebration({
    cheerSeed: round + 11 + MODULES.findIndex((m) => m.id === module) * 5,
    stageRef,
    cast,
    onDone,
  });

  useEffect(() => {
    const t = setTimeout(() => void playSequence([pic.clip, PROMPT[module]]), 450);
    return () => clearTimeout(t);
  }, [pic.clip, module]);

  // every part painted: its name, then it comes alive
  useEffect(() => {
    if (!done) return;
    let gone = false;
    let went = false;
    let said = false;
    let shown = false;
    const go = () => {
      if (gone || went) return;
      went = true;
      setAlive(true);
      playFanfare();
      finish(picRef.current);
    };
    const show = setTimeout(() => {
      setLine([pic.clip]);
      void sayAfter(pic.clip).then(() => {
        said = true;
        if (shown) go();
      });
    }, NAME_MS);
    const least = setTimeout(() => {
      shown = true;
      if (said) go();
    }, NAME_MS + ALIVE_MIN_MS);
    const latest = setTimeout(go, NAME_MS + ALIVE_LATEST_MS);
    return () => {
      gone = true;
      clearTimeout(show);
      clearTimeout(least);
      clearTimeout(latest);
    };
  }, [done, finish, pic.clip]);

  const pick = useCallback(
    (p: PaintId) => {
      if (isSolved() || done) return;
      setSelected(p);
      setLine([potClip(p)]);
      playClickSound();
      void playClip(potClip(p));
    },
    [isSolved, done]
  );

  const tap = useCallback(
    (part: PicPart, at: At, el: Element) => {
      if (isSolved() || done || paint[part.id] === selected) return;
      const key = ++popKey.current;
      setPops((m) => ({ ...m, [part.id]: { at, key, prev: paint[part.id] } }));
      setPaint((m) => ({ ...m, [part.id]: selected }));
      playStarPop();
      burst(el);
    },
    [isSolved, done, paint, selected, burst]
  );

  // the hand: from the picked pot to the next blank part
  const next = pic.parts.find((p) => !paint[p.id]);
  const idle = useIdleHand(!!next && !solved, Object.keys(paint).length);
  const [hand, setHand] = useState<{ fx: number; fy: number; tx: number; ty: number } | null>(null);
  useEffect(() => {
    if (!idle || !next) return;
    const raf = requestAnimationFrame(() => {
      const root = stageRef.current;
      const from = centreIn(root, root?.querySelector(`[data-pot="${selected}"]`));
      const to = svgPointIn(root, picRef.current?.querySelector("svg"), next.at);
      if (to) setHand({ fx: from.x, fy: from.y, tx: to.x, ty: to.y });
    });
    return () => cancelAnimationFrame(raf);
  }, [idle, next, selected]);

  const World = module === "alive" ? SCENE_WORLD[pic.scene] : StudioWorld;

  return (
    <NgStage
      stageRef={stageRef}
      playClass={`ps-play ps-play--fill ${module === "alive" ? `ps-play--${pic.scene}` : "ps-play--studio"}`}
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
        </>
      }
    >
      <div className="ps-board">
        <div ref={picRef} className="ps-frame">
          {module !== "alive" && <span className="ps-easel" aria-hidden="true" />}
          <motion.div
            className="ps-pic"
            initial={{ scale: 0.6, opacity: 0, y: "8%" }}
            animate={
              alive
                ? module === "alive"
                  ? EXITS[pic.motion]
                  : JOY
                : { scale: 1, opacity: 1, y: "0%" }
            }
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
          >
            <PaintPicture pic={pic} paint={paint} pops={pops} onTap={tap} className="ps-svg" />
          </motion.div>
        </div>
        <PaintPots pots={pots} selected={selected} onPick={pick} />
      </div>
    </NgStage>
  );
}

/** Each lesson's round, for NgShell's `rounds`. */
export const FILL_ROUNDS = Object.fromEntries(
  MODULES.map((m) => {
    function FillRound(props: RoundProps) {
      return <FillRoundOf {...props} module={m.id} />;
    }
    return [m.id, FillRound];
  })
) as Record<MfModule, ComponentType<RoundProps>>;
