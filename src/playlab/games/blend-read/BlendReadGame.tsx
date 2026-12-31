"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { PlaceMenuLayer, TAP_PLAY, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { useGameSession } from "@shared/hooks/useGameSession";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useGameLesson, useLeaveGame } from "@shared/lesson/GameLesson";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { useBlendReadStore, type BRScreen } from "@games/blend-read/store/blendReadStore";
import { LEVELS, questionCount, type LevelId } from "@games/blend-read/constants/levels";
import { TitleScreen } from "@games/blend-read/components/TitleScreen";
import { InstructionsModal } from "@games/blend-read/components/InstructionsModal";
import { LevelMenu } from "@games/blend-read/components/LevelMenu";
import { PlayScreen } from "@games/blend-read/components/PlayScreen";
import { GameEnd } from "@shared/components/game/GameEnd";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";

/** Screens cross-fade (no `mode="wait"`); the leaving one takes no taps. */

/** Three history buckets — title, level menu, play — the grain
 *  `useScreenHistorySync` itself recommends; "complete" collapses into
 *  "play" so the well-done screen never earns its own back-stack entry. */
function toBucket(screen: BRScreen): "splash" | "menu" | "play" {
  if (screen === "splash") return "splash";
  if (screen === "menu") return "menu";
  return "play";
}

/**
 * BLEND & SEEK.
 *
 * A word-to-picture matching game: a target word, its phoneme markers, and a
 * grid of eight pictures with exactly one right answer. The core loop —
 * phoneme sound, wrong picture stays crossed out, right picture holds then
 * clears, next word — lives entirely in `PhonicsQuestion`; everything here is
 * the screen router around it (title, instructions, level menu, the question
 * itself, and "Well Done!"), the same split Key Quest uses for its doors.
 *
 * Five levels, easiest to hardest — see constants/levels.ts.
 */
export function BlendReadGame() {
  const router = useRouter();
  const { gate } = useHowToPlay();
  const {
    screen,
    levelId,
    progress,
    seenInstructions,
    setScreen,
    markInstructionsSeen,
    openLevel,
    nextQuestion,
  } = useBlendReadStore();
  /** Opened as ONE LESSON (one level): the title screen's Play opens the
   *  "How to Play" card and then that level — no level menu. Back comes home
   *  to the title, as the whole game's comes back to its menu. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey && lessonKey in LEVELS ? (lessonKey as LevelId) : undefined;
  const leave = useLeaveGame();
  /** A lesson's painted start menu stands in for the title. */
  const menu = usePlaceMenu();
  const toLevels = useCallback(() => setScreen(lesson ? "splash" : "menu"), [lesson, setScreen]);

  const handlePop = useCallback(
    (bucket: string) => {
      if (bucket === "splash") setScreen("splash");
      else if (bucket === "menu") toLevels();
      else if (lesson && levelId !== lesson) openLevel(lesson);
      else setScreen("play");
    },
    [setScreen, toLevels, lesson, levelId, openLevel]
  );

  // STABLE, because the title screen's auto-advance timer re-arms whenever
  // this changes: an inline arrow restarted the wait (and said the title
  // again) on every render of the game
  const toMenu = useCallback(() => {
    if (lesson) gate(() => openLevel(lesson), lesson);
    else setScreen("menu");
  }, [lesson, gate, openLevel, setScreen]);

  useGameSession({
    screen,
    step: toBucket(screen),
    onHistoryPop: handlePop,
    onEnter: () => setScreen("splash"),
  });

  const level = LEVELS[levelId];
  const total = questionCount(levelId);
  const index = Math.min(progress[levelId], total - 1);
  const question = level.questions[index];

  return (
    <GameStage>
      {/* `tot-wood`: the toddler series' painted look (white boards and cards) */}
      <div className="br-root tot-wood">
        <AnimatePresence initial={false}>
          {screen === "splash" && !menu && (
            <motion.div key="splash" className="br-screen-wrap" {...SCREEN_TRANSITION}>
              <TitleScreen
                onPlay={toMenu}
                lesson={lesson ? { title: LEVELS[lesson].title, onExit: leave } : undefined}
              />
            </motion.div>
          )}

          {screen === "menu" && (
            <motion.div key="menu" className="br-screen-wrap" {...SCREEN_TRANSITION}>
              <LevelMenu
                progress={progress}
                onBack={() => router.replace(PORTAL_ROUTE)}
                onPick={(id) => gate(() => openLevel(id), id)}
              />
            </motion.div>
          )}

          {screen === "play" && (
            <motion.div key="play" className="br-screen-wrap" {...SCREEN_TRANSITION}>
              <PlayScreen
                question={question}
                questionNumber={index + 1}
                total={total}
                onBack={toLevels}
                onCorrect={nextQuestion}
              />
            </motion.div>
          )}

          {screen === "complete" && (
            <motion.div key="complete" className="br-screen-wrap" {...SCREEN_TRANSITION}>
              {/* the level's last word is matched: the report comes up over the room */}
              <GameEnd world={<TotWorld scene="living" />} cheerId="blend-well-done" />
            </motion.div>
          )}
        </AnimatePresence>
        <PlaceMenuLayer show={screen === "splash"} say={TAP_PLAY} onPlay={toMenu} onExit={leave} />

        <AnimatePresence>
          {!seenInstructions && screen === "menu" && (
            <InstructionsModal key="instructions" onClose={markInstructionsSeen} />
          )}
        </AnimatePresence>
      </div>
    </GameStage>
  );
}
