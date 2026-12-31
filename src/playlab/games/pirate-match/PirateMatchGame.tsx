"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { PlaceMenuLayer, TAP_PLAY, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { useGameSession } from "@shared/hooks/useGameSession";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { useMatchStore, type MatchScreen } from "@games/pirate-match/store/matchStore";
import {
  MatchSplash,
  MatchCaseSelect,
  MatchDifficultySelect,
  MatchStart,
} from "@games/pirate-match/components/MatchScreens";
import { MatchLevel } from "@games/pirate-match/components/MatchLevel";
import { MatchComplete } from "@games/pirate-match/components/MatchComplete";

/** Screens cross-fade (no mode="wait"), so a leaving screen must not take taps. */

/** Coarse history bucket: splash, case choice and the doorway are browsing
 *  ("menu"); rounds and the finale are "play" — the portal's grain. */
function toBucket(screen: MatchScreen, inLesson: boolean): "menu" | "play" {
  // In a lesson the doorway is part of the lesson; splash + the size choice
  // (the lesson's Play) are its home.
  if (inLesson) return screen === "splash" || screen === "case" ? "menu" : "play";
  return screen === "level" || screen === "complete" ? "play" : "menu";
}

export function PirateMatchGame() {
  const router = useRouter();
  const { screen, currentLetter, letterCase, setScreen } = useMatchStore();
  const setDifficulty = useMatchStore((s) => s.setDifficulty);
  /** Opened as ONE LESSON (Easy or Hard): splash → the letter-size choice
   *  (its pick is the lesson's Play: How to Play card) → the doorway; the
   *  Easy/Hard question is not asked. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey === "easy" || lessonKey === "hard" ? lessonKey : undefined;
  /** A lesson's painted start menu stands in for the splash. Its Play shows the
   *  How to Play card and opens the letter-size choice, which then starts
   *  straight away. */
  const menu = usePlaceMenu();
  const { gate } = useHowToPlay();

  const handlePop = useCallback(
    (bucket: string) => {
      // Back out of a round lands on the doorway — the screen the child
      // actually came from (the workflow rule Ocean Hunt set).
      if (bucket === "menu") setScreen(lesson ? "case" : "start");
      // Restore the round when history says "play" (reload, forward-nav,
      // re-entry with a stale ?step=play URL) — ignoring it left the game on
      // a menu screen while the URL claimed play, so the next Back press
      // appeared to do nothing (the space-letters routing bug, fixed
      // portal-wide).
      else if (bucket === "play") setScreen(useMatchStore.getState().run ? "level" : "start");
    },
    [setScreen, lesson]
  );

  useGameSession({
    screen,
    step: toBucket(screen, !!lesson),
    onHistoryPop: handlePop,
    onEnter: () => {
      if (lesson) setDifficulty(lesson);
      setScreen("splash");
    },
  });

  return (
    <GameStage>
      <AnimatePresence>
        {screen === "splash" && !menu && (
          <motion.div key="splash" className="absolute inset-0" {...SCREEN_TRANSITION}>
            <MatchSplash onExitPortal={() => router.replace(PORTAL_ROUTE)} />
          </motion.div>
        )}
        {screen === "case" && (
          <motion.div key="case" className="absolute inset-0" {...SCREEN_TRANSITION}>
            <MatchCaseSelect onExitPortal={() => router.replace(PORTAL_ROUTE)} />
          </motion.div>
        )}
        {screen === "difficulty" && (
          <motion.div key="difficulty" className="absolute inset-0" {...SCREEN_TRANSITION}>
            <MatchDifficultySelect />
          </motion.div>
        )}
        {screen === "start" && (
          <motion.div
            key={`start-${letterCase}`}
            className="absolute inset-0"
            {...SCREEN_TRANSITION}
          >
            <MatchStart />
          </motion.div>
        )}
        {screen === "level" && (
          // Keyed by letter AND case — every round mounts fresh (the
          // portal's remount-per-round pattern), so no drag, hint or audio
          // state can leak between rounds.
          <motion.div
            key={`level-${currentLetter}-${letterCase}`}
            className="absolute inset-0"
            {...SCREEN_TRANSITION}
          >
            <MatchLevel />
          </motion.div>
        )}
        {screen === "complete" && (
          <motion.div key="complete" className="absolute inset-0" {...SCREEN_TRANSITION}>
            <MatchComplete />
          </motion.div>
        )}
      </AnimatePresence>
      {lesson && (
        <PlaceMenuLayer
          show={screen === "splash"}
          say={TAP_PLAY}
          onPlay={() => gate(() => setScreen("case"), lesson)}
          onExit={() => router.replace(PORTAL_ROUTE)}
        />
      )}
    </GameStage>
  );
}
