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
import { useJungleStore, type JungleScreen } from "@games/jungle-spy/store/jungleStore";
import { JungleSplash, JungleGrid } from "@games/jungle-spy/components/JungleScreens";
import { JungleLevel } from "@games/jungle-spy/components/JungleLevel";
import { JungleComplete } from "@games/jungle-spy/components/JungleComplete";

/** Screens cross-fade (no mode="wait"), so a leaving screen must not take taps. */

/** Coarse history bucket: gameplay is its own step; splash/grid collapse into
 *  "menu" so browsing letters never spams history. */
function toBucket(screen: JungleScreen, inLesson: boolean): "menu" | "play" {
  // In a lesson the letter board IS the lesson's part, so it sits with
  // gameplay and the splash alone is the menu (back from the board → home).
  if (inLesson) return screen === "splash" ? "menu" : "play";
  // the finale sits with gameplay: back from it returns to the letter board,
  // not out of the game
  return screen === "level" || screen === "complete" ? "play" : "menu";
}

export function JungleSpyGame() {
  const router = useRouter();
  const { screen, setScreen, setCase } = useJungleStore();
  /** Opened as ONE LESSON (ABC or abc): the splash offers only that case, and
   *  its Play (after the How to Play card) opens that case's board. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey === "upper" || lessonKey === "lower" ? lessonKey : undefined;
  /** A lesson's painted start menu stands in for the splash. */
  const menu = usePlaceMenu();
  const { gate } = useHowToPlay();

  // Back button: from "level" (play), returns to "grid" (letter/case select).
  const handlePop = useCallback(
    (bucket: string) => {
      if (bucket === "menu") setScreen(lesson ? "splash" : "grid");
      // Restore the round when history says "play" (reload, forward-nav,
      // re-entry with a stale ?step=play URL) — ignoring it left the game on
      // a menu screen while the URL claimed play, so the next Back press
      // appeared to do nothing (the space-letters routing bug, fixed
      // portal-wide).
      else if (bucket === "play") setScreen(useJungleStore.getState().run ? "level" : "grid");
    },
    [setScreen, lesson]
  );

  useGameSession({
    screen,
    step: toBucket(screen, !!lesson),
    onHistoryPop: handlePop,
    // Always land on the splash when entering the game fresh (a lesson too:
    // its splash's Play leads into the lesson's board)
    onEnter: () => {
      if (lesson) setCase(lesson);
      setScreen("splash");
    },
  });

  return (
    <GameStage>
      {/* `tot-wood`: the toddler series' painted look (white boards and cards) */}
      <div className="jsp-game tot-wood">
        <AnimatePresence>
          {screen === "splash" && !menu && (
            <motion.div key="splash" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <JungleSplash onExitPortal={() => router.replace(PORTAL_ROUTE)} />
            </motion.div>
          )}
          {screen === "grid" && (
            <motion.div key="grid" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <JungleGrid onExitPortal={() => router.replace(PORTAL_ROUTE)} />
            </motion.div>
          )}
          {screen === "level" && (
            <motion.div key="level" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <JungleLevel />
            </motion.div>
          )}
          {screen === "complete" && (
            <motion.div key="complete" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <JungleComplete />
            </motion.div>
          )}
        </AnimatePresence>
        {lesson && (
          <PlaceMenuLayer
            show={screen === "splash"}
            say={TAP_PLAY}
            onPlay={() =>
              gate(() => {
                setCase(lesson);
                setScreen("grid");
              })
            }
            onExit={() => router.replace(PORTAL_ROUTE)}
          />
        )}
      </div>
    </GameStage>
  );
}
