"use client";

import { McSceneIcon } from "@shared/kits/magic-colours/components/McSceneIcon";

import type { ComponentType } from "react";
import { MiniFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import {
  VOICE,
  moduleOf,
  roundsOf,
  type ModuleId,
} from "@shared/kits/magic-colours/constants/rounds";
import { ModuleMini } from "@shared/kits/magic-colours/components/McMinis";
import { THEME_ROUNDS } from "@shared/kits/magic-colours/components/ColourRound";
import { THEME_WORLD } from "@shared/kits/magic-colours/components/McWorlds";

/** One theme as its own Library game: Count & Match's shell, guided and
 *  `single` (one Play card, no "Pick another"), the theme's own best stars. */
function makeColours<M extends ModuleId>(theme: M, title: string, storeKey: string) {
  const total = roundsOf(theme);
  const useStore = createModuleStore(storeKey, [theme] as const, total);
  const modules = [moduleOf(theme)] as const;
  const rounds = { [theme]: THEME_ROUNDS[theme] } as Record<M, ComponentType<RoundProps>>;
  const World: ComponentType = THEME_WORLD[theme];
  function ColoursGame() {
    const store = useStore();
    return (
      // `tot-wood`: the toddler series' painted look (white boards and cards)
      <div className="apa-game mgc-game tot-wood">
        <NgShell
          title={title}
          guide={MiniFriend}
          guided
          single
          roundCount={total}
          voice={{ ...VOICE, welcome: "pmr-welcome" }}
          store={store}
          modules={modules}
          rounds={rounds}
          Mini={ModuleMini}
          world={<World />}
        />
      </div>
    );
  }
  return ColoursGame;
}

/**
 * MAGIC-COLOURS — every Library card of this kit, as data: each card
 * is the kit's game for one key plus its card picture. (These used to be one
 * folder per card under games/; the card ids, export names and saved-progress
 * keys are unchanged.)
 */

export const ColoursRoadGame = makeColours(
  "road",
  "Paint My Ride: On the Road",
  "colours-road-progress"
);
export const ColoursRoadIcon = () => (
  <McSceneIcon vehicle="taxi" done={["body", "window"]} scene="road" uid="colours-road-icon" />
);
export const ColoursSeaGame = makeColours("sea", "Paint My Ride: Sea", "colours-sea-progress");
export const ColoursSeaIcon = () => (
  <McSceneIcon
    vehicle="boat"
    done={["front-sail", "flag", "hull"]}
    scene="sea"
    uid="colours-sea-icon"
  />
);
export const ColoursSkyGame = makeColours("sky", "Paint My Ride: Sky", "colours-sky-progress");
export const ColoursSkyIcon = () => (
  <McSceneIcon
    vehicle="plane"
    done={["tail", "nose", "window"]}
    scene="sky"
    uid="colours-sky-icon"
  />
);
export const ColoursSpaceGame = makeColours(
  "space",
  "Paint My Ride: Space",
  "colours-space-progress"
);
export const ColoursSpaceIcon = () => (
  <McSceneIcon
    vehicle="rocket"
    done={["nose", "fins", "window"]}
    scene="space"
    uid="colours-space-icon"
  />
);
export const ColoursEmergencyGame = makeColours(
  "emergency",
  "Paint My Ride: Emergency",
  "colours-emergency-progress"
);
export const ColoursEmergencyIcon = () => (
  <McSceneIcon
    vehicle="fire-engine"
    done={["body", "window", "ladder"]}
    scene="road"
    uid="colours-emergency-icon"
  />
);
export const ColoursBuildGame = makeColours(
  "build",
  "Paint My Ride: Construction",
  "colours-build-progress"
);
export const ColoursBuildIcon = () => (
  <McSceneIcon
    vehicle="digger"
    done={["body", "arm", "tracks"]}
    scene="site"
    uid="colours-build-icon"
  />
);
