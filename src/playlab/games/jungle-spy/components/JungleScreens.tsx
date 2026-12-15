"use client";

import { motion } from "framer-motion";
import { useEffect } from "react";
import { useJungleStore, foundFor } from "@games/jungle-spy/store/jungleStore";
import { NavPillButton } from "@shared/components/ui/NavPillButton";
import { ProgressBar } from "@shared/components/ui/ProgressBar";
import { cssVars } from "@shared/styles/cssVars";
import { JUNGLE_ANIMALS } from "@games/jungle-spy/constants/animals";
import {
  Monkey,
  Frog,
  Lion,
  Elephant,
  Giraffe,
  Zebra,
  Penguin,
  Koala,
  Turtle,
} from "@shared/components/illustrations/AnimalArt";
import { playClip } from "@shared/audio/voice";
import { playClickSound } from "@shared/audio/sfx";
import { continueLetter } from "@shared/utils/progression";
import { StartOptions } from "@shared/components/ui/StartOptions";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { ANIMAL_ART } from "@shared/components/illustrations/AnimalArt";
import { useGameLesson } from "@shared/lesson/GameLesson";

/** Four familiar faces flanking the title — existing art, no new assets. */
const JSP_TITLE_ANIMALS = ["monkey", "lion", "giraffe", "elephant"] as const;

/** Soft jungle backdrop: layered pastel leaves and vines in the margins.
 *  Decorative only — pointer-events none, calm slow sway. */
export function JungleBackdrop() {
  const leaves = [
    { x: "-3%", y: "-4%", r: -30, w: "clamp(90px, 15vw, 190px)", c: "#8FD6A8", d: 9 },
    { x: "82%", y: "-6%", r: 140, w: "clamp(80px, 13vw, 170px)", c: "#A8E3BC", d: 11 },
    { x: "-5%", y: "72%", r: 40, w: "clamp(84px, 14vw, 180px)", c: "#A8E3BC", d: 10 },
    { x: "84%", y: "70%", r: -140, w: "clamp(90px, 15vw, 190px)", c: "#8FD6A8", d: 12 },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {leaves.map((l, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 100 100"
          className="pl-at pl-width absolute"
          style={cssVars({ "--pl-x": l.x, "--pl-y": l.y, "--pl-size": l.w })}
          animate={{ rotate: [l.r, l.r + 3, l.r] }}
          transition={{ duration: l.d, repeat: Infinity, ease: "easeInOut" }}
        >
          <path
            d="M50 96 Q10 70 14 30 Q16 6 50 4 Q84 6 86 30 Q90 70 50 96 Z"
            fill={l.c}
            opacity="0.5"
          />
          <path
            d="M50 90 L50 12 M50 34 Q34 40 26 32 M50 34 Q66 40 74 32 M50 58 Q32 64 24 54 M50 58 Q68 64 76 54"
            stroke="#5FAE7E"
            strokeWidth="2.4"
            fill="none"
            opacity="0.45"
            strokeLinecap="round"
          />
        </motion.svg>
      ))}
      {/* hanging vine */}
      <motion.svg
        viewBox="0 0 40 160"
        className="jsp-vine absolute"
        animate={{ rotate: [-2, 2, -2] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        <path
          d="M20 0 Q10 40 24 80 Q34 112 18 156"
          stroke="#5FAE7E"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          opacity="0.5"
        />
        <ellipse
          cx="12"
          cy="52"
          rx="9"
          ry="5"
          fill="#8FD6A8"
          opacity="0.6"
          transform="rotate(-30 12 52)"
        />
        <ellipse
          cx="30"
          cy="104"
          rx="9"
          ry="5"
          fill="#8FD6A8"
          opacity="0.6"
          transform="rotate(28 30 104)"
        />
      </motion.svg>
    </div>
  );
}

/** Splash: title + pick a case (ABC / abc) */
export function JungleSplash({ onExitPortal }: { onExitPortal?: () => void }) {
  const { setCase, setScreen } = useJungleStore();
  /** One lesson is one case: only that case's button is shown, and it is the
   *  lesson's Play — the How to Play card first, then the lesson's board. */
  const lesson = useGameLesson();
  const { gate } = useHowToPlay();
  const pick = (c: "upper" | "lower") => {
    playClickSound();
    if (!lesson) {
      setCase(c);
      setScreen("grid");
      return;
    }
    gate(() => {
      setCase(c);
      setScreen("grid");
    });
  };
  return (
    <div className="jsp-bg-canopy pl-screen-shell">
      <JungleBackdrop />

      {onExitPortal && (
        <NavPillButton
          label="Back to Games"
          ariaLabel="Back to the game portal"
          tone="plum"
          surface="soft"
          pinned
          onClick={() => {
            playClickSound();
            onExitPortal();
          }}
        />
      )}

      {/* Jungle sun */}
      <motion.svg
        viewBox="0 0 60 60"
        className="jsp-sun pointer-events-none absolute top-[5%] right-[6%] z-0"
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        aria-hidden="true"
      >
        <circle cx="30" cy="30" r="14" fill="#FFD93D" />
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i * Math.PI) / 4;
          return (
            <line
              key={i}
              x1={30 + Math.cos(a) * 19}
              y1={30 + Math.sin(a) * 19}
              x2={30 + Math.cos(a) * 26}
              y2={30 + Math.sin(a) * 26}
              stroke="#FFD93D"
              strokeWidth="4"
              strokeLinecap="round"
            />
          );
        })}
      </motion.svg>

      {/* Fluttering butterflies */}
      {[
        { x: "10%", y: "18%", w: "clamp(26px, 4.5vw, 46px)", c: "#FF9EBC", d: 7 },
        { x: "84%", y: "40%", w: "clamp(22px, 4vw, 40px)", c: "#C9A9F5", d: 8.5 },
      ].map((b, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 40 30"
          className="pl-at pl-width pointer-events-none absolute z-0"
          style={cssVars({ "--pl-x": b.x, "--pl-y": b.y, "--pl-size": b.w })}
          animate={{ y: [0, -12, 0], x: [0, i ? -10 : 10, 0], rotate: [-4, 4, -4] }}
          transition={{ duration: b.d, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden="true"
        >
          <ellipse cx="13" cy="12" rx="10" ry="8" fill={b.c} opacity="0.85" />
          <ellipse cx="27" cy="12" rx="10" ry="8" fill={b.c} opacity="0.85" />
          <ellipse cx="14" cy="22" rx="7" ry="5" fill={b.c} opacity="0.6" />
          <ellipse cx="26" cy="22" rx="7" ry="5" fill={b.c} opacity="0.6" />
          <ellipse cx="20" cy="15" rx="2.4" ry="9" fill="#6B5B7B" />
        </motion.svg>
      ))}

      {/* Canopy, sun and leaves are all `absolute z-0` and stay OUTSIDE this
          scroller, so they cover the whole screen instead of one screenful
          with the shell's white showing under the rest. The mt-auto/mb-auto
          pair that used to centre this column also centred its overflow —
          pushing the title above scroll origin — and is replaced by
          overflow-safe centring on the scroller itself. */}
      <div className="pl-screen-scroll pl-safe-center flex flex-col items-center gap-8 px-6 py-8 pt-16">
        <motion.div
          className="relative z-10 flex flex-col items-center gap-2"
          initial={{ y: -16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <div className="flex items-end gap-2">
            <div className="jsp-mascot-lg">
              <Monkey />
            </div>
            <div className="jsp-mascot-sm">
              <Frog />
            </div>
          </div>
          <h1 className="font-rounded text-plum text-center text-4xl font-black md:text-5xl">
            Jungle ABC Spy
          </h1>
          <p className="font-rounded text-plum/55 text-sm font-semibold md:text-base">
            Spy the hiding letters!
          </p>
        </motion.div>

        <div className="relative z-10 flex gap-5">
          {[
            { c: "upper" as const, label: "ABC", aria: "Play with uppercase letters" },
            { c: "lower" as const, label: "abc", aria: "Play with lowercase letters" },
          ]
            .filter((b) => !lesson || b.c === lesson)
            .map((b, i) => (
              <motion.button
                key={b.c}
                onClick={() => pick(b.c)}
                className={`jsp-case-btn flex items-center justify-center rounded-4xl shadow-lg ${
                  b.c === "upper" ? "jsp-case-btn--upper" : "jsp-case-btn--lower"
                }`}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.15 + i * 0.08 }}
                whileTap={{ scale: 0.94 }}
                whileHover={{ scale: 1.05 }}
                aria-label={b.aria}
              >
                <span
                  className={`jsp-case-glyph font-rounded font-black ${
                    b.c === "upper" ? "jsp-case-glyph--upper" : "jsp-case-glyph--lower"
                  }`}
                >
                  {b.label}
                </span>
              </motion.button>
            ))}
        </div>

        {/* The whole gang waits at the bottom, gently bobbing */}
        <div
          className="pointer-events-none relative z-10 flex w-full max-w-3xl items-end justify-center gap-1 px-2 sm:gap-3"
          aria-hidden="true"
        >
          {[
            { A: Lion, w: "clamp(44px, 8vmin, 76px)", d: 0 },
            { A: Giraffe, w: "clamp(52px, 9.5vmin, 88px)", d: 0.3 },
            { A: Elephant, w: "clamp(50px, 9vmin, 84px)", d: 0.6 },
            { A: Zebra, w: "clamp(46px, 8.5vmin, 80px)", d: 0.9 },
            { A: Penguin, w: "clamp(38px, 7vmin, 64px)", d: 1.2 },
            { A: Koala, w: "clamp(42px, 7.5vmin, 70px)", d: 1.5 },
            { A: Turtle, w: "clamp(44px, 8vmin, 74px)", d: 1.8 },
          ].map(({ A, w, d }, i) => (
            <motion.div
              key={i}
              className="pl-width"
              style={cssVars({ "--pl-size": w })}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: [0, -7, 0], opacity: 1 }}
              transition={{
                opacity: { delay: 0.3 + i * 0.08, duration: 0.4 },
                y: { duration: 2.6, repeat: Infinity, ease: "easeInOut", delay: d },
              }}
            >
              <A />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Alphabet grid on leafy tiles + rainbow progress */
export function JungleGrid({ onExitPortal = () => {} }: { onExitPortal?: () => void }) {
  const store = useJungleStore();
  const { letterCase, setScreen, setCase, beginRun, jumpTo } = store;
  /** One lesson is one case: the ABC / abc switch is not offered. */
  const inLesson = !!useGameLesson();
  const { gate: gateCard } = useHowToPlay();
  /** A lesson already showed the How to Play card from its splash's Play, so
   *  its board starts straight away; the whole game keeps its card here. */
  const gate = (start: () => void) => (inLesson ? start() : gateCard(start));
  // progress is per case: switching BIG ↔ little switches to that run's board
  const found = foundFor(store, letterCase);
  const foundCount = found.length;

  // Same narrator, same clip as the tracing home: "Pick a letter!"
  useEffect(() => {
    const t = setTimeout(() => void playClip("instr-choose-a-letter"), 450);
    return () => clearTimeout(t);
  }, []);

  /** Tapping a tile starts (or redirects) a run at that animal. */
  const openLetter = (l: string) => {
    playClickSound();
    gate(() => {
      jumpTo(l);
      setScreen("level");
    });
  };

  // Unified start flow (same as Letter Tracing / Letter Hunt): continue from
  // the first animal not yet found, or start over from A.
  const ALPHA = JUNGLE_ANIMALS.map((a) => a.letter);
  /** What Continue will ACTUALLY open — the shared calculation, identical to
   *  the one beginRun("continue") uses. */
  const nextUnfound = continueLetter(ALPHA, found);
  const runComplete = found.length >= ALPHA.length;
  const hasProgress = found.length > 0 && !runComplete;

  return (
    <div className="jsp-bg-canopy pl-screen-shell">
      <JungleBackdrop />

      {/* Back to this game's home (the ABC/abc splash) — pinned top-left.
          In a lesson it goes to the lesson's home, the splash. */}
      <NavPillButton
        label="Back"
        ariaLabel={inLesson ? "Back to the start" : "Back to all games"}
        tone="jungle"
        surface="soft"
        pinned
        onClick={() => {
          playClickSound();
          if (inLesson) setScreen("splash");
          else onExitPortal();
        }}
      />

      {/* ── Jungle Spy identity: the title, with animals perched around it ──
          Existing SVG art from ANIMAL_ART, laid straight onto the screen with
          no cards or frames around them — they read as inhabitants of the
          screen rather than as UI. Decorative only: aria-hidden and
          pointer-events-none, so they never sit between a child and a tile. */}
      <div className="pl-screen-scroll pl-safe-center flex flex-col items-center gap-4 px-5 py-6 pt-16">
        <div className="relative z-10 flex w-full flex-col items-center">
          <div className="jsp-title-row relative flex items-end justify-center gap-3">
            {JSP_TITLE_ANIMALS.slice(0, 2).map((key) => {
              const Art = ANIMAL_ART[key];
              return Art ? (
                <motion.div
                  key={key}
                  className="jsp-title-animal"
                  animate={{ y: [0, -7, 0] }}
                  transition={{
                    duration: 3.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: key.length * 0.2,
                  }}
                  aria-hidden="true"
                >
                  <Art />
                </motion.div>
              ) : null;
            })}

            <h1 className="jsp-title font-rounded text-jungle text-center font-black">
              Jungle Spy
            </h1>

            {JSP_TITLE_ANIMALS.slice(2).map((key) => {
              const Art = ANIMAL_ART[key];
              return Art ? (
                <motion.div
                  key={key}
                  className="jsp-title-animal"
                  animate={{ y: [0, -7, 0] }}
                  transition={{
                    duration: 3.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: key.length * 0.25,
                  }}
                  aria-hidden="true"
                >
                  <Art />
                </motion.div>
              ) : null;
            })}
          </div>
          <p className="font-rounded text-jungle-muted text-sm font-semibold">
            Spy the letters hiding in the jungle — pick one to start
          </p>
        </div>

        {/* Top bar — case toggle now centered on its own, no longer sharing
          the row with the back button */}
        <div className="relative z-10 flex w-full max-w-md items-center justify-center md:max-w-2xl">
          <div
            className={`${inLesson ? "hidden" : "flex"} rounded-full bg-white/70 p-1`}
            role="group"
            aria-label="Letter size"
          >
            {(["upper", "lower"] as const).map((c) => (
              <button
                key={c}
                onClick={() => {
                  playClickSound();
                  setCase(c);
                }}
                className={`font-rounded min-h-[38px] rounded-full px-3.5 text-sm font-black ${
                  letterCase === c
                    ? "text-jungle shadow-pill-jungle bg-white"
                    : "text-jungle-muted bg-transparent"
                }`}
                aria-pressed={letterCase === c}
                aria-label={c === "upper" ? "Uppercase letters" : "Lowercase letters"}
              >
                {c === "upper" ? "ABC" : "abc"}
              </button>
            ))}
          </div>
        </div>

        {/* Rainbow progress */}
        <div className="relative z-10 w-full max-w-md md:max-w-2xl">
          <div className="mb-1 flex justify-between">
            <span className="font-rounded text-plum/70 text-sm font-bold">Found animals</span>
            <span className="font-rounded text-plum text-sm font-black">{foundCount} / 26</span>
          </div>
          <ProgressBar
            value={foundCount / 26}
            trackClassName="h-4 w-full rounded-full bg-white/60"
            fillClassName="jsp-progress-fill h-full rounded-full"
            ariaLabel={`${foundCount} of 26 animals found`}
          />
        </div>

        {/* Letter tiles */}
        <div className="jsp-letter-grid relative z-10 w-full max-w-md gap-2.5 md:max-w-2xl">
          {JUNGLE_ANIMALS.map((a, i) => {
            const isFound = found.includes(a.letter);
            const display = letterCase === "lower" ? a.letter.toLowerCase() : a.letter;
            const shades = ["#C8F0D8", "#D9F2C4", "#BFEAD2"];
            return (
              <motion.button
                key={a.letter}
                onClick={() => openLetter(a.letter)}
                className="jsp-letter-tile pl-swatch relative flex aspect-square items-center justify-center rounded-2xl shadow-sm"
                style={cssVars({
                  "--pl-bg": isFound ? "#FFE79C" : shades[i % 3],
                  "--pl-border": isFound ? "#F2C94C" : "#8FD6A8",
                })}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.02 * i, type: "spring", stiffness: 300, damping: 20 }}
                whileTap={{ scale: 0.92 }}
                aria-label={`${a.letter} — find the ${a.name}${isFound ? " (found)" : ""}`}
              >
                <span
                  className={`jsp-tile-glyph font-rounded font-black ${isFound ? "text-gold-dim" : "text-jungle"}`}
                >
                  {display}
                </span>
                {isFound && (
                  <span
                    className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] shadow-sm"
                    aria-hidden="true"
                  >
                    ⭐
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Unified start flow — beneath the grid, matching the other games */}
        <div className="relative z-10">
          <StartOptions
            hasProgress={hasProgress || runComplete}
            onContinue={
              runComplete
                ? () => {
                    playClickSound();
                    setScreen("complete");
                  }
                : () => {
                    // CONTINUE — only the animals still to find.
                    playClickSound();
                    gate(() => {
                      beginRun(0, "continue");
                      setScreen("level");
                    });
                  }
            }
            continueLabel={runComplete ? "See my alphabet!" : `Continue · ${nextUnfound}`}
            onStartFromA={() => {
              // START FROM A — a FRESH run: every animal from A onward, found or
              // not. Saved progress is left untouched.
              playClickSound();
              gate(() => {
                beginRun(0, "fresh");
                setScreen("level");
              });
            }}
          />
        </div>
      </div>
    </div>
  );
}
