"use client";

import { PuzzleShell } from "@shared/kits/puzzles/components/PuzzleShell";
import type { PuzzleCard } from "@shared/kits/puzzles/components/PuzzleHome";
import { useTangramTownStore } from "@games/tangram-town/store/tangramTownStore";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { TtLevels } from "@games/tangram-town/components/TtLevels";
import { TangramRound } from "@games/tangram-town/components/TangramRound";
import { FigureSvg, TanPiece } from "@games/tangram-town/components/TangramArt";
import {
  ALL_PLACED,
  FIGURES,
  MODULE_IDS,
  PIECE_COLORS,
  figureOf,
  starsFor,
  type ModuleId,
} from "@games/tangram-town/constants/tangram";

/** The painted park behind the picker and the end. */
const WORLD = <TotWorld scene="park" />;

/** Each picture's card: the finished tangram in its seven colours. */
const CARDS: readonly PuzzleCard<ModuleId>[] = FIGURES.map((f) => ({
  id: f.id,
  name: f.name,
  accent: f.accent,
  art: <FigureSvg fig={f} filled={ALL_PLACED} guide="none" />,
  aria: `Build the ${f.name}`,
}));

/** The figure's own pieces rain at the end. */
const castOf = (module: ModuleId) =>
  figureOf(module).slots.map((s, i) => (
    <span key={i} className="jf-cast">
      <TanPiece slot={s} color={PIECE_COLORS[i]} />
    </span>
  ));

/**
 * TANGRAM TOWN — pick a picture, pick how much help (coloured outlines, plain
 * outlines, or the silhouette alone), and build it from the seven tangram
 * pieces, in a sunny painted park.
 */
export function TangramTownGame() {
  const store = useTangramTownStore();
  return (
    <PuzzleShell
      prefix="tt"
      store={store}
      moduleIds={MODULE_IDS}
      title="Tangram Town"
      subtitle="Pick a picture to build"
      tone="ocean"
      world={WORLD}
      cards={CARDS}
      Levels={TtLevels}
      Round={TangramRound}
      castOf={castOf}
      starsFor={starsFor}
      voice={{ welcome: "tangram-welcome" }}
    />
  );
}
