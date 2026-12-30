"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { PlaceMenuLayer, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { ChoiceScreen, type Choice } from "@shared/components/game/ChoiceScreen";
import { NavPillButton } from "@shared/components/ui/NavPillButton";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { useGameSession } from "@shared/hooks/useGameSession";
import { useSayOnEnter } from "@shared/hooks/useSayOnEnter";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { playClickSound } from "@shared/audio/sfx";
import { cheerFor } from "@shared/audio/cheers";
import { LeavePill } from "@shared/kits/puzzles/components/JfStage";
import { GameEnd } from "@shared/components/game/GameEnd";
import { CandyDefs } from "@shared/art/candy/CandyDefs";
import { FishArt } from "@games/feed-the-fish/components/FishArt";
import { FeedRound, FtfWorld } from "@games/feed-the-fish/components/FeedRound";
import {
  DONE_CLIP,
  MODULES,
  WELCOME_CLIP,
  type FishHue,
  type ModuleId,
} from "@games/feed-the-fish/constants/rounds";

/** GAME_DEV: no `mode="wait"`; the leaving screen takes no taps. */

type Screen = "pick" | "play" | "done";

const OPTIONS: readonly Choice<ModuleId>[] = [
  {
    value: "everyone",
    preview: "🐠🐟",
    label: "Feed Everyone",
    aria: "Play Feed Everyone: feed every fish until they all sleep",
    variant: "everyone",
  },
  {
    value: "colour",
    preview: "🐡🎨",
    label: "Feed the Colour Fish",
    aria: "Play Feed the Colour Fish: feed the fish of the colour you hear",
    variant: "colour",
  },
];

const WELCOME: readonly string[] = [WELCOME_CLIP];

const CAST: readonly FishHue[] = ["yellow", "pink", "orange", "green"];

/**
 * FEED THE FISH — a calm aquarium for children from two. Tap the water and
 * a flake drops in and sinks; the nearest hungry fish swims over and
 * nibbles it, grows a little, and once full drifts to its seaweed bed and
 * sleeps. Feed Everyone puts 2 to 4 hungry fish in each round; Feed the
 * Colour Fish names one colour and counts that fish's bites aloud.
 */
export function FeedTheFishGame() {
  const router = useRouter();
  /** Opened as ONE LESSON (Feed Everyone or Feed the Colour Fish): the home
   *  shows only its card, which (after the How to Play card) starts it, and
   *  every way back comes home to it. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey === "everyone" || lessonKey === "colour" ? lessonKey : undefined;
  const [screen, setScreen] = useState<Screen>("pick");
  const [mod, setMod] = useState<ModuleId>(lesson ?? "everyone");
  const [run, setRun] = useState(0);
  const exit = useCallback(() => router.replace(PORTAL_ROUTE), [router]);
  const toPick = useCallback(() => setScreen("pick"), []);
  const { gate } = useHowToPlay();
  /** A lesson's painted start menu stands in for the pick screen. */
  const menu = usePlaceMenu();
  const pick = (m: ModuleId) =>
    gate(() => {
      setMod(m);
      setRun((r) => r + 1);
      setScreen("play");
    }, m);

  useGameSession({
    screen,
    step: screen === "pick" ? "menu" : "play",
    onHistoryPop: (step) => (step === "menu" ? toPick() : setScreen("play")),
    // a lesson opens on the home too
    onEnter: () => setScreen("pick"),
    silentScreen: "pick",
  });

  return (
    <GameStage>
      <div className="ftf-root">
        {/* Letter Treats' lit gradients, for the fish and the sea friends */}
        <CandyDefs />
        <AnimatePresence>
          {screen === "pick" && !menu && (
            <motion.div key="pick" className="ftf-layer" {...SCREEN_TRANSITION}>
              <Pick only={lesson} onPick={pick} onExit={exit} />
            </motion.div>
          )}
          {screen === "play" && (
            <motion.div key={`play-${run}`} className="ftf-layer" {...SCREEN_TRANSITION}>
              <FeedRound info={MODULES[mod]} onDone={() => setScreen("done")} />
              <NavPillButton
                label="Back"
                ariaLabel={lesson ? "Back to the Feed the Fish home" : "Back to choosing a game"}
                tone="ocean"
                surface="strong"
                pinned
                onClick={() => {
                  playClickSound();
                  toPick();
                }}
              />
              <LeavePill className="ftf-leave" onExit={exit} />
            </motion.div>
          )}
          {screen === "done" && (
            <motion.div key="done" className="ftf-layer" {...SCREEN_TRANSITION}>
              <Done seed={run} />
            </motion.div>
          )}
        </AnimatePresence>
        {lesson && (
          <PlaceMenuLayer
            show={screen === "pick"}
            say={WELCOME}
            onPlay={() => pick(lesson)}
            onExit={exit}
          />
        )}
      </div>
    </GameStage>
  );
}

function Pick({
  only,
  onPick,
  onExit,
}: {
  /** Opened as ONE LESSON: only that module's card — the lesson's Play. */
  only?: ModuleId;
  onPick: (m: ModuleId) => void;
  onExit: () => void;
}) {
  useSayOnEnter(WELCOME);
  return (
    <ChoiceScreen
      keepLook
      title="Feed the Fish"
      subtitle={only ? undefined : "Pick a game!"}
      backdrop={<FtfWorld />}
      tone="ocean"
      backAriaLabel="Back to the game portal"
      onBack={onExit}
      onPick={onPick}
      options={only ? OPTIONS.filter((o) => o.value === only) : OPTIONS}
    />
  );
}

/** Every fish is asleep: the report comes up over the aquarium, and the four
 *  fish rain down with the stars. */
function Done({ seed }: { seed: number }) {
  const cast = useMemo(
    () =>
      CAST.map((h) => (
        <span key={h} className="ftf-cast">
          <FishArt hue={h} mood="content" />
        </span>
      )),
    []
  );
  return (
    <GameEnd world={<FtfWorld />} cheerId={cheerFor(seed + 1)} thenId={DONE_CLIP} cast={cast} />
  );
}
