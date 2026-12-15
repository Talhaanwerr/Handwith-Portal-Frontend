"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { C } from "@/features/landing/palette";
import { Scene } from "@/features/landing/parts";
import { useMotionOK } from "@/features/landing/motion";

/**
 * OUR PROMISE — four numbered tiles, like Nex's "peace of mind", each one a
 * plain promise with the research behind it.
 */
const PROMISES = [
  {
    title: "Made with therapists",
    text: "Every game is planned with speech and occupational therapists.",
    source: null,
    icon: "raised_hand",
    color: C.skyDeep,
    fg: C.ink,
  },
  {
    title: "Every word spoken",
    text: "A warm voice reads every instruction, so children who don't read yet can play on their own. Tap the mouth to hear it.",
    source: null,
    icon: "mouth",
    color: C.lilacDeep,
    fg: C.ink,
  },
  {
    title: "Gentle by design",
    text: "One clear task at a time. When they get stuck, a hand gently shows the way.",
    source: null,
    icon: "hugging_face",
    color: C.sky,
    fg: C.ink,
  },
  {
    title: "Little and often",
    text: "Short practice spread over days is remembered far better than one long session.",
    source: "Cepeda et al., 2006 · Psychological Bulletin",
    icon: "alarm_clock",
    color: C.lilac,
    fg: C.ink,
  },
];

export function PromiseScene() {
  return (
    <Scene id="promise" auto next="close" edge="dome">
      {() => <PromiseBody />}
    </Scene>
  );
}

function PromiseBody() {
  const ok = useMotionOK();
  return (
    <div className="relative mx-auto max-w-6xl px-5 pt-[clamp(90px,12vh,130px)] pb-[clamp(150px,17vw,230px)]">
      <h2 className="lp-display text-center text-[clamp(2.8rem,7vw,6rem)]">
        Peace of mind,
        <br />
        <span style={{ color: C.violet }}>built right in.</span>
      </h2>
      <div className="mt-[clamp(44px,7vh,76px)] grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PROMISES.map((pr, i) => (
          <motion.div
            key={pr.title}
            initial={ok ? { opacity: 0, y: 70, rotate: i % 2 ? 4 : -4 } : false}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ type: "spring", stiffness: 170, damping: 17, delay: i * 0.1 }}
            whileHover={{ y: -8, rotate: i % 2 ? 1.5 : -1.5 }}
            className="flex flex-col rounded-[1.8rem] p-6"
            style={{ background: pr.color, color: pr.fg }}
          >
            <div className="flex items-start justify-between">
              <span className="lp-display text-5xl">{i + 1}</span>
              {i === 1 ? (
                <SpeakingMouth />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/landing/icons/${pr.icon}.png`}
                  alt=""
                  className="lp-float h-16 w-16"
                  style={{ ["--d" as string]: `${3.4 + i * 0.4}s` }}
                />
              )}
            </div>
            <h3 className="lp-display mt-8 text-[1.55rem]">{pr.title}</h3>
            <p className="mt-2 text-base font-semibold">{pr.text}</p>
            {pr.source && (
              <p className="mt-auto pt-4 text-xs font-extrabold opacity-70">{pr.source}</p>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/** Lines from the games themselves: tapping the mouth plays one. */
const VOICE_LINES = [
  { src: "/audio/rainbow-words/fill.mp3", text: "Which word is missing?" },
  { src: "/audio/magic-fill/welcome.mp3", text: "Welcome to Magic Fill!" },
];

/**
 * The "every word spoken" tile's mouth: tap it and it really speaks — a line
 * recorded for the games plays, a speech bubble pops up with the words, the
 * mouth bounces and sound bars dance until the voice stops.
 */
function SpeakingMouth() {
  const [n, setN] = useState(0);
  const [talking, setTalking] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => audio.current?.pause(), []);
  const line = VOICE_LINES[n % VOICE_LINES.length];

  const speak = () => {
    audio.current?.pause();
    const a = new Audio(line.src);
    audio.current = a;
    setTalking(true);
    a.onended = () => {
      setTalking(false);
      setN((v) => v + 1);
    };
    a.onerror = () => setTalking(false);
    void a.play().catch(() => setTalking(false));
  };

  return (
    <div className="relative">
      <AnimatePresence>
        {talking && (
          <motion.span
            initial={{ opacity: 0, scale: 0.4, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 420, damping: 18 }}
            className="absolute right-0 bottom-[calc(100%+8px)] z-10 w-max max-w-[180px] origin-bottom-right rounded-2xl rounded-br-sm bg-white px-3 py-2 text-sm font-extrabold text-[var(--lp-ink)] shadow-[0_4px_0_var(--lp-ink)]"
          >
            {line.text}
          </motion.span>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        onClick={speak}
        aria-label={`Play a voice line: ${line.text}`}
        whileHover={{ scale: 1.08, rotate: -4 }}
        whileTap={{ scale: 0.9 }}
        animate={
          talking
            ? { scale: [1, 1.12, 0.96, 1.1, 1], rotate: [0, -6, 4, -3, 0] }
            : { scale: 1, rotate: 0 }
        }
        transition={
          talking
            ? { duration: 0.7, repeat: Infinity }
            : { type: "spring", stiffness: 300, damping: 15 }
        }
        className="relative grid h-16 w-16 place-items-center rounded-full bg-white/60 shadow-[0_4px_0_rgba(27,37,71,0.35)]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/landing/icons/mouth.png" alt="" className="h-11 w-11" />
        {!talking && (
          <span
            className="absolute -bottom-1 -left-1 grid h-6 w-6 place-items-center rounded-full bg-[var(--lp-violet)] text-[10px] text-white"
            aria-hidden
          >
            ▶
          </span>
        )}
      </motion.button>
      <div
        className="absolute top-1/2 right-[calc(100%+6px)] flex h-8 -translate-y-1/2 items-center gap-1"
        aria-hidden
      >
        {[0, 1, 2, 3].map((k) => (
          <motion.span
            key={k}
            className="block w-1.5 rounded-full bg-[var(--lp-violet)]"
            animate={talking ? { height: [6, 26, 10, 20, 6] } : { height: 6 }}
            transition={
              talking ? { duration: 0.6, repeat: Infinity, delay: k * 0.1 } : { duration: 0.3 }
            }
          />
        ))}
      </div>
    </div>
  );
}
