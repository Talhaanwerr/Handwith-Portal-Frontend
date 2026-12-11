"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, type TargetAndTransition } from "framer-motion";
import { playClickSound, playFanfare, playIncorrectSound, playStarPop } from "@shared/audio/sfx";
import { clipText, playClip, playSequence, sayAfter } from "@shared/audio/voice";
import { useIdleHand } from "@shared/hooks/useIdleHand";
import { TeachingHand } from "@shared/components/game/TeachingHand";
import { NgStage } from "@shared/kits/ng/components/NgStage";
import { centreIn, useRoundCelebration } from "@shared/kits/ng/components/NgKit";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { PAINT_COLORS, type PaintColorId } from "@shared/art/paintColors";
import { PICTURES, type PicPart } from "@shared/kits/paint-studio/constants/pictures";
import { colourWordClip } from "@shared/kits/paint-studio/constants/paints";
import {
  PaintPicture,
  type At,
  type PartLabel,
  type Pop,
} from "@shared/kits/paint-studio/components/PaintPicture";
import { PaintPots } from "@shared/kits/paint-studio/components/PaintPots";
import { StudioWorld } from "@shared/kits/paint-studio/components/PsWorlds";
import { lineText, svgPointIn } from "@shared/kits/paint-studio/components/psKit";
import {
  DOT_ROUNDS,
  MODULES,
  NUMBER_ROUNDS,
  PICK_FIRST,
  PROMPT,
  TRY_AGAIN,
  colourOf,
  coloursOf,
} from "@games/paint-number/constants/game";

const NAME_MS = 700;
const ALIVE_MIN_MS = 1500;
const ALIVE_LATEST_MS = 3800;

const JOY: TargetAndTransition = {
  rotate: [0, -5, 5, -4, 3, 0],
  y: ["0%", "-8%", "0%", "-5%", "0%", "0%"],
  scale: [1, 1.06, 1.04, 1.06, 1.02, 1],
  transition: { duration: 1.4, ease: "easeInOut" },
};

/**
 * ONE PICTURE BY NUMBER (or by dot). Every blank part shows a dot of its
 * colour or its number; the pots beside it are the picture's colours (with
 * their numbers). Pick a pot — its colour or number is said — and tap a part
 * with the same mark: the paint spreads from the finger. A part with another
 * mark flashes red and the line says to look again (a miss). A part tapped
 * before any pot is picked wiggles the pots. All painted: the animal is
 * named and wiggles with joy.
 */
export function NumberRoundOf({
  module,
  round,
  title,
  onDone,
  onMiss,
  onHome,
  onExitPortal,
}: RoundProps & { module: "dots" | "numbers" }) {
  const spec = (module === "dots" ? DOT_ROUNDS : NUMBER_ROUNDS)[round];
  const pic = PICTURES[spec.pic];
  const pots = useMemo(() => coloursOf(spec), [spec]);
  const numbers = useMemo(
    () =>
      module === "numbers"
        ? (Object.fromEntries(pots.map((c, i) => [c, i + 1])) as Partial<
            Record<PaintColorId, number>
          >)
        : undefined,
    [module, pots]
  );
  const potClip = useCallback(
    (c: PaintColorId) => (numbers ? `number-${numbers[c]}` : colourWordClip(c)),
    [numbers]
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const picRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<PaintColorId | null>(null);
  const [paint, setPaint] = useState<Readonly<Record<string, PaintColorId>>>({});
  const [pops, setPops] = useState<Readonly<Record<string, Pop>>>({});
  const [wrong, setWrong] = useState<{ id: string; key: number } | null>(null);
  const [hint, setHint] = useState(0);
  const tick = useRef(0);
  const [line, setLine] = useState<readonly string[]>(() => [pic.clip, PROMPT[module]]);
  const [alive, setAlive] = useState(false);
  const done = pic.parts.every((p) => paint[p.id]);

  const finished = useMemo(
    () => Object.fromEntries(pic.parts.map((p) => [p.id, colourOf(spec, p.id)])),
    [pic, spec]
  );
  const cast = useMemo(
    () =>
      [0, 1].map((i) => (
        <span key={i} className="ng-cast">
          <PaintPicture pic={pic} paint={finished} />
        </span>
      )),
    [pic, finished]
  );
  const { solved, isSolved, burst, finish, say, overlay } = useRoundCelebration({
    cheerSeed: round + 7 + MODULES.findIndex((m) => m.id === module) * 5,
    stageRef,
    cast,
    onDone,
  });

  useEffect(() => {
    const t = setTimeout(() => void playSequence([pic.clip, PROMPT[module]]), 450);
    return () => clearTimeout(t);
  }, [pic.clip, module]);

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
    (c: PaintColorId) => {
      if (isSolved() || done) return;
      setSelected(c);
      setLine([potClip(c)]);
      playClickSound();
      void playClip(potClip(c));
    },
    [isSolved, potClip, done]
  );

  const tap = useCallback(
    (part: PicPart, at: At, el: Element) => {
      if (isSolved() || paint[part.id]) return;
      if (!selected) {
        setHint((h) => h + 1);
        setLine([PICK_FIRST]);
        void playClip(PICK_FIRST);
        return;
      }
      const key = ++tick.current;
      if (colourOf(spec, part.id) !== selected) {
        setWrong({ id: part.id, key });
        setLine([TRY_AGAIN[module]]);
        playIncorrectSound();
        void playClip(TRY_AGAIN[module]);
        onMiss();
        return;
      }
      setPops((m) => ({ ...m, [part.id]: { at, key } }));
      setPaint((m) => ({ ...m, [part.id]: selected }));
      playStarPop();
      burst(el);
    },
    [isSolved, paint, selected, spec, module, onMiss, burst]
  );

  const labels = useMemo(() => {
    const out: Record<string, PartLabel | undefined> = {};
    for (const p of pic.parts) {
      if (paint[p.id]) continue;
      const c = colourOf(spec, p.id);
      out[p.id] = numbers
        ? { kind: "num", n: numbers[c] ?? 0, fill: PAINT_COLORS[c].fill }
        : { kind: "dot", fill: PAINT_COLORS[c].fill };
    }
    return out;
  }, [pic, paint, spec, numbers]);

  // the hand: from the right pot to the next blank part
  const next = pic.parts.find((p) => !paint[p.id]);
  const idle = useIdleHand(!!next && !solved, Object.keys(paint).length);
  const [hand, setHand] = useState<{ fx: number; fy: number; tx: number; ty: number } | null>(null);
  useEffect(() => {
    if (!idle || !next) return;
    const raf = requestAnimationFrame(() => {
      const root = stageRef.current;
      const c = colourOf(spec, next.id);
      const from = centreIn(root, root?.querySelector(`[data-pot="${c}"]`));
      const to = svgPointIn(root, picRef.current?.querySelector("svg"), next.at);
      if (to) setHand({ fx: from.x, fy: from.y, tx: to.x, ty: to.y });
    });
    return () => cancelAnimationFrame(raf);
  }, [idle, next, spec]);

  return (
    <NgStage
      stageRef={stageRef}
      playClass="ps-play ps-play--number ps-play--studio"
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
        </>
      }
    >
      <div className="ps-board">
        <div ref={picRef} className="ps-frame">
          <span className="ps-easel" aria-hidden="true" />
          <motion.div
            className="ps-pic"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={alive ? JOY : { scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
          >
            <PaintPicture
              pic={pic}
              paint={paint}
              pops={pops}
              labels={labels}
              wrong={wrong}
              onTap={tap}
              className="ps-svg"
            />
          </motion.div>
        </div>
        <PaintPots pots={pots} selected={selected} numbers={numbers} hint={hint} onPick={pick} />
      </div>
    </NgStage>
  );
}
