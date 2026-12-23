"use client";

import { memo, type ComponentType } from "react";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import type { Scene } from "@shared/kits/paint-studio/constants/pictures";

/**
 * PAINT STUDIO'S WORLDS — the toddler series' painted scenes, reused:
 *   • the studio — the living room: every lesson paints on its easel there;
 *   • the scenes — where a finished animal comes alive (Bring It Alive,
 *                  Rainbow Brush): the park, for the sky and the park, and
 *                  Paint My Ride's drawn sea (no painted scene has water);
 *   • the night  — the night sky: Glow Studio's dark board.
 */

export const StudioWorld = memo(function StudioWorld() {
  return <TotWorld scene="living" />;
});

/** The door game's painted hallway — the brush games' room. */
export const HallWorld = memo(function HallWorld() {
  return <TotWorld scene="hall" />;
});

/** The painted mountain camp — Magic Fill's and Paint by Number's. */
export const CampWorld = memo(function CampWorld() {
  return <TotWorld scene="camp" />;
});

export const NightWorld = memo(function NightWorld() {
  return <TotWorld scene="night" />;
});

const ParkScene = memo(function ParkScene() {
  return <TotWorld scene="park" />;
});

/** The sea animals' painted harbour. */
const SeaScene = memo(function SeaScene() {
  return <TotWorld scene="harbour" />;
});

/** Where each animal lives. */
export const SCENE_WORLD: Readonly<Record<Scene, ComponentType>> = {
  sea: SeaScene,
  sky: ParkScene,
  park: ParkScene,
};
