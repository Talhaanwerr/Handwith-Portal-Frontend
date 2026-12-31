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
import { CandyDefs } from "@shared/art/candy/CandyDefs";
import { useSortTwoWaysStore, type StwScreen } from "@games/sort-two-ways/store/sortTwoWaysStore";
import { BOARDS, MODULE_IDS } from "@games/sort-two-ways/constants/boards";
import { MODE_CLIP, StwHome } from "@games/sort-two-ways/components/StwHome";
import { SortRound } from "@games/sort-two-ways/components/SortRound";
import { StwComplete } from "@games/sort-two-ways/components/StwComplete";

/** Said on a lesson's painted start menu. */
const WELCOME: readonly string[] = ["sort2-welcome"];

/** GAME_DEV: no `mode="wait"` on the screen router; the leaving screen takes no taps. */

function toBucket(screen: StwScreen): "menu" | "play" {
  return screen === "home" ? "menu" : "play";
}

/**
 * SORT TWO WAYS — one collection, organised by different attributes. Pick a
 * module; sort six things into two trays by one rule, then sort the SAME six
 * things again by another rule. Two sets per module, four boards, one
 * mechanic, in a painted living room with the teacher beside the trays.
 */
export function SortTwoWaysGame() {
  const router = useRouter();
  const { screen, module, board, misses, best, setScreen, toHome, start, advance, miss, record } =
    useSortTwoWaysStore();

  const exitPortal = useCallback(() => router.replace(PORTAL_ROUTE), [router]);
  /** Opened as ONE LESSON (one pair of sorts): the title shows only its
   *  card, which (after the card) starts it; Back comes home to that title. */
  const lessonKey = useGameLesson();
  const lesson = MODULE_IDS.find((m) => m === lessonKey);
  /** A lesson's painted start menu stands in for this game's own title screen. */
  const menu = usePlaceMenu();
  const { gate } = useHowToPlay();

  const handlePop = useCallback(
    (bucket: string) => {
      // a lesson's play is always its own module
      if (bucket === "play" && lesson && module !== lesson) start(lesson);
      else if (bucket === "play" && module) setScreen(board >= BOARDS ? "complete" : "play");
      else setScreen("home");
    },
    [setScreen, start, module, board, lesson]
  );

  useGameSession({
    screen,
    step: toBucket(screen),
    onHistoryPop: handlePop,
    // a lesson opens on the title too
    onEnter: toHome,
    silentScreen: "home",
  });

  return (
    <GameStage>
      {/* `tot-wood`: the toddler series' painted look */}
      <div className="stw-root tot-wood">
        {/* Letter Treats' sweet gradients, for the peppermints and gumdrops */}
        <CandyDefs />
        <AnimatePresence>
          {screen === "home" && !menu && (
            <motion.div key="home" className="stw-layer" {...SCREEN_TRANSITION}>
              <StwHome best={best} only={lesson} onPick={start} onExitPortal={exitPortal} />
            </motion.div>
          )}
          {screen === "play" && module && board < BOARDS && (
            // one screen per SET: its two sorts share it, so the second sort
            // is dealt on the same board under the teacher's break
            <motion.div
              key={`${module}-${Math.floor(board / 2)}`}
              className="stw-layer"
              {...SCREEN_TRANSITION}
            >
              <SortRound
                module={module}
                board={board}
                onAdvance={advance}
                onMiss={miss}
                onHome={toHome}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}
          {screen === "complete" && module && (
            <motion.div key="complete" className="stw-layer" {...SCREEN_TRANSITION}>
              <StwComplete module={module} misses={misses} onRecord={record} />
            </motion.div>
          )}
        </AnimatePresence>
        {lesson && (
          <PlaceMenuLayer
            show={screen === "home"}
            say={WELCOME}
            onPlay={() =>
              gate(() => {
                void playClip(MODE_CLIP[lesson]);
                start(lesson);
              }, lesson)
            }
            onExit={exitPortal}
          />
        )}
      </div>
    </GameStage>
  );
}
