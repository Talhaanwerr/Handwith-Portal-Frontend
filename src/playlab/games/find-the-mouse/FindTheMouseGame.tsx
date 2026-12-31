"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { PlaceMenuLayer, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { useGameSession } from "@shared/hooks/useGameSession";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { playClip } from "@shared/audio/voice";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import {
  useFindTheMouseStore,
  type FtmScreen,
} from "@games/find-the-mouse/store/findTheMouseStore";
import { ROUND_COUNT } from "@games/find-the-mouse/constants/scene";
import { FtmSplash, LESSON_LINES, MODE_CLIPS } from "@games/find-the-mouse/components/FtmSplash";
import { FtmPeekRound } from "@games/find-the-mouse/components/FtmPeekRound";
import { FtmCountRound } from "@games/find-the-mouse/components/FtmCountRound";
import { FtmComplete } from "@games/find-the-mouse/components/FtmComplete";

/**
 * GAME_DEV's "Be wary of": never `<AnimatePresence mode="wait">` on the screen
 * router. Screens cross-fade and the leaving one takes no taps.
 */

/** The title screen is "menu"; rounds and the finish are "play". */
function toBucket(screen: FtmScreen): "menu" | "play" {
  return screen === "picker" ? "menu" : "play";
}

/**
 * WHERE IS THE MOUSE? — a kitchen, a big block of cheese full of mouse-holes,
 * and two ways to play: Peek-a-Mouse (remember which hole the mouse peeked
 * from) and Count the Mice (count the mice poking out, then tap the number).
 */
export function FindTheMouseGame() {
  const router = useRouter();
  const { screen, mode, round, misses, setScreen, toPicker, startMode, advance, miss } =
    useFindTheMouseStore();

  const exitPortal = useCallback(() => router.replace(PORTAL_ROUTE), [router]);
  /** Opened as ONE LESSON (Peek-a-Mouse or Count the Mice): the title shows
   *  only its card, which (after the How to Play card) starts it; every way
   *  back comes home to that title. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey === "peek" || lessonKey === "count" ? lessonKey : undefined;
  /** A lesson's painted start menu stands in for this game's own title screen. */
  const menu = usePlaceMenu();
  const { gate } = useHowToPlay();

  const handlePop = useCallback(
    (bucket: string) => {
      // a lesson's play is always its own mode
      if (bucket === "play" && lesson && mode !== lesson) startMode(lesson);
      else if (bucket === "play" && mode) setScreen(round >= ROUND_COUNT ? "complete" : "play");
      else setScreen("picker");
    },
    [setScreen, startMode, mode, round, lesson]
  );

  useGameSession({
    screen,
    step: toBucket(screen),
    onHistoryPop: handlePop,
    // a lesson opens on the title too
    onEnter: toPicker,
    silentScreen: "picker",
  });

  return (
    <GameStage>
      {/* `tot-wood`: the toddler series' painted look */}
      <div className="ftm-root tot-wood">
        <AnimatePresence>
          {screen === "picker" && !menu && (
            <motion.div key="picker" className="ftm-layer" {...SCREEN_TRANSITION}>
              <FtmSplash only={lesson} onPick={startMode} onExitPortal={exitPortal} />
            </motion.div>
          )}

          {screen === "play" && mode === "peek" && (
            <motion.div key={`peek-${round}`} className="ftm-layer" {...SCREEN_TRANSITION}>
              <FtmPeekRound
                round={round}
                onFound={advance}
                onMiss={miss}
                onHome={toPicker}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}

          {screen === "play" && mode === "count" && (
            <motion.div key={`count-${round}`} className="ftm-layer" {...SCREEN_TRANSITION}>
              <FtmCountRound
                round={round}
                onFound={advance}
                onMiss={miss}
                onHome={toPicker}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}

          {screen === "complete" && mode && (
            <motion.div key="complete" className="ftm-layer" {...SCREEN_TRANSITION}>
              <FtmComplete mode={mode} misses={misses} />
            </motion.div>
          )}
        </AnimatePresence>
        {lesson && (
          <PlaceMenuLayer
            show={screen === "picker"}
            say={LESSON_LINES}
            onPlay={() =>
              gate(() => {
                void playClip(MODE_CLIPS[lesson]);
                startMode(lesson);
              }, lesson)
            }
            onExit={exitPortal}
          />
        )}
      </div>
    </GameStage>
  );
}
