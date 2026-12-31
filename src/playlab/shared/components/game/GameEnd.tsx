"use client";

import type { ReactNode } from "react";
import { Picture } from "@shared/art/PictureArt";
import { useGameFinished } from "@shared/lesson/GameLesson";
import { FinaleRain, useFinaleCheer } from "@shared/kits/puzzles/components/Cheer";

/** What rains over a game's end when it has no cast of its own. */
const STARS = [0, 1, 2].map((i) => (
  <span key={i} className="ng-cast">
    <Picture id="star" />
  </span>
));

/**
 * THE END OF EVERY GAME. No card, no title and no buttons: the page that
 * opened the game hears that it is over and slides its report up on top (Home,
 * Replay, Next lesson). Behind the report the game's own `world` stays, light
 * and confetti pour down, and the cheer is said.
 */
export function GameEnd({
  world,
  cheerId,
  thenId,
  stars = 3,
  cast = STARS,
}: {
  world: ReactNode;
  /** The cheer, said as the report comes up. */
  cheerId: string;
  /** The game's own line, said after the cheer. */
  thenId?: string;
  /** Stars earned, 1–3 (a game that does not count mistakes earns all three). */
  stars?: number;
  /** What rains among the confetti. */
  cast?: readonly ReactNode[];
}) {
  useGameFinished(stars);
  useFinaleCheer(cheerId, thenId);
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      {world}
      <FinaleRain cast={cast} />
    </div>
  );
}
