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
  YUM,
  pageOf,
  sayOf,
  type Lesson,
  type ModuleId,
} from "@shared/kits/feed-me/constants/rounds";

/** One hungry animal and three foods: tap the one it eats. The animal says
 *  its name and waits; a right tap and it munches, a wrong one wiggles. */
function FeedPage(props: RoundProps & { lesson: Lesson }) {
  const { lesson, round } = props;
  const { animal, foods, answer } = useMemo(() => pageOf(lesson, round), [lesson, round]);
  const cast = useMemo(() => castOf([animal, foods[answer]]), [animal, foods, answer]);
  const [intro] = useState(() => [sayOf(animal), ASK]);
  const p = usePlayPage({ ...props, intro, cast });
  const { burst, finish } = p;
  const right = useCallback(
    (el: HTMLElement | null) => {
      void playSequence([sayOf(foods[answer]), YUM], 150);
      burst(el);
      finish(el);
    },
    [answer, burst, finish, foods]
  );
  const wrong = useCallback(() => void playClip(TRY), []);
  const t = useTapOne({ p, round, answer, count: 3, right, wrong });

  return (
    <Frame
      page="feed"
      rp={{ ...props, cls: "tot-play fdm-play", world: <LessonWorld scene={lesson.scene} /> }}
      p={p}
      say={clipText(ASK)}
      hand={t.hand}
    >
      <motion.button
        type="button"
        className={`tot-big fdm-animal ${t.found ? "is-happy" : ""}`}
        onClick={() => void playClip(sayOf(animal))}
        aria-label={animal}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={ENTER}
      >
        <TotPic thing={animal} />
        {t.found && (
          <span className="tot-pop">
            <TotPic thing="heart" />
          </span>
        )}
      </motion.button>
      <div className="tot-row">
        {foods.map((food, k) => (
          <motion.button
            key={food}
            type="button"
            ref={(el) => {
              t.refs.current[k] = el;
            }}
            className="tot-slot"
            onClick={() => t.tap(k)}
            aria-label={food}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...ENTER, delay: 0.15 + k * 0.1 }}
          >
            <span
              key={t.wiggle[k]}
              className={`owd-wiggle ${t.wiggle[k] > 0 ? "is-wiggling" : ""}`}
            >
              <span
                className={`tot-card ${t.found && k === answer ? "is-found" : ""} ${
                  t.hint && k === answer ? "is-pulse" : ""
                }`}
              >
                <TotPic thing={food} />
              </span>
            </span>
          </motion.button>
        ))}
      </div>
    </Frame>
  );
}

/** FEED ME — one lesson as its own game (see the kit's `makeLessonGame`). */
export function makeFeedMe(id: ModuleId): ComponentType {
  const lesson = LESSONS[id];
  const Round = (props: RoundProps) => <FeedPage {...props} lesson={lesson} />;
  return makeLessonGame({
    storeKey: `feed-me-${id}-progress`,
    id,
    title: lesson.title,
    modules: MODULES,
    roundCount: ROUNDS,
    voice: VOICE,
    Round,
    pics: [lesson.meals[0][0], lesson.meals[0][1]],
    world: <LessonWorld scene={lesson.scene} />,
    cls: "fdm-game",
  });
}

/** A lesson's Library card: its first animal and what it eats. */
export function FeedMeIcon({ id }: { id: ModuleId }) {
  const l = LESSONS[id];
  return <TotIcon accent={l.accent} edge={l.edge} big={l.meals[0][0]} small={l.meals[0][1]} />;
}
