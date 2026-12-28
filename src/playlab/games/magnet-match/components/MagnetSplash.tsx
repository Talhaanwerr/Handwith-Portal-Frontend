"use client";

import { motion } from "framer-motion";
import { StartOptions } from "@shared/components/ui/StartOptions";
import { playClickSound } from "@shared/audio/sfx";
import {
  GROUPS,
  TOTAL_GROUPS,
  caseLetter,
  type LetterCase,
} from "@games/magnet-match/constants/letters";
import { useMagnetStore } from "@games/magnet-match/store/magnetStore";
import { ChefArt, SoupPot, PuzzleMagnet } from "@games/magnet-match/components/MagnetArt";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { NavPillButton } from "@shared/components/ui/NavPillButton";
import { useGameLesson } from "@shared/lesson/GameLesson";

interface MagnetSplashProps {
  groupIndex: number;
  onStart: () => void;
  onStartFromA: () => void;
  onExitPortal?: () => void;
}

/**
 * "Welcome to the Alphabet Soup Kitchen" — the homepage lives INSIDE the
 * kitchen world: full kitchen stage behind everything, the chef standing on
 * the counter beside a white station card that previews the actual game
 * (pot + three magnet letters), start options beneath. No floating
 * centered composition, no empty wall of yellow.
 */
export function MagnetSplash({
  groupIndex,
  onStart,
  onStartFromA,
  onExitPortal,
}: MagnetSplashProps) {
  const letterCase = useMagnetStore((s) => s.letterCase);
  const setLetterCase = useMagnetStore((s) => s.setLetterCase);
  const inLesson = useGameLesson() !== undefined;
  const hasProgress = groupIndex > 0 && groupIndex < TOTAL_GROUPS;
  const nextLetters = hasProgress
    ? GROUPS[groupIndex].map((l) => caseLetter(l, letterCase)).join(" ")
    : "";

  return (
    <div className="mm-stage pl-screen-shell">
      <TotWorld scene="kitchen" />

      {onExitPortal && (
        <NavPillButton
          label="Back to Games"
          ariaLabel="Back to the game portal"
          tone="kitchen"
          surface="strong"
          pinned
          onClick={() => {
            playClickSound();
            onExitPortal();
          }}
        />
      )}

      {/* The kitchen is OUTSIDE this scroller, so the wall, counter and
          fixtures cover the whole screen. Inside the scroller it painted a
          single screenful and the Continue / Start row below it sat on the
          shell's bare white — the "background doesn't fill the screen" bug. */}
      <div className="mm-splash-scroll pl-screen-scroll pl-safe-center flex flex-col items-center px-4 py-4 pt-16">
        <div className="mm-splash relative z-10 flex w-full flex-col items-center gap-3">
          <motion.div
            className="mm-splash-title pl-title-card"
            initial={{ y: -14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            <h1 className="mm-heading font-rounded text-2xl font-black md:text-4xl">
              Magnet Match
            </h1>
            <p className="font-rounded text-kitchen mx-auto w-fit text-xs font-black md:text-sm">
              🍲 Alphabet Soup Kitchen
            </p>
            <p className="mm-splash-sub font-rounded mx-auto mt-0.5 text-xs font-bold md:text-sm">
              Drag letter magnets into the chef&apos;s alphabet soup
            </p>
          </motion.div>

          {/* chef standing beside the white station card, on the counter */}
          <motion.div
            className="mm-splash-station flex w-full max-w-2xl items-end justify-center gap-[2vw]"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 180, damping: 16 }}
          >
            <motion.div
              className="mm-chef-splash shrink-0"
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              aria-hidden="true"
            >
              <ChefArt />
            </motion.div>

            {/* the station card previews the game itself */}
            <div className="mm-station shadow-card flex flex-col items-center gap-2 rounded-[2rem] bg-white/95 px-6 py-4">
              <div className="mm-pot-splash">
                <SoupPot />
              </div>
              <div className="flex gap-2" aria-hidden="true">
                {["a", "b", "c"].map((l, i) => (
                  <PuzzleMagnet
                    key={l}
                    letter={l}
                    colorIndex={i}
                    size="calc(var(--mm-slot, 46px) * 0.8)"
                  />
                ))}
              </div>
            </div>
          </motion.div>

          {/* Which letters: big ABC (names) or small abc (sounds). */}
          {/* One lesson is one case: the switch is not offered. */}
          {!inLesson && (
            <div className="mm-case" role="radiogroup" aria-label="Letter case">
              {(
                [
                  ["upper", "ABC", "Uppercase letters"],
                  ["lower", "abc", "Lowercase letters"],
                ] as [LetterCase, string, string][]
              ).map(([c, label, name]) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={letterCase === c}
                  aria-label={name}
                  className={`mm-case-btn font-rounded ${letterCase === c ? "mm-case-btn--on" : ""}`}
                  onClick={() => {
                    playClickSound();
                    setLetterCase(c);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          <motion.div
            className="mm-splash-start"
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.25 }}
          >
            <StartOptions
              hasProgress={hasProgress}
              onContinue={onStart}
              continueLabel={hasProgress ? `Continue · ${nextLetters}` : "Continue"}
              onStartFromA={onStartFromA}
              startLabel={`Start from ${caseLetter("a", letterCase)}`}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
