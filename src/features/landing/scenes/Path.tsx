"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { C } from "@/features/landing/palette";
import { COVERS, SKILLS } from "@/features/landing/content";
import { Cover, Scene } from "@/features/landing/parts";
import { useMotionOK } from "@/features/landing/motion";

const STEPS = [
  {
    n: 1,
    title: "Pick a game",
    text: "Choose by skill or age, or start with the one we suggest. Every lesson is short and has one clear goal.",
    bg: C.white,
    fg: C.ink,
  },
  {
    n: 2,
    title: "They play, their way",
    text: "A warm voice explains each step. If they get stuck, a hand gently shows the way. No rush, no pressure.",
    bg: C.blush,
    fg: C.ink,
  },
  {
    n: 3,
    title: "You see them grow",
    text: "Time played, stars earned and skills growing, all in one simple view.",
    bg: C.orange,
    fg: C.white,
  },
] as const;

/**
 * PICK. PLAY. GROW. — three big cards that stack as you scroll: each sticks
 * below the header while the next one slides up over it. Each card has its
 * own live picture. Stacked cards work the same on a phone.
 */
export function PathScene() {
  return (
    <Scene id="steps" auto next="parents" edge="wave">
      {() => <StepsBody />}
    </Scene>
  );
}

function StepsBody() {
  return (
    <div className="relative mx-auto max-w-6xl px-5 pt-[clamp(90px,12vh,130px)] pb-[clamp(150px,18vw,240px)]">
      <div className="text-center">
        <p className="lp-eyebrow" style={{ color: C.violet }}>
          How it works
        </p>
        <h2 className="lp-display mt-3 text-[clamp(2.8rem,7.5vw,6.5rem)]">Pick. Play. Grow.</h2>
      </div>
      <div className="mt-12">
        {STEPS.map((s, i) => (
          <div
            key={s.n}
            className="sticky"
            style={{
              top: `calc(clamp(84px, 11vh, 110px) + ${i * 22}px)`,
              marginBottom: i < 2 ? "38vh" : 0,
            }}
          >
            <div
              className="grid min-h-[min(62vh,560px)] items-center gap-8 rounded-[2.2rem] border-[3px] border-[var(--lp-ink)] p-7 shadow-[0_10px_0_var(--lp-ink)] md:grid-cols-[1fr_1.1fr] md:p-12"
              style={{ background: s.bg, color: s.fg }}
            >
              <div>
                <span
                  className="lp-display grid h-16 w-16 place-items-center rounded-2xl text-4xl"
                  style={{ background: s.fg, color: s.bg }}
                >
                  {s.n}
                </span>
                <h3 className="lp-display mt-6 text-[clamp(2rem,4.2vw,3.6rem)]">{s.title}</h3>
                <p className="mt-4 max-w-md text-lg font-semibold opacity-85">{s.text}</p>
              </div>
              <div className="relative flex h-[clamp(220px,34vh,340px)] items-center justify-center">
                {i === 0 ? <Shuffle /> : i === 1 ? <Playing /> : <Growing />}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Step 1: three covers that keep swapping places, like a hand being chosen from. */
function Shuffle() {
  const ok = useMotionOK();
  const pool = COVERS.filter((_, i) => i % 3 === 0);
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!ok) return;
    const id = setInterval(() => setT((v) => v + 1), 1800);
    return () => clearInterval(id);
  }, [ok]);
  const shown = [0, 1, 2].map((k) => pool[(t + k) % pool.length]);
  return (
    <div className="relative h-full w-full">
      <AnimatePresence mode="popLayout" initial={false}>
        {shown.map((g, k) => (
          <motion.div
            key={g.id}
            layout
            className="absolute top-1/2 left-1/2 w-[clamp(110px,12vw,160px)]"
            initial={{ opacity: 0, y: 60, rotate: 20 }}
            animate={{
              opacity: 1,
              x: `calc(-50% + ${(k - 1) * 105}%)`,
              y: "-50%",
              rotate: (k - 1) * 9,
              scale: k === 1 ? 1.1 : 0.92,
            }}
            exit={{ opacity: 0, y: -40, rotate: -20 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            style={{ zIndex: k === 1 ? 2 : 1 }}
          >
            <Cover game={g} seed={k} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/** Step 2: a game being played: a hint hand taps, a star pops. */
function Playing() {
  const game = COVERS.find((c) => c.id === "rhyme-families") ?? COVERS[0];
  return (
    <div className="relative w-[clamp(170px,18vw,230px)]">
      <Cover game={game} wiggle={false} />
      <motion.span
        aria-hidden
        className="absolute text-5xl"
        style={{ left: "58%", top: "38%" }}
        animate={{ x: [0, -26, -26, 0], y: [0, 18, 18, 0], scale: [1, 1, 0.85, 1] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      >
        👆
      </motion.span>
      {[0, 1, 2].map((k) => (
        <motion.span
          key={k}
          aria-hidden
          className="lp-display absolute text-3xl"
          style={{ left: `${20 + k * 28}%`, top: "-8%", color: C.violet }}
          animate={{ y: [10, -24, -36], opacity: [0, 1, 0], scale: [0.4, 1.2, 0.8] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: 1 + k * 0.15 }}
        >
          ★
        </motion.span>
      ))}
    </div>
  );
}

/** Step 3: bars and rings that grow when the card arrives. */
function Growing() {
  const bars = [30, 46, 38, 62, 54, 78, 70];
  const fills = [0.72, 0.58, 0.81, 0.46, 0.64, 0.38];
  return (
    <div className="w-full max-w-sm rounded-[1.6rem] bg-white p-5 text-[var(--lp-ink)]">
      <p className="text-sm font-extrabold">This week</p>
      <div className="mt-3 flex h-28 items-end gap-2">
        {bars.map((b, i) => (
          <motion.span
            key={i}
            className="block flex-1 rounded-md"
            style={{ background: i === 5 ? C.violet : C.glacier }}
            initial={{ height: 6 }}
            whileInView={{ height: b * 1.4 }}
            viewport={{ amount: 0.6 }}
            transition={{ type: "spring", stiffness: 160, damping: 15, delay: i * 0.06 }}
          />
        ))}
      </div>
      <div className="mt-4 grid grid-cols-6 gap-2">
        {SKILLS.map((s, i) => (
          <div key={s.id} className="h-2 overflow-hidden rounded-full bg-[#E7EDEC]">
            <motion.div
              className="h-full rounded-full"
              style={{ background: s.color }}
              initial={{ width: "0%" }}
              whileInView={{ width: `${fills[i] * 100}%` }}
              viewport={{ amount: 0.6 }}
              transition={{ duration: 1, delay: 0.3 + i * 0.08 }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
