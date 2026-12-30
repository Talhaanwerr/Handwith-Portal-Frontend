"use client";

import { FruitPuzzlesIcon } from "@shared/kits/fruit-puzzles/components/FruitPuzzlesIcon";

import type { ComponentType } from "react";
import { Mushi } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { GAME_ROUNDS, VOICE, moduleOf } from "@shared/kits/fruit-puzzles/constants/rounds";
import { ModuleMini } from "@shared/kits/fruit-puzzles/components/FruitMinis";
import { EasyRound, TrickyRound } from "@shared/kits/fruit-puzzles/components/PuzzleRound";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";

/** One level as its own Library game (Count & Match's shell, `single`). */
function makeFruit<M extends "easy" | "tricky">(
  level: M,
  Round: ComponentType<RoundProps>,
  title: string,
  storeKey: string
) {
  const useStore = createModuleStore(storeKey, [level] as const, GAME_ROUNDS);
  const modules = [moduleOf(level)] as const;
  const rounds = { [level]: Round } as Record<M, ComponentType<RoundProps>>;
  function FruitGame() {
    const store = useStore();
    return (
      // `tot-wood`: the toddler series' painted look (white boards and cards)
      <div className="apa-game frp-game tot-wood">
        <NgShell
          title={title}
          guide={Mushi}
          guided
          single
          roundCount={GAME_ROUNDS}
          voice={VOICE}
          store={store}
          modules={modules}
          rounds={rounds}
          Mini={ModuleMini}
          world={<TotWorld scene="park" />}
        />
      </div>
    );
  }
  return FruitGame;
}

/**
 * FRUIT-PUZZLES — every Library card of this kit, as data: each card
 * is the kit's game for one key plus its card picture. (These used to be one
 * folder per card under games/; the card ids, export names and saved-progress
 * keys are unchanged.)
 */

export const FruitEasyGame = makeFruit("easy", EasyRound, "Fruit Puzzles", "fruit-easy-progress");
export const FruitEasyIcon = () => <FruitPuzzlesIcon />;
export const FruitTrickyGame = makeFruit(
  "tricky",
  TrickyRound,
  "Tricky Fruit Puzzles",
  "fruit-tricky-progress"
);
export { FruitTrickyIcon } from "@shared/kits/fruit-puzzles/components/FruitTrickyIcon";
