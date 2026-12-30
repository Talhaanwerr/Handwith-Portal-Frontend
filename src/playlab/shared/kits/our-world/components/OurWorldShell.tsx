"use client";

import { artSrc } from "@shared/art/painted";
import type { ComponentType } from "react";
import { MiniFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { PaintedArt, TotWorld, paintedSrc, totPhoto } from "@shared/kits/tot-kit/components/TotArt";
import {
  LESSONS,
  MODULES,
  ROUNDS,
  VOICE,
  type ModuleId,
} from "@shared/kits/our-world/constants/rounds";
import { OWD_SCENE, makeRound } from "@shared/kits/our-world/components/OwdRounds";

/** A lesson in miniature for its home card: one thing from each place. */
function OwdMini({ id }: { id: ModuleId }) {
  return (
    <span className="owd-mini" aria-hidden="true">
      {LESSONS[id].places.map((p) => {
        const t = p.things[0];
        const src = totPhoto(t) ?? paintedSrc(t) ?? artSrc(t);
        return (
          <span key={p.key} className="owd-mini-card">
            {/* a thing with no picture on file leaves its card plain (never an empty src) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {src && <img src={src} alt="" draggable={false} />}
          </span>
        );
      })}
    </span>
  );
}

/**
 * OUR WORLD — one lesson as its own game. Each `our-world-*` game calls this
 * ONCE at module level with its lesson and gets its component back: two
 * places and eight things, sorted, picked and checked for the odd one out. A
 * break card (Continue / Back) comes half-way.
 *
 * Kit folder, not a game. Count & Match's shell, guided and `single`; the
 * park is First Words'; the pictures are the Fluent 3D set.
 */
export function makeOurWorld(id: ModuleId): ComponentType {
  const info = MODULES.filter((m) => m.id === id);
  const useStore = createModuleStore(`our-world-${id}-progress`, [id] as const, ROUNDS);
  const rounds = { [id]: makeRound(id) } as Record<ModuleId, ComponentType<RoundProps>>;
  return function OurWorldLesson() {
    const store = useStore();
    return (
      <div className="apa-game owd-game tot-wood">
        <PaintedArt value>
          <NgShell
            title={LESSONS[id].title}
            guide={MiniFriend}
            guided
            single
            roundCount={ROUNDS}
            breakEvery={3}
            voice={VOICE}
            store={store}
            modules={info}
            rounds={rounds}
            Mini={OwdMini}
            world={<TotWorld scene={OWD_SCENE[id]} />}
          />
        </PaintedArt>
      </div>
    );
  };
}

/** A lesson's Library card: a sky, the grass, and one thing from each of its
 *  two places on white cards. Inline SVG only (the Library page does not load
 *  playlab.css). */
export function OurWorldIcon({ id }: { id: ModuleId }) {
  const l = LESSONS[id];
  return (
    <div
      className="pointer-events-none relative aspect-square w-full overflow-hidden rounded-[22%]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 block h-full w-full">
        <rect width="100" height="100" fill="#A9DEF7" />
        <rect y="70" width="100" height="30" fill="#7CC35E" />
        {l.places.map((p, i) => (
          <g
            key={p.key}
            transform={`translate(${8 + i * 46} ${i === 0 ? 26 : 34}) rotate(${i === 0 ? -6 : 6} 19 19)`}
          >
            <rect x="0" y="3" width="38" height="38" rx="9" fill={p.edge} />
            <rect x="0" y="0" width="38" height="38" rx="9" fill="#FFFFFF" />
            <image href={artSrc(p.things[0]) ?? ""} x="5" y="5" width="28" height="28" />
          </g>
        ))}
      </svg>
    </div>
  );
}
