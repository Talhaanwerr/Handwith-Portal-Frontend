"use client";

import { memo } from "react";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";

/**
 * COUNT & MATCH'S WORLD — the toddler series' painted living room (The
 * Missing Sock Case), reused as it is. Nothing here moves. (Number Hunt's
 * are in its own NhWorlds.)
 */
export const PlayroomWorld = memo(function PlayroomWorld() {
  return <TotWorld scene="living" />;
});
