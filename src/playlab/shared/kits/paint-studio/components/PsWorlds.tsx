"use client";

import { memo, type ComponentType } from "react";
import { PlayroomWorld, ParkWorld } from "@shared/worlds/NgWorlds";
import { SeaWorld, SkyWorld } from "@shared/kits/magic-colours/components/McWorlds";
import { SpaceWorld } from "@shared/worlds/RocketParts";
import type { Scene } from "@shared/kits/paint-studio/constants/pictures";

/**
 * PAINT STUDIO'S WORLDS — every backdrop is one the portal already ships:
 *   • the studio — Jigsaw Fun's playroom (puzzle-paper wall, wooden table):
 *                  Magic Fill and Paint by Number paint on its table;
 *   • the scenes — Paint My Ride's sea and sky and Count & Match's park, where
 *                  a finished animal comes alive (Bring It Alive);
 *   • the night  — Rocket Countdown's space: Glow Studio's dark board.
 */

export const StudioWorld = memo(function StudioWorld() {
  return <PlayroomWorld />;
});

export const NightWorld = memo(function NightWorld() {
  return <SpaceWorld />;
});

/** Where each animal lives. The magic-colours worlds are drawn in its own
 *  `.mgc-game` units, so they are wrapped in that class. */
function inMgc(World: ComponentType) {
  return memo(function MgcScene() {
    return (
      <div className="mgc-game ps-scene">
        <World />
      </div>
    );
  });
}

export const SCENE_WORLD: Readonly<Record<Scene, ComponentType>> = {
  sea: inMgc(SeaWorld),
  sky: inMgc(SkyWorld),
  park: ParkWorld,
};
