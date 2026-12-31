"use client";

import { GameEnd } from "@shared/components/game/GameEnd";
import { cheerFor } from "@shared/audio/cheers";
import { moduleInfo, type ModuleId } from "@games/color-shape-friends/constants/rounds";
import { BerryArt, SplashArt } from "@games/color-shape-friends/components/Friends";

interface CompleteScreenProps {
  module: ModuleId;
  stars: number;
}

/**
 * The end of a module: the report comes up over the art room (GameEnd), with
 * the `cheerFor()` praise and then the module's own "You know your colors!"
 * line. Berry and his friend Splash cheer from the floor either side of it.
 */
export function CompleteScreen({ module, stars }: CompleteScreenProps) {
  return (
    <GameEnd
      world={
        <div className="csf-done">
          <div className="csf-done-friend csf-done-friend--berry">
            <BerryArt mood="cheer" />
          </div>
          <div className="csf-done-friend csf-done-friend--splash">
            <SplashArt mood="cheer" />
          </div>
        </div>
      }
      cheerId={cheerFor(module)}
      thenId={moduleInfo(module).doneClip}
      stars={stars}
    />
  );
}
