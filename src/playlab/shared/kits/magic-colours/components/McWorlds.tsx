"use client";

import { memo, type ComponentType } from "react";
import { TotWorld, type TotSceneId } from "@shared/kits/tot-kit/components/TotArt";
import type { ModuleId } from "@shared/kits/magic-colours/constants/rounds";

/**
 * MAGIC COLOURS' WORLDS — the painted scene each Paint My Ride theme plays in
 * (TotWorld): the town street for the road and Emergency, the open sky, space,
 * the building site and the harbour. A boat always sails in the harbour.
 */

const scene = (id: TotSceneId, name: string) => {
  const World = memo(function ThemeWorld() {
    return <TotWorld scene={id} />;
  });
  World.displayName = name;
  return World;
};

export const SeaWorld = scene("harbour", "SeaWorld");
const StreetWorld = scene("street", "StreetWorld");
const SkyWorld = scene("sky", "SkyWorld");
const SpaceWorld = scene("space", "SpaceWorld");
const SiteWorld = scene("site", "SiteWorld");

/** Each theme's scene: its title screen, its star card and every round —
 *  except a boat (the lifeboat in Emergency), which always sails on the sea. */
export const THEME_WORLD: Readonly<Record<ModuleId, ComponentType>> = {
  road: StreetWorld,
  sea: SeaWorld,
  sky: SkyWorld,
  space: SpaceWorld,
  emergency: StreetWorld,
  build: SiteWorld,
};
