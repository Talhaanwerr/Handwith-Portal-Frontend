"use client";

import { GameEnd } from "@shared/components/game/GameEnd";
import { cheerFor } from "@shared/audio/cheers";
import { StreetWorld } from "@games/sesame-activities/components/HomeScreen";
import { MODULES, type ModuleId } from "@shared/art/sesame-activities/content";

/** The finish: back on the street while the report comes up on top (GameEnd),
 *  with the cheer (shared `cheerFor()` rotation) and then the module's own
 *  line ("You matched all the balls!"). */
export function CompleteScreen({ moduleId, stars }: { moduleId: ModuleId; stars: number }) {
  return (
    <GameEnd
      world={
        <div className="sa-world sa-world--street">
          <StreetWorld />
        </div>
      }
      cheerId={cheerFor(stars + 1)}
      thenId={MODULES[moduleId].doneClip}
      stars={stars}
    />
  );
}
