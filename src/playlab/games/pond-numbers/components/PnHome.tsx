"use client";

import { motion } from "framer-motion";
import { NavPillButton } from "@shared/components/ui/NavPillButton";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { PlaceMenu, usePlaceMenu } from "@shared/components/game/PlaceMenu";
import { playClickSound } from "@shared/audio/sfx";
import { playClip, clipText } from "@shared/audio/voice";
import { useSayOnEnter } from "@shared/hooks/useSayOnEnter";
import { Mushi } from "@shared/art/Friend";
import { DotFace, Frog } from "@shared/art/PondArt";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import type { ModuleId } from "@shared/art/pond-numbers/rounds";

/** What the teacher asks for: a card of the two, or — when the screen is one
 *  lesson's — its Play button. */
const PICK_CLIP = "mouse-pick-one";
const PLAY_CLIP = "instr-tap-play";
const ENTER_LINES = ["pond-welcome", PICK_CLIP];
const LESSON_LINES = ["pond-welcome", PLAY_CLIP];

/** What each card says when it is tapped. */
const MODE_CLIPS: Record<ModuleId, string> = {
  quick: "pond-mode-quick",
  more: "pond-mode-more",
};

/**
 * What tells a child the card starts the game: a small ▶ on each of the two
 * cards, or — on a lesson's single card — a real Play button with the word.
 */
function Go({ solo }: { solo: boolean }) {
  return solo ? (
    <span className="pn-mode-play font-rounded font-black" aria-hidden="true">
      <svg viewBox="0 0 20 20">
        <path d="M6,3.5 L16.5,10 L6,16.5 Z" fill="currentColor" />
      </svg>
      Play
    </span>
  ) : (
    <span className="pn-mode-go" aria-hidden="true">
      ▶
    </span>
  );
}

/**
 * THE TITLE SCREEN — the game's home: the name on a plate, the teacher in the
 * garden, and one big card per module showing it in miniature (a card of dots;
 * frogs on a log with one more hopping on), so a child who can't read the
 * labels can still choose. Opened as one lesson it shows that lesson's card
 * alone, wide, with a Play button on it.
 */
export function PnHome({
  only,
  onPick,
  onExitPortal,
}: {
  /** Opened as ONE LESSON: only that module's card — the lesson's Play. */
  only?: ModuleId;
  onPick: (module: ModuleId) => void;
  onExitPortal: () => void;
}) {
  const solo = only !== undefined;
  useSayOnEnter(solo ? LESSON_LINES : ENTER_LINES);
  const { gate } = useHowToPlay();

  const open = (m: ModuleId) => {
    // the How to Play card opens first; the card names itself (the round's own
    // prompt queues after it) and the round starts when Play is pressed there
    gate(() => {
      void playClip(MODE_CLIPS[m]);
      onPick(m);
    }, m);
  };
  const pick = (m: ModuleId) => {
    playClickSound();
    open(m);
  };

  // a lesson's painted start menu
  const menu = usePlaceMenu();
  if (menu && only)
    return <PlaceMenu menu={menu} onPlay={() => open(only)} onExit={onExitPortal} />;

  return (
    <div className="pn-screen pn-home">
      <TotWorld scene="garden" />

      <div className="pn-teacher-slot pn-teacher-slot--home" aria-hidden="true">
        <Mushi cheer={false} say={clipText(solo ? PLAY_CLIP : PICK_CLIP)} />
      </div>

      <div className="pn-home-col">
        <motion.div
          className="pn-title-plate"
          initial={{ y: -22, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 210, damping: 18 }}
        >
          <span className="pn-title-icon" aria-hidden="true">
            <Frog />
          </span>
          <h1 className="pn-title font-rounded font-black">Pond Numbers</h1>
          <span className="pn-title-icon" aria-hidden="true">
            <Frog />
          </span>
        </motion.div>

        <div className="pn-modes">
          {only !== "more" && (
            <motion.button
              type="button"
              className={`pn-mode pn-mode--quick ${solo ? "pn-mode--solo" : ""}`}
              onClick={() => pick("quick")}
              initial={{ y: 26, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.12, type: "spring", stiffness: 220, damping: 19 }}
              whileTap={{ scale: 0.96 }}
              aria-label={`${solo ? "Play " : ""}Quick Look: see the dots for a moment, then say how many`}
            >
              <span className="pn-mini pn-mini--quick" aria-hidden="true">
                <span className="pn-mini-card">
                  <DotFace count={5} color="#E5484D" />
                </span>
              </span>
              <span className="pn-mode-name font-rounded font-black">Quick Look</span>
              <span className="pn-mode-tag font-rounded font-bold">How many dots did you see?</span>
              <Go solo={solo} />
            </motion.button>
          )}

          {only !== "quick" && (
            <motion.button
              type="button"
              className={`pn-mode pn-mode--more ${solo ? "pn-mode--solo" : ""}`}
              onClick={() => pick("more")}
              initial={{ y: 26, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.22, type: "spring", stiffness: 220, damping: 19 }}
              whileTap={{ scale: 0.96 }}
              aria-label={`${solo ? "Play " : ""}One More: one more frog hops on the log, how many now?`}
            >
              <span className="pn-mini pn-mini--more" aria-hidden="true">
                <span className="pn-mini-log">
                  <span className="pn-mini-frog">
                    <Frog />
                  </span>
                  <span className="pn-mini-frog">
                    <Frog />
                  </span>
                  <span className="pn-mini-frog pn-mini-frog--hop">
                    <Frog />
                  </span>
                </span>
                <span className="pn-mini-plus font-rounded font-black">+1</span>
              </span>
              <span className="pn-mode-name font-rounded font-black">One More</span>
              <span className="pn-mode-tag font-rounded font-bold">One more frog hops on!</span>
              <Go solo={solo} />
            </motion.button>
          )}
        </div>
      </div>

      <NavPillButton
        label="Back to Games"
        ariaLabel="Back to the game portal"
        tone="jungle"
        surface="strong"
        pinned
        onClick={() => {
          playClickSound();
          onExitPortal();
        }}
      />
    </div>
  );
}
