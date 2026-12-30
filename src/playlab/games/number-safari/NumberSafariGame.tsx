"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { PlaceMenuLayer, TAP_PLAY, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { NavPillButton } from "@shared/components/ui/NavPillButton";
import { useGameSession } from "@shared/hooks/useGameSession";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { playClickSound } from "@shared/audio/sfx";
import { useSafariStore, type SafariScreen } from "@games/number-safari/store/numberSafariStore";
import { TotWorld, type TotSceneId } from "@shared/kits/tot-kit/components/TotArt";
import {
  RUNS,
  runLength,
  starsFor,
  type Difficulty,
  type Scene,
} from "@games/number-safari/constants/levels";
import { LevelScreen } from "@games/number-safari/components/LevelScreen";
import {
  CompleteScreen,
  DifficultyScreen,
  SplashScreen,
} from "@games/number-safari/components/SafariScreens";

/** Coarse history buckets, so the browser Back button walks the game the way
 *  a child walked in: title → which safari → playing. */
function toBucket(screen: SafariScreen): "menu" | "pick" | "play" {
  if (screen === "splash") return "menu";
  if (screen === "pick") return "pick";
  return "play";
}

/** Scenes slide in from the right and out to the left, overlapping the way a
 *  children's TV activity cuts between screens — no fade, no card. */
const SLIDE = {
  initial: { x: "100%" },
  animate: { x: "0%" },
  exit: { x: "-100%" },
  transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] as const },
};

/** The toddler series' painting each level's backdrop is set in. */
const PAINTED: Record<Scene, TotSceneId> = {
  leaf: "park",
  meadow: "park",
  shelf: "living",
  sky: "night",
};

/**
 * NUMBER SAFARI.
 *
 * Two puzzles — how many are there, and which number is missing — over
 * eighteen levels split into three runs a child chooses between at the start.
 * The ants come from Numbers 1 – 5, the other seventy things to count come
 * from Blend & Seek, and the grown-up who jumps when you get it right is Key
 * Quest's teacher: this game draws nothing of its own, which is the whole
 * point of it existing in one afternoon rather than one week.
 */
export function NumberSafariGame() {
  const router = useRouter();
  const { gate } = useHowToPlay();
  const { screen, difficulty, levelIndex, misses, setScreen, beginRun, nextLevel, addMiss } =
    useSafariStore();

  /** Opened as ONE LESSON (one safari): it opens on the title like the whole
   *  game, and the title's Play (after the card) goes straight into it. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey && lessonKey in RUNS ? (lessonKey as Difficulty) : undefined;

  const total = runLength(difficulty);
  const levels = RUNS[difficulty];
  const level = levels[Math.min(levelIndex, total - 1)];

  const handlePop = useCallback(
    (bucket: string) => {
      // a lesson has no safari picker: its title is its home
      if (lesson && (bucket === "menu" || bucket === "pick")) setScreen("splash");
      else if (lesson && difficulty !== lesson) beginRun(lesson);
      else if (bucket === "menu") setScreen("splash");
      else if (bucket === "pick") setScreen("pick");
      else if (bucket === "play") setScreen(levelIndex >= total ? "complete" : "play");
    },
    [setScreen, beginRun, difficulty, levelIndex, total, lesson]
  );

  useGameSession({
    screen,
    step: toBucket(screen),
    onHistoryPop: handlePop,
    onEnter: () => setScreen("splash"),
    silentScreen: "splash",
  });

  const pick = useCallback((d: Difficulty) => beginRun(d), [beginRun]);

  const exitPortal = useCallback(() => {
    playClickSound();
    router.replace(PORTAL_ROUTE);
  }, [router]);

  const scene = screen === "play" ? level.scene : "leaf";
  /** A lesson's painted start menu stands in for the title. */
  const menu = usePlaceMenu();

  return (
    <GameStage>
      {/* `tot-wood`: the toddler series' painted look */}
      <div className="ns-root tot-wood">
        {/* the level's painting, full-bleed behind the canvas and the screens
            sliding across it */}
        <TotWorld scene={PAINTED[scene]} />

        <div className="ns-canvas">
          <AnimatePresence mode="sync" initial={false}>
            {screen === "splash" && !menu && (
              <motion.div key="splash" className="ns-screen" {...SLIDE}>
                <SplashScreen
                  onStart={() => (lesson ? gate(() => pick(lesson), lesson) : setScreen("pick"))}
                  onExitPortal={exitPortal}
                />
              </motion.div>
            )}

            {screen === "pick" && (
              <motion.div key="pick" className="ns-screen" {...SLIDE}>
                <DifficultyScreen
                  onPick={(d) => gate(() => pick(d), d)}
                  onBack={() => setScreen("splash")}
                />
              </motion.div>
            )}

            {screen === "play" && levelIndex < total && (
              <motion.div
                key={`level-${difficulty}-${levelIndex}`}
                className="ns-screen"
                {...SLIDE}
              >
                {/* keyed by level — every level mounts clean */}
                <LevelScreen
                  level={level}
                  index={levelIndex}
                  total={total}
                  onMiss={addMiss}
                  onComplete={nextLevel}
                />
              </motion.div>
            )}

            {screen === "complete" && (
              <motion.div key="complete" className="ns-screen" {...SLIDE}>
                <CompleteScreen stars={starsFor(misses)} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* While playing, the two controls this portal uses: back home, and
            out to the shelf. No pause and no ✕ — a child who wants to stop
            presses the one button that says where it goes. */}
        {screen === "play" && (
          <>
            {/* Back goes home to the safari picker (a lesson's title) from ANY
                level — stepping back one level at a time read to children as
                the game going backwards, not as a way out */}
            <NavPillButton
              label="Back"
              ariaLabel={lesson ? "Back to the Number Safari title" : "Back to choosing a safari"}
              tone="jungle"
              surface="strong"
              pinned
              onClick={() => {
                playClickSound();
                setScreen(lesson ? "splash" : "pick");
              }}
            />
            <button
              type="button"
              className="ns-leave pl-exit-pill font-rounded font-black"
              onClick={exitPortal}
              aria-label="Back to the game portal"
            >
              Back to Games
            </button>
          </>
        )}

        {lesson && (
          <PlaceMenuLayer
            show={screen === "splash"}
            say={TAP_PLAY}
            onPlay={() => gate(() => pick(lesson), lesson)}
            onExit={() => router.replace(PORTAL_ROUTE)}
          />
        )}
      </div>
    </GameStage>
  );
}
