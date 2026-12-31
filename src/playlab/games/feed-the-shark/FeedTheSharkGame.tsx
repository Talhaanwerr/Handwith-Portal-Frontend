"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { PlaceMenuLayer, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { useGameSession } from "@shared/hooks/useGameSession";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { preloadClips } from "@shared/audio/voice";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { useSharkStore, type SharkScreen } from "@games/feed-the-shark/store/sharkStore";
import { TOTAL_ROUNDS } from "@games/feed-the-shark/constants/letters";
import { SharkSplash } from "@games/feed-the-shark/components/SharkSplash";
import { SharkLevel } from "@games/feed-the-shark/components/SharkLevel";
import { GameEnd } from "@shared/components/game/GameEnd";
import { OceanBackdrop, BubbleStream } from "@shared/worlds/OceanBackdrop";

/** Screens cross-fade (no mode="wait"), so a leaving screen must not take taps. */

/** Said on the painted start menu: "Letters A to Z. Feed the shark!" */
const WELCOME: readonly string[] = ["shark-intro"];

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
  /** A lesson's painted start menu stands in for the splash. */
  const menu = usePlaceMenu();
  useEffect(() => {
    if (menu) preloadClips(["shark-instruction"]);
  }, [menu]);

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

  return (
    <GameStage>
      <AnimatePresence>
        {screen === "splash" && !menu && (
          <motion.div key="splash" className="absolute inset-0" {...SCREEN_TRANSITION}>
            <SharkSplash
              onStart={() => gate(handleStart, mode)}
              onExitPortal={() => router.replace(PORTAL_ROUTE)}
              hasProgress={hasProgress}
            />
          </motion.div>
        )}
        {screen === "play" && roundIndex < TOTAL_ROUNDS && (
          <motion.div
            key={`play-${roundIndex}`}
            className="absolute inset-0"
            {...SCREEN_TRANSITION}
          >
            {/* keyed by round — each pair remounts fresh: clean local state,
                fresh shark shuffle, zero carry-over, no manual reset logic */}
            <SharkLevel roundIndex={roundIndex} onRoundComplete={nextRound} />
          </motion.div>
        )}
        {screen === "complete" && (
          // all 26 letters are fed: the report comes up over the sea
          <motion.div key="complete" className="fs-bg absolute inset-0" {...SCREEN_TRANSITION}>
            <GameEnd
              world={
                <>
                  <OceanBackdrop />
                  <BubbleStream />
                </>
              }
              cheerId="cheer-amazing"
            />
          </motion.div>
        )}
      </AnimatePresence>
      {lesson && (
        <PlaceMenuLayer
          show={screen === "splash"}
          say={WELCOME}
          onPlay={() => gate(handleStart, lesson)}
          onExit={() => router.replace(PORTAL_ROUTE)}
        />
      )}
    </GameStage>
  );
}
