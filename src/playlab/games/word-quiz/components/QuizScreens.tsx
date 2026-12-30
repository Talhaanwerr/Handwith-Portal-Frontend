"use client";

import { motion } from "framer-motion";
import { QuizPicture } from "@games/word-quiz/components/QuizArt";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { TOTAL_QUESTIONS, starsFor } from "@games/word-quiz/constants/questions";
import { NavPillButton } from "@shared/components/ui/NavPillButton";
import { GameEnd } from "@shared/components/game/GameEnd";
import { cheerFor } from "@shared/audio/cheers";
import { playClickSound } from "@shared/audio/sfx";
import { useSayOnEnter } from "@shared/hooks/useSayOnEnter";

/* ── The way in ──────────────────────────────────────────────────────────── */

/** Three of the ten, on snow tiles — the game in one glance. */
const SHOWCASE = ["penguin", "bus", "sun"] as const;

export function SplashScreen({
  best,
  onStart,
  onExitPortal,
}: {
  best: number;
  onStart: () => void;
  onExitPortal: () => void;
}) {
  useSayOnEnter(["instr-tap-play"]);
  return (
    <div className="wq-splash">
      <TotWorld scene="camp" />

      <NavPillButton
        label="Back to Games"
        ariaLabel="Back to the game portal"
        tone="arctic"
        surface="strong"
        pinned
        onClick={() => {
          playClickSound();
          onExitPortal();
        }}
      />

      <motion.div
        className="wq-splash-head pl-title-card"
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 18 }}
      >
        <h1 className="wq-title font-rounded font-black">Snow Words</h1>
        <p className="wq-subtitle font-rounded font-bold">Tap the word that names the picture</p>
      </motion.div>

      <div className="wq-splash-row">
        {SHOWCASE.map((word, i) => (
          <motion.div
            className="wq-splash-card"
            key={word}
            initial={{ y: 26, opacity: 0, rotate: i === 1 ? 0 : i === 0 ? -4 : 4 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.12 + i * 0.09, type: "spring", stiffness: 230, damping: 17 }}
          >
            <span className="wq-splash-pic">
              <QuizPicture word={word} />
            </span>
            <span className="wq-splash-word font-rounded font-black">{word}</span>
          </motion.div>
        ))}
      </div>

      {best > 0 && (
        <p className="wq-best font-rounded font-black">
          Best so far: {best} / {TOTAL_QUESTIONS}
        </p>
      )}

      <motion.button
        type="button"
        className="wq-play font-rounded font-black"
        onClick={() => {
          playClickSound();
          onStart();
        }}
        initial={{ scale: 0.86, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.34, type: "spring", stiffness: 240, damping: 17 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Play Snow Words"
      >
        <span className="wq-play-glyph" aria-hidden="true">
          ▶
        </span>
        Play
      </motion.button>
    </div>
  );
}

/* ── The end ─────────────────────────────────────────────────────────────── */

/**
 * THE END — the snowy camp behind the report (GameEnd). The answers are not
 * listed: the report opens straight away, and the first picks that were right
 * decide the stars it shows.
 */
export function EndScreen({ score }: { score: number }) {
  return (
    <GameEnd
      world={<TotWorld scene="camp" />}
      cheerId="instr-snow-review"
      thenId={cheerFor(score)}
      stars={starsFor(score)}
    />
  );
}
