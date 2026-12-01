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
import { useDinoStore, stonesRoundFor, type DinoScreen } from "@games/dino-dig/store/dinoStore";
import { TOTAL_CROSSINGS } from "@games/dino-dig/constants/rounds";
import { DinoSplash } from "@games/dino-dig/components/DinoSplash";
import { StonesStart } from "@games/dino-dig/components/StonesStart";
import { DinoCaseSelect } from "@games/dino-dig/components/DinoCaseSelect";
import { FeedLevel } from "@games/dino-dig/components/FeedLevel";
import { StonesLevel } from "@games/dino-dig/components/StonesLevel";
import { DinoComplete } from "@games/dino-dig/components/DinoComplete";

/** Screens cross-fade (no mode="wait"), so a leaving screen must not take taps. */
const SCREEN = {
  ...PAGE_TRANSITION,
  exit: { ...PAGE_TRANSITION.exit, pointerEvents: "none" as const },
};

/** Coarse history bucket: the mode-picking splash and River Crossing's start
 *  screen are both "menu" (browsing, not playing); the modes and the finale
 *  collapse into "play" — the same grain as every other game. */
function toBucket(screen: DinoScreen, inLesson: boolean): "menu" | "play" {
  // In a lesson the splash alone is the menu: the case choice and River
  // Crossing's doorway are part of the lesson, so Back from them goes home.
  if (inLesson) return screen === "splash" ? "menu" : "play";
  return screen === "splash" || screen === "case-select" || screen === "stones-start"
    ? "menu"
    : "play";
}

export function AlphabetDinoDigGame() {
  const router = useRouter();
  const { gate } = useHowToPlay();
  const store = useDinoStore();
  const {
    screen,
    mode,
    letterCase,
    feedLetters,
    feedRun,
    setScreen,
    startMode,
    completeFeed,
    crossingDone,
    playAgain,
  } = store;
  /** Opened as ONE LESSON (Feed the Dinos or River Crossing): the splash
   *  offers only that mode; its Play → How to Play card → the lesson's
   *  big-or-small choice, and Back from the lesson returns to the splash. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey === "feed" || lessonKey === "stones" ? lessonKey : undefined;
  /** The chosen case's crossing progress — drives the guard and the remount key. */
  const stonesRound = stonesRoundFor(store, letterCase);

  // Back from gameplay retreats to the mode picker rather than exiting.
  const handlePop = useCallback(
    (bucket: string) => {
      if (bucket === "menu") setScreen("splash");
      // A popped "play" can't safely rebuild a half-configured round (play
      // needs a mode picked first), so it lands on the mode's own doorway —
      // Back is never stuck, and the next press pops "menu" normally.
      // A lesson lands on its own mode's case choice.
      else if (bucket === "play") {
        if (lesson) startMode(lesson);
        else setScreen(useDinoStore.getState().mode === "stones" ? "stones-start" : "splash");
      }
    },
    [setScreen, startMode, lesson]
  );

  useGameSession({
    screen,
    step: toBucket(screen, !!lesson),
    onHistoryPop: handlePop,
    // always enter through the picker — a lesson too (it shows only its mode)
    onEnter: () => setScreen("splash"),
  });

  return (
    <GameStage>
      <AnimatePresence>
        {screen === "splash" && (
          <motion.div key="splash" className="absolute inset-0" {...SCREEN}>
            <DinoSplash
              only={lesson}
              onPick={(m) => gate(() => startMode(m), m)}
              onExitPortal={() => router.push(PORTAL_ROUTE)}
            />
          </motion.div>
        )}
        {screen === "case-select" && (
          <motion.div key="case-select" className="absolute inset-0" {...SCREEN}>
            <DinoCaseSelect />
          </motion.div>
        )}
        {screen === "stones-start" && (
          <motion.div key="stones-start" className="absolute inset-0" {...SCREEN}>
            <StonesStart />
          </motion.div>
        )}
        {screen === "play" && mode === "feed" && (
          <motion.div key={`feed-${feedRun}`} className="absolute inset-0" {...SCREEN}>
            {/* remounts fresh from the picker or Play Again — a new shuffled
                menu every session, no manual reset logic */}
            <FeedLevel letterCase={letterCase} run={feedRun} onComplete={completeFeed} />
          </motion.div>
        )}
        {screen === "play" && mode === "stones" && stonesRound < TOTAL_CROSSINGS && (
          <motion.div
            key={`stones-${letterCase}-${stonesRound}`}
            className="absolute inset-0"
            {...SCREEN}
          >
            {/* keyed by crossing — each crossing remounts clean: fresh stones,
                zero drag carry-over */}
            <StonesLevel
              crossing={stonesRound}
              letterCase={letterCase}
              onCrossingDone={crossingDone}
            />
          </motion.div>
        )}
        {screen === "complete" && (
          <motion.div key="complete" className="absolute inset-0" {...SCREEN}>
            <DinoComplete
              mode={mode}
              letterCase={letterCase}
              feedLetters={feedLetters}
              onPlayAgain={playAgain}
              onExitPortal={() => router.push(PORTAL_ROUTE)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </GameStage>
  );
}
