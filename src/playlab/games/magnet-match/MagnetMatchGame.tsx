"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { PlaceMenuLayer, TAP_PLAY, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { useGameSession } from "@shared/hooks/useGameSession";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { useMagnetStore, type MagnetScreen } from "@games/magnet-match/store/magnetStore";
import { TOTAL_GROUPS } from "@games/magnet-match/constants/letters";
import { MagnetSplash } from "@games/magnet-match/components/MagnetSplash";
import { MagnetLevel } from "@games/magnet-match/components/MagnetLevel";
import { GameEnd } from "@shared/components/game/GameEnd";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";

/** Screens cross-fade (no mode="wait"), so a leaving screen must not take taps. */

/** Coarse history bucket: splash is "menu"; the 9 auto-advancing groups and
 *  completion collapse into "play" (same grain as the other games). */
function toBucket(screen: MagnetScreen): "menu" | "play" {
  return screen === "splash" ? "menu" : "play";
}

export function MagnetMatchGame() {
  const router = useRouter();
  const { gate } = useHowToPlay();
  const { screen, groupIndex, setScreen, nextGroup, resetProgress, setLetterCase } =
    useMagnetStore();
  /** Opened as ONE LESSON: "upper" = letter names, "lower" = letter sounds.
   *  It opens on the splash (that case only); its Play → How to Play card →
   *  the lesson's run, and Back from play returns to the splash. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey === "upper" || lessonKey === "lower" ? lessonKey : undefined;
  /** A lesson's painted start menu stands in for the splash. */
  const menu = usePlaceMenu();

  const handlePop = useCallback(
    (bucket: string) => {
      if (bucket === "menu") setScreen("splash");
      // Restore the round when history says "play" (reload, forward-nav,
      // re-entry with a stale ?step=play URL) — ignoring it left the game on
      // a menu screen while the URL claimed play, so the next Back press
      // appeared to do nothing (the space-letters routing bug, fixed
      // portal-wide). A finished run lands on its finale: "play" with no
      // group left to show was a blank screen (browser Forward after the end).
      else if (bucket === "play")
        setScreen(useMagnetStore.getState().groupIndex >= TOTAL_GROUPS ? "complete" : "play");
    },
    [setScreen]
  );

  useGameSession({
    screen,
    step: toBucket(screen),
    onHistoryPop: handlePop,
    // always enter through the intro, like every game — a lesson too
    onEnter: () => {
      // each case keeps its own place in the alphabet: a lesson switches to
      // its case (Play starts it again from A only once it has been finished)
      if (lesson) setLetterCase(lesson);
      setScreen("splash");
    },
  });

  const handleStart = useCallback(() => {
    if (groupIndex >= TOTAL_GROUPS) resetProgress();
    setScreen("play");
  }, [groupIndex, resetProgress, setScreen]);

  const handleStartFromA = useCallback(() => {
    resetProgress();
    setScreen("play");
  }, [resetProgress, setScreen]);

  return (
    <GameStage>
      {/* `tot-wood`: the toddler series' painted look (white boards and cards) */}
      <div className="mm-game tot-wood">
        <AnimatePresence>
          {screen === "splash" && !menu && (
            <motion.div key="splash" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <MagnetSplash
                groupIndex={groupIndex}
                onStart={() => gate(handleStart)}
                onStartFromA={() => gate(handleStartFromA)}
                onExitPortal={() => router.replace(PORTAL_ROUTE)}
              />
            </motion.div>
          )}
          {screen === "play" && groupIndex < TOTAL_GROUPS && (
            <motion.div
              key={`play-${groupIndex}`}
              className="absolute inset-0"
              {...SCREEN_TRANSITION}
            >
              {/* keyed by group — each trio remounts fresh: clean local state,
                fresh shuffle, zero carry-over */}
              <MagnetLevel groupIndex={groupIndex} onGroupComplete={nextGroup} />
            </motion.div>
          )}
          {screen === "complete" && (
            // the whole alphabet is in the soup: the report comes up over the kitchen
            <motion.div key="complete" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <GameEnd world={<TotWorld scene="kitchen" />} cheerId="cheer-amazing" />
            </motion.div>
          )}
        </AnimatePresence>
        {lesson && (
          <PlaceMenuLayer
            show={screen === "splash"}
            say={TAP_PLAY}
            onPlay={() => gate(handleStart)}
            onExit={() => router.replace(PORTAL_ROUTE)}
          />
        )}
      </div>
    </GameStage>
  );
}
