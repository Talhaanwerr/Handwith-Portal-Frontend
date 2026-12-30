"use client";

import { GameEnd } from "@shared/components/game/GameEnd";
import { cheerFor } from "@shared/audio/cheers";
import { Mushi } from "@shared/art/Friend";
import { Kitchen, MouseHead } from "@games/find-the-mouse/components/SceneArt";
import { starsFor } from "@games/find-the-mouse/constants/scene";
import type { FtmMode } from "@games/find-the-mouse/store/findTheMouseStore";

/** The mice that fall with the confetti. */
const MICE = [0, 1, 2].map((i) => (
  <span key={i} className="ng-cast">
    <MouseHead />
  </span>
));

/**
 * THE FINISH — the kitchen behind the report (GameEnd): confetti falls with
 * mice among the sparkles and the teacher jumps. The stars come from how few
 * wrong taps the run took.
 */
export function FtmComplete({ mode, misses }: { mode: FtmMode; misses: number }) {
  return (
    <GameEnd
      world={
        <div className="ftm-screen">
          <Kitchen />
          <div className="ftm-teacher-slot">
            <Mushi cheer />
          </div>
        </div>
      }
      cheerId={cheerFor(`find-the-mouse-${mode}-${misses}`)}
      thenId={mode === "peek" ? "mouse-done-peek" : "mouse-done-count"}
      stars={starsFor(misses)}
      cast={MICE}
    />
  );
}
