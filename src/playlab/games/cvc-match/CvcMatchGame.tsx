"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { PlaceMenuLayer, TAP_PLAY, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { useGameSession } from "@shared/hooks/useGameSession";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { playClickSound } from "@shared/audio/sfx";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { useCvcStore, type CvcScreen } from "@games/cvc-match/store/cvcStore";
import { boardsFor, moduleById, starsFor } from "@shared/art/cvc-match/words";
import { BoardScreen } from "@games/cvc-match/components/BoardScreen";
import { ModuleScreen, RoundDone, SplashScreen } from "@games/cvc-match/components/CvcScreens";
import { GameEnd } from "@shared/components/game/GameEnd";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";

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
  const { screen, moduleId, boardIndex, misses, setScreen, beginModule, nextBoard, addMiss } =
    useCvcStore();
  /** The board is solved and the panel is up. */
  const [solved, setSolved] = useState(false);
  /** The stars of the boards solved in this run: the report shows their average. */
  const [earned, setEarned] = useState(0);
  /** Opened as ONE LESSON (one vowel): the title's Play opens the "How to
   *  Play" card and then that vowel's boards — no sound picker. Back comes
   *  home to the title. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey && moduleById(lessonKey)?.id === lessonKey ? lessonKey : undefined;
  /** A lesson's painted start menu stands in for the title. */
  const menu = usePlaceMenu();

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
      setEarned(0);
      beginModule(id);
    },
    [beginModule]
  );

  const solve = useCallback(() => {
    setEarned((e) => e + starsFor(misses));
    setSolved(true);
  }, [misses]);

  const advance = useCallback(() => {
    setSolved(false);
    nextBoard(boards.length);
  }, [nextBoard, boards.length]);

  return (
    <GameStage>
      {/* `tot-wood`: the toddler series' painted look (white boards and cards) */}
      <div className="cv-root tot-wood">
        <AnimatePresence>
          {screen === "splash" && !menu && (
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
              {/* the sound's last board is full: the report comes up over the site */}
              <GameEnd
                world={
                  <div className="cv-done ct-world">
                    <TotWorld scene="site" />
                  </div>
                }
                cheerId="instr-site-built"
                stars={Math.max(1, Math.round(earned / boards.length))}
              />
            </motion.div>
          )}
        </AnimatePresence>
        {lesson && (
          <PlaceMenuLayer
            show={screen === "splash"}
            say={TAP_PLAY}
            onPlay={() => gate(() => pick(lesson), lesson)}
            onExit={() => router.replace(PORTAL_ROUTE)}
          />
        )}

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
