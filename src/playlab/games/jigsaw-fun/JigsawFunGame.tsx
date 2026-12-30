"use client";

import { Picture } from "@shared/art/PictureArt";
import { useJigsawFunStore } from "@games/jigsaw-fun/store/jigsawFunStore";
import { PuzzleShell, type PuzzleVoice } from "@shared/kits/puzzles/components/PuzzleShell";
import type { PuzzleCard } from "@shared/kits/puzzles/components/PuzzleHome";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { JfLevels } from "@games/jigsaw-fun/components/JfLevels";
import { JigsawRound } from "@games/jigsaw-fun/components/JigsawRound";
import { JigsawBoard } from "@games/jigsaw-fun/components/JigsawArt";
import {
  MODULES,
  MODULE_IDS,
  gridOf,
  sceneOf,
  starsFor,
  type ModuleId,
} from "@shared/kits/puzzles/constants/jigsaw";

/** Every piece of the Hard cut, in place. */
const ALL_IN = Array.from({ length: gridOf("hard").cols * gridOf("hard").rows }, () => true);

/** The painted park behind the picker and the end. */
const WORLD = <TotWorld scene="park" />;

/** Each picture's card: its jigsaw at the Hard cut, cut lines and all. */
const CARDS: readonly PuzzleCard<ModuleId>[] = MODULES.map((m) => ({
  id: m.id,
  name: m.name,
  accent: m.accent,
  art: <JigsawBoard module={m.id} level="hard" placed={ALL_IN} idPrefix="jf-h" />,
  aria: `The ${m.name} jigsaw`,
}));

/** The picture's own animal rains at the end. */
const castOf = (module: ModuleId) =>
  [0, 1, 2, 3].map((i) => (
    <span key={i} className="jf-cast">
      <Picture id={sceneOf(module).picture} />
    </span>
  ));

/** The narration around the puzzles: hello, the picture picked, and praise
 *  for finishing Hard. */
const VOICE: PuzzleVoice<ModuleId> = {
  welcome: "jigsaw-welcome",
  picked: (m) => `jigsaw-start-${m}`,
  finished: (level) => (level === "hard" ? "jigsaw-done-hard" : undefined),
};

/**
 * JIGSAW FUN — pick a picture, pick how many pieces (4, 6 or 9), and put it
 * together: real knobbed pieces, dragged from a puzzle box onto a wooden board
 * in a sunny painted park.
 */
export function JigsawFunGame() {
  const store = useJigsawFunStore();
  return (
    <PuzzleShell
      prefix="jf"
      store={store}
      moduleIds={MODULE_IDS}
      title="Jigsaw Fun"
      subtitle="Pick a picture"
      tone="kitchen"
      world={WORLD}
      cards={CARDS}
      Levels={JfLevels}
      Round={JigsawRound}
      castOf={castOf}
      starsFor={starsFor}
      voice={VOICE}
    />
  );
}
