"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { useGameSession } from "@shared/hooks/useGameSession";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { useMazeStore, type MazeScreen } from "@games/math-maze/store/mazeStore";
import { LEVEL_ORDER, mazeFor, starsFor, type LevelId } from "@games/math-maze/constants/mazes";
import { MazeBoard } from "@games/math-maze/components/MazeBoard";
import { PickScreen, SplashScreen } from "@games/math-maze/components/MazeScreens";
import { MazeWorker } from "@games/math-maze/components/MazeWorker";
import { GameEnd } from "@shared/components/game/GameEnd";
import { CHEER_IDS, cheerFor } from "@shared/audio/cheers";

/** Coarse history buckets, so the browser Back button walks the game the way
 *  a child walked in: title → which maze → playing. */
function toBucket(screen: MazeScreen): "menu" | "pick" | "play" {
  if (screen === "splash") return "menu";
  if (screen === "pick") return "pick";
  return "play";
}

/**
 * The portal's page transition, plus one rule: a screen on its way OUT takes
 * no taps. Screens cross-fade rather than waiting for each other — waiting let
 * a second screen change, arriving while the finish card was still leaving,
 * strand that card on show while the game had moved on underneath it
 * (reproduced in the test harness).
 */

/**
 * MATH MAZE — find the way to the prize by tapping the numbers in order.
 *
 * Four runs a child picks between — 1 → 5 on a small board, the reference's
 * 1 → 10, 10 → 1 counting down, and 2 → 20 in twos — with three mazes in
 * each, dealt in turn so a replay is a new walk. The painted garage is Word Site's, the
 * builder is the shared construction crew's, the confetti puff is Numbers
 * 1 – 5's, the prize and the start are Blend & Seek's pictures, and the hand,
 * the bar, the stars and the picker are the portal's shared kit — this game
 * adds only the maze.
 */
export function MathMazeGame() {
  const router = useRouter();
  const { gate } = useHowToPlay();
  const screen = useMazeStore((s) => s.screen);
  const level = useMazeStore((s) => s.level);
  const round = useMazeStore((s) => s.round);
  const misses = useMazeStore((s) => s.misses);
  const setScreen = useMazeStore((s) => s.setScreen);
  const begin = useMazeStore((s) => s.begin);
  const addMiss = useMazeStore((s) => s.addMiss);
  const finish = useMazeStore((s) => s.finish);
  /** Opened as ONE LESSON (one maze level): the title's Play opens the "How
   *  to Play" card and then that level — no maze picker. Back comes home to
   *  the title. */
  const lessonKey = useGameLesson();
  const lesson = LEVEL_ORDER.find((l) => l === lessonKey);

  const handlePop = useCallback(
    (bucket: string) => {
      // a lesson has no maze picker: its menu is the title
      if (bucket === "menu" || (lesson && bucket === "pick")) setScreen("splash");
      else if (bucket === "pick") setScreen("pick");
      else if (lesson && level !== lesson) begin(lesson);
      else setScreen("play");
    },
    [setScreen, lesson, level, begin]
  );

  useGameSession({
    screen,
    step: toBucket(screen),
    onHistoryPop: handlePop,
    onEnter: () => setScreen("splash"),
    silentScreen: "splash",
  });

  // no click here: every button that leaves already plays its own, and a
  // second one made Back to Games click twice
  const exitPortal = useCallback(() => router.replace(PORTAL_ROUTE), [router]);

  const toPick = useCallback(() => setScreen(lesson ? "splash" : "pick"), [lesson, setScreen]);
  /** The title's Play: the maze picker, or a lesson's card then its level. */
  const start = useCallback(
    () => (lesson ? gate(() => begin(lesson), lesson) : setScreen("pick")),
    [lesson, gate, begin, setScreen]
  );
  const pick = useCallback((l: LevelId) => gate(() => begin(l), l), [gate, begin]);

  const maze = mazeFor(level, round);

  return (
    <GameStage>
      {/* `tot-wood`: the toddler series' painted look (white boards and cards) */}
      <div className="mz-root tot-wood">
        {/* Word Site's painted garage, behind every screen */}
        <TotWorld scene="garage" />
        <AnimatePresence>
          {screen === "splash" && (
            <motion.div key="splash" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <SplashScreen onStart={start} onExitPortal={exitPortal} />
            </motion.div>
          )}

          {screen === "pick" && (
            <motion.div key="pick" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <PickScreen onPick={pick} onBack={() => setScreen("splash")} />
            </motion.div>
          )}

          {screen === "play" && (
            <motion.div key={`play-${maze.id}`} className="absolute inset-0" {...SCREEN_TRANSITION}>
              {/* keyed by maze — every walk starts clean */}
              <MazeBoard
                maze={maze}
                onMiss={addMiss}
                onWon={finish}
                onBack={toPick}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}

          {screen === "done" && (
            <motion.div key="done" className="absolute inset-0" {...SCREEN_TRANSITION}>
              {/* the prize is reached: the report comes up over the garage with
                  the builder cheering. The board has just said this maze's
                  cheer, so the end says the next one in the rotation. */}
              <GameEnd
                world={
                  <div className="mz-done-worker">
                    <MazeWorker mood="cheer" />
                  </div>
                }
                cheerId={CHEER_IDS[(CHEER_IDS.indexOf(cheerFor(maze.id)) + 1) % CHEER_IDS.length]}
                stars={starsFor(misses)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GameStage>
  );
}
