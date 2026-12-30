"use client";

import { artSrc } from "@shared/art/painted";
import { useCallback, useRef, useState, type ComponentType, type ReactNode } from "react";
import { playStarPop } from "@shared/audio/sfx";
import { MiniFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import type { GameVoice, ModuleInfo } from "@shared/kits/ng/constants/kit";
import type { usePlayPage } from "@shared/kits/ng/components/usePlayPage";
import { usePageHand } from "@shared/kits/word-lesson/components/usePage";
import { paintedSrc, totPhoto } from "@shared/kits/tot-kit/components/TotArt";
import { animalPhoto } from "@shared/art/PictureArt";

/**
 * TOT KIT — what the five games for two-to-four-year-olds share (Feed Me,
 * Peek-a-Boo, Big and Small, Goes Together, Make It). Kit folder, not a game.
 * Every one of them is tap-only, has big pictures and almost no words, and
 * never punishes: a wrong tap wiggles and, after ONE miss, the right answer
 * starts to pulse.
 */

type Page = ReturnType<typeof usePlayPage>;

/** A thing's picture: an animal's real photo, else the painted one, else
 *  the Fluent 3D one. */
export function TotPic({ thing, cls = "" }: { thing: string; cls?: string }) {
  const photo = animalPhoto(thing);
  const src = totPhoto(thing) ?? paintedSrc(thing) ?? artSrc(thing);
  // every animal photo is a cut-out (transparent round the animal); standing
  // on the scene it gets a white frame so it never melts into the painting
  const frame = photo ? "tot-photo-box tot-photo-cut" : "";
  // no picture: nothing, never an <img src=""> (which re-requests the page)
  if (!src) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={`owd-pic ${frame} ${cls}`} draggable={false} />
  );
}

/**
 * "Tap the one right thing" — the state of a row of choices: which was found,
 * which wiggled, the teaching hand. `right(el)` runs once, on the right tap;
 * `wrong()` on each wrong one (after the kit's own soft miss).
 */
export function useTapOne({
  p,
  round,
  answer,
  count,
  right,
  wrong,
}: {
  p: Page;
  round: number;
  answer: number;
  count: number;
  right: (el: HTMLElement | null) => void;
  wrong: () => void;
}) {
  const { act, isSolved, miss, ready, solved, misses, stageRef } = p;
  const [found, setFound] = useState(false);
  const foundRef = useRef(false);
  const [wiggle, setWiggle] = useState<readonly number[]>(() => Array<number>(count).fill(0));
  const refs = useRef<(HTMLElement | null)[]>([]);

  const tap = useCallback(
    (k: number) => {
      if (isSolved() || foundRef.current) return;
      act();
      if (k === answer) {
        foundRef.current = true;
        setFound(true);
        playStarPop();
        right(refs.current[k]);
        return;
      }
      setWiggle((w) => w.map((n, j) => (j === k ? n + 1 : n)));
      miss();
      wrong();
    },
    [act, answer, isSolved, miss, right, wrong]
  );

  const target = useCallback(() => refs.current[answer], [answer]);
  const hand = usePageHand({
    armed: ready && !solved,
    resetKey: "tap",
    misses,
    round,
    stageRef,
    from: target,
    to: target,
  });
  /** The right answer pulses after one miss: a toddler is shown, not tested. */
  const hint = !found && misses >= 1;
  return { found, wiggle, tap, refs, hand, hint };
}

/**
 * One lesson as its own game: Count & Match's shell, guided and `single`.
 * Each thin game calls this ONCE at module level and gets its component.
 */
export function makeLessonGame<Id extends string>({
  storeKey,
  id,
  title,
  modules,
  roundCount,
  voice,
  Round,
  pics,
  world,
  cls,
}: {
  /** localStorage key of its progress. */
  storeKey: string;
  id: Id;
  title: string;
  modules: readonly ModuleInfo<Id>[];
  roundCount: number;
  voice: GameVoice;
  Round: ComponentType<RoundProps>;
  /** Two pictures for its home card. */
  pics: readonly [string, string];
  world: ReactNode;
  cls: string;
}): ComponentType {
  const info = modules.filter((m) => m.id === id);
  const useStore = createModuleStore(storeKey, [id] as const, roundCount);
  const rounds = { [id]: Round } as Record<Id, ComponentType<RoundProps>>;
  function Mini() {
    return (
      <span className="owd-mini" aria-hidden="true">
        {pics.map((pic) => (
          <span key={pic} className="owd-mini-card">
            <TotPic thing={pic} />
          </span>
        ))}
      </span>
    );
  }
  return function TotLesson() {
    const store = useStore();
    return (
      <div className={`apa-game owd-game tot-wood ${cls}`}>
        <NgShell
          title={title}
          guide={MiniFriend}
          guided
          single
          roundCount={roundCount}
          voice={voice}
          store={store}
          modules={info}
          rounds={rounds}
          Mini={Mini}
          world={world}
        />
      </div>
    );
  };
}

/** A Library card: a big picture and a small one on the lesson's colour, with
 *  a soft floor. Inline SVG only (the Library page does not load playlab.css). */
export function TotIcon({
  accent,
  edge,
  big,
  small,
}: {
  accent: string;
  edge: string;
  big: string;
  small: string;
}) {
  return (
    <div
      className="pointer-events-none relative aspect-square w-full overflow-hidden rounded-[22%]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 block h-full w-full">
        <rect width="100" height="100" fill={accent} />
        <ellipse cx="50" cy="96" rx="70" ry="24" fill={edge} />
        <image href={artSrc(big) ?? ""} x="8" y="14" width="58" height="58" />
        <circle cx="74" cy="66" r="20" fill="#FFFFFF" />
        <image href={artSrc(small) ?? ""} x="60" y="52" width="28" height="28" />
      </svg>
    </div>
  );
}
