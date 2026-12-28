"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { motion } from "framer-motion";
import { playPickUpSound, playStarPop } from "@shared/audio/sfx";
import { clipText, playClip, playSequence } from "@shared/audio/voice";
import { usePlayPage } from "@shared/kits/ng/components/usePlayPage";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { usePageHand } from "@shared/kits/word-lesson/components/usePage";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { ENTER, Frame, castOf } from "@shared/kits/our-world/components/OwdRounds";
import { TotIcon, TotPic, makeLessonGame } from "@shared/kits/tot-kit/components/TotKit";
import {
  ASK,
  LESSONS,
  MODULES,
  ROUNDS,
  VOICE,
  WATCH,
  pageOf,
  sayOf,
  type Lesson,
  type ModuleId,
} from "@shared/kits/peek-a-boo/constants/rounds";

/** How long the covers stay up at the start, and after a wrong peek. */
const SHOW_MS = 2600;
const PEEK_MS = 1300;

/**
 * Three covers with an animal behind each. They lift to show who is where,
 * come down, and one animal is asked for (its picture is on the badge, so
 * there is nothing to read). A tap lifts a cover and names who is there: the
 * right one stays up and wins; another closes again after a moment. After two
 * wrong peeks the right cover wobbles.
 */
function PeekPage(props: RoundProps & { lesson: Lesson }) {
  const { lesson, round, onMiss } = props;
  const { hidden, answer } = useMemo(() => pageOf(lesson, round), [lesson, round]);
  const want = hidden[answer];
  const cast = useMemo(() => castOf([want]), [want]);
  const [intro] = useState(() => [WATCH]);
  const p = usePlayPage({ ...props, intro, cast });
  const { act, burst, finish, isSolved } = p;
  /** Every cover is up while the child watches; then only the tapped one. */
  const [showing, setShowing] = useState(true);
  const [open, setOpen] = useState<number | null>(null);
  const [found, setFound] = useState(false);
  const [peeks, setPeeks] = useState(0);
  const busy = useRef(false);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const list = timers.current;
    list.push(
      setTimeout(() => {
        setShowing(false);
        void playSequence([sayOf(want), ASK], 150);
      }, SHOW_MS)
    );
    return () => list.forEach(clearTimeout);
  }, [want]);

  const tap = useCallback(
    (k: number) => {
      if (showing || busy.current || isSolved()) return;
      act();
      setOpen(k);
      playPickUpSound();
      void playClip(sayOf(hidden[k]));
      if (k === answer) {
        setFound(true);
        playStarPop();
        burst(refs.current[k]);
        finish(refs.current[k]);
        return;
      }
      busy.current = true;
      onMiss();
      timers.current.push(
        setTimeout(() => {
          busy.current = false;
          setOpen(null);
          setPeeks((n) => n + 1);
        }, PEEK_MS)
      );
    },
    [act, answer, burst, finish, hidden, isSolved, onMiss, showing]
  );

  const target = useCallback(() => refs.current[answer], [answer]);
  const hand = usePageHand({
    armed: !showing && !p.solved && open === null,
    resetKey: `peek-${peeks}`,
    misses: peeks,
    round,
    stageRef: p.stageRef,
    from: target,
    to: target,
  });

  return (
    <Frame
      page="peek"
      rp={{ ...props, cls: "tot-play pkb-play", world: <TotWorld scene={lesson.scene} /> }}
      p={p}
      say={clipText(showing ? WATCH : ASK)}
      hand={hand}
    >
      <motion.button
        type="button"
        className={`pkb-want ${showing ? "is-waiting" : ""}`}
        onClick={() => void playClip(sayOf(want))}
        aria-label={`Find the ${want}`}
        initial={{ opacity: 0, scale: 0.7 }}
        // hidden while every cover is up, so it never seems to hide there too
        // (an inline opacity would beat the is-waiting class)
        animate={{ opacity: showing ? 0 : 1, scale: 1 }}
        transition={ENTER}
      >
        <TotPic thing={want} />
      </motion.button>
      <div className="tot-row pkb-row">
        {lesson.covers.map((cover, k) => {
          const up = showing || open === k;
          return (
            <motion.button
              key={cover}
              type="button"
              ref={(el) => {
                refs.current[k] = el;
              }}
              className={`pkb-spot ${up ? "is-up" : ""} ${
                !found && !up && peeks >= 2 && k === answer ? "is-hint" : ""
              }`}
              onClick={() => tap(k)}
              aria-label={`Look behind the ${cover}`}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...ENTER, delay: 0.15 + k * 0.1 }}
            >
              <span className="pkb-who">
                <TotPic thing={hidden[k]} />
              </span>
              <span className="pkb-cover">
                <TotPic thing={cover} />
              </span>
            </motion.button>
          );
        })}
      </div>
    </Frame>
  );
}

/** PEEK-A-BOO — one lesson as its own game. */
export function makePeekABoo(id: ModuleId): ComponentType {
  const lesson = LESSONS[id];
  function Round(props: RoundProps) {
    return <PeekPage {...props} lesson={lesson} />;
  }
  return makeLessonGame({
    storeKey: `peek-a-boo-${id}-progress`,
    id,
    title: lesson.title,
    modules: MODULES,
    roundCount: ROUNDS,
    voice: VOICE,
    Round,
    pics: [lesson.covers[0], lesson.animals[0]],
    world: <TotWorld scene={lesson.scene} />,
    cls: "pkb-game",
  });
}

/** A lesson's Library card: a hiding place and who hides there. */
export function PeekABooIcon({ id }: { id: ModuleId }) {
  const l = LESSONS[id];
  return <TotIcon accent={l.accent} edge={l.edge} big={l.covers[0]} small={l.animals[0]} />;
}
