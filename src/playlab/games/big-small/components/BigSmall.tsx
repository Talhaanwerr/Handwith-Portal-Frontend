"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { motion } from "framer-motion";
import { playStarPop } from "@shared/audio/sfx";
import { clipText, playClip, playSequence } from "@shared/audio/voice";
import { cssVars } from "@shared/styles/cssVars";
import { usePlayPage } from "@games/number-groups/components/usePlayPage";
import type { RoundProps } from "@games/number-groups/components/roundProps";
import { LessonWorld } from "@games/word-lesson/components/LessonWorld";
import { ENTER, Frame, castOf } from "@games/our-world/components/OwdRounds";
import { TotIcon, TotPic, makeLessonGame, useTapOne } from "@games/tot-kit/components/TotKit";
import {
  ASK,
  DEMO_SIZES,
  LESSONS,
  MODULES,
  ROUNDS,
  TRY,
  VOICE,
  WATCH,
  WORD,
  pageOf,
  type Lesson,
  type ModuleId,
  type Size,
} from "@games/big-small/constants/rounds";

type PageProps = RoundProps & { lesson: Lesson };

const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const roomOf = (lesson: Lesson) => ({
  cls: "tot-play bgs-play",
  world: <LessonWorld scene={lesson.scene} />,
});

/** The picture at one size, standing on the floor of its seat. */
function Sized({ thing, size, cls = "" }: { thing: string; size: number; cls?: string }) {
  return (
    <span className={`bgs-thing ${cls}`} style={cssVars({ "--bgs-size": String(size) })}>
      <TotPic thing={thing} />
    </span>
  );
}

/**
 * WATCH — the two words are shown before they are asked: the big one bounces
 * and "Big!" appears under it, then the small one and "Small!". Nothing to
 * tap; the page wins itself.
 */
function WatchPage(props: PageProps) {
  const { lesson } = props;
  const thing = lesson.things[0];
  const cast = useMemo(() => castOf([thing]), [thing]);
  const [intro] = useState(() => [WATCH]);
  const p = usePlayPage({ ...props, intro, cast });
  const { finish } = p;
  /** How many of the two have been named so far, and which is bouncing. */
  const [named, setNamed] = useState(0);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    void (async () => {
      await sleep(2200);
      for (const k of [0, 1]) {
        if (!live) return;
        setNamed(k + 1);
        playStarPop();
        await playClip(k === 0 ? WORD.big : WORD.small);
        await sleep(900);
      }
      if (live) finish(rowRef.current);
    })();
    return () => {
      live = false;
    };
  }, [finish]);

  const words: readonly Size[] = ["big", "small"];
  return (
    <Frame
      page="watch"
      rp={{ ...props, ...roomOf(lesson) }}
      p={p}
      say={clipText(WATCH)}
      hand={null}
    >
      <div ref={rowRef} className="tot-row bgs-row">
        {DEMO_SIZES.map((size, k) => (
          <span key={size} className="bgs-seat">
            <Sized thing={thing} size={size} cls={named === k + 1 ? "is-named" : ""} />
            <span
              className={`bgs-word font-rounded font-black ${named > k ? "is-on" : ""}`}
              aria-hidden="true"
            >
              {clipText(WORD[words[k]]).replace("!", "")}
            </span>
          </span>
        ))}
      </div>
    </Frame>
  );
}

/** The same picture at two or three sizes: tap the big one, or the small one. */
function AskPage(
  props: PageProps & { thing: string; ask: Size; sizes: readonly number[]; answer: number }
) {
  const { lesson, round, thing, ask, sizes, answer } = props;
  const cast = useMemo(() => castOf([thing]), [thing]);
  const [intro] = useState(() => [ASK[ask]]);
  const p = usePlayPage({ ...props, intro, cast });
  const { burst, finish } = p;
  const right = useCallback(
    (el: HTMLElement | null) => {
      void playClip(WORD[ask]);
      burst(el);
      finish(el);
    },
    [ask, burst, finish]
  );
  const wrong = useCallback(() => void playSequence([TRY, ASK[ask]], 200), [ask]);
  const t = useTapOne({ p, round, answer, count: sizes.length, right, wrong });

  return (
    <Frame
      page="ask"
      rp={{ ...props, ...roomOf(lesson) }}
      p={p}
      say={clipText(ASK[ask])}
      hand={t.hand}
    >
      <div className="tot-row bgs-row">
        {sizes.map((size, k) => (
          <motion.button
            key={size}
            type="button"
            ref={(el) => {
              t.refs.current[k] = el;
            }}
            className="bgs-seat"
            onClick={() => t.tap(k)}
            aria-label={`${thing}, ${size === 1 ? "big" : "smaller"}`}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...ENTER, delay: 0.15 + k * 0.1 }}
          >
            <span
              key={t.wiggle[k]}
              className={`owd-wiggle ${t.wiggle[k] > 0 ? "is-wiggling" : ""}`}
            >
              <Sized
                thing={thing}
                size={size}
                cls={`${t.found && k === answer ? "is-named" : ""} ${
                  t.hint && k === answer ? "tot-pulse" : ""
                }`}
              />
            </span>
          </motion.button>
        ))}
      </div>
    </Frame>
  );
}

/** BIG AND SMALL — one lesson as its own game. */
export function makeBigSmall(id: ModuleId): ComponentType {
  const lesson = LESSONS[id];
  function Round(props: RoundProps) {
    const pg = pageOf(lesson, props.round);
    if (!pg) return <WatchPage {...props} lesson={lesson} />;
    return <AskPage {...props} lesson={lesson} {...pg} />;
  }
  return makeLessonGame({
    storeKey: `big-small-${id}-progress`,
    id,
    title: lesson.title,
    modules: MODULES,
    roundCount: ROUNDS,
    voice: VOICE,
    Round,
    pics: [lesson.things[0], lesson.things[1]],
    world: <LessonWorld scene={lesson.scene} />,
    cls: "bgs-game",
  });
}

/** A lesson's Library card: its first picture, big and small. */
export function BigSmallIcon({ id }: { id: ModuleId }) {
  const l = LESSONS[id];
  return <TotIcon accent={l.accent} edge={l.edge} big={l.things[0]} small={l.things[0]} />;
}
