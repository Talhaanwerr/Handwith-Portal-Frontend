"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { useGameSession } from "@shared/hooks/useGameSession";
import { PAGE_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { useSharkStore, type SharkScreen } from "@games/feed-the-shark/store/sharkStore";
import { TOTAL_ROUNDS } from "@games/feed-the-shark/constants/letters";
import { SharkSplash } from "@games/feed-the-shark/components/SharkSplash";
import { SharkLevel } from "@games/feed-the-shark/components/SharkLevel";
import { SharkComplete } from "@games/feed-the-shark/components/SharkComplete";

/** Screens cross-fade (no mode="wait"), so a leaving screen must not take taps. */
const SCREEN = {
  ...PAGE_TRANSITION,
  exit: { ...PAGE_TRANSITION.exit, pointerEvents: "none" as const },
};

/** Coarse history bucket: splash is "menu", gameplay + completion collapse
 *  into "play" (13 auto-advancing rounds must not stack 13 history entries —
 *  the same grain as the other games). */
function toBucket(screen: SharkScreen): "menu" | "play" {
  return screen === "splash" ? "menu" : "play";
}

export function FeedTheSharkGame() {
  const router = useRouter();
  const { screen, roundIndex, mode, setScreen, nextRound, resetProgress } = useSharkStore();
  const { gate } = useHowToPlay();
  const setMode = useSharkStore((s) => s.setMode);
  /** Opened as ONE LESSON (One by One, or Both): it opens on the splash
   *  (that mode only); its Play → How to Play card → the lesson's rounds, and
   *  Back from play returns to the splash. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey === "one" || lessonKey === "both" ? lessonKey : undefined;

  // Back button: from gameplay, retreat to the splash instead of exiting
  // straight to the portal.
  const handlePop = useCallback(
    (bucket: string) => {
      if (bucket === "menu") setScreen("splash");
      // Restore the round when history says "play" (reload, forward-nav,
      // re-entry with a stale ?step=play URL) — ignoring it left the game on
      // a menu screen while the URL claimed play, so the next Back press
      // appeared to do nothing (the space-letters routing bug, fixed
      // portal-wide). A finished run lands on its finale: "play" with no
      // round left to show was a blank screen (browser Forward after the end).
      else if (bucket === "play")
        setScreen(useSharkStore.getState().roundIndex >= TOTAL_ROUNDS ? "complete" : "play");
    },
    [setScreen]
  );

  useGameSession({
    screen,
    step: toBucket(screen),
    onHistoryPop: handlePop,
    // always enter through the intro, like every game — a lesson too
    onEnter: () => {
      // each mode keeps its own place in the rounds: a lesson switches to its
      // mode (Start begins it again from A–B only once it has been finished)
      if (lesson) setMode(lesson);
      setScreen("splash");
    },
  });

  const hasProgress = roundIndex > 0 && roundIndex < TOTAL_ROUNDS;

  const handleStart = useCallback(() => {
    // A finished (or somehow out-of-range) session starts fresh from A–B
    if (roundIndex >= TOTAL_ROUNDS) resetProgress();
    setScreen("play");
  }, [roundIndex, resetProgress, setScreen]);

  const handlePlayAgain = useCallback(() => {
    resetProgress();
    setScreen("play");
  }, [resetProgress, setScreen]);

  return (
    <GameStage>
      <AnimatePresence>
        {screen === "splash" && (
          <motion.div key="splash" className="absolute inset-0" {...SCREEN}>
            <SharkSplash
              onStart={() => gate(handleStart, mode)}
              onExitPortal={() => router.push(PORTAL_ROUTE)}
              hasProgress={hasProgress}
            />
          </motion.div>
        )}
        {screen === "play" && roundIndex < TOTAL_ROUNDS && (
          <motion.div key={`play-${roundIndex}`} className="absolute inset-0" {...SCREEN}>
            {/* keyed by round — each pair remounts fresh: clean local state,
                fresh shark shuffle, zero carry-over, no manual reset logic */}
            <SharkLevel roundIndex={roundIndex} onRoundComplete={nextRound} />
          </motion.div>
        )}
        {screen === "complete" && (
          <motion.div key="complete" className="absolute inset-0" {...SCREEN}>
            <SharkComplete
              onPlayAgain={handlePlayAgain}
              onExitPortal={() => router.push(PORTAL_ROUTE)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </GameStage>
  );
}
