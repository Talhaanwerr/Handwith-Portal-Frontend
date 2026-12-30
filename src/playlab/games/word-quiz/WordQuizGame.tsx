"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { PlaceMenuLayer, TAP_PLAY, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { useGameSession } from "@shared/hooks/useGameSession";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { playClickSound } from "@shared/audio/sfx";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { useQuizStore, type QuizScreen } from "@games/word-quiz/store/quizStore";
import { TOTAL_QUESTIONS, scoreOf } from "@games/word-quiz/constants/questions";
import { QuestionScreen } from "@games/word-quiz/components/QuestionScreen";
import { EndScreen, SplashScreen } from "@games/word-quiz/components/QuizScreens";

/** Screens cross-fade (no `mode="wait"`); the leaving one takes no taps. */

/** Coarse history buckets, so Back walks the game the way a child walked in. */
function toBucket(screen: QuizScreen): "menu" | "play" {
  return screen === "splash" ? "menu" : "play";
}

/**
 * SNOW WORDS — ten pictures on the ice, three words each, read one and tap it.
 *
 * The reference activity's shape, with its two-step answer dropped: tapping a
 * word IS the answer, because a Check button is a second puzzle stacked on the
 * reading one. What is kept is the part that matters — nothing is marked right
 * or wrong for good during play, and the run ends straight on the report,
 * with stars for the words that were right at the first pick.
 *
 * The world is the toddler series' painted camp (and its `tot-wood` look) and
 * the voice is the portal's recorded word clips, so this game draws almost
 * nothing and records nothing.
 */
export function WordQuizGame() {
  const router = useRouter();
  const { gate } = useHowToPlay();
  /** A lesson's painted start menu stands in for the title screen. */
  const menu = usePlaceMenu();
  const { screen, index, answers, best, setScreen, start, answer, bank } = useQuizStore();

  const score = scoreOf(answers);

  const handlePop = useCallback(
    (bucket: string) => {
      if (bucket === "menu") setScreen("splash");
      else setScreen(index >= TOTAL_QUESTIONS ? "done" : "play");
    },
    [setScreen, index]
  );

  useGameSession({
    screen,
    step: toBucket(screen),
    onHistoryPop: handlePop,
    onEnter: () => setScreen("splash"),
    silentScreen: "splash",
  });

  // the run is over: keep the score if it is the best one yet
  useEffect(() => {
    if (screen === "done") bank(score);
  }, [screen, score, bank]);

  const exitPortal = useCallback(() => {
    playClickSound();
    router.replace(PORTAL_ROUTE);
  }, [router]);

  return (
    <GameStage>
      <div className="wq-root tot-wood">
        <AnimatePresence>
          {screen === "splash" && !menu && (
            <motion.div key="splash" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <SplashScreen best={best} onStart={() => gate(start)} onExitPortal={exitPortal} />
            </motion.div>
          )}

          {screen === "play" && index < TOTAL_QUESTIONS && (
            <motion.div key="play" className="absolute inset-0" {...SCREEN_TRANSITION}>
              {/* one mounted screen for all ten questions: the reference swaps
                  the picture and the words, it does not rebuild the board */}
              <QuestionScreen
                index={index}
                onAnswer={answer}
                onBack={() => setScreen("splash")}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}

          {screen === "done" && (
            <motion.div key="done" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <EndScreen score={score} />
            </motion.div>
          )}
        </AnimatePresence>
        <PlaceMenuLayer
          show={screen === "splash"}
          say={TAP_PLAY}
          onPlay={() => gate(start)}
          onExit={() => router.replace(PORTAL_ROUTE)}
        />
      </div>
    </GameStage>
  );
}
