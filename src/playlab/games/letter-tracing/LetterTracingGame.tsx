"use client";

import { useRouter } from "next/navigation";

import { useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { PlaceMenuLayer, TAP_PLAY, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { useGameSession } from "@shared/hooks/useGameSession";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";

import { useGameStore } from "@games/letter-tracing/store/gameStore";
import type { GameScreen, Module } from "@shared/kits/tracing/types";
import { LETTER_DATA } from "@shared/kits/tracing/constants/letterData";
import { LOWERCASE_LETTER_DATA } from "@shared/kits/tracing/constants/lowercaseLetterData";
import { NUMBER_DATA } from "@games/letter-tracing/constants/numberData";

import { SplashScreen } from "@games/letter-tracing/components/screens/SplashScreen";
import { MainMenuScreen } from "@games/letter-tracing/components/screens/MainMenuScreen";
import { HomeScreen } from "@games/letter-tracing/components/screens/HomeScreen";
import { ModeSelectScreen } from "@games/letter-tracing/components/screens/ModeSelectScreen";
import { TracingScreen } from "@games/letter-tracing/components/screens/TracingScreen";
import { CelebrationScreen } from "@games/letter-tracing/components/screens/CelebrationScreen";
import { GameEnd } from "@shared/components/game/GameEnd";
import { LetterSequencingScreen } from "@games/letter-tracing/components/screens/LetterSequencingScreen";

/**
 * Coarse history bucket for the tracing game's larger screen graph:
 *   entry  — splash
 *   menu   — main-menu, home (the letter/number shelf — browsing, not play)
 *   mode-select shares "menu": like Letter Hunt, it is a gate the child passes
 *   THROUGH, not a screen they retreat to — Back from tracing goes to the menu.
 *   play   — tracing, celebration, sequencing, completion (gameplay itself;
 *            collapsed together deliberately — a 26-letter session would
 *            otherwise leave 26+ stacked history entries)
 */
function toBucket(screen: GameScreen): "entry" | "menu" | "play" {
  if (screen === "splash") return "entry";
  if (screen === "main-menu" || screen === "home" || screen === "mode-select") return "menu";
  return "play"; // tracing, celebration, sequencing, completion
}

/** Screens cross-fade (no mode="wait"), so a leaving screen must not take taps. */

/** The parts that can be opened as lessons of their own. */
const LESSON_MODULES: readonly Module[] = ["uppercase", "lowercase", "numbers", "sequencing"];

export function LetterTracingGame() {
  const router = useRouter();
  const { gate } = useHowToPlay();
  const {
    screen,
    module,
    practiceMode,
    setScreen,
    setModule,
    setPracticeMode,
    progress,
    lowercaseProgress,
    completeCurrentLetter,
    beginRun,
    jumpTo,
    advance,
    finishModule,
  } = useGameStore();

  const { numbersProgress } = useGameStore();
  const currentProgress =
    module === "lowercase" ? lowercaseProgress : module === "numbers" ? numbersProgress : progress;
  const letterData =
    module === "lowercase"
      ? LOWERCASE_LETTER_DATA
      : module === "numbers"
        ? NUMBER_DATA
        : LETTER_DATA;
  const currentLetter = letterData[currentProgress.currentLetterIndex];

  /** Opened as ONE LESSON (Big Letters, Small Letters, Numbers or Letter
   *  Order): it opens on the title like the whole game, the menu shows only
   *  that module's card (its Play), and Back comes home to that menu. */
  const lessonKey = useGameLesson();
  const lesson = (LESSON_MODULES as readonly string[]).includes(lessonKey ?? "")
    ? (lessonKey as Module)
    : undefined;
  const openTitle = useCallback(() => setScreen("splash"), [setScreen]);
  /** A lesson's painted start menu stands in for the title and the one-card menu. */
  const menu = usePlaceMenu();

  // Handle splash → main-menu transition
  // Back button: step backward through entry → menu → mode → play instead
  // of exiting straight to the portal. Popping to "menu" always resolves to
  // main-menu specifically (a safe, always-valid landing spot) rather than
  // trying to reconstruct whether "home" was showing — simple and correct
  // for the common case of retreating out of gameplay.
  const handlePop = useCallback(
    (bucket: string) => {
      if (bucket === "menu") setScreen("main-menu");
      // "entry" pops have no reconstruction to do — entry is only ever the
      // initial state. A popped "play" IS restored when a session run
      // exists (tracing is the right screen for any letter mid-run); with
      // no run (a stale ?step=play URL on a fresh mount — the session
      // queue is never persisted) it lands on the menu so Back is never
      // stuck showing a screen the URL disagrees with.
      else if (bucket === "play") {
        const st = useGameStore.getState();
        // a lesson's run must be its own module's (Letter Order has none)
        const ours = !lesson || (st.module === lesson && lesson !== "sequencing");
        setScreen(st.run && ours ? "tracing" : "main-menu");
      }
    },
    [setScreen, lesson]
  );
  useGameSession({
    screen,
    step: toBucket(screen),
    onHistoryPop: handlePop,
    // a lesson always opens on the title; the whole game does too when it is
    // opened again on the end it last reached (the report's Replay)
    onEnter: () => {
      if (lesson || useGameStore.getState().screen === "completion") openTitle();
    },
  });

  const handleSplashComplete = useCallback(() => {
    setScreen("main-menu");
  }, [setScreen]);

  // Main menu → module home
  const handleSelectModule = useCallback(
    (picked: typeof module) => {
      // a lesson's menu holds only its own card
      const selectedModule = lesson ?? picked;
      gate(() => {
        setModule(selectedModule);
        if (selectedModule === "sequencing") {
          setScreen("sequencing");
        } else {
          setScreen("home");
        }
      }, selectedModule);
    },
    [setModule, setScreen, gate, lesson]
  );

  // A practice mode must be chosen once per session before the first letter
  const enterTracing = useCallback(() => {
    setScreen(practiceMode ? "tracing" : "mode-select");
  }, [setScreen, practiceMode]);

  // Home → tracing (via mode-select the first time in a session)
  // CONTINUE — a run of only the letters still outstanding. A shelf with every
  // letter done (a record saved before the end began clearing it) has none
  // left, so it starts from the top instead.
  const handleContinue = useCallback(() => {
    const allDone = currentProgress.completedLetters.length >= letterData.length;
    beginRun(0, allDone ? "fresh" : "continue");
    enterTracing();
  }, [currentProgress.completedLetters.length, letterData.length, enterTracing, beginRun]);

  // Home → start from beginning
  // START FROM A — a FRESH run: every letter from the top, completed or not.
  // The run ignores completion instead of deleting it, so starting again part
  // of the way through never costs the child the letters already done.
  const handleStartFromA = useCallback(() => {
    beginRun(0, "fresh");
    enterTracing();
  }, [beginRun, enterTracing]);

  // Home → the child taps ANY letter on the alphabet shelf
  const handleSelectLetter = useCallback(
    (index: number) => {
      jumpTo(letterData[index]?.letter ?? "");
      enterTracing();
    },
    [jumpTo, letterData, enterTracing]
  );

  // Mode select → tracing (mode remembered for the rest of the session)
  const handleModeSelected = useCallback(
    (mode: NonNullable<typeof practiceMode>) => {
      setPracticeMode(mode);
      setScreen("tracing");
    },
    [setPracticeMode, setScreen]
  );

  // Tracing complete (once in Free Mode, five stars in 5 Star Mode) → celebration
  const handleTracingComplete = useCallback(() => {
    completeCurrentLetter();
    setScreen("celebration");
  }, [setScreen, completeCurrentLetter]);

  // Home button during gameplay → main menu (in a lesson too: its menu is
  // that lesson's own one-card home)
  const handleGoHome = useCallback(() => {
    setScreen("main-menu");
  }, [setScreen]);

  // Celebration → AGAIN: replay the current letter (stars reset via remount)
  const handleAgain = useCallback(() => {
    setScreen("tracing");
  }, [setScreen]);

  // Celebration → NEXT: advance to the next letter (or the end)
  // Walk the RUN, not the completion list — a fresh run intentionally holds
  // letters the child has already finished.
  const handleNext = useCallback(() => {
    if (advance()) setScreen("tracing");
    else finishModule();
  }, [advance, setScreen, finishModule]);

  // Safety guard — ensure currentLetter exists for screens that need it
  const needsLetter =
    screen !== "splash" &&
    screen !== "main-menu" &&
    screen !== "home" &&
    screen !== "mode-select" &&
    screen !== "completion" &&
    screen !== "sequencing";

  if (!currentLetter && needsLetter) {
    return (
      <div className="bg-lavender flex h-full items-center justify-center">
        <div className="text-center">
          <p className="font-rounded text-plum text-xl font-bold">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    // tot-wood: the painted-garden skin. The orientation hint mounts inside the
    // tracing/sequencing screens (where the extra width matters), not at the
    // stage level like the other games.
    <div className="tot-wood h-full w-full">
      <GameStage withRotatePrompt={false}>
        {/* One painted garden behind every screen, not one per screen: the
            screens cross-fade over it without a dip, and a screen that
            scrolls (the letter shelf) cannot scroll the picture away. */}
        <TotWorld scene="garden" />
        <AnimatePresence>
          {screen === "splash" && !menu && (
            <motion.div key="splash" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <SplashScreen onComplete={handleSplashComplete} />
            </motion.div>
          )}

          {screen === "main-menu" && !menu && (
            <motion.div key="main-menu" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <MainMenuScreen
                onExitPortal={() => router.replace(PORTAL_ROUTE)}
                onSelectModule={handleSelectModule}
                only={lesson}
              />
            </motion.div>
          )}

          {screen === "home" && (
            <motion.div key="home" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <HomeScreen
                onContinue={handleContinue}
                onStartFromA={handleStartFromA}
                onSelectLetter={handleSelectLetter}
                onBack={handleGoHome}
              />
            </motion.div>
          )}

          {screen === "mode-select" && (
            <motion.div key="mode-select" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <ModeSelectScreen onSelect={handleModeSelected} />
            </motion.div>
          )}

          {screen === "tracing" && currentLetter && (
            <motion.div
              key={`tracing-${currentLetter.letter}`}
              className="absolute inset-0"
              {...SCREEN_TRANSITION}
            >
              <TracingScreen
                letter={currentLetter}
                mode={practiceMode ?? "five-star"}
                onComplete={handleTracingComplete}
                onHome={handleGoHome}
              />
            </motion.div>
          )}

          {screen === "celebration" && currentLetter && (
            <motion.div
              key={`celebration-${currentLetter.letter}`}
              className="absolute inset-0"
              {...SCREEN_TRANSITION}
            >
              <CelebrationScreen
                letter={currentLetter.letter}
                onAgain={handleAgain}
                onNext={handleNext}
              />
            </motion.div>
          )}

          {screen === "completion" && (
            // the module's last letter is traced: the report comes up over the
            // painted garden this game shows behind every screen
            <motion.div key="completion" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <GameEnd world={null} cheerId="cheer-you-did-it" />
            </motion.div>
          )}

          {screen === "sequencing" && (
            <motion.div key="sequencing" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <LetterSequencingScreen onHome={handleGoHome} />
            </motion.div>
          )}
        </AnimatePresence>
        {lesson && (
          <PlaceMenuLayer
            show={screen === "splash" || screen === "main-menu"}
            say={TAP_PLAY}
            onPlay={() => handleSelectModule(lesson)}
            onExit={() => router.replace(PORTAL_ROUTE)}
          />
        )}
      </GameStage>
    </div>
  );
}
