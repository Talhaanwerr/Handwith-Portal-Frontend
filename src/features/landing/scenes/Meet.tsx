"use client";

import Link from "next/link";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { ROUTES } from "@/constants";
import { C } from "@/features/landing/palette";
import { GameCard, Scene } from "@/features/landing/parts";

/** The three things that make the library ours, one giant line each. */
const LINES = [
  {
    big: ["MADE WITH", "THERAPISTS."],
    small: "Every game is planned with speech and occupational therapists.",
  },
  {
    big: ["CALM AND", "CLEAR."],
    small: "One clear task at a time, and a gentle hint whenever they get stuck.",
  },
  {
    big: ["EVERY WORD", "SPOKEN."],
    small:
      "A warm voice reads every instruction, so children who don't read yet can play on their own.",
  },
];

export function Meet() {
  return (
    <Scene id="meet" height={3.6} next="friends" edge="slant">
      {(p, pinned) =>
        pinned ? (
          <MeetStage p={p} />
        ) : (
          <div className="mx-auto max-w-4xl space-y-14 px-6 py-28">
            {LINES.map((l) => (
              <div key={l.small}>
                <h2 className="lp-display text-[clamp(2.6rem,9vw,6rem)]">{l.big.join(" ")}</h2>
                <p className="mt-3 text-lg font-semibold">{l.small}</p>
              </div>
            ))}
          </div>
        )
      }
    </Scene>
  );
}

function MeetStage({ p }: { p: MotionValue<number> }) {
  // the lesson card: a small square that grows into a big square
  const cardW = useTransform(p, [0, 0.8, 1], ["15vmin", "18vmin", "82vmin"]);
  const cardH = useTransform(p, [0, 0.8, 1], ["15vmin", "18vmin", "82vmin"]);
  const cardY = useTransform(p, [0, 0.8, 1], ["31vh", "31vh", "2vh"]);
  const cardR = useTransform(p, [0, 0.9, 1], [28, 28, 40]);
  const cardRot = useTransform(p, [0, 0.5, 1], [-6, 4, 0]);
  const endOpacity = useTransform(p, [0.86, 0.96], [0, 1]);

  return (
    <div className="relative flex h-full items-center justify-center">
      <p className="lp-eyebrow absolute top-[calc(var(--lp-head)+14px)] left-1/2 -translate-x-1/2">
        Why it works
      </p>
      {LINES.map((l, i) => (
        <GiantLine key={l.small} line={l} i={i} p={p} />
      ))}
      <motion.div
        className="relative z-10"
        style={{
          width: cardW,
          height: cardH,
          rotate: cardRot,
          y: cardY,
          minWidth: 112,
          minHeight: 112,
        }}
      >
        <motion.div
          className="relative h-full w-full overflow-hidden"
          style={{ borderRadius: cardR }}
        >
          <GameCard id="brick-lab" className="h-full w-full !rounded-none" />
          {/* once the card is big, the Brick Lab clip plays over the poster */}
          <motion.video
            src="/landing/clips/brick-lab.mp4"
            poster="/landing/posters/brick-lab.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            style={{ opacity: endOpacity }}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
        </motion.div>
        <motion.div
          style={{ opacity: endOpacity }}
          className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-4 text-center"
        >
          <p className="lp-display rounded-2xl bg-[var(--lp-lilac-deep)] px-5 py-3 text-[clamp(1.6rem,4vw,3rem)] text-[var(--lp-ink)]">
            Build it brick by brick.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {/* TODO: open Brick Lab here once the in-page player is decided */}
            <button type="button" className="lp-btn lp-btn--ink">
              Play <span aria-hidden>▶</span>
            </button>
            <Link href={ROUTES.LIBRARY_BROWSE} className="lp-btn lp-btn--white">
              See all games
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * One giant line. It arrives small, settles behind the card, then swells
 * until its letters are wider than the screen and you pass through it.
 */
function GiantLine({
  line,
  i,
  p,
}: {
  line: (typeof LINES)[number];
  i: number;
  p: MotionValue<number>;
}) {
  const span = 0.28;
  const a = 0.04 + i * span;
  const scale = useTransform(p, [a, a + span * 0.35, a + span * 0.7, a + span], [0.55, 1, 1, 5.5]);
  const opacity = useTransform(p, [a, a + span * 0.2, a + span * 0.82, a + span], [0, 1, 1, 0]);
  const smallOpacity = useTransform(
    p,
    [a + span * 0.25, a + span * 0.4, a + span * 0.62, a + span * 0.72],
    [0, 1, 1, 0]
  );
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[calc(var(--lp-head)+52px)] flex flex-col items-center">
      <motion.h2
        aria-label={line.big.join(" ")}
        className="lp-display text-center text-[clamp(2.4rem,min(9vw,14vh),9rem)]"
        style={{ scale, opacity, color: C.ink }}
      >
        {line.big.map((b) => (
          <span key={b} className="block" aria-hidden>
            {b}
          </span>
        ))}
      </motion.h2>
      <motion.p
        style={{ opacity: smallOpacity }}
        className="z-20 mt-5 w-[min(560px,88vw)] rounded-2xl bg-white px-5 py-3 text-center text-lg font-semibold text-[var(--lp-ink)] shadow-[0_6px_0_var(--lp-ink)]"
      >
        {line.small}
      </motion.p>
    </div>
  );
}
