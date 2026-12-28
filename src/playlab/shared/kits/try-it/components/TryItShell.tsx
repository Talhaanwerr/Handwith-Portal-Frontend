"use client";

import { artSrc } from "@shared/art/painted";
import type { ComponentType } from "react";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { LessonWorld } from "@shared/kits/word-lesson/components/LessonWorld";
import { PaintedArt } from "@shared/kits/tot-kit/components/TotArt";
import {
  BREAK_AFTER,
  LESSONS,
  MODULES,
  ROUNDS,
  VOICE,
  type ModuleId,
} from "@shared/kits/try-it/constants/rounds";
import { makeRound } from "@shared/kits/try-it/components/TriRounds";

/** A lesson in miniature for its home card: one thing from each outcome. */
function TriMini({ id }: { id: ModuleId }) {
  return (
    <span className="owd-mini" aria-hidden="true">
      {LESSONS[id].places.map((p) => (
        <span key={p.key} className="owd-mini-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={artSrc(p.things[0]) ?? ""} alt="" draggable={false} />
        </span>
      ))}
    </span>
  );
}

/**
 * TRY IT! — one experiment as its own game. Each `try-it-*` game calls this
 * ONCE at module level with its lesson and gets its component back: eight
 * things guessed and tested, then sorted by what they did. A break card
 * (Continue / Back) comes half-way.
 *
 * Kit folder, not a game. Count & Match's shell, guided and `single`; the
 * sort page, cards and park are Our World's and First Words'.
 */
export function makeTryIt(id: ModuleId): ComponentType {
  const info = MODULES.filter((m) => m.id === id);
  const useStore = createModuleStore(`try-it-${id}-progress`, [id] as const, ROUNDS);
  const rounds = { [id]: makeRound(id) } as Record<ModuleId, ComponentType<RoundProps>>;
  return function TryItLesson() {
    const store = useStore();
    return (
      <PaintedArt value>
        <div className="apa-game owd-game tri-game tot-wood">
          <NgShell
            title={LESSONS[id].title}
            guided
            single
            roundCount={ROUNDS}
            breakEvery={BREAK_AFTER}
            voice={VOICE}
            store={store}
            modules={info}
            rounds={rounds}
            Mini={TriMini}
            world={<LessonWorld scene="park" />}
          />
        </div>
      </PaintedArt>
    );
  };
}

/** A lesson's Library card: a thing on a white card with a big question mark
 *  beside it, in the lesson's colour. Inline SVG only (the Library page does
 *  not load playlab.css). */
export function TryItIcon({ id }: { id: ModuleId }) {
  const l = LESSONS[id];
  return (
    <div
      className="pointer-events-none relative aspect-square w-full overflow-hidden rounded-[22%]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 block h-full w-full">
        <rect width="100" height="100" fill={l.accent} />
        <rect y="72" width="100" height="28" fill={l.edge} />
        <g transform="translate(8 26) rotate(-6 24 24)">
          <rect x="0" y="4" width="48" height="48" rx="11" fill={l.edge} />
          <rect x="0" y="0" width="48" height="48" rx="11" fill="#FFFFFF" />
          <image href={artSrc(l.places[0].things[0]) ?? ""} x="7" y="7" width="34" height="34" />
        </g>
        <circle cx="74" cy="40" r="19" fill="#FFD84A" />
        <text
          x="74"
          y="50"
          textAnchor="middle"
          fontSize="28"
          fontWeight="900"
          fontFamily="system-ui, sans-serif"
          fill={l.edge}
        >
          ?
        </text>
      </svg>
    </div>
  );
}
