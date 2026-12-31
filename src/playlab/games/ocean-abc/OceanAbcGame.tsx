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
import { useOceanStore, type OceanScreen } from "@games/ocean-abc/store/oceanStore";
import {
  OceanSplash,
  OceanModeSelect,
  OceanModules,
  OceanPopModeSelect,
  OceanGrid,
} from "@games/ocean-abc/components/OceanScreens";
import { OceanLevel } from "@games/ocean-abc/components/OceanLevel";
import { OceanComplete } from "@games/ocean-abc/components/OceanComplete";

/** Screens cross-fade (no mode="wait"), so a leaving screen must not take taps. */

/**
 * The history step for a screen.
 *
 * The three stages of a letter all collapse into "play", so playing never
 * spams history. The MENU SCREENS DO NOT COLLAPSE: this game has three of
 * them (activity → letter size → letter), and while they shared a single
 * "menu" step the pop handler had to guess which one to restore. It guessed
 * "grid", so any menu-level pop — a reload, a forward/back sync — dropped the
 * player onto the alphabet from wherever they actually were, and backing out
 * of that walked grid → mode → modules: the module ⇄ alphabet loop.
 *
 * One step per menu screen means back walks them one at a time and the pop
 * handler restores exactly the screen the step names, with nothing to guess.
 */
function toStep(screen: OceanScreen): string {
  return screen === "level" || screen === "complete" ? "play" : screen;
}

export function OceanAbcGame() {
  const router = useRouter();
  const { screen, currentLetter, letterCase, setScreen } = useOceanStore();
  /** Opened as ONE LESSON: Bubble Pop, ended after 5 pops or unlimited. It
   *  opens on the splash like the whole game; the activity list then shows
   *  only Pop (its Play → How to Play card) and the round-end choice is
   *  skipped — the other activities are never shown. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey === "five" || lessonKey === "unlimited" ? lessonKey : undefined;
  /** A lesson's painted start menu stands in for the splash and the activity list. */
  const menu = usePlaceMenu();
  const { gate } = useHowToPlay();
  const setModule = useOceanStore((s) => s.setModule);

  const handlePop = useCallback(
    (step: string) => {
      // Restore the round when history says "play" (reload, forward-nav,
      // re-entry with a stale ?step=play URL) — ignoring it left the game on
      // a menu screen while the URL claimed play, so the next Back press
      // appeared to do nothing (the space-letters routing bug, fixed
      // portal-wide). Without a run there is no round to go back to, so the
      // letter grid is the honest destination.
      if (step === "play") {
        setScreen(useOceanStore.getState().run ? "level" : "grid");
        return;
      }
      // Every other step names its screen outright.
      if (step === "splash" || step === "modules" || step === "mode" || step === "grid") {
        setScreen(step);
      }
    },
    [setScreen]
  );

  useGameSession({
    screen,
    step: toStep(screen),
    onHistoryPop: handlePop,
    onEnter: () => {
      if (lesson) {
        const st = useOceanStore.getState();
        st.setModule("pop");
        st.setPopMode(lesson);
      }
      setScreen("splash");
    },
  });

  return (
    <GameStage>
      <AnimatePresence>
        {screen === "splash" && !menu && (
          <motion.div key="splash" className="absolute inset-0" {...SCREEN_TRANSITION}>
            <OceanSplash onExitPortal={() => router.replace(PORTAL_ROUTE)} />
          </motion.div>
        )}
        {screen === "mode" && (
          <motion.div key="mode" className="absolute inset-0" {...SCREEN_TRANSITION}>
            <OceanModeSelect />
          </motion.div>
        )}
        {screen === "popMode" && (
          <motion.div key="popMode" className="absolute inset-0" {...SCREEN_TRANSITION}>
            <OceanPopModeSelect />
          </motion.div>
        )}
        {screen === "modules" && !menu && (
          <motion.div key="modules" className="absolute inset-0" {...SCREEN_TRANSITION}>
            <OceanModules onExitPortal={() => router.replace(PORTAL_ROUTE)} />
          </motion.div>
        )}
        {screen === "grid" && (
          <motion.div
            key={`grid-${letterCase}`}
            className="absolute inset-0"
            {...SCREEN_TRANSITION}
          >
            <OceanGrid />
          </motion.div>
        )}
        {screen === "level" && (
          // Keyed by letter AND case — each letter mounts fresh, the same
          // remount-per-round pattern as dino-dig's StonesLevel.
          <motion.div
            key={`level-${currentLetter}-${letterCase}`}
            className="absolute inset-0"
            {...SCREEN_TRANSITION}
          >
            <OceanLevel />
          </motion.div>
        )}
        {screen === "complete" && (
          <motion.div key="complete" className="absolute inset-0" {...SCREEN_TRANSITION}>
            <OceanComplete />
          </motion.div>
        )}
      </AnimatePresence>
      {lesson && (
        <PlaceMenuLayer
          show={screen === "splash" || screen === "modules"}
          say={TAP_PLAY}
          onPlay={() =>
            gate(() => {
              setModule("pop");
              setScreen("mode");
            }, "pop")
          }
          onExit={() => router.replace(PORTAL_ROUTE)}
        />
      )}
    </GameStage>
  );
}
