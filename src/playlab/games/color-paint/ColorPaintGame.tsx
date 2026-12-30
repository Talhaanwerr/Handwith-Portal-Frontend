"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { PlaceMenuLayer, TAP_PLAY, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { CandyDefs } from "@shared/art/candy/CandyDefs";
import { useGameSession } from "@shared/hooks/useGameSession";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { stopVoice } from "@shared/audio/voice";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { usePaintStore, type PaintScreen } from "@games/color-paint/store/paintStore";
import { ACTIVITIES } from "@games/color-paint/constants/activities";
import { PaintSplash } from "@games/color-paint/components/PaintSplash";
import { PaintIntro } from "@games/color-paint/components/PaintIntro";
import { PaintLevel } from "@games/color-paint/components/PaintLevel";
import { GameEnd } from "@shared/components/game/GameEnd";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";

/** Screens cross-fade (no `mode="wait"`); the leaving one takes no taps. */

/**
 * History step for a screen. The seven objects all collapse into "play", so
 * painting never spams history; the intro is its own step so browser Back
 * from the easel lands on "Let's paint!" rather than leaving the game.
 */
function toStep(screen: PaintScreen): string {
  return screen === "level" || screen === "finale" ? "play" : screen;
}

/**
 * COLOR & PAINT — the portal's splash → intro → play → finale shape.
 *
 * Seven objects, one colour each, one easel, in the toddler series' painted
 * art room. Everything else around the easel is Candy Land: the same splash
 * system, the same Bee, the same buttons and celebration overlay as Candy
 * ABC. What is new is only the easel itself.
 */
export function ColorPaintGame() {
  const router = useRouter();
  const { gate } = useHowToPlay();
  /** A lesson's painted start menu stands in for this game's own title screen. */
  const menu = usePlaceMenu();
  const { screen, index, setScreen, advance, finish } = usePaintStore();

  const handlePop = useCallback(
    (step: string) => {
      stopVoice();
      if (step === "intro") setScreen("intro");
      else if (step === "play") setScreen(index >= ACTIVITIES.length ? "finale" : "level");
      else setScreen("splash");
    },
    [setScreen, index]
  );

  useGameSession({
    screen,
    step: toStep(screen),
    onHistoryPop: handlePop,
    onEnter: () => setScreen("splash"),
  });

  const exitPortal = useCallback(() => {
    stopVoice();
    router.replace(PORTAL_ROUTE);
  }, [router]);

  /** One object finished: the next one, or the end. */
  const onObjectDone = useCallback(() => {
    if (!advance()) finish();
  }, [advance, finish]);

  const activity = ACTIVITIES[Math.min(index, ACTIVITIES.length - 1)];

  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="cp-game tot-wood">
      {/* the gradients Bee and the sparkles are painted with */}
      <CandyDefs />
      <GameStage>
        <AnimatePresence>
          {screen === "splash" && !menu && (
            <motion.div key="splash" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <PaintSplash
                onPlay={() => gate(() => setScreen("intro"))}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}
          {screen === "intro" && (
            <motion.div key="intro" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <PaintIntro
                onStart={() => setScreen("level")}
                onExitPortal={exitPortal}
                onBack={menu ? () => setScreen("splash") : undefined}
              />
            </motion.div>
          )}
          {screen === "level" && (
            // Keyed by object: each one mounts fresh, so no paint, phase or
            // audio can leak from one picture into the next.
            <motion.div
              key={`level-${activity.id}`}
              className="absolute inset-0"
              {...SCREEN_TRANSITION}
            >
              <PaintLevel
                activity={activity}
                index={index}
                total={ACTIVITIES.length}
                onDone={onObjectDone}
                onBack={() => setScreen("intro")}
              />
            </motion.div>
          )}
          {screen === "finale" && (
            // all seven are painted: the report comes up over the art room
            <motion.div key="finale" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <GameEnd world={<TotWorld scene="artroom" />} cheerId="cheer-you-did-it" />
            </motion.div>
          )}
        </AnimatePresence>
        <PlaceMenuLayer
          show={screen === "splash"}
          say={TAP_PLAY}
          onPlay={() => gate(() => setScreen("intro"))}
          onExit={exitPortal}
        />
      </GameStage>
    </div>
  );
}
