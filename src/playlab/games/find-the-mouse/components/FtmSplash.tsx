"use client";

import { motion } from "framer-motion";
import { NavPillButton } from "@shared/components/ui/NavPillButton";
import { playClickSound } from "@shared/audio/sfx";
import { playClip, clipText } from "@shared/audio/voice";
import { useSayOnEnter } from "@shared/hooks/useSayOnEnter";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { Mushi } from "@shared/art/Friend";
import { Picture } from "@shared/art/PictureArt";
import { Kitchen, MouseHead } from "@games/find-the-mouse/components/SceneArt";
import type { FtmMode } from "@games/find-the-mouse/store/findTheMouseStore";

/** What the teacher asks for: a card of the two, or — when the screen is one
 *  lesson's — its Play button. */
const PICK_CLIP = "mouse-pick-one";
const PLAY_CLIP = "instr-tap-play";
const ENTER_LINES = ["mouse-welcome", PICK_CLIP];
export const LESSON_LINES = ["mouse-welcome", PLAY_CLIP];

/** What each card says when it is tapped. */
export const MODE_CLIPS: Record<FtmMode, string> = {
  peek: "mouse-mode-peek",
  count: "mouse-mode-count",
};

/**
 * What tells a child the card starts the game: a small ▶ on each of the two
 * cards, or — on a lesson's single card — a real Play button with the word.
 */
function Go({ solo }: { solo: boolean }) {
  return solo ? (
    <span className="ftm-mode-play font-rounded font-black" aria-hidden="true">
      <svg viewBox="0 0 20 20">
        <path d="M6,3.5 L16.5,10 L6,16.5 Z" fill="currentColor" />
      </svg>
      Play
    </span>
  ) : (
    <span className="ftm-mode-go" aria-hidden="true">
      ▶
    </span>
  );
}

/**
 * THE TITLE SCREEN — the game's home. The name on a big plate, the teacher
 * inviting the child in, and one big card per way to play, each showing the
 * game in miniature (a mouse peeking from a hole; three mice to count) so a
 * child who can't read the label can still choose. Opened as one lesson it
 * shows that lesson's card alone, wide, with a Play button on it.
 *
 * Deliberately NOT the shared ChoiceScreen: its plates take a text preview,
 * and these cards need a picture of the game on them.
 */
export function FtmSplash({
  only,
  onPick,
  onExitPortal,
}: {
  /** Opened as ONE LESSON: only that mode's card — the lesson's Play. */
  only?: FtmMode;
  onPick: (mode: FtmMode) => void;
  onExitPortal: () => void;
}) {
  const solo = only !== undefined;
  useSayOnEnter(solo ? LESSON_LINES : ENTER_LINES);
  const { gate } = useHowToPlay();

  const pick = (mode: FtmMode) => {
    playClickSound();
    gate(() => {
      // the card names itself — the round's own prompt queues after it
      void playClip(MODE_CLIPS[mode]);
      onPick(mode);
    }, mode);
  };

  return (
    <div className="ftm-screen ftm-splash">
      <Kitchen />

      <div className="ftm-teacher-slot ftm-teacher-slot--splash" aria-hidden="true">
        <Mushi cheer={false} say={clipText(solo ? PLAY_CLIP : PICK_CLIP)} />
      </div>

      <div className="ftm-splash-col">
        <motion.div
          className="ftm-title-plate"
          initial={{ y: -22, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 210, damping: 18 }}
        >
          <span className="ftm-title-icon" aria-hidden="true">
            <Picture id="cheese" />
          </span>
          <h1 className="ftm-title font-rounded font-black">Where Is the Mouse?</h1>
          <span className="ftm-title-icon" aria-hidden="true">
            <Picture id="mouse" />
          </span>
        </motion.div>

        <div className="ftm-modes">
          {only !== "count" && (
            <motion.button
              type="button"
              className={`ftm-mode ftm-mode--peek ${solo ? "ftm-mode--solo" : ""}`}
              onClick={() => pick("peek")}
              initial={{ y: 26, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.12, type: "spring", stiffness: 220, damping: 19 }}
              whileTap={{ scale: 0.96 }}
              aria-label={`${solo ? "Play " : ""}Peek-a-Mouse: watch which hole the mouse peeks from, then tap that hole`}
            >
              <span className="ftm-mini" aria-hidden="true">
                <span className="ftm-mini-hole" />
                <span className="ftm-mini-hole">
                  <span className="ftm-mini-mask">
                    <span className="ftm-mini-head ftm-mini-head--peekaboo">
                      <MouseHead />
                    </span>
                  </span>
                </span>
                <span className="ftm-mini-hole" />
              </span>
              <span className="ftm-mode-name font-rounded font-black">Peek-a-Mouse</span>
              <span className="ftm-mode-tag font-rounded font-bold">Watch where it hides</span>
              <Go solo={solo} />
            </motion.button>
          )}

          {only !== "peek" && (
            <motion.button
              type="button"
              className={`ftm-mode ftm-mode--count ${solo ? "ftm-mode--solo" : ""}`}
              onClick={() => pick("count")}
              initial={{ y: 26, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.22, type: "spring", stiffness: 220, damping: 19 }}
              whileTap={{ scale: 0.96 }}
              aria-label={`${solo ? "Play " : ""}Count the Mice: count how many mice are peeking, then tap the number`}
            >
              <span className="ftm-mini" aria-hidden="true">
                {[1, 2, 3].map((n) => (
                  <span key={n} className="ftm-mini-hole">
                    <span className="ftm-mini-mask">
                      <span className="ftm-mini-head">
                        <MouseHead />
                      </span>
                    </span>
                    <span className="ftm-mini-num font-rounded font-black">{n}</span>
                  </span>
                ))}
              </span>
              <span className="ftm-mode-name font-rounded font-black">Count the Mice</span>
              <span className="ftm-mode-tag font-rounded font-bold">How many can you see?</span>
              <Go solo={solo} />
            </motion.button>
          )}
        </div>
      </div>

      <NavPillButton
        label="Back to Games"
        ariaLabel="Back to the game portal"
        tone="kitchen"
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
