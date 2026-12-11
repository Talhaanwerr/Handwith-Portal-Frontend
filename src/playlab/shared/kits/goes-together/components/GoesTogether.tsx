"use client";

import { useCallback, useMemo, useState, type ComponentType } from "react";
import { motion } from "framer-motion";
import { clipText, playClip, playSequence } from "@shared/audio/voice";
import { usePlayPage } from "@shared/kits/ng/components/usePlayPage";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { LessonWorld } from "@shared/kits/word-lesson/components/LessonWorld";
import { ENTER, Frame, castOf } from "@shared/kits/our-world/components/OwdRounds";
import { TotIcon, TotPic, makeLessonGame, useTapOne } from "@shared/kits/tot-kit/components/TotKit";
import {
  ASK,
  LESSONS,
  MODULES,
  ROUNDS,
  TRY,
  VOICE,
  pageOf,
  sayOf,
  type Lesson,
  type ModuleId,
} from "@shared/kits/goes-together/constants/rounds";

/** One thing, a plus and an empty place, and three things to choose from: tap
 *  the one that goes with it. The partner drops into the empty place and the
 *  two are named together. */
function PairPage(props: RoundProps & { lesson: Lesson }) {
  const { lesson, round } = props;
  const { shown, choices, answer } = useMemo(() => pageOf(lesson, round), [lesson, round]);
  const cast = useMemo(() => castOf([shown, choices[answer]]), [shown, choices, answer]);
  const [intro] = useState(() => [sayOf(shown), ASK]);
  const p = usePlayPage({ ...props, intro, cast });
  const { burst, finish } = p;
  const right = useCallback(
    (el: HTMLElement | null) => {
      void playSequence([sayOf(shown), sayOf(choices[answer])], 150);
      burst(el);
      finish(el);
    },
    [answer, burst, choices, finish, shown]
  );
  const wrong = useCallback(() => void playClip(TRY), []);
  const t = useTapOne({ p, round, answer, count: 3, right, wrong });

  return (
    <Frame
      page="pair"
      rp={{ ...props, cls: "tot-play gtg-play", world: <LessonWorld scene={lesson.scene} /> }}
      p={p}
      say={clipText(ASK)}
      hand={t.hand}
    >
      <motion.div
        className="gtg-sum"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={ENTER}
      >
        <button
          type="button"
          className={`tot-slot ${t.found ? "tot-pulse" : ""}`}
          onClick={() => void playClip(sayOf(shown))}
          aria-label={shown}
        >
          <span className="tot-card">
            <TotPic thing={shown} />
          </span>
        </button>
        <span className="gtg-plus font-rounded font-black" aria-hidden="true">
          +
        </span>
        <span className="tot-slot">
          {t.found ? (
            <span className="tot-card is-found">
              <TotPic thing={choices[answer]} />
            </span>
          ) : (
            <span className="gtg-gap font-rounded font-black">?</span>
          )}
        </span>
      </motion.div>
      <div className="tot-row">
        {choices.map((thing, k) => (
          <motion.button
            key={thing}
            type="button"
            ref={(el) => {
              t.refs.current[k] = el;
            }}
            className={`tot-slot ${t.found && k === answer ? "is-away" : ""}`}
            onClick={() => t.tap(k)}
            aria-label={thing}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...ENTER, delay: 0.15 + k * 0.1 }}
          >
            <span
              key={t.wiggle[k]}
              className={`owd-wiggle ${t.wiggle[k] > 0 ? "is-wiggling" : ""}`}
            >
              <span className={`tot-card ${t.hint && k === answer ? "is-pulse" : ""}`}>
                <TotPic thing={thing} />
              </span>
            </span>
          </motion.button>
        ))}
      </div>
    </Frame>
  );
}

/** GOES TOGETHER — one lesson as its own game. */
export function makeGoesTogether(id: ModuleId): ComponentType {
  const lesson = LESSONS[id];
  function Round(props: RoundProps) {
    return <PairPage {...props} lesson={lesson} />;
  }
  return makeLessonGame({
    storeKey: `goes-together-${id}-progress`,
    id,
    title: lesson.title,
    modules: MODULES,
    roundCount: ROUNDS,
    voice: VOICE,
    Round,
    pics: [lesson.pairs[0][0], lesson.pairs[0][1]],
    world: <LessonWorld scene={lesson.scene} />,
    cls: "gtg-game",
  });
}

/** A lesson's Library card: its first pair. */
export function GoesTogetherIcon({ id }: { id: ModuleId }) {
  const l = LESSONS[id];
  return <TotIcon accent={l.accent} edge={l.edge} big={l.pairs[0][0]} small={l.pairs[0][1]} />;
}
