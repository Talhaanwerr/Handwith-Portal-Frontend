"use client";

import { GameEnd } from "@shared/components/game/GameEnd";
import { cheerFor } from "@shared/audio/cheers";
import { Mushi } from "@shared/art/Friend";
import { Frog } from "@shared/art/PondArt";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { starsFor, type ModuleId } from "@shared/art/pond-numbers/rounds";

/** The frogs that fall with the confetti. */
const FROGS = [0, 1, 2].map((i) => (
  <span key={i} className="ng-cast">
    <Frog />
  </span>
));

/**
 * THE FINISH — the garden behind the report (GameEnd): confetti falls with
 * frogs among the sparkles and the teacher jumps. The stars come from how few
 * wrong taps the run took.
 */
export function PnComplete({ module, misses }: { module: ModuleId; misses: number }) {
  return (
    <GameEnd
      world={
        <div className="pn-screen">
          <TotWorld scene="garden" />
          <div className="pn-teacher-slot">
            <Mushi cheer />
          </div>
        </div>
      }
      cheerId={cheerFor(`pond-numbers-${module}-${misses}`)}
      thenId={module === "quick" ? "pond-done-quick" : "pond-done-more"}
      stars={starsFor(misses)}
      cast={FROGS}
    />
  );
}
