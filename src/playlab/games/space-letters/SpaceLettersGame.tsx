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
import { useSpaceStore, type SpaceScreen } from "@games/space-letters/store/spaceStore";
import {
  SpaceSplash,
  SpaceModeSelect,
  SpaceGrid,
} from "@games/space-letters/components/SpaceScreens";
import { SpaceLevel } from "@games/space-letters/components/SpaceLevel";
import { SpaceComplete } from "@games/space-letters/components/SpaceComplete";

/** Screens cross-fade (no mode="wait"), so a leaving screen must not take taps. */

/** Coarse history bucket: gameplay (level -> complete) is one step;
 *  splash/mode/grid collapse into "menu" so browsing never spams history —
 *  the same grain every other game uses. */
function toBucket(screen: SpaceScreen, inLesson: boolean): "menu" | "play" {
  // In a lesson the letter board IS the lesson's part, so it sits with
  // gameplay; splash + the size choice are its home.
  if (inLesson) return screen === "splash" || screen === "mode" ? "menu" : "play";
  return screen === "level" || screen === "complete" ? "play" : "menu";
}

export function SpaceLettersGame() {
  const router = useRouter();
  const { screen, currentLetter, letterCase, setScreen } = useSpaceStore();
  const setCase = useSpaceStore((s) => s.setCase);
  /** Opened as ONE LESSON (Big or Small letters): splash → the size choice
   *  showing only that size (its Play → How to Play card) → that board. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey === "upper" || lessonKey === "lower" ? lessonKey : undefined;
  /** A lesson's painted start menu stands in for the splash and the size choice. */
  const menu = usePlaceMenu();
  const { gate } = useHowToPlay();

  const handlePop = useCallback(
    (bucket: string) => {
      // land on the grid for menu pops; restore the round when history says
      // "play" (reload, forward-nav, back-from-portal) — ignoring it left
      // the game on the splash with a ?step=play URL, so the next Back
      // press appeared to do nothing.
      if (bucket === "menu") setScreen(lesson ? "mode" : "grid");
      else if (bucket === "play") setScreen(useSpaceStore.getState().run ? "level" : "grid");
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
      {/* `tot-wood`: the toddler series' painted look (white boards and cards) */}
      <div className="spl-game tot-wood">
        <AnimatePresence>
          {screen === "splash" && !menu && (
            <motion.div key="splash" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <SpaceSplash onExitPortal={() => router.replace(PORTAL_ROUTE)} />
            </motion.div>
          )}
          {screen === "mode" && !menu && (
            <motion.div key="mode" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <SpaceModeSelect onExitPortal={() => router.replace(PORTAL_ROUTE)} />
            </motion.div>
          )}
          {screen === "grid" && (
            <motion.div
              key={`grid-${letterCase}`}
              className="absolute inset-0"
              {...SCREEN_TRANSITION}
            >
              <SpaceGrid />
            </motion.div>
          )}
          {screen === "level" && (
            // Keyed by letter AND case — each round mounts fresh, the same
            // remount-per-round pattern as dino-dig's StonesLevel.
            <motion.div
              key={`level-${currentLetter}-${letterCase}`}
              className="absolute inset-0"
              {...SCREEN_TRANSITION}
            >
              <SpaceLevel />
            </motion.div>
          )}
          {screen === "complete" && (
            <motion.div key="complete" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <SpaceComplete />
            </motion.div>
          )}
        </AnimatePresence>
        {lesson && (
          <PlaceMenuLayer
            show={screen === "splash" || screen === "mode"}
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
