"use client";

import { useCallback, useMemo, type ComponentType, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { PlaceMenuLayer, TAP_PLAY, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { GameEnd } from "@shared/components/game/GameEnd";
import { useGameSession } from "@shared/hooks/useGameSession";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import type { NavTone } from "@shared/components/ui/NavPillButton";
import { cheerFor } from "@shared/audio/cheers";
import { playClip } from "@shared/audio/voice";
import { cheerSeed, type Level } from "@shared/kits/puzzles/constants/levels";
import type { PuzzleScreen, PuzzleState } from "@shared/kits/puzzles/store/puzzleStore";
import { PuzzleHome, type PuzzleCard } from "@shared/kits/puzzles/components/PuzzleHome";

/** What a game's level picker is handed. */
export interface PuzzleLevelsProps<M extends string> {
  module: M;
  best: Partial<Record<string, number>>;
  onPick: (level: Level) => void;
  onBack: () => void;
  onExitPortal: () => void;
  /** The "How to Play" card was already shown (a LESSON gates on its home
   *  card): picking a level then just plays, never opening the card twice. */
  gated?: boolean;
}

/** What a game's puzzle board is handed. */
export interface PuzzleRoundProps<M extends string> {
  module: M;
  level: Level;
  onMiss: () => void;
  onSolved: () => void;
  onHome: () => void;
  onExitPortal: () => void;
}

/** A game's narration around its puzzles — each a manifest clip id. */
export interface PuzzleVoice<M extends string> {
  /** Said when the pictures appear. */
  welcome?: string;
  /** Said the moment a picture is picked ("Let's make the lion!"). */
  picked?: (module: M) => string | undefined;
  /** Said at the end once the cheer has finished. */
  finished?: (level: Level) => string | undefined;
}

/** GAME_DEV: no `mode="wait"` on the screen router; the leaving screen takes no taps. */

/** Browser Back walks the game the way a child walked in: pictures → how
 *  hard → the puzzle (and its end). */
function toBucket(screen: PuzzleScreen): "menu" | "level" | "play" {
  if (screen === "home") return "menu";
  if (screen === "level") return "level";
  return "play";
}

/**
 * THE GAME AROUND THE PUZZLES — Jigsaw Fun and Tangram Town are both this:
 * the pictures → how hard (the game's `Levels`) → one puzzle (its `Round`) →
 * the end (GameEnd). Each game hands in its store, words, world, picture
 * cards, level picker, board and what rains at its end; the screens, history,
 * music and cheers are the same.
 */
export function PuzzleShell<M extends string>({
  prefix,
  store,
  moduleIds,
  title,
  subtitle,
  tone,
  world,
  cards,
  Levels,
  Round,
  castOf,
  starsFor,
  voice,
}: {
  /** The game's class prefix ("jf", "tt"). */
  prefix: string;
  /** The game's store (`createPuzzleStore`), already subscribed to. */
  store: PuzzleState<M>;
  moduleIds: readonly M[];
  title: string;
  subtitle: string;
  tone: NavTone;
  /** Behind the picker and the end (the roomy version of the world). */
  world: ReactNode;
  cards: readonly PuzzleCard<M>[];
  Levels: ComponentType<PuzzleLevelsProps<M>>;
  Round: ComponentType<PuzzleRoundProps<M>>;
  /** What rains at a finished puzzle's end. */
  castOf: (module: M) => readonly ReactNode[];
  starsFor: (misses: number) => number;
  /** What the game says on its own screens (optional: silent without). */
  voice?: PuzzleVoice<M>;
}) {
  const router = useRouter();
  const { screen, module, level, misses, best, setScreen, toHome, choose, play, miss, finish } =
    store;

  const exitPortal = useCallback(() => router.replace(PORTAL_ROUTE), [router]);
  /** Opened as ONE LESSON (one picture): the home shows only that picture,
   *  and tapping it opens the "How to Play" card before its levels. Back
   *  comes home to that picture, as in the whole game. */
  const lessonKey = useGameLesson();
  const lesson = moduleIds.find((m) => m === lessonKey);
  const { gate } = useHowToPlay();
  /** A lesson's painted start menu stands in for this game's own title screen. */
  const menu = usePlaceMenu();
  const homeCards = useMemo(
    () => (lesson ? cards.filter((c) => c.id === lesson) : cards),
    [cards, lesson]
  );
  const picked = voice?.picked;
  const pick = useCallback(
    (m: M) => {
      const go = () => {
        const clip = picked?.(m);
        if (clip) void playClip(clip);
        choose(m);
      };
      // a lesson's one picture is its Play button; the whole game gates on
      // the level picked instead (each game's Levels)
      if (lesson) gate(go, lesson);
      else go();
    },
    [picked, choose, lesson, gate]
  );

  const handlePop = useCallback(
    (bucket: string) => {
      if (bucket === "menu" || !module || (lesson && module !== lesson)) setScreen("home");
      else if (bucket === "level") setScreen("level");
      else play(level);
    },
    [setScreen, play, module, level, lesson]
  );

  useGameSession({
    screen,
    step: toBucket(screen),
    onHistoryPop: handlePop,
    onEnter: toHome,
    silentScreen: "home",
  });

  // the puzzle on screen reports itself done — and only itself (see finish)
  const solved = useCallback(() => {
    if (module) finish(module, level);
  }, [finish, module, level]);
  const pictureIndex = module ? moduleIds.indexOf(module) : 0;

  return (
    <GameStage>
      {/* `tot-wood`: the toddler series' painted look */}
      <div className={`${prefix}-root tot-wood`}>
        <AnimatePresence>
          {screen === "home" && !menu && (
            <motion.div key="home" className={`${prefix}-layer`} {...SCREEN_TRANSITION}>
              <PuzzleHome
                prefix={prefix}
                title={title}
                subtitle={subtitle}
                tone={tone}
                world={world}
                cards={homeCards}
                best={best}
                welcome={voice?.welcome}
                onPick={pick}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}
          {screen === "level" && module && (
            <motion.div
              key={`level-${module}`}
              className={`${prefix}-layer`}
              {...SCREEN_TRANSITION}
            >
              <Levels
                module={module}
                best={best}
                onPick={play}
                onBack={toHome}
                onExitPortal={exitPortal}
                gated={lesson !== undefined}
              />
            </motion.div>
          )}
          {screen === "play" && module && (
            <motion.div
              key={`${module}-${level}`}
              className={`${prefix}-layer`}
              {...SCREEN_TRANSITION}
            >
              <Round
                module={module}
                level={level}
                onMiss={miss}
                onSolved={solved}
                onHome={toHome}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}
          {screen === "complete" && module && (
            <motion.div key="complete" className={`${prefix}-layer`} {...SCREEN_TRANSITION}>
              <GameEnd
                world={world}
                cast={castOf(module)}
                stars={starsFor(misses)}
                cheerId={cheerFor(cheerSeed(pictureIndex, level, misses + 1))}
                thenId={voice?.finished?.(level)}
              />
            </motion.div>
          )}
        </AnimatePresence>
        {lesson && (
          <PlaceMenuLayer
            show={screen === "home"}
            say={TAP_PLAY}
            onPlay={() => pick(lesson)}
            onExit={exitPortal}
          />
        )}
      </div>
    </GameStage>
  );
}
