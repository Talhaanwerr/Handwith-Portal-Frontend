"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { useGameSession } from "@shared/hooks/useGameSession";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { playClickSound } from "@shared/audio/sfx";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { useCvcStore, type CvcScreen } from "@games/cvc-match/store/cvcStore";
import { boardsFor, moduleById, starsFor } from "@shared/art/cvc-match/words";
import { BoardScreen } from "@games/cvc-match/components/BoardScreen";
import {
  AllDone,
  ModuleScreen,
  RoundDone,
  SplashScreen,
} from "@games/cvc-match/components/CvcScreens";

/** Screens cross-fade (no `mode="wait"`); the leaving one takes no taps. */

/** Coarse history buckets, so the browser Back button walks the game the way
 *  a child walked in: title → which sound → playing. */
function toBucket(screen: CvcScreen): "menu" | "pick" | "play" {
  if (screen === "splash") return "menu";
  if (screen === "pick") return "pick";
  return "play";
}

/**
 * WORD SITE — CVC word and picture matching, on a building site.
 *
 * Fifty CVC words in five modules, one per short vowel sound: a child picks a
 * sound rather than a difficulty, practises its twelve words over three boards
 * of four, and can come back to a different sound tomorrow. Drag each word
 * onto the thing it names; when a board is full the site goes dark and one lit
 * panel gives three stars and a Next.
 *
 * The pictures are Twemoji and the world is the toddler series' painted
 * building site, so this game draws nothing of its own.
 */
export function CvcMatchGame() {
  const router = useRouter();
  const { gate } = useHowToPlay();
  const {
    screen,
    moduleId,
    boardIndex,
    misses,
    best,
    setScreen,
    beginModule,
    nextBoard,
    addMiss,
    bank,
  } = useCvcStore();
  /** The board is solved and the panel is up. */
  const [solved, setSolved] = useState(false);
  /** Opened as ONE LESSON (one vowel): the title's Play opens the "How to
   *  Play" card and then that vowel's boards — no sound picker. Back comes
   *  home to the title. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey && moduleById(lessonKey)?.id === lessonKey ? lessonKey : undefined;

  const activeModule = moduleById(moduleId);
  const boards = useMemo(() => boardsFor(activeModule), [activeModule]);
  const board = boards[Math.min(boardIndex, boards.length - 1)];

  const handlePop = useCallback(
    (bucket: string) => {
      // a lesson has no sound picker: its menu is the title
      if (bucket === "menu" || (lesson && bucket === "pick")) setScreen("splash");
      else if (bucket === "pick") setScreen("pick");
      else if (lesson && moduleId !== lesson) beginModule(lesson);
      else setScreen(boardIndex >= boards.length ? "complete" : "play");
    },
    [setScreen, boardIndex, boards.length, lesson, moduleId, beginModule]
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

  const pick = useCallback(
    (id: string) => {
      setSolved(false);
      beginModule(id);
    },
    [beginModule]
  );

  const solve = useCallback(() => {
    bank(board.id, starsFor(misses));
    setSolved(true);
  }, [bank, board.id, misses]);

  const advance = useCallback(() => {
    setSolved(false);
    nextBoard(boards.length);
  }, [nextBoard, boards.length]);

  // a lesson counts its own boards only
  const totalStars = lesson
    ? boards.reduce((a, b) => a + (best[b.id] ?? 0), 0)
    : Object.values(best).reduce((a, b) => a + b, 0);

  return (
    <GameStage>
      {/* `tot-wood`: the toddler series' painted look (white boards and cards) */}
      <div className="cv-root tot-wood">
        <AnimatePresence>
          {screen === "splash" && (
            <motion.div key="splash" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <SplashScreen
                onStart={() => (lesson ? gate(() => pick(lesson), lesson) : setScreen("pick"))}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}

          {screen === "pick" && (
            <motion.div key="pick" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <ModuleScreen
                onPick={(id) => gate(() => pick(id), id)}
                onBack={() => setScreen("splash")}
              />
            </motion.div>
          )}

          {screen === "play" && boardIndex < boards.length && (
            <motion.div key={board.id} className="absolute inset-0" {...SCREEN_TRANSITION}>
              {/* keyed by board — every board mounts clean, the way the
                  reference swaps its content without redrawing the board */}
              <BoardScreen
                board={board}
                index={boardIndex}
                total={boards.length}
                onMiss={addMiss}
                onSolved={solve}
                onBack={() => setScreen(lesson ? "splash" : "pick")}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}

          {screen === "complete" && (
            <motion.div key="complete" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <AllDone
                totalStars={totalStars}
                onAgain={() => (lesson ? pick(lesson) : setScreen("pick"))}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {solved && screen === "play" && (
            <RoundDone
              key="board-done"
              stars={starsFor(misses)}
              last={boardIndex + 1 >= boards.length}
              onNext={advance}
            />
          )}
        </AnimatePresence>
      </div>
    </GameStage>
  );
}
