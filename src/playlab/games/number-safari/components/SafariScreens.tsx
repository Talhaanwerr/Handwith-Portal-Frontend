"use client";

import { motion } from "framer-motion";
import { ChoiceScreen, type Choice } from "@shared/components/game/ChoiceScreen";
import { NavPillButton } from "@shared/components/ui/NavPillButton";
import { GameEnd } from "@shared/components/game/GameEnd";
import { Mushi } from "@shared/art/Friend";
import { playClickSound } from "@shared/audio/sfx";
import { useSayOnEnter } from "@shared/hooks/useSayOnEnter";
import { Thing } from "@games/number-safari/components/SceneArt";
import {
  DIFFICULTY_NAMES,
  DIFFICULTY_RANGE,
  type Difficulty,
} from "@games/number-safari/constants/levels";

/* ── The way in ──────────────────────────────────────────────────────────── */

/** The five things the title screen counts, so the first thing a child sees is
 *  the thing the game asks them to do. */
const TITLE_ROW = [1, 2, 3, 4, 5] as const;

export function SplashScreen({
  onStart,
  onExitPortal,
}: {
  onStart: () => void;
  onExitPortal: () => void;
}) {
  useSayOnEnter(["instr-tap-play"]);
  return (
    <div className="ns-splash">
      <NavPillButton
        label="Back to Games"
        ariaLabel="Back to the game portal"
        tone="jungle"
        surface="strong"
        pinned
        onClick={() => {
          playClickSound();
          onExitPortal();
        }}
      />

      <motion.div
        className="ns-splash-head pl-title-card"
        initial={{ y: -14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="ns-title font-rounded font-black">Number Safari</h1>
        <p className="ns-subtitle font-rounded font-bold">
          Count the creatures, find the missing number
        </p>
      </motion.div>

      <div className="ns-splash-row" aria-hidden="true">
        {TITLE_ROW.map((n, i) => (
          <motion.div
            className="ns-splash-item"
            key={n}
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.12 + i * 0.07, type: "spring", stiffness: 260, damping: 18 }}
          >
            <span className="ns-station-number ns-station-number--blue font-rounded font-black">
              {n}
            </span>
            <span className="ns-splash-thing">
              <Thing theme="ant" />
            </span>
          </motion.div>
        ))}
      </div>

      <motion.button
        type="button"
        className="ns-play font-rounded font-black"
        onClick={() => {
          playClickSound();
          onStart();
        }}
        initial={{ scale: 0.86, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.4, type: "spring", stiffness: 240, damping: 18 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Play Number Safari"
      >
        <span className="ns-play-glyph" aria-hidden="true">
          ▶
        </span>
        Play
      </motion.button>
    </div>
  );
}

/* ── Choosing a run ──────────────────────────────────────────────────────── */

/**
 * Three runs, and the plate is an honest sample of each: easy counts to three
 * and shows you two numbers, medium is the full one-to-five, tricky starts the
 * line somewhere in the middle. A child cannot read "tricky", so the preview
 * has to carry the difference on its own.
 */
const OPTIONS: readonly Choice<Difficulty>[] = [
  {
    value: "easy",
    preview: DIFFICULTY_RANGE.easy,
    label: DIFFICULTY_NAMES.easy,
    aria: "Easy — counting from one to five",
    variant: "easy",
  },
  {
    value: "medium",
    preview: DIFFICULTY_RANGE.medium,
    label: DIFFICULTY_NAMES.medium,
    aria: "Medium — counting all the way to ten",
    variant: "medium",
  },
  {
    value: "hard",
    preview: DIFFICULTY_RANGE.hard,
    label: DIFFICULTY_NAMES.hard,
    aria: "Hard — counting in fives and tens, from ten to fifty",
    variant: "hard",
  },
];

export function DifficultyScreen({
  onPick,
  onBack,
}: {
  onPick: (d: Difficulty) => void;
  onBack: () => void;
}) {
  useSayOnEnter(["instr-safari-pick-level"]);
  return (
    <div className="ns-pick">
      <ChoiceScreen<Difficulty>
        title="Which safari?"
        subtitle="Pick how far you can count"
        tone="jungle"
        backAriaLabel="Back to the Number Safari title"
        onBack={onBack}
        onPick={onPick}
        options={OPTIONS}
      />
    </div>
  );
}

/* ── The end of a run ────────────────────────────────────────────────────── */

/** The run is over: the teacher jumps in his corner of the safari's painting
 *  while the report comes up on top (GameEnd) and "Well done!" is said. */
export function CompleteScreen({ stars }: { stars: number }) {
  return (
    <GameEnd
      world={
        <div className="ns-done-teacher">
          <Mushi cheer />
        </div>
      }
      cheerId="cheer-well-done"
      stars={stars}
    />
  );
}
