"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { PlaceMenuLayer, TAP_PLAY, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { useGameSession } from "@shared/hooks/useGameSession";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { useHuntStore, type HuntScreen } from "@games/letter-hunt/store/huntStore";
import { HuntSplash, HuntHome } from "@games/letter-hunt/components/HuntScreens";
import { HuntLevel } from "@games/letter-hunt/components/HuntLevel";
import { HuntComplete } from "@games/letter-hunt/components/HuntComplete";
import { HuntModeSelect } from "@games/letter-hunt/components/HuntModeSelect";

/**
 * Coarse history bucket for this game's screen graph.
 *
 * mode-select deliberately shares the "menu" bucket with splash/home rather
 * than owning a step of its own. Giving it a step made Back from an active
 * hunt pop to the mode picker — which is not a place the child was retreating
 * *to*, it is a gate they already passed through. The hierarchy the UX implies
 * is menu (choose letter / choose mode) → play, so that is what history models:
 *
 *   Back during a hunt  →  HOME
 *
 * The finale sits with gameplay, so Back from it returns home rather than
 * dropping out of the game entirely.
 */
/** Screens cross-fade (no mode="wait"), so a leaving screen must not take taps. */

function toBucket(screen: HuntScreen): "menu" | "play" {
  return screen === "level" || screen === "complete" ? "play" : "menu";
}

export function LetterHuntGame() {
  const router = useRouter();
  const { screen, setScreen, setCase } = useHuntStore();
  /** Opened as ONE LESSON (ABC or abc): splash → that case's home → Play
   *  (the How to Play card) → Free / 5 Star → the hunt. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey === "upper" || lessonKey === "lower" ? lessonKey : undefined;
  /** A lesson's painted start menu stands in for the splash. Its Play shows the
   *  How to Play card and opens the letter page, which then starts straight away. */
  const menu = usePlaceMenu();
  const { gate } = useHowToPlay();

  // Back button: from "level" (play), returns to "home" (menu) instead of
  // exiting straight to the portal. "play" popped-to has no meaningful target
  // here (you can only reach play going forward from home), so nothing to do —
  // the forward push that created it already put the right screen in place.
  const handlePop = useCallback(
    (bucket: string) => {
      // "menu" always resolves to home specifically — a safe, always-valid
      // landing spot, and the screen the child expects Back to reach.
      if (bucket === "menu") setScreen("home");
      // Restore the round when history says "play" (reload, forward-nav,
      // re-entry with a stale ?step=play URL) — ignoring it left the game on
      // a menu screen while the URL claimed play, so the next Back press
      // appeared to do nothing (the space-letters routing bug, fixed
      // portal-wide).
      else if (bucket === "play") setScreen(useHuntStore.getState().run ? "level" : "home");
    },
    [setScreen]
  );

  useGameSession({
    screen,
    step: toBucket(screen),
    onHistoryPop: handlePop,
    // always enter through the short splash — a lesson too, with its case
    // already set (the home then offers only that case's letters)
    onEnter: () => {
      if (lesson) setCase(lesson);
      setScreen("splash");
    },
  });

  return (
    <GameStage>
      {/* `tot-wood`: the toddler series' painted look (white boards and cards) */}
      <div className="hunt-game tot-wood">
        <AnimatePresence>
          {screen === "splash" && !menu && (
            <motion.div key="splash" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <HuntSplash />
            </motion.div>
          )}
          {screen === "home" && (
            <motion.div key="home" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <HuntHome onExitPortal={() => router.replace(PORTAL_ROUTE)} />
            </motion.div>
          )}
          {screen === "mode-select" && (
            <motion.div key="mode-select" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <HuntModeSelect onExitPortal={() => router.replace(PORTAL_ROUTE)} />
            </motion.div>
          )}
          {screen === "level" && (
            <motion.div key="level" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <HuntLevel />
            </motion.div>
          )}
          {screen === "complete" && (
            <motion.div key="complete" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <HuntComplete />
            </motion.div>
          )}
        </AnimatePresence>
        {lesson && (
          <PlaceMenuLayer
            show={screen === "splash"}
            say={TAP_PLAY}
            onPlay={() => gate(() => setScreen("home"))}
            onExit={() => router.replace(PORTAL_ROUTE)}
          />
        )}
      </div>
    </GameStage>
  );
}
