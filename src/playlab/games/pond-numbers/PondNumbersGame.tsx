"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { useGameSession } from "@shared/hooks/useGameSession";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { usePondNumbersStore, type PnScreen } from "@games/pond-numbers/store/pondNumbersStore";
import { ROUND_COUNT } from "@shared/art/pond-numbers/rounds";
import { PnHome } from "@games/pond-numbers/components/PnHome";
import { QuickLookRound } from "@games/pond-numbers/components/QuickLookRound";
import { OneMoreRound } from "@games/pond-numbers/components/OneMoreRound";
import { PnComplete } from "@games/pond-numbers/components/PnComplete";

/** GAME_DEV: no `mode="wait"` on the screen router; the leaving screen takes no taps. */

function toBucket(screen: PnScreen): "menu" | "play" {
  return screen === "home" ? "menu" : "play";
}

/**
 * POND NUMBERS — two early-number skills by a sunny pond, each one mechanic
 * repeated for six rounds and answered on the same number tiles:
 * Quick Look (see a dot pattern for a moment, say how many — subitising) and
 * One More (frogs on a log, one more hops on — counting on).
 */
export function PondNumbersGame() {
  const router = useRouter();
  const { screen, module, round, misses, setScreen, toHome, start, advance, miss, restart } =
    usePondNumbersStore();

  const exitPortal = useCallback(() => router.replace(PORTAL_ROUTE), [router]);
  /** Opened as ONE LESSON (Quick Look or One More): the pond's home shows
   *  only its card, which (after the How to Play card) starts it; every way
   *  back comes home to that title. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey === "quick" || lessonKey === "more" ? lessonKey : undefined;

  const handlePop = useCallback(
    (bucket: string) => {
      // a lesson's play is always its own module
      if (bucket === "play" && lesson && module !== lesson) start(lesson);
      else if (bucket === "play" && module) setScreen(round >= ROUND_COUNT ? "complete" : "play");
      else setScreen("home");
    },
    [setScreen, start, module, round, lesson]
  );

  useGameSession({
    screen,
    step: toBucket(screen),
    onHistoryPop: handlePop,
    // a lesson opens on the home too
    onEnter: toHome,
    silentScreen: "home",
  });

  const roundProps = {
    round,
    onDone: advance,
    onMiss: miss,
    onHome: toHome,
    onExitPortal: exitPortal,
  };

  return (
    <GameStage>
      {/* `tot-wood`: the toddler series' painted look */}
      <div className="pn-root tot-wood">
        <AnimatePresence>
          {screen === "home" && (
            <motion.div key="home" className="pn-layer" {...SCREEN_TRANSITION}>
              <PnHome only={lesson} onPick={start} onExitPortal={exitPortal} />
            </motion.div>
          )}
          {screen === "play" && module === "quick" && (
            <motion.div key={`quick-${round}`} className="pn-layer" {...SCREEN_TRANSITION}>
              <QuickLookRound {...roundProps} />
            </motion.div>
          )}
          {screen === "play" && module === "more" && (
            <motion.div key={`more-${round}`} className="pn-layer" {...SCREEN_TRANSITION}>
              <OneMoreRound {...roundProps} />
            </motion.div>
          )}
          {screen === "complete" && module && (
            <motion.div key="complete" className="pn-layer" {...SCREEN_TRANSITION}>
              <PnComplete
                module={module}
                misses={misses}
                onPlayAgain={restart}
                onOther={lesson ? undefined : () => start(module === "quick" ? "more" : "quick")}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GameStage>
  );
}
