"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GameStage } from "@shared/components/game/GameStage";
import { GameEnd } from "@shared/components/game/GameEnd";
import { NavPillButton } from "@shared/components/ui/NavPillButton";
import { useGameSession } from "@shared/hooks/useGameSession";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { PlaceMenu, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { useSayOnEnter } from "@shared/hooks/useSayOnEnter";
import { SCREEN_TRANSITION } from "@shared/constants/transitions";
import { PORTAL_ROUTE } from "@shared/constants/routes";
import { useGameLesson } from "@shared/lesson/GameLesson";
import { playClickSound } from "@shared/audio/sfx";
import { playClip } from "@shared/audio/voice";
import { cheerFor } from "@shared/audio/cheers";
import { Playroom, LeavePill } from "@shared/kits/puzzles/components/JfStage";
import { BRICK_H, drawOrder, type Brick, type View } from "./geometry";
import { BrickArt, BrickDefsHost, LooseBrick, PlateArt } from "./BrickArt";
import { CONFETTI_COLORS, ConfettiBrick } from "./ConfettiBrick";

/** Little bricks rain at a game's end. */
const BRICK_CAST = CONFETTI_COLORS.map((color) => <ConfettiBrick key={color} color={color} />);

/** GAME_DEV: no `mode="wait"`; the leaving screen takes no taps. */

type Screen = "splash" | "play" | "done";

export interface PlayApi {
  /** The whole game is finished (see GameEnd). */
  finish: () => void;
  /** Back to this game's own title screen. */
  home: () => void;
  exit: () => void;
}

interface BrickShellProps {
  title: string;
  /** One line under the title. */
  tagline: string;
  /** A little model shown on the title screen. */
  hero: readonly Brick[];
  heroPlate: { w: number; d: number };
  /** Spoken as the title screen opens. */
  welcomeClip?: string;
  /** Spoken at the end, after the cheer. */
  doneClip?: string;
  /** One activity: the Play button starts it. */
  play?: (api: PlayApi) => ReactNode;
  /** Or several: the title screen shows one card per module instead. */
  modules?: readonly ShellModule[];
  /** The world behind every screen; default: the playroom. */
  world?: ReactNode;
}

export interface ShellModule {
  id: string;
  label: string;
  /** Spoken when the card is tapped, before play starts. */
  clip?: string;
  hero: readonly Brick[];
  heroPlate: { w: number; d: number };
  plateColor?: string;
  doneClip?: string;
  play: (api: PlayApi) => ReactNode;
}

/**
 * The frame every brick game shares: a title screen with the game's own
 * little model, the play screen the game draws, and the end; the pill
 * navigation (Back → this game's title, Back to Games → the portal); the
 * session (music, history); and the one shared set of brick gradients.
 */
export function BrickShell({
  title,
  tagline,
  hero,
  heroPlate,
  welcomeClip,
  doneClip,
  play,
  modules,
  world,
}: BrickShellProps) {
  /** Opened as ONE LESSON (one module): the title screen shows one Play
   *  button for that module (no module cards), and its Play goes straight
   *  into it. Back from play comes home to this title, as in the whole game. */
  const lessonKey = useGameLesson();
  const lessonIndex = modules?.findIndex((m) => m.id === lessonKey) ?? -1;
  const inLesson = lessonIndex >= 0;
  const [mod, setMod] = useState(inLesson ? lessonIndex : 0);
  const active = modules?.[mod];
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>("splash");
  const [run, setRun] = useState(0);
  const { gate } = useHowToPlay();

  const exit = useCallback(() => router.replace(PORTAL_ROUTE), [router]);
  const home = useCallback(() => setScreen("splash"), []);
  const finish = useCallback(() => setScreen("done"), []);

  useGameSession({
    screen,
    step: screen === "splash" ? "menu" : "play",
    onHistoryPop: (step) => (step === "menu" ? home() : setScreen("play")),
    onEnter: () => {
      if (inLesson) setMod(lessonIndex);
      setScreen("splash");
    },
  });

  const api = useMemo(() => ({ finish, home, exit }), [finish, home, exit]);

  return (
    <GameStage>
      <div className="bk-root">
        <BrickDefsHost />
        <AnimatePresence>
          {screen === "splash" && (
            <motion.div key="splash" className="bk-layer" {...SCREEN_TRANSITION}>
              <Splash
                title={title}
                tagline={inLesson && modules ? modules[lessonIndex].label : tagline}
                hero={inLesson && modules ? modules[lessonIndex].hero : hero}
                heroPlate={inLesson && modules ? modules[lessonIndex].heroPlate : heroPlate}
                welcomeClip={welcomeClip}
                // a lesson is one module: one Play button, no module cards
                modules={inLesson ? undefined : modules}
                world={world}
                onPlay={(picked) => {
                  const i = inLesson ? lessonIndex : picked;
                  // The "How to Play" card opens first; play starts on its Play.
                  gate(() => {
                    const clip = modules?.[i]?.clip;
                    if (clip) void playClip(clip);
                    setMod(i);
                    setRun((r) => r + 1);
                    setScreen("play");
                  }, modules?.[i]?.id);
                }}
                onExit={exit}
              />
            </motion.div>
          )}
          {screen === "play" && (
            <motion.div key={`play-${run}`} className="bk-layer" {...SCREEN_TRANSITION}>
              {world ?? <Playroom />}
              <NavPillButton
                label="Back"
                ariaLabel="Back to the start of this game"
                tone="builder"
                surface="strong"
                pinned
                onClick={() => {
                  playClickSound();
                  home();
                }}
              />
              <LeavePill className="bk-leave" onExit={exit} />
              {active ? active.play(api) : play?.(api)}
            </motion.div>
          )}
          {screen === "done" && (
            <motion.div key="done" className="bk-layer" {...SCREEN_TRANSITION}>
              <GameEnd
                world={world ?? <Playroom roomy />}
                cast={BRICK_CAST}
                cheerId={cheerFor(run + title.length)}
                thenId={active?.doneClip ?? doneClip}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GameStage>
  );
}

/** A small fixed model, drawn with the board's own renderer. */
export function ModelView({
  bricks,
  plate,
  size,
  yaw = -0.62,
  pitch = 0.62,
  levels,
  plateColor,
}: {
  bricks: readonly Brick[];
  plate: { w: number; d: number };
  size: number;
  yaw?: number;
  pitch?: number;
  levels?: number;
  plateColor?: string;
}) {
  const lv = levels ?? Math.max(2, ...bricks.map((b) => b.y + 1));
  const diag = Math.hypot(plate.w, plate.d);
  const tall = lv * BRICK_H * Math.cos(pitch);
  const scale = Math.min(
    (size * 0.92) / diag,
    (size * 0.9) / (diag * Math.sin(pitch) + tall + 0.6)
  );
  const view: View = {
    yaw,
    pitch,
    scale,
    ox: size / 2,
    oy: size / 2 + (tall * scale) / 2,
    cx: plate.w / 2,
    cz: plate.d / 2,
  };
  const ordered = drawOrder(bricks, view);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="bk-model" aria-hidden="true">
      <PlateArt w={plate.w} d={plate.d} view={view} color={plateColor} />
      {ordered.map((b) => (
        <g key={b.id}>
          <BrickArt brick={b} view={view} />
        </g>
      ))}
    </svg>
  );
}

function Splash({
  title,
  tagline,
  hero,
  heroPlate,
  welcomeClip,
  modules,
  world,
  onPlay,
  onExit,
}: {
  title: string;
  tagline: string;
  hero: readonly Brick[];
  heroPlate: { w: number; d: number };
  welcomeClip?: string;
  modules?: readonly ShellModule[];
  world?: ReactNode;
  onPlay: (module: number) => void;
  onExit: () => void;
}) {
  useSayOnEnter(welcomeClip ? [welcomeClip] : []);
  // a lesson with a painted start menu (one Play, no module cards)
  const menu = usePlaceMenu();
  if (menu && !modules) return <PlaceMenu menu={menu} onPlay={() => onPlay(0)} onExit={onExit} />;
  return (
    <div className="bk-splash">
      {world ?? <Playroom roomy />}
      <NavPillButton
        label="Back to Games"
        ariaLabel="Back to the game portal"
        tone="builder"
        surface="strong"
        pinned
        onClick={() => {
          playClickSound();
          onExit();
        }}
      />
      <div className="bk-splash-col pl-safe-center">
        {!modules && (
          <motion.div
            className="bk-splash-hero"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 180, damping: 18 }}
          >
            <ModelView bricks={hero} plate={heroPlate} size={420} />
          </motion.div>
        )}
        <div className="pl-title-card">
          <h1 className="bk-title font-rounded font-black">{title}</h1>
          <p className="bk-tagline font-rounded font-bold">{tagline}</p>
        </div>
        {modules ? (
          <div className="bk-modules">
            {modules.map((m, i) => (
              <motion.button
                key={m.id}
                className="bk-module font-rounded font-black"
                onClick={() => {
                  playClickSound();
                  onPlay(i);
                }}
                initial={{ y: 18, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 + i * 0.08, type: "spring", stiffness: 240, damping: 20 }}
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.04 }}
                aria-label={`Play ${m.label}`}
              >
                <span className="bk-module-model">
                  <ModelView
                    bricks={m.hero}
                    plate={m.heroPlate}
                    size={220}
                    plateColor={m.plateColor}
                  />
                </span>
                <span className="bk-module-label">{m.label}</span>
              </motion.button>
            ))}
          </div>
        ) : (
          <motion.button
            className="bk-play font-rounded font-black"
            onClick={() => {
              playClickSound();
              onPlay(0);
            }}
            whileTap={{ scale: 0.94 }}
            whileHover={{ scale: 1.04 }}
            aria-label={`Play ${title}`}
          >
            <span className="bk-play-brick">
              <LooseBrick w={2} d={2} color="yellow" size={54} />
            </span>
            Play
          </motion.button>
        )}
      </div>
    </div>
  );
}
