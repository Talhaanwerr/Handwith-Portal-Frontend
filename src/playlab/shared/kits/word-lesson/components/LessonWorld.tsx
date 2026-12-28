"use client";

import { memo } from "react";
import type { SceneId } from "@shared/kits/word-lesson/constants/lesson";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";

/**
 * The lessons' rooms — the painted toy-box scenes the toddler series use,
 * full-bleed, quiet in the middle where the cards stand:
 *
 *   barn     Animals — green hills, a fence, hay and the sun
 *   kitchen  Food — a warm kitchen
 *   living   At Home — the living room
 *   park     Out and About — a street of little houses, trees, a road
 *   bedroom  Clothes — no painted bedroom: it uses the living room too
 *
 * Nothing moves (a calm room for a three-year-old).
 */
export const LessonWorld = memo(function LessonWorld({ scene }: { scene: SceneId }) {
  return <TotWorld scene={scene === "bedroom" ? "living" : scene} />;
});
