"use client";

import { memo } from "react";
import type { SceneId } from "@shared/kits/shape-lesson/constants/lessons";
import { TotWorld, type TotSceneId } from "@shared/kits/tot-kit/components/TotArt";

/**
 * The five lessons' worlds, all painted scenes from the toddler series: the
 * park (Circle), the living room (Square), a camp of tents and pine trees
 * under pointed hills (Triangle), a train station of long buildings and
 * rails (Rectangle) and the night sky (Star).
 */
const PAINTED: Record<SceneId, TotSceneId> = {
  park: "park",
  town: "living",
  camp: "camp",
  station: "station",
  night: "night",
};

export const MshWorld = memo(function MshWorld({ scene }: { scene: SceneId }) {
  return <TotWorld scene={PAINTED[scene]} />;
});
