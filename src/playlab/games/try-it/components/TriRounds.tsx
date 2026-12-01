"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { playPickUpSound, playStarPop } from "@shared/audio/sfx";
import { clipText, playClip } from "@shared/audio/voice";
import { cssVars } from "@shared/styles/cssVars";
import { fluentSrc } from "@shared/constants/fluent3d";
import { usePlayPage } from "@games/number-groups/components/usePlayPage";
import type { RoundProps } from "@games/number-groups/components/roundProps";
import {
  ENTER,
  Frame,
  Pic,
  PlaceSign,
  SortPage,
  castOf,
} from "@games/our-world/components/OwdRounds";
import { placeClip, sayOf, type Item } from "@games/our-world/constants/rounds";
import { LESSONS, WATCH, pageOf, type Lesson, type ModuleId } from "@games/try-it/constants/rounds";

/** From the guess to the truth being said: how long the experiment runs. */
const TEST_MS = 1900;
/** WATCH: the wait before the first thing moves, and after each word. */
const WATCH_IN_MS = 1500;
const WATCH_REST_MS = 900;

/** What each rig needs besides the thing: the wind's face, the water and sun. */
const HELPERS: Record<ModuleId, readonly string[]> = {
  float: [],
  roll: [],
  grow: ["sun", "water"],
  wind: ["wind"],
};

const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** The experiment: the thing on its set. `ran` is null before it runs, then
 *  which of the two things happens (0 or 1) — a CSS animation, transforms
 *  only. The thing is keyed, so a new thing starts from rest. */
function Rig({
  id,
  thing,
  ran,
  rigRef,
}: {
  id: ModuleId;
  thing: string;
  ran: number | null;
  rigRef?: React.Ref<HTMLDivElement>;
}) {
  const state = ran === null ? "" : ran === 0 ? "is-a" : "is-b";
  return (
    <motion.div
      ref={rigRef}
      className={`tri-rig tri-rig--${id} ${state}`}
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={ENTER}
      aria-hidden="true"
    >
      <span className="tri-set" />
      {HELPERS[id].map((h) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={h} src={fluentSrc(h) ?? ""} alt="" className={`tri-help tri-help--${h}`} />
      ))}
      <span key={thing} className="tri-thing">
        <Pic thing={thing} />
      </span>
      <span className="tri-front" />
    </motion.div>
  );
}

/**
 * WATCH — before any guessing, the child is shown what the lesson's two words
 * mean: one thing does the first ("It rolls!"), then another does the second
 * ("It stays!"), each word lighting up as it is said. Nothing to tap; the
 * page wins itself when both have been seen.
 */
function WatchPage(props: RoundProps & { id: ModuleId; lesson: Lesson }) {
  const { id, lesson } = props;
  const cast = useMemo(() => castOf(lesson.places.map((pl) => pl.sign)), [lesson]);
  const [intro] = useState(() => [WATCH]);
  const p = usePlayPage({ ...props, intro, cast });
  const { finish } = p;
  /** Which outcome is on the rig, whether it has run, which word is lit. */
  const [show, setShow] = useState({ k: 0, ran: false, lit: -1 });
  const rigRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    void (async () => {
      await sleep(WATCH_IN_MS);
      for (const k of [0, 1]) {
        if (!live) return;
        setShow({ k, ran: false, lit: -1 });
        await sleep(k === 0 ? 0 : WATCH_REST_MS);
        if (!live) return;
        setShow({ k, ran: true, lit: -1 });
        await sleep(TEST_MS);
        if (!live) return;
        setShow({ k, ran: true, lit: k });
        playStarPop();
        await playClip(placeClip(lesson.places[k]));
        await sleep(WATCH_REST_MS);
      }
      if (live) finish(rigRef.current);
    })();
    return () => {
      live = false;
    };
  }, [finish, lesson]);

  return (
    <Frame
      page="test"
      rp={{ ...props, cls: "tri-play", kid: true }}
      p={p}
      say={clipText(WATCH)}
      hand={null}
    >
      <Rig
        id={id}
        thing={lesson.places[show.k].sign}
        ran={show.ran ? show.k : null}
        rigRef={rigRef}
      />
      <div className="tri-guesses" aria-hidden="true">
        {lesson.places.map((place, g) => (
          <span
            key={place.key}
            className={`tri-guess ${show.lit === g ? "is-true" : ""}`}
            style={cssVars({ "--owd-accent": place.accent, "--owd-edge": place.edge })}
          >
            <PlaceSign place={place} />
          </span>
        ))}
      </div>
    </Frame>
  );
}

/**
 * TEST — one thing on its rig and the two words. The child taps a guess; the
 * experiment runs and the truth is said and lit. Right or wrong, the round is
 * won: a wrong guess only skips the confetti.
 */
function TestPage(props: RoundProps & { id: ModuleId; lesson: Lesson; item: Item }) {
  const { id, lesson, item, onMiss } = props;
  const cast = useMemo(() => castOf([item.thing]), [item.thing]);
  const [intro] = useState(() => [sayOf(item.thing), lesson.ask]);
  const p = usePlayPage({ ...props, intro, cast });
  const { act, burst, finish, isSolved } = p;
  const [guess, setGuess] = useState<number | null>(null);
  const [known, setKnown] = useState(false);
  const rigRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const tap = useCallback(
    (g: number) => {
      if (guess !== null || isSolved()) return;
      act();
      setGuess(g);
      playPickUpSound();
      timer.current = setTimeout(() => {
        setKnown(true);
        void playClip(placeClip(lesson.places[item.place]));
        if (g === item.place) {
          playStarPop();
          burst(rigRef.current);
        } else onMiss();
        finish(rigRef.current);
      }, TEST_MS);
    },
    [act, burst, finish, guess, isSolved, item.place, lesson.places, onMiss]
  );

  return (
    <Frame
      page="test"
      rp={{ ...props, cls: "tri-play", kid: true }}
      p={p}
      say={clipText(lesson.ask)}
      hand={null}
    >
      <Rig id={id} thing={item.thing} ran={guess === null ? null : item.place} rigRef={rigRef} />
      <div className="tri-guesses">
        {lesson.places.map((place, g) => (
          <motion.button
            key={place.key}
            type="button"
            className={`tri-guess ${guess === null ? "is-open" : ""} ${
              guess === g ? "is-mine" : ""
            } ${known ? (g === item.place ? "is-true" : "is-off") : ""}`}
            style={cssVars({ "--owd-accent": place.accent, "--owd-edge": place.edge })}
            onClick={() => tap(g)}
            aria-label={place.label ?? clipText(placeClip(place))}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...ENTER, delay: 0.2 + g * 0.12 }}
          >
            <PlaceSign place={place} />
          </motion.button>
        ))}
      </div>
    </Frame>
  );
}

/** A lesson's round component, made ONCE per lesson at module level. */
export function makeRound(id: ModuleId) {
  const lesson = LESSONS[id];
  return function TriRound(props: RoundProps) {
    const { demo, half, item } = pageOf(lesson, props.round);
    if (demo) return <WatchPage {...props} id={id} lesson={lesson} />;
    if (item) return <TestPage {...props} id={id} lesson={lesson} item={item} />;
    return <SortPage {...props} lesson={lesson} half={half} cls="tri-play" kid />;
  };
}
