"use client";

import type { ComponentType } from "react";
import { YayaFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { MODULES, ROUNDS, VOICE, type ModuleId } from "@shared/kits/word-builder/constants/rounds";
import { WbdMini } from "@shared/kits/word-builder/components/WbdMini";
import { makeRound } from "@shared/kits/word-builder/components/WbdRounds";

/**
 * WORD BUILDER — one lesson as its own game. Each `word-builder-*` game calls
 * this ONCE at module level with its vowel and gets its component back: the
 * lesson's three words, each heard letter by letter, built by dragging its
 * letters into place, then finished by finding its missing letter; then all
 * three come round again in a review. A break card (Continue / Back) follows
 * every word.
 *
 * Kit folder, not a game. Count & Match's shell, guided and `single` (the
 * title and one Play button); the painted garage and the pictures are Word
 * Site's.
 */
export function makeWordBuilder(id: ModuleId): ComponentType {
  const info = MODULES.filter((m) => m.id === id);
  const useStore = createModuleStore(`word-builder-${id}-progress`, [id] as const, ROUNDS);
  const rounds = { [id]: makeRound(id) } as Record<ModuleId, ComponentType<RoundProps>>;
  return function WordBuilderLesson() {
    const store = useStore();
    return (
      // `tot-wood`: the toddler series' painted look (white boards and cards)
      <div className="apa-game wbd-game tot-wood">
        <NgShell
          title={`Word Builder: ${id} words`}
          guide={YayaFriend}
          guided
          single
          roundCount={ROUNDS}
          breakEvery={3}
          voice={VOICE}
          store={store}
          modules={info}
          rounds={rounds}
          Mini={WbdMini}
          world={<TotWorld scene="garage" />}
        />
      </div>
    );
  };
}
