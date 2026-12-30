"use client";

import { motion } from "framer-motion";
import { cssVars } from "@shared/styles/cssVars";
import { playClickSound } from "@shared/audio/sfx";
import { playClip, stopVoice } from "@shared/audio/voice";
import { useSayOnEnter } from "@shared/hooks/useSayOnEnter";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { PlaceMenu, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import type { ModuleInfo } from "@shared/kits/ng/constants/kit";
import { StarShape, TileFace, WoodCard } from "@shared/kits/wood-ui/components/WoodUi";
import { FruitPic, PlatePic, ThingPic } from "@games/number-groups/components/CmArt";
import { CmLeave, CmPrompt, Spots } from "@games/number-groups/components/CmKit";
import type { ModuleId } from "@games/number-groups/constants/rounds";

/** "Tap Play to start." — the one-lesson title screen's ask. */
const PLAY_CLIP = "instr-tap-play";

/**
 * Each module in miniature, built from its own pieces, so a child who can't
 * read the names still sees what each one is: a plate of three apples, a
 * card of three flowers with its number.
 */
export function ModuleMini({ id }: { id: ModuleId }) {
  if (id === "plates")
    return (
      <span className="cm-mini cm-mini--plate" aria-hidden="true">
        <PlatePic />
        <span className="cm-mini-food">
          <Spots count={3} art={<FruitPic fruit="apple" />} />
        </span>
      </span>
    );
  return (
    <span className="cm-mini cm-mini--card" aria-hidden="true">
      <span className="cm-mini-group">
        <Spots count={3} art={<ThingPic thing="flower" />} />
      </span>
      <TileFace n={3} />
    </span>
  );
}

function Stars({ earned, className = "" }: { earned: number; className?: string }) {
  return (
    <span className={`cm-stars ${className}`} role="img" aria-label={`${earned} of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className="cm-stars-item">
          <StarShape lit={i < earned} />
        </span>
      ))}
    </span>
  );
}

const POP = (delay: number) => ({
  initial: { scale: 0.6, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  transition: { type: "spring" as const, stiffness: 240, damping: 16, delay },
});

/* ── The title screen ─────────────────────────────────────────────────────── */

/**
 * THE TITLE SCREEN — the meadow, the game's name, and the game's two
 * modules as two wooden cards to tap, each with its picture, its name and
 * the best stars so far. Opened as ONE lesson (`solo`): that lesson's card
 * and the big green Play button every game has.
 */
export function CmHome({
  title,
  welcomeClip,
  modules,
  best,
  solo,
  onPick,
  onExitPortal,
}: {
  title: string;
  welcomeClip: string;
  modules: readonly ModuleInfo<ModuleId>[];
  best: Partial<Record<ModuleId, number>>;
  /** One module only: no choosing, one Play button. */
  solo: boolean;
  onPick: (m: ModuleId) => void;
  onExitPortal: () => void;
}) {
  const only = solo ? modules[0] : undefined;
  const ask = only ? PLAY_CLIP : "mouse-pick-one";
  useSayOnEnter(only ? [welcomeClip, only.clip, PLAY_CLIP] : [welcomeClip, ask]);
  const { gate } = useHowToPlay();
  const shown = only ? [only] : modules;
  // a lesson's painted start menu
  const menu = usePlaceMenu();
  if (menu && only)
    return (
      <PlaceMenu menu={menu} onPlay={() => gate(() => onPick(only.id))} onExit={onExitPortal} />
    );

  return (
    <div className={`cm-screen cm-home ${only ? "cm-home--solo" : ""}`}>
      <div className="cm-frame">
        <CmPrompt title={title} subtitle={only ? only.tag : "Pick one to play"} />
        {shown.map((m, i) => (
          <motion.div
            key={m.id}
            className="cm-pick-at"
            style={cssVars({ "--cm-px": only ? 0 : (i - 0.5) * 50 })}
            {...POP(0.1 + i * 0.1)}
          >
            <button
              type="button"
              className="cm-pick"
              data-module={m.id}
              disabled={!!only}
              onClick={() => {
                playClickSound();
                // drop the welcome still queued, then name the module; the
                // round's prompt queues after it
                stopVoice();
                gate(() => {
                  void playClip(m.clip);
                  onPick(m.id);
                }, m.id);
              }}
              aria-label={`${m.name}: ${m.tag}`}
            >
              <WoodCard className="cm-pick-card">
                <ModuleMini id={m.id} />
                <span className="cm-pick-name">{m.name}</span>
                <Stars earned={best[m.id] ?? 0} />
              </WoodCard>
            </button>
          </motion.div>
        ))}
        {only && (
          <motion.div className="cm-play-at" {...POP(0.25)}>
            <button
              type="button"
              className="ng-solo-btn font-rounded font-black"
              onClick={() => {
                playClickSound();
                // the welcome and the module's line were said here already:
                // drop what is still queued and go — the round says its prompt
                stopVoice();
                gate(() => onPick(only.id));
              }}
              aria-label={`Play ${title}`}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M6,3.5 L16.5,10 L6,16.5 Z" fill="currentColor" />
              </svg>
              Play
            </button>
          </motion.div>
        )}
      </div>
      <CmLeave onExitPortal={onExitPortal} />
    </div>
  );
}
