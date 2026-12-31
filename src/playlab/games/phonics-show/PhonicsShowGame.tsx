"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { PlaceMenuLayer, TAP_PLAY, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { useGameSession } from "@shared/hooks/useGameSession";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { playClickSound } from "@shared/audio/sfx";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { FirstPlayHand } from "@shared/hooks/useIdleHand";
import { useShowStore, type ShowScreen } from "@shared/kits/show/store/showStore";
import { QUESTIONS, TOTAL_QUESTIONS, answerOf, starsFor } from "@shared/art/phonics-show/questions";
import { QuestionScreen } from "@games/phonics-show/components/QuestionScreen";
import { ShowDone, ShowSplash } from "@shared/kits/show/components/ShowScreens";

/** The show's first three questions on the title screen; six pictures rain at the end. */
const SHOWCASE = QUESTIONS.slice(0, 3).map((q) => ({ word: q.word, letter: answerOf(q) }));
const RAIN = QUESTIONS.slice(0, 6).map((q) => q.word);

/** Screens cross-fade (no `mode="wait"`); the leaving one takes no taps. */

/** Coarse history buckets, so Back walks the game the way a child walked in. */
function toBucket(screen: ShowScreen): "menu" | "play" {
  return screen === "splash" ? "menu" : "play";
}

/**
 * PHONICS GAME SHOW — Level 2 Phonics. Fifteen pictures on a lit game-show
 * sign, three letters each: tap the sound the word starts with.
 *
 * The reference show's flow, in the portal's frame: its splash and "Let's
 * Go!" are this portal's title screen and the shared How to Play card; its
 * instructions modal IS that card. The run is Snow Words' (one mounted
 * question screen for all fifteen, wrong answers shown at once), the studio
 * is mixed from existing rooms, the host is Key Quest's teacher, and every
 * word, letter sound and line is an existing recording — nothing new to
 * record.
 */
export function PhonicsShowGame() {
  const router = useRouter();
  const { gate } = useHowToPlay();
  /** A lesson's painted start menu stands in for the title screen. */
  const menu = usePlaceMenu();
  const { screen, index, firstTry, best, setScreen, start, solved } = useShowStore();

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

  const exitPortal = useCallback(() => {
    playClickSound();
    router.replace(PORTAL_ROUTE);
  }, [router]);

  return (
    <GameStage>
      {/* `tot-wood`: the toddler series' painted look (white boards and cards) */}
      <div className="pgs-root tot-wood">
        <AnimatePresence>
          {screen === "splash" && !menu && (
            <motion.div key="splash" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <ShowSplash
                title="Phonics Game Show"
                level="Level 2 Phonics"
                showcase={SHOWCASE}
                best={best}
                total={TOTAL_QUESTIONS}
                onStart={() => gate(start)}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}

          {screen === "play" && index < TOTAL_QUESTIONS && (
            <motion.div key="play" className="absolute inset-0" {...SCREEN_TRANSITION}>
              {/* the run's first question shows the teaching hand by itself */}
              <FirstPlayHand on={index === 0}>
                <QuestionScreen
                  index={index}
                  onSolved={solved}
                  onBack={() => setScreen("splash")}
                  onExitPortal={exitPortal}
                />
              </FirstPlayHand>
            </motion.div>
          )}

          {screen === "done" && (
            <motion.div key="done" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <ShowDone rain={RAIN} stars={starsFor(firstTry)} />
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
