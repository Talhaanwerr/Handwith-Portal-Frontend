"use client";

import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { cssVars } from "@shared/styles/cssVars";
import { unit } from "@shared/utils/hash";
import { playClickSound } from "@shared/audio/sfx";
import { clipText, playClip, stopVoice } from "@shared/audio/voice";
import { cheerFor } from "@shared/audio/cheers";
import { useSayOnEnter } from "@shared/hooks/useSayOnEnter";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { useFinaleCheer } from "@shared/kits/puzzles/components/Cheer";
import { ROUND_COUNT, starsFor, type ModuleInfo } from "@shared/kits/ng/constants/kit";
import { StarShape, TileFace, WoodCard } from "@shared/kits/wood-ui/components/WoodUi";
import { FruitPic, GiftPic, PlatePic, ThingPic } from "@games/number-groups/components/CmArt";
import { CmButton, CmLeave, CmPrompt, Spots } from "@games/number-groups/components/CmKit";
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
 * THE TITLE SCREEN — the meadow, Mei with the game's name, and the game's two
 * modules as two wooden cards to tap, each with its picture, its name and
 * the best stars so far. Opened as ONE lesson (`solo`): that lesson's card
 * and one big green Play button.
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
            <CmButton
              tone="green"
              icon="play"
              label="Play"
              ariaLabel={`Play ${title}`}
              onClick={() => {
                // the welcome and the module's line were said here already:
                // drop what is still queued and go — the round says its prompt
                stopVoice();
                gate(() => onPick(only.id));
              }}
            />
          </motion.div>
        )}
      </div>
      <CmLeave onExitPortal={onExitPortal} />
    </div>
  );
}

/* ── The finish ───────────────────────────────────────────────────────────── */

const CONFETTI = ["#ffc21f", "#ff5c8a", "#4ba3ff", "#3fd3a5", "#9b6bff", "#ff9a2e"];

/**
 * THE FINISH — a present on the meadow with light turning behind it. The
 * stars the run earned (from how few misses it took) rise above it one by
 * one, Mei cheers in her card, confetti falls, and three buttons lead on:
 * Play again, Pick another (not in a one-lesson game), Back to Games.
 */
export function CmDone({
  info,
  cheerSeed,
  doneClip,
  misses,
  solo,
  onPlayAgain,
  onChoose,
  onExitPortal,
  onRecord,
}: {
  info: ModuleInfo<ModuleId>;
  cheerSeed: number;
  /** The game's own line, said after the cheer. */
  doneClip: string;
  misses: number;
  solo: boolean;
  onPlayAgain: () => void;
  onChoose: () => void;
  onExitPortal: () => void;
  onRecord: (m: ModuleId, stars: number) => void;
}) {
  const stars = starsFor(misses);
  const cheerId = useMemo(() => cheerFor(cheerSeed), [cheerSeed]);

  useEffect(() => {
    onRecord(info.id, stars);
  }, [info.id, stars, onRecord]);

  useFinaleCheer(cheerId, doneClip);

  return (
    <div className="cm-screen cm-done">
      <div className="cm-confetti" aria-hidden="true">
        {Array.from({ length: 22 }, (_, i) => (
          <span
            key={i}
            className="cm-confetto"
            style={cssVars({
              "--cm-x": `${(4 + unit(i * 17 + 3) * 92).toFixed(1)}%`,
              "--cm-c": CONFETTI[i % CONFETTI.length],
              "--cm-d": `${(unit(i * 5 + 1) * 2.4).toFixed(2)}s`,
              "--cm-t": `${(2.8 + unit(i * 11 + 7) * 1.8).toFixed(2)}s`,
              "--cm-r": `${Math.round(unit(i * 3 + 2) * 360)}deg`,
            })}
          />
        ))}
      </div>

      <div className="cm-frame">
        <CmPrompt
          cheer
          title={clipText(cheerId)}
          subtitle={`${info.name} · ${ROUND_COUNT} rounds`}
        />

        <span className="cm-burst" aria-hidden="true" />
        <motion.span
          className="cm-gift"
          aria-hidden="true"
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 13, delay: 0.3 }}
        >
          <GiftPic />
        </motion.span>
        <div className="cm-prize-stars" role="img" aria-label={`${stars} of 3 stars`}>
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="cm-prize-star"
              data-i={i}
              initial={{ y: 60, scale: 0.2, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 230, damping: 13, delay: 0.95 + i * 0.22 }}
            >
              <StarShape lit={i < stars} />
            </motion.span>
          ))}
        </div>

        <div className="cm-done-buttons">
          <CmButton tone="green" icon="replay" label="Play again" onClick={onPlayAgain} />
          {!solo && <CmButton label="Pick another" onClick={onChoose} />}
        </div>
      </div>
      <CmLeave onExitPortal={onExitPortal} />
    </div>
  );
}
