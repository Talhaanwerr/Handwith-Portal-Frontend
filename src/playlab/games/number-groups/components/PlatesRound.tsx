"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { FriendStand } from "@shared/art/FriendStand";
import { playPlaceSound, playThudSound } from "@shared/audio/sfx";
import { clipText, playClip } from "@shared/audio/voice";
import { useSayOnEnter } from "@shared/hooks/useSayOnEnter";
import { useIdleHand } from "@shared/hooks/useIdleHand";
import { TeachingHand } from "@shared/components/game/TeachingHand";
import { cssVars } from "@shared/styles/cssVars";
import { GlowRing, Sparkles, TileFace } from "@shared/kits/wood-ui/components/WoodUi";
import { StageNav } from "@shared/kits/ng/components/NgStage";
import { CmPrompt, Spots, markNumber, useRoundWin } from "@games/number-groups/components/CmKit";
import { FruitPic, PlatePic } from "@games/number-groups/components/CmArt";
import { PLATE_ROUNDS, plateAnswer, type Fruit } from "@games/number-groups/constants/rounds";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";

/** A number is given at least this long on screen, and at most this long to
 *  be said, before the next one is counted. */
const COUNT_MIN_MS = 420;
const COUNT_MAX_MS = 1100;

/** One plate's state changed, the others kept. */
const at = <T,>(all: readonly T[], i: number, v: T) => all.map((x, j) => (j === i ? v : x));

/** The three plates' places on the table: wu from the frame's centre. */
const PLATE_X = [-46, 0, 46];

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

type PlateState = "idle" | "counting" | "right" | "wrong";

/**
 * COUNT THE PLATES — one round (TAP, then COUNT).
 *
 * Three plates of fruit on the picnic table and a number asked for. Tap
 * a plate and its fruit is counted out loud, one piece at a time, each
 * wearing its number; then the plate's number tile comes up under it. The
 * plate with the number asked for glows and wins the round. Any other plate
 * keeps its tile with a small cross, steps back, and cannot be tapped again,
 * so every round ends in a find.
 */
export function PlatesRound({ round, title, onDone, onMiss, onHome, onExitPortal }: RoundProps) {
  const r = PLATE_ROUNDS[round];
  const answer = plateAnswer(r);
  const stageRef = useRef<HTMLDivElement>(null);
  const plateRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const busy = useRef(false);
  const [states, setStates] = useState<PlateState[]>(() => r.plates.map(() => "idle"));
  const [shown, setShown] = useState<number[]>(() => r.plates.map(() => 0));
  const { solved, isSolved, finish, cheer, isAlive } = useRoundWin({ cheerSeed: round, onDone });

  /** "Find the plate with three!" — said, and read out, from one clip. */
  const ask = `count-plate-${r.target}`;
  useSayOnEnter([ask]);

  const tried = states.filter((s) => s === "wrong").length;
  const idle = useIdleHand(!solved && !states.includes("counting"), tried);

  const setPlate = useCallback((i: number, v: PlateState) => setStates((all) => at(all, i, v)), []);

  const tap = useCallback(
    async (i: number) => {
      if (busy.current || isSolved() || states[i] !== "idle") return;
      busy.current = true;
      setPlate(i, "counting");
      const n = r.plates[i].count;
      for (let k = 1; k <= n; k++) {
        if (!isAlive()) return;
        setShown((all) => at(all, i, k));
        playPlaceSound();
        await Promise.all([
          wait(COUNT_MIN_MS),
          Promise.race([playClip(`number-${k}`), wait(COUNT_MAX_MS)]),
        ]);
      }
      if (!isAlive()) return;
      await wait(180);
      if (!isAlive()) return;
      busy.current = false;
      if (i === answer) {
        setPlate(i, "right");
        finish();
        return;
      }
      setPlate(i, "wrong");
      playThudSound();
      void playClip("mouse-count-again");
      onMiss();
    },
    [answer, finish, isAlive, isSolved, onMiss, r.plates, setPlate, states]
  );

  // the teaching hand taps the right plate, measured on the screen itself
  const [hand, setHand] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!idle) return;
    const measure = () => {
      const stage = stageRef.current?.getBoundingClientRect();
      const plate = plateRefs.current[answer]?.getBoundingClientRect();
      if (!stage || !plate) return;
      setHand({
        x: plate.left + plate.width / 2 - stage.left,
        y: plate.top + plate.height * 0.6 - stage.top,
      });
    };
    const raf = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, [answer, idle]);

  return (
    <div
      ref={stageRef}
      className={`cm-screen cm-play cm-play--plates ${solved ? "is-solved" : ""}`}
    >
      <FriendStand who="mushi" cheer={solved} />
      <div className="cm-frame">
        <CmPrompt
          cheer={solved}
          done={round + (solved ? 1 : 0)}
          title={solved ? cheer : markNumber(clipText(ask), r.target)}
          subtitle={solved ? undefined : "Tap a plate to count"}
        />
        {r.plates.map((p, i) => (
          <PlateOnTable
            key={i}
            x={PLATE_X[i]}
            fruit={p.fruit}
            count={p.count}
            shown={shown[i]}
            state={states[i]}
            dim={solved && i !== answer}
            onTap={() => void tap(i)}
            register={(el) => {
              plateRefs.current[i] = el;
            }}
          />
        ))}
      </div>
      <StageNav title={title} onHome={onHome} onExitPortal={onExitPortal} />
      {idle && hand && <TeachingHand fx={hand.x + 40} fy={hand.y + 70} tx={hand.x} ty={hand.y} />}
      <p className="cm-sr" aria-live="polite">
        {solved ? cheer : clipText(ask)}
      </p>
    </div>
  );
}

const PlateOnTable = memo(function PlateOnTable({
  x,
  fruit,
  count,
  shown,
  state,
  dim,
  onTap,
  register,
}: {
  x: number;
  fruit: Fruit;
  count: number;
  shown: number;
  state: PlateState;
  dim: boolean;
  onTap: () => void;
  register: (el: HTMLButtonElement | null) => void;
}) {
  const done = state === "right" || state === "wrong";
  return (
    <>
      <button
        ref={register}
        type="button"
        className={`cm-plate is-${state} ${dim ? "is-dim" : ""}`}
        style={cssVars({ "--cm-px": x })}
        onClick={onTap}
        disabled={state !== "idle"}
        aria-label={`A plate of ${count} ${fruit}${count === 1 ? "" : "s"}`}
      >
        {state === "right" && <GlowRing />}
        <PlatePic />
        <span className="cm-plate-food">
          <Spots count={count} art={<FruitPic fruit={fruit} />} shown={shown} />
        </span>
        {state === "right" && <Sparkles count={7} seed={count} />}
      </button>
      {done && (
        <span className="cm-plate-tile" style={cssVars({ "--cm-px": x })} aria-hidden="true">
          <TileFace n={count} state={state === "right" ? "right" : "wrong"} />
        </span>
      )}
    </>
  );
});
