"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { PlaceMenuLayer, TAP_PLAY, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { NavPillButton } from "@shared/components/ui/NavPillButton";
import { useGameSession } from "@shared/hooks/useGameSession";
import { useScheduler } from "@shared/hooks/useScheduler";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { playClickSound } from "@shared/audio/sfx";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import {
  useCountRun,
  useCountingStore,
  useMatchRun,
  useSequenceRun,
  type CountingScreen,
} from "@games/counting-numbers/store/countingStore";
import {
  BREAK_EVERY,
  LEVEL_KINDS,
  levelsOf,
  type CharacterId,
} from "@shared/art/counting-numbers/levels";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { LevelScreen } from "@games/counting-numbers/components/LevelScreen";
import {
  CelebrationBreak,
  FinalScreen,
  TitleScreen,
} from "@games/counting-numbers/components/CountingScreens";

/** Coarse history bucket: the title is "menu"; the levels and the summary
 *  collapse into "play". */
function toBucket(screen: CountingScreen): "menu" | "play" {
  return screen === "title" ? "menu" : "play";
}

/** Scenes slide in from the right and out to the left, overlapping for the
 *  length of the slide the way a children's TV game cuts between screens —
 *  no fade to black, no card. */
const SLIDE = {
  initial: { x: "100%" },
  animate: { x: "0%" },
  exit: { x: "-100%" },
  transition: { duration: 0.55, ease: [0.4, 0, 0.2, 1] as const },
};
/** The leaving scene takes no taps while it slides away. */
const SCREEN = { ...SLIDE, exit: { ...SLIDE.exit, pointerEvents: "none" as const } };

/** How long the friend's cheer holds between levels. */
const BREAK_MS = 2300;

/** Who cheers after each block of levels, in turn. */
const CHEERERS: readonly CharacterId[] = ["pip", "nova", "dot", "rusty", "momo"];

/**
 * NUMBERS 1 – 5.
 *
 * A counting game in the shape of a children's TV activity: one central
 * widescreen canvas with soft colour either side, the portal's Back pill in
 * the corner, and twenty-two levels of the same three puzzles — match, missing
 * number, how many — each ending in the chosen number flying into place,
 * confetti, and a green progress strip before the next one slides in.
 */
export function CountingNumbersGame() {
  const router = useRouter();
  const { gate } = useHowToPlay();
  /** Opened as ONE LESSON (Counting, Missing Number or Match): only that
   *  kind of level, with its own saved place. It opens on the title like the
   *  whole game; the title's Play (after the card) starts the lesson's run. */
  const lessonKey = useGameLesson();
  const lesson = LEVEL_KINDS.find((k) => k === lessonKey);
  const levels = levelsOf(lesson);
  const total = levels.length;
  // every run's store is read, always in the same order; the lesson's is used
  const runs = {
    all: useCountingStore(),
    count: useCountRun(),
    sequence: useSequenceRun(),
    match: useMatchRun(),
  };
  const { screen, levelIndex, setScreen, nextLevel, resetProgress } = runs[lesson ?? "all"];
  /** The friend cheering between levels, if one is. */
  const [cheerer, setCheerer] = useState<CharacterId | null>(null);
  const schedule = useScheduler();
  /** A lesson's painted start menu stands in for the title. */
  const menu = usePlaceMenu();

  // plain functions: the React compiler memoizes them (the store a lesson
  // uses is picked per render, which hand-written useCallback deps can't keep)
  const handlePop = (bucket: string) => {
    if (bucket === "menu") setScreen("title");
    else if (bucket === "play") setScreen(levelIndex >= total ? "final" : "play");
  };

  useGameSession({
    screen,
    step: toBucket(screen),
    onHistoryPop: handlePop,
    // a lesson opens on the title too (its run is the lesson's own store)
    onEnter: () => setScreen("title"),
    silentScreen: "title",
  });

  const start = () => {
    playClickSound();
    if (levelIndex >= total) resetProgress();
    setScreen("play");
  };

  /** A level is done. Every BREAK_EVERY levels a friend cheers first. */
  const complete = () => {
    const finished = levelIndex + 1;
    if (finished % BREAK_EVERY === 0 && finished < total) {
      setCheerer(CHEERERS[(finished / BREAK_EVERY - 1) % CHEERERS.length]);
      schedule(() => {
        setCheerer(null);
        nextLevel();
      }, BREAK_MS);
      return;
    }
    nextLevel();
  };

  const level = levels[Math.min(levelIndex, total - 1)];
  const scene = screen === "play" ? level.scene : screen === "final" ? "final" : "field";

  return (
    <GameStage>
      <div className="cn-root" data-scene={scene}>
        {/* the soft colour either side of the canvas — the scene's own */}
        <div className="cn-side cn-side--l" aria-hidden="true" />
        <div className="cn-side cn-side--r" aria-hidden="true" />

        <div className="cn-canvas">
          <AnimatePresence mode="sync" initial={false}>
            {screen === "title" && !menu && (
              <motion.div key="title" className="cn-screen" {...SCREEN}>
                <TitleScreen onStart={() => gate(start)} />
              </motion.div>
            )}
            {screen === "play" && levelIndex < total && (
              <motion.div key={`level-${levelIndex}`} className="cn-screen" {...SCREEN}>
                {/* keyed by level — every level mounts fresh */}
                <LevelScreen
                  level={level}
                  index={levelIndex}
                  total={total}
                  paused={cheerer !== null}
                  onComplete={complete}
                />
              </motion.div>
            )}
            {screen === "final" && (
              <motion.div key="final" className="cn-screen" {...SCREEN}>
                <FinalScreen />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {cheerer && <CelebrationBreak key="break" id={cheerer} />}
          </AnimatePresence>
        </div>

        {/* The portal's own control, pinned where every game puts it. It
            goes back to the title — never to the level before — and on the
            title it leaves the game. At the end the report's buttons take over. */}
        {screen !== "final" && !(menu && screen === "title") && (
          <NavPillButton
            label={screen === "title" ? "Back to Games" : "Back"}
            ariaLabel={screen === "title" ? "Back to the game portal" : "Back to the title screen"}
            tone="plum"
            surface="strong"
            pinned
            onClick={() => {
              playClickSound();
              setCheerer(null);
              if (screen === "title") router.replace(PORTAL_ROUTE);
              else setScreen("title");
            }}
          />
        )}

        <PlaceMenuLayer
          show={screen === "title"}
          say={TAP_PLAY}
          onPlay={() => gate(start)}
          onExit={() => router.replace(PORTAL_ROUTE)}
        />
      </div>
    </GameStage>
  );
}
