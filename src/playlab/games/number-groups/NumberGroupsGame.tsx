"use client";

import { useCallback, type ComponentType } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { useGameSession } from "@shared/hooks/useGameSession";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { ROUND_COUNT } from "@shared/kits/ng/constants/kit";
import type { ModuleScreen } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { NgComplete } from "@shared/kits/ng/components/NgComplete";
import { useNumberGroupsStore } from "@games/number-groups/store/numberGroupsStore";
import { MODULES, MODULE_IDS, VOICE, type ModuleId } from "@games/number-groups/constants/rounds";
import { PlatesRound } from "@games/number-groups/components/PlatesRound";
import { CardsRound } from "@games/number-groups/components/CardsRound";
import { CmHome } from "@games/number-groups/components/CmScreens";
import { CmWorld } from "@games/number-groups/components/CmWorld";

const TITLE = "Count & Match";

const ROUNDS: Record<ModuleId, ComponentType<RoundProps>> = {
  plates: PlatesRound,
  cards: CardsRound,
};

/** GAME_DEV: no `mode="wait"` on the screen router; the leaving screen takes no taps. */

function toBucket(screen: ModuleScreen): "menu" | "play" {
  return screen === "home" ? "menu" : "play";
}

/**
 * COUNT & MATCH (game id `number-groups`) — a number and the quantity it
 * names, 1 to 5, with real things to count. Two modules, each ONE mechanic
 * for four rounds: Count the Plates (tap a plate and count its fruit) and
 * Number Cards (drag each numeral to the card with that many).
 *
 * Painted art (`CmArt`, WebP in `public/games/number-groups/`) on one
 * meadow (`CmWorld`), with the Wood UI kit (`@shared/kits/wood-ui`) for its
 * cards, tiles, stars and ask, and the corner pills and Play every game has
 * (`StageNav`, `ng-solo-btn`). It runs on the shared
 * module store, round data checks, drag (`useMatchDrag`), session and lesson
 * plumbing — the same flow as the `NgShell` games: title screen → four
 * rounds of one module → the end (GameEnd).
 */
export function NumberGroupsGame() {
  const router = useRouter();
  /** Opened as ONE LESSON (one module): the game is that module alone — its
   *  own name on the ribbon and one Play button. */
  const lessonKey = useGameLesson();
  const lessonModule = MODULES.find((m) => m.id === lessonKey);
  const lessonId: ModuleId | undefined = MODULE_IDS.find((id) => id === lessonKey);
  const modules = lessonModule ? [lessonModule] : MODULES;
  const title = lessonModule?.name ?? TITLE;

  const { screen, module, round, misses, best } = useNumberGroupsStore();
  const { setScreen, toHome, start, advance, miss, record } = useNumberGroupsStore();

  const exitPortal = useCallback(() => router.replace(PORTAL_ROUTE), [router]);

  const handlePop = useCallback(
    (bucket: string) => {
      // in a lesson, only ever this lesson's own module (the store may still
      // hold another lesson of the same game)
      const mine = !lessonId || module === lessonId;
      if (bucket === "play" && module && mine)
        setScreen(round >= ROUND_COUNT ? "complete" : "play");
      else setScreen("home");
    },
    [setScreen, module, round, lessonId]
  );

  useGameSession({
    screen,
    step: toBucket(screen),
    onHistoryPop: handlePop,
    onEnter: () => toHome(),
    silentScreen: "home",
  });

  const Round = module ? ROUNDS[module] : null;
  const info = modules.find((m) => m.id === module);
  const solo = modules.length === 1;

  return (
    <GameStage>
      <CmWorld table={screen === "play"}>
        <AnimatePresence>
          {screen === "home" && (
            <motion.div key="home" className="cm-layer" {...SCREEN_TRANSITION}>
              <CmHome
                title={title}
                welcomeClip={VOICE.welcome}
                modules={modules}
                best={best}
                solo={solo}
                onPick={start}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}
          {screen === "play" && Round && round < ROUND_COUNT && (
            <motion.div key={`${module}-${round}`} className="cm-layer" {...SCREEN_TRANSITION}>
              <Round
                round={round}
                title={title}
                onDone={advance}
                onMiss={miss}
                onHome={toHome}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}
          {screen === "complete" && info && (
            <motion.div key="complete" className="cm-layer" {...SCREEN_TRANSITION}>
              {/* the meadow is behind every screen already (CmWorld) */}
              <NgComplete
                module={info.id}
                world={null}
                cheerSeed={modules.indexOf(info) + misses + 2}
                doneClip={VOICE.done}
                misses={misses}
                onRecord={record}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </CmWorld>
    </GameStage>
  );
}
