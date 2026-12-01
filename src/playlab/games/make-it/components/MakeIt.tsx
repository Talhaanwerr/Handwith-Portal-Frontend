"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { playPickUpSound, playStarPop } from "@shared/audio/sfx";
import { clipText, playClip } from "@shared/audio/voice";
import { cssVars } from "@shared/styles/cssVars";
import { usePlayPage } from "@games/number-groups/components/usePlayPage";
import type { RoundProps } from "@games/number-groups/components/roundProps";
import { usePageHand } from "@games/word-lesson/components/usePage";
import { LessonWorld } from "@games/word-lesson/components/LessonWorld";
import { RrkWorld } from "@games/rhyme-rocket/components/RrkWorld";
import { RynWorld } from "@games/rhyme-or-not/components/RynWorld";
import { Frame, castOf } from "@games/our-world/components/OwdRounds";
import { TotIcon, TotPic, makeLessonGame } from "@games/tot-kit/components/TotKit";
import {
  LESSONS,
  MAX_STAMPS,
  MODULES,
  PAGES,
  ROUNDS,
  VOICE,
  lookOf,
  sayOf,
  type Lesson,
  type ModuleId,
  type Stamp,
} from "@games/make-it/constants/rounds";

/** Each lesson's scene: First Words' park, Rhyme Rocket's space, the party
 *  room of Rhyme or Not. */
const WORLDS: Record<ModuleId, ReactNode> = {
  garden: <LessonWorld scene="park" />,
  sky: <RrkWorld />,
  party: <RynWorld />,
};

/** The picture so far, kept between pages (a page is remounted each round).
 *  Module state on purpose: it lives as long as the tab, and starts again on
 *  the first page. */
const PICTURES = new Map<ModuleId, readonly Stamp[]>();

/**
 * A scene and four stamps. The child picks a stamp (it says its name) and
 * taps anywhere on the scene: the stamp pops in there. The first pages ask
 * for a few; the last is free, with a Done button.
 */
function MakePage(props: RoundProps & { id: ModuleId; lesson: Lesson }) {
  const { id, lesson, round } = props;
  const page = PAGES[round % ROUNDS];
  const cast = useMemo(() => castOf(lesson.stamps), [lesson]);
  const [intro] = useState(() => [page.say]);
  const p = usePlayPage({ ...props, intro, cast });
  const { act, burst, finish, isSolved } = p;
  /** The lesson's first page starts a new picture. Read-only here (render
   *  must not touch module state); the effect below clears the kept one. */
  const fresh = round % ROUNDS === 0;
  const [stamps, setStamps] = useState<readonly Stamp[]>(() =>
    fresh ? [] : (PICTURES.get(id) ?? [])
  );
  useEffect(() => {
    if (fresh) PICTURES.set(id, []);
  }, [fresh, id]);
  const [picked, setPicked] = useState(0);
  const added = useRef(0);
  const canvasRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);

  const stamp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = canvasRef.current;
      if (!el || isSolved()) return;
      act();
      const box = el.getBoundingClientRect();
      const n = (PICTURES.get(id)?.at(-1)?.n ?? -1) + 1;
      const next: Stamp = {
        n,
        pic: lesson.stamps[picked],
        x: (e.clientX - box.left) / box.width,
        y: (e.clientY - box.top) / box.height,
        ...lookOf(n),
      };
      const all = [...(PICTURES.get(id) ?? []), next].slice(-MAX_STAMPS);
      PICTURES.set(id, all);
      setStamps(all);
      playStarPop();
      added.current += 1;
      if (page.need > 0 && added.current >= page.need) {
        burst(el);
        finish(el);
      }
    },
    [act, burst, finish, id, isSolved, lesson.stamps, page.need, picked]
  );

  const pick = useCallback(
    (k: number) => {
      if (isSolved()) return;
      act();
      setPicked(k);
      playPickUpSound();
      void playClip(sayOf(lesson.stamps[k]));
    },
    [act, isSolved, lesson.stamps]
  );

  const done = useCallback(() => {
    if (isSolved()) return;
    act();
    burst(canvasRef.current);
    finish(canvasRef.current);
  }, [act, burst, finish, isSolved]);

  const target = useCallback(() => canvasRef.current, []);
  const hand = usePageHand({
    armed: p.ready && !p.solved && stamps.length === 0,
    resetKey: "make",
    misses: 0,
    round,
    stageRef: p.stageRef,
    from: target,
    to: target,
  });

  return (
    <Frame
      page="make"
      rp={{ ...props, cls: "tot-play mki-play", world: WORLDS[id] }}
      p={p}
      say={clipText(page.say)}
      hand={hand}
    >
      <div
        ref={canvasRef}
        className="mki-canvas touch-none"
        onPointerDown={stamp}
        role="button"
        aria-label="Tap to add to your picture"
      >
        {stamps.map((s) => (
          <span
            key={s.n}
            className="mki-stamp"
            style={cssVars({
              "--mki-x": `${s.x * 100}%`,
              "--mki-y": `${s.y * 100}%`,
              "--mki-tilt": `${s.tilt}deg`,
              "--mki-size": String(s.size),
            })}
          >
            <TotPic thing={s.pic} />
          </span>
        ))}
      </div>
      <div ref={trayRef} className="mki-tray">
        {lesson.stamps.map((pic, k) =>
          page.pick || k === 0 ? (
            <button
              key={pic}
              type="button"
              className={`mki-pot ${picked === k ? "is-picked" : ""}`}
              onClick={() => pick(k)}
              aria-label={pic}
              aria-pressed={picked === k}
            >
              <TotPic thing={pic} />
            </button>
          ) : null
        )}
        {page.need === 0 && (
          <button type="button" className="mki-done font-rounded font-black" onClick={done}>
            Done
          </button>
        )}
      </div>
    </Frame>
  );
}

/** MAKE IT — one lesson as its own game. */
export function makeMakeIt(id: ModuleId): ComponentType {
  const lesson = LESSONS[id];
  function Round(props: RoundProps) {
    return <MakePage {...props} id={id} lesson={lesson} />;
  }
  return makeLessonGame({
    storeKey: `make-it-${id}-progress`,
    id,
    title: lesson.title,
    modules: MODULES,
    roundCount: ROUNDS,
    voice: VOICE,
    Round,
    pics: [lesson.stamps[0], lesson.stamps[1]],
    world: WORLDS[id],
    cls: "mki-game",
  });
}

/** A lesson's Library card: two of its stamps. */
export function MakeItIcon({ id }: { id: ModuleId }) {
  const l = LESSONS[id];
  return <TotIcon accent={l.accent} edge={l.edge} big={l.stamps[0]} small={l.stamps[1]} />;
}
