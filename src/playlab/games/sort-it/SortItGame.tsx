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
import { playClickSound } from "@shared/audio/sfx";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { useSortStore, type SortScreen } from "@games/sort-it/store/sortStore";
import { activitiesFor, type Rule } from "@games/sort-it/constants/activities";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { SortBoard } from "@games/sort-it/components/SortBoard";
import { ModuleScreen, SplashScreen } from "@games/sort-it/components/SortScreens";
import { BigSmallPal } from "@games/sort-it/components/BigSmallPal";
import { GameEnd } from "@shared/components/game/GameEnd";

/** Screens cross-fade (no `mode="wait"`); a leaving screen takes no taps. */

function toBucket(screen: SortScreen): "menu" | "pick" | "play" {
  if (screen === "splash") return "menu";
  if (screen === "pick") return "pick";
  return "play";
}

/**
 * SORT IT — classification for the pre-reading age.
 *
 * Two boards, a pile of things, and a rule shown rather than stated: each
 * board opens with one worked example and silhouettes of what is still to
 * come. Four activities alternate between sorting by SIZE (the same picture,
 * big and small) and sorting by KIND (food or animal, things that go or
 * animals) — one engine, because correctness is a comparison of groups and
 * never of positions.
 *
 * Every picture is Blend & Seek's Twemoji set and the grown-up is Key Quest's
 * teacher; the silhouettes are those same pictures with the colour taken out.
 */
export function SortItGame() {
  const router = useRouter();
  const { gate } = useHowToPlay();
  const { screen, rule, index, setScreen, beginModule, next } = useSortStore();

  /** Opened as ONE LESSON (Big or Small, or Where It Lives): it opens on the
   *  title like the whole game, the title's Play (after the card) goes
   *  straight into it, and every way back comes home to that title. */
  const lessonKey = useGameLesson();
  const lesson = lessonKey === "size" || lessonKey === "home" ? lessonKey : undefined;

  /** A lesson's painted start menu stands in for this game's own title screen. */
  const menu = usePlaceMenu();

  const activities = activitiesFor(rule);
  const activity = activities[Math.min(index, activities.length - 1)];

  const handlePop = useCallback(
    (bucket: string) => {
      // a lesson has no picker: its title is its home
      if (lesson && (bucket === "menu" || bucket === "pick")) setScreen("splash");
      else if (lesson && rule !== lesson) beginModule(lesson);
      else if (bucket === "menu") setScreen("splash");
      else if (bucket === "pick") setScreen("pick");
      else setScreen(index >= activities.length ? "complete" : "play");
    },
    [setScreen, beginModule, rule, index, activities.length, lesson]
  );

  useGameSession({
    screen,
    step: toBucket(screen),
    onHistoryPop: handlePop,
    onEnter: () => setScreen("splash"),
    silentScreen: "splash",
  });

  const exitPortal = useCallback(() => {
    playClickSound();
    router.replace(PORTAL_ROUTE);
  }, [router]);

  const pick = useCallback((r: Rule) => gate(() => beginModule(r), r), [beginModule, gate]);

  return (
    <GameStage>
      {/* `tot-wood`: the toddler series' painted look; one park behind every screen */}
      <div className="so-root tot-wood">
        <TotWorld scene="park" />
        <AnimatePresence>
          {screen === "splash" && !menu && (
            <motion.div key="splash" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <SplashScreen
                onStart={() => (lesson ? pick(lesson) : setScreen("pick"))}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}

          {screen === "pick" && (
            <motion.div key="pick" className="absolute inset-0" {...SCREEN_TRANSITION}>
              <ModuleScreen onPick={pick} onBack={() => setScreen("splash")} />
            </motion.div>
          )}

          {screen === "play" && index < activities.length && (
            <motion.div key={activity.id} className="absolute inset-0" {...SCREEN_TRANSITION}>
              {/* keyed by activity — every board mounts empty */}
              <SortBoard
                activity={activity}
                index={index}
                total={activities.length}
                onSolved={next}
                onBack={() => setScreen(lesson ? "splash" : "pick")}
                onExitPortal={exitPortal}
              />
            </motion.div>
          )}

          {screen === "complete" && (
            <motion.div key="complete" className="absolute inset-0" {...SCREEN_TRANSITION}>
              {/* everything is sorted: the report comes up over the park, the
                  pal cheering in the middle. No stars are counted: a sorting
                  round cannot be failed. */}
              <GameEnd
                world={
                  <div className="so-done">
                    <div className="so-splash-pal">
                      <BigSmallPal cheer />
                    </div>
                  </div>
                }
                cheerId="instr-sort-done"
              />
            </motion.div>
          )}
        </AnimatePresence>
        {lesson && (
          <PlaceMenuLayer
            show={screen === "splash"}
            say={TAP_PLAY}
            onPlay={() => pick(lesson)}
            onExit={exitPortal}
          />
        )}
      </div>
    </GameStage>
  );
}
