"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { playClickSound, playFanfare, playIncorrectSound, playStarPop } from "@shared/audio/sfx";
import { clipText, playClip, playSequence, sayAfter } from "@shared/audio/voice";
import { useIdleHand } from "@shared/hooks/useIdleHand";
import { TeachingHand } from "@shared/components/game/TeachingHand";
import { NgStage } from "@games/number-groups/components/NgStage";
import { lineText } from "@games/paint-studio/components/psKit";
import { centreIn, useRoundCelebration } from "@games/number-groups/components/NgKit";
import type { RoundProps } from "@games/number-groups/components/roundProps";
import { OUTLINE_INK } from "@games/color-paint/constants/colors";
import { PaintPots } from "@games/paint-studio/components/PaintPots";
import { StudioWorld } from "@games/paint-studio/components/PsWorlds";
import { MODULES, PICK_FIRST, PROMPT, TRY_AGAIN } from "@games/paint-number/constants/game";
import {
  CELL,
  COLS,
  MOSAICS,
  NUM_COLOURS,
  ROWS,
  numAt,
  numbersOf,
  type Mosaic,
} from "@games/paint-number/constants/mosaics";

/** Paint runs from the tapped square to the others, this fast per square. */
const SPREAD_MS = 55;
const NAME_MS = 900;
const REVEAL_MIN_MS = 1600;
const REVEAL_LATEST_MS = 4000;

type Pot = `n${number}`;
const potOf = (n: number): Pot => `n${n}`;
const numOf = (p: Pot) => Number(p.slice(1));

/** The board, drawn: numbered squares, painted ones in their colour. */
const Board = memo(function Board({
  m,
  filled,
  from,
  wrong,
  revealed,
  onTap,
}: {
  m: Mosaic;
  filled: ReadonlySet<number>;
  /** Where each number's paint started (row, col). */
  from: Readonly<Record<number, readonly [number, number]>>;
  wrong: { r: number; c: number; key: number } | null;
  revealed: boolean;
  onTap?: (r: number, c: number, el: Element) => void;
}) {
  const cells = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const n = numAt(m, r, c);
      const on = filled.has(n);
      const start = from[n];
      const delay = on && start ? Math.hypot(r - start[0], c - start[1]) * SPREAD_MS : 0;
      cells.push(
        <g key={`${r}-${c}`}>
          <rect
            x={c * CELL}
            y={r * CELL}
            width={CELL}
            height={CELL}
            className="pbn-cell"
            data-cell={`${r}-${c}`}
            data-n={n}
            style={{
              fill: on ? NUM_COLOURS[n] : "#ffffff",
              transitionDelay: `${delay}ms`,
              cursor: onTap && !on ? "pointer" : "default",
            }}
            onClick={onTap && !on ? (e) => onTap(r, c, e.currentTarget) : undefined}
          />
          {!on && (
            <text
              x={c * CELL + CELL / 2}
              y={r * CELL + CELL / 2 + 7}
              textAnchor="middle"
              className="pbn-cell-n"
            >
              {n}
            </text>
          )}
          {wrong && wrong.r === r && wrong.c === c && (
            <motion.rect
              key={wrong.key}
              x={c * CELL + 2}
              y={r * CELL + 2}
              width={CELL - 4}
              height={CELL - 4}
              rx="6"
              fill="rgba(255, 90, 90, 0.4)"
              stroke="#ff4d4d"
              strokeWidth="4"
              pointerEvents="none"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.9 }}
            />
          )}
        </g>
      );
    }
  return (
    <svg
      viewBox={`-6 -6 ${COLS * CELL + 12} ${ROWS * CELL + 12}`}
      className={`pbn-board ${revealed ? "is-revealed" : ""}`}
      role={onTap ? "group" : undefined}
      aria-label={onTap ? "a hidden picture of numbered squares" : undefined}
      aria-hidden={onTap ? undefined : true}
    >
      <rect
        x="-6"
        y="-6"
        width={COLS * CELL + 12}
        height={ROWS * CELL + 12}
        rx="14"
        fill="#ffffff"
        stroke={OUTLINE_INK}
        strokeWidth="5"
      />
      {cells}
    </svg>
  );
});

/**
 * ONE HIDDEN PICTURE. A board of numbered squares; the pots are the board's
 * numbers, each in its colour. Pick a pot (its number is said) and tap a
 * square with that number: the paint runs out from the tapped square into
 * every square of that number. A square of another number flashes red (a
 * miss). When every number is in, the lines between the squares melt away,
 * the picture is named, and it is a picture.
 */
export function MosaicRound({ round, title, onDone, onMiss, onHome, onExitPortal }: RoundProps) {
  const m = MOSAICS[round];
  const nums = useMemo(() => numbersOf(m), [m]);
  const pots = useMemo(() => nums.map(potOf), [nums]);
  const numbers = useMemo(
    () => Object.fromEntries(nums.map((n) => [potOf(n), n])) as Partial<Record<Pot, number>>,
    [nums]
  );
  const colours = useMemo(
    () =>
      Object.fromEntries(nums.map((n) => [potOf(n), NUM_COLOURS[n]])) as Partial<
        Record<Pot, string>
      >,
    [nums]
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<Pot | null>(null);
  const [filled, setFilled] = useState<ReadonlySet<number>>(() => new Set());
  const [from, setFrom] = useState<Readonly<Record<number, readonly [number, number]>>>({});
  const [wrong, setWrong] = useState<{ r: number; c: number; key: number } | null>(null);
  const [hint, setHint] = useState(0);
  const tick = useRef(0);
  const [line, setLine] = useState<readonly string[]>(() => [PROMPT.mosaic]);
  const [revealed, setRevealed] = useState(false);
  const done = nums.every((n) => filled.has(n));

  const all = useMemo(() => new Set(nums), [nums]);
  const cast = useMemo(
    () =>
      [0, 1].map((i) => (
        <span key={i} className="ng-cast">
          <Board m={m} filled={all} from={{}} wrong={null} revealed />
        </span>
      )),
    [m, all]
  );
  const { solved, isSolved, burst, finish, say, overlay } = useRoundCelebration({
    cheerSeed: round + 19 + MODULES.length * 3,
    stageRef,
    cast,
    onDone,
  });

  useEffect(() => {
    const t = setTimeout(() => void playSequence([PROMPT.mosaic]), 450);
    return () => clearTimeout(t);
  }, []);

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
      setRevealed(true);
      setLine([m.clip]);
      void sayAfter(m.clip).then(() => {
        said = true;
        if (shown) go();
      });
    }, NAME_MS);
    const least = setTimeout(() => {
      shown = true;
      if (said) go();
    }, NAME_MS + REVEAL_MIN_MS);
    const latest = setTimeout(go, NAME_MS + REVEAL_LATEST_MS);
    return () => {
      gone = true;
      clearTimeout(show);
      clearTimeout(least);
      clearTimeout(latest);
    };
  }, [done, finish, m.clip]);

  const pick = useCallback(
    (p: Pot) => {
      if (isSolved() || done) return;
      setSelected(p);
      setLine([`number-${numOf(p)}`]);
      playClickSound();
      void playClip(`number-${numOf(p)}`);
    },
    [isSolved, done]
  );

  const tap = useCallback(
    (r: number, c: number, el: Element) => {
      if (isSolved()) return;
      const n = numAt(m, r, c);
      if (filled.has(n)) return;
      if (!selected) {
        setHint((h) => h + 1);
        setLine([PICK_FIRST]);
        void playClip(PICK_FIRST);
        return;
      }
      if (numOf(selected) !== n) {
        setWrong({ r, c, key: ++tick.current });
        setLine([TRY_AGAIN.mosaic]);
        playIncorrectSound();
        void playClip(TRY_AGAIN.mosaic);
        onMiss();
        return;
      }
      setFrom((f) => ({ ...f, [n]: [r, c] }));
      setFilled((s) => new Set(s).add(n));
      playStarPop();
      burst(el);
    },
    [isSolved, m, filled, selected, onMiss, burst]
  );

  // the board's taps go through one stable handler, so picking a pot or a
  // new line does not re-render its 63 squares
  const tapRef = useRef(tap);
  useEffect(() => {
    tapRef.current = tap;
  });
  const onCell = useCallback((r: number, c: number, el: Element) => tapRef.current(r, c, el), []);

  // the hand: from the next number's pot to a square of that number
  const next = nums.find((n) => !filled.has(n));
  const idle = useIdleHand(next !== undefined && !solved, filled.size);
  const [hand, setHand] = useState<{ fx: number; fy: number; tx: number; ty: number } | null>(null);
  useEffect(() => {
    if (!idle || next === undefined) return;
    const raf = requestAnimationFrame(() => {
      const root = stageRef.current;
      const from = centreIn(root, root?.querySelector(`[data-pot="${potOf(next)}"]`));
      const to = centreIn(root, boardRef.current?.querySelector(`[data-n="${next}"]`));
      setHand({ fx: from.x, fy: from.y, tx: to.x, ty: to.y });
    });
    return () => cancelAnimationFrame(raf);
  }, [idle, next]);

  return (
    <NgStage
      stageRef={stageRef}
      playClass="ps-play ps-play--mosaic ps-play--studio"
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
        <div ref={boardRef} className="ps-frame ps-frame--mosaic">
          <motion.div
            className="ps-pic"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={revealed ? { scale: 1.04, opacity: 1 } : { scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 240, damping: 16 }}
          >
            <Board
              m={m}
              filled={filled}
              from={from}
              wrong={wrong}
              revealed={revealed}
              onTap={onCell}
            />
          </motion.div>
        </div>
        <PaintPots
          pots={pots}
          selected={selected}
          numbers={numbers}
          colours={colours}
          hint={hint}
          onPick={pick}
        />
      </div>
    </NgStage>
  );
}
