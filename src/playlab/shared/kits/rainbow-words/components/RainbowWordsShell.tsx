"use client";

import type { ComponentType } from "react";
import { YayaFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import {
  MODULES,
  ROUNDS,
  VOICE,
  titleOf,
  type ModuleId,
} from "@shared/kits/rainbow-words/constants/rounds";
import { RbwMini } from "@shared/kits/rainbow-words/components/RbwMini";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { makeRound } from "@shared/kits/rainbow-words/components/RbwRounds";

/**
 * RAINBOW WORDS — one sight-word lesson as its own game. Each
 * `rainbow-words-*` game calls this ONCE at module level with its colour and
 * gets its component back: three sight words, each met, found among three and
 * caught on the clouds, then all three again in sentences. A break card
 * (Continue / Back) follows every word.
 *
 * Kit folder, not a game. Count & Match's shell, guided and `single` (the
 * title and one Play button), on the toddler series' painted park.
 */
export function makeRainbowWords(id: ModuleId): ComponentType {
  const info = MODULES.filter((m) => m.id === id);
  const useStore = createModuleStore(`rainbow-words-${id}-progress`, [id] as const, ROUNDS);
  const rounds = { [id]: makeRound(id) } as Record<ModuleId, ComponentType<RoundProps>>;
  return function RainbowWordsLesson() {
    const store = useStore();
    return (
      // `tot-wood`: the toddler series' painted look (white boards and cards)
      <div className="apa-game rbw-game tot-wood">
        <NgShell
          title={titleOf(id)}
          guide={YayaFriend}
          guided
          single
          roundCount={ROUNDS}
          breakEvery={3}
          voice={VOICE}
          store={store}
          modules={info}
          rounds={rounds}
          Mini={RbwMini}
          world={<TotWorld scene="park" />}
        />
      </div>
    );
  };
}
