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
import { useHuntStore, type HuntScreen } from "@games/ocean-hunt/store/huntStore";
import { HuntSplash, HuntCaseSelect, HuntStart } from "@games/ocean-hunt/components/HuntScreens";
import { HuntLevel } from "@games/ocean-hunt/components/HuntLevel";
import { HuntComplete } from "@games/ocean-hunt/components/HuntComplete";

/** Screens cross-fade (no mode="wait"), so a leaving screen must not take taps. */

/** Coarse history bucket: splash, case choice and the doorway are all
 *  browsing ("menu"); rounds and the finale are "play" — the same grain as
 *  every game in the portal. */
function toBucket(screen: HuntScreen, inLesson: boolean): "menu" | "play" {
  // In a lesson the doorway is part of the lesson; splash + the size choice
  // (that size only) are its home.
  if (inLesson) return screen === "splash" || screen === "case" ? "menu" : "play";
  return screen === "level" || screen === "complete" ? "play" : "menu";
}

export function OceanHuntGame() {
  const router = useRouter();
  const { screen, currentLetter, letterCase, setScreen } = useHuntStore();
  const setCase = useHuntStore((s) => s.setCase);
  /** Opened as ONE LESSON (Big or Small letters): splash → the size choice
   *  showing only that size (its Play → How to Play card) → its doorway. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey === "upper" || lessonKey === "lower" ? lessonKey : undefined;
  /** A lesson's painted start menu stands in for the splash and the size choice. */
  const menu = usePlaceMenu();
  const { gate } = useHowToPlay();

  const handlePop = useCallback(
    (bucket: string) => {
      // Back out of a round lands on the doorway, not the splash — the
      // screen the child actually came from (the workflow gap the dino
      // audit flagged, closed here from the start).
      if (bucket === "menu") setScreen(lesson ? "case" : "start");
      // Restore the round when history says "play" (reload, forward-nav,
      // re-entry with a stale ?step=play URL) — ignoring it left the game on
      // a menu screen while the URL claimed play, so the next Back press
      // appeared to do nothing (the space-letters routing bug, fixed
      // portal-wide).
      else if (bucket === "play") setScreen(useHuntStore.getState().run ? "level" : "start");
    },
    [setScreen, lesson]
  );

  useGameSession({
    screen,
    step: toBucket(screen, !!lesson),
    onHistoryPop: handlePop,
    onEnter: () => {
      if (lesson) setCase(lesson);
      setScreen("splash");
    },
  });

  return (
    <GameStage>
      <AnimatePresence>
        {screen === "splash" && !menu && (
          <motion.div key="splash" className="absolute inset-0" {...SCREEN_TRANSITION}>
            <HuntSplash onExitPortal={() => router.replace(PORTAL_ROUTE)} />
          </motion.div>
        )}
        {screen === "case" && !menu && (
          <motion.div key="case" className="absolute inset-0" {...SCREEN_TRANSITION}>
            <HuntCaseSelect onExitPortal={() => router.replace(PORTAL_ROUTE)} />
          </motion.div>
        )}
        {screen === "start" && (
          <motion.div
            key={`start-${letterCase}`}
            className="absolute inset-0"
            {...SCREEN_TRANSITION}
          >
            <HuntStart />
          </motion.div>
        )}
        {screen === "level" && (
          // Keyed by letter AND case — every round mounts fresh, the portal's
          // remount-per-round pattern, so no drag or hint state can leak.
          <motion.div
            key={`level-${currentLetter}-${letterCase}`}
            className="absolute inset-0"
            {...SCREEN_TRANSITION}
          >
            <HuntLevel />
          </motion.div>
        )}
        {screen === "complete" && (
          <motion.div key="complete" className="absolute inset-0" {...SCREEN_TRANSITION}>
            <HuntComplete />
          </motion.div>
        )}
      </AnimatePresence>
      {lesson && (
        <PlaceMenuLayer
          show={screen === "splash" || screen === "case"}
          say={TAP_PLAY}
          onPlay={() =>
            gate(() => {
              setCase(lesson);
              setScreen("start");
            })
          }
          onExit={() => router.replace(PORTAL_ROUTE)}
        />
      )}
    </GameStage>
  );
}
