"use client";

import { shuffle } from "@shared/utils/random";

import { useState, useCallback, useRef, useEffect, useLayoutEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@shared/components/ui/Button";
import { CelebrationSparkles } from "@shared/components/animations/Sparkles";
import { playClip, preloadClips, clipText } from "@shared/audio/voice";
// Shared SFX (not a local Web Audio implementation): keeps this screen's
// correct/incorrect sounds consistent with every other game AND correctly
// silenced by the Settings mute toggle, which only controls Howler's master
// volume — a screen-local AudioContext would ignore that setting entirely.
import { playCorrectSound, playIncorrectSound } from "@shared/audio/sfx";
import { SceneDecor } from "@shared/components/animations/SceneDecor";
import { RotateDevicePrompt } from "@shared/components/ui/RotateDevicePrompt";
import { cssVars, type PlayLabCssVar } from "@shared/styles/cssVars";
import { TeachingHand } from "@shared/components/game/TeachingHand";
import { useAfterVoice } from "@shared/hooks/useAfterVoice";

interface LetterSequencingScreenProps {
  onHome: () => void;
}

type Difficulty = "easy" | "medium" | "hard";

interface Puzzle {
  letters: string[];
  shuffled: string[];
}

// ─── Puzzle generation ────────────────────────────────────────────────────────

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function generatePuzzles(difficulty: Difficulty): Puzzle[] {
  const size = difficulty === "easy" ? 3 : difficulty === "medium" ? 6 : 9;
  const puzzles: Puzzle[] = [];
  for (let start = 0; start <= ALPHABET.length - size; start++) {
    const letters = ALPHABET.slice(start, start + size);
    let shuffled = shuffle(letters);
    while (shuffled.join("") === letters.join("")) shuffled = shuffle(letters);
    puzzles.push({ letters, shuffled });
  }
  for (let start = 0; start <= ALPHABET.length - size; start += 2) {
    const letters = ALPHABET.slice(start, start + size);
    const shuffled = [...letters].reverse();
    if (shuffled.join("") !== letters.join("")) puzzles.push({ letters, shuffled });
  }
  return puzzles;
}

const PUZZLES: Record<Difficulty, Puzzle[]> = {
  easy: generatePuzzles("easy"),
  medium: generatePuzzles("medium"),
  hard: generatePuzzles("hard"),
};

// ─── Tile colors ──────────────────────────────────────────────────────────────

const TILE_COLORS = [
  { bg: "#DDD5F5", border: "#A882E8", text: "#7C5CBF" },
  { bg: "#C8F0D8", border: "#66CC94", text: "#3DAA72" },
  { bg: "#FFD6BC", border: "#FFAA80", text: "#C06030" },
  { bg: "#D4EEFF", border: "#74B9FF", text: "#2980B9" },
  { bg: "#FFF0B3", border: "#FFD93D", text: "#B8860B" },
  { bg: "#FFD6E8", border: "#FF9EBC", text: "#C0408A" },
];

function getTileColor(letter: string) {
  return TILE_COLORS[(letter.charCodeAt(0) - 65) % TILE_COLORS.length];
}

// ─── Drag state ───────────────────────────────────────────────────────────────

interface DragState {
  letter: string;
  /** where in available[] it came from (-1 = from a slot) */
  sourceAvailableIndex: number;
  /** index in slots[] it came from, or -1 */
  sourceSlotIndex: number;
  /** cursor position */
  x: number;
  y: number;
  /** offset from tile origin so it doesn't jump */
  offsetX: number;
  offsetY: number;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function LetterSequencingScreen({ onHome }: LetterSequencingScreenProps) {
  const { thenAfter } = useAfterVoice();
  const [phase, setPhase] = useState<"select-difficulty" | "playing" | "success">(
    "select-difficulty"
  );
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [slots, setSlots] = useState<(string | null)[]>([]);
  const [available, setAvailable] = useState<string[]>([]);
  const [celebrating, setCelebrating] = useState(false);
  const [shakeLetter, setShakeLetter] = useState<string | null>(null);
  const [tryAgainVisible, setTryAgainVisible] = useState(false);
  const [drag, setDrag] = useState<DragState | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  /** Available-letter tiles, keyed by letter (unique within a puzzle) */
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  /** Once the child drags anything, the teaching hand never returns */
  const hintDismissedRef = useRef(false);
  const [hint, setHint] = useState<{ fx: number; fy: number; tx: number; ty: number } | null>(null);
  // Live VIEWPORT size — the celebration must span the entire game screen
  // (left → center → right) on phone landscape, tablet and desktop alike.
  const [dimensions, setDimensions] = useState({ w: 380, h: 700 });
  useLayoutEffect(() => {
    const measure = () => setDimensions({ w: window.innerWidth, h: window.innerHeight });
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("orientationchange", measure);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
    };
  }, []);

  const currentPuzzle = PUZZLES[difficulty][puzzleIndex];

  // Teaching nudge: on the first puzzle, after a moment of inactivity, a
  // ghost hand demonstrates dragging the FIRST letter into its slot — so a
  // child who has never played immediately sees how the game works.
  useEffect(() => {
    if (phase !== "playing") return;
    if (puzzleIndex !== 0 || hintDismissedRef.current) return;
    if (!slots.every((sl) => sl === null)) return;
    const t = setTimeout(() => {
      if (hintDismissedRef.current) return;
      const targetLetter = currentPuzzle.letters[0];
      const cardEl = cardRefs.current.get(targetLetter);
      const slotEl = slotRefs.current[0];
      const contEl = containerRef.current;
      if (!cardEl || !slotEl || !contEl) return;
      const cont = contEl.getBoundingClientRect();
      const cr = cardEl.getBoundingClientRect();
      const sr = slotEl.getBoundingClientRect();
      setHint({
        fx: cr.left + cr.width / 2 - cont.left,
        fy: cr.top + cr.height / 2 - cont.top,
        tx: sr.left + sr.width / 2 - cont.left,
        ty: sr.top + sr.height / 2 - cont.top,
      });
    }, 1200);
    return () => clearTimeout(t);
  }, [phase, puzzleIndex, slots, currentPuzzle]);

  const startGame = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    const puzzle = PUZZLES[diff][0];
    setSlots(new Array(puzzle.letters.length).fill(null));
    setAvailable([...puzzle.shuffled]);
    setPuzzleIndex(0);
    setPhase("playing");
    setDrag(null);
    hintDismissedRef.current = false;
    setHint(null);
    preloadClips([
      "instr-put-letters-in-order",
      "instr-try-again",
      "cheer-well-done",
      "cheer-amazing",
    ]);
    void playClip("instr-put-letters-in-order");
    setShakeLetter(null);
  }, []);

  // ── Drag handlers ────────────────────────────────────────────────────────

  // The ghost follows the finger WITHOUT a React render per move: the
  // position is written straight to the ghost's CSS variables. React state
  // changes only when a drag starts and ends.
  const ghostRef = useRef<HTMLDivElement>(null);
  const movedRef = useRef(false);

  const startDrag = useCallback(
    (
      letter: string,
      sourceAvailableIndex: number,
      sourceSlotIndex: number,
      e: React.PointerEvent<HTMLElement>
    ) => {
      hintDismissedRef.current = true;
      setHint(null);
      e.currentTarget.setPointerCapture(e.pointerId);
      const rect = e.currentTarget.getBoundingClientRect();
      movedRef.current = false;
      setDrag({
        letter,
        sourceAvailableIndex,
        sourceSlotIndex,
        x: e.clientX,
        y: e.clientY,
        offsetX: e.clientX - rect.left - rect.width / 2,
        offsetY: e.clientY - rect.top - rect.height / 2,
      });
    },
    []
  );

  const moveDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!drag) return;
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) movedRef.current = true;
      const el = ghostRef.current;
      if (!el) return;
      // offsetWidth is the tile size (the ghost's scale is a transform)
      const half = el.offsetWidth / 2;
      el.style.setProperty("--pl-x", `${e.clientX - half}px`);
      el.style.setProperty("--pl-y", `${e.clientY - half}px`);
    },
    [drag]
  );

  const endDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!drag) return;
      const { letter, sourceAvailableIndex, sourceSlotIndex } = drag;
      setDrag(null);
      // a tap (no real movement) is not a drop
      const moved = movedRef.current;
      movedRef.current = false;
      if (!moved) return;

      // Find which slot the pointer landed on
      let targetSlotIndex = -1;
      for (let i = 0; i < slotRefs.current.length; i++) {
        const el = slotRefs.current[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom
        ) {
          targetSlotIndex = i;
          break;
        }
      }

      if (targetSlotIndex === -1) {
        // Dropped nowhere — return to source (state unchanged, tile was hidden during drag, restore it)
        return;
      }

      // Check if slot is already occupied
      if (slots[targetSlotIndex] !== null && targetSlotIndex !== sourceSlotIndex) {
        // Occupied — shake and error
        playIncorrectSound();
        setShakeLetter(letter);
        setTryAgainVisible(true);
        setTimeout(() => {
          setShakeLetter(null);
          setTryAgainVisible(false);
        }, 900);
        return;
      }

      // Place the letter
      const newSlots = [...slots];
      // If came from a slot, clear it first
      if (sourceSlotIndex !== -1) newSlots[sourceSlotIndex] = null;
      newSlots[targetSlotIndex] = letter;

      // Update available
      const newAvailable =
        sourceAvailableIndex !== -1
          ? available.filter((_, idx) => idx !== sourceAvailableIndex)
          : [...available];

      // Check correctness for THIS slot position
      const isCorrectSlot = currentPuzzle.letters[targetSlotIndex] === letter;

      if (!isCorrectSlot) {
        playIncorrectSound();
        void playClip("instr-try-again"); // spoken phrase matches the retry feedback
        setShakeLetter(letter);
        setTryAgainVisible(true);
        // Return letter to where it came from
        setTimeout(() => {
          setShakeLetter(null);
          setTryAgainVisible(false);
        }, 900);
        return; // don't commit — tile flies back via drag ghost disappearing
      }

      // Correct placement
      playCorrectSound();
      setSlots(newSlots);
      setAvailable(newAvailable);

      // Check if all filled and correct
      if (
        newSlots.every((s) => s !== null) &&
        newSlots.every((s, i) => s === currentPuzzle.letters[i])
      ) {
        setCelebrating(true);
        thenAfter(["cheer-well-done"], () => {
          setCelebrating(false);
          const puzzles = PUZZLES[difficulty];
          if (puzzleIndex + 1 < puzzles.length) {
            const next = puzzles[puzzleIndex + 1];
            setSlots(new Array(next.letters.length).fill(null));
            setAvailable([...next.shuffled]);
            setPuzzleIndex((p) => p + 1);
          } else {
            setPhase("success");
            void playClip("cheer-amazing"); // matches the displayed "Amazing!"
          }
        });
      }
    },
    [drag, slots, available, currentPuzzle, difficulty, puzzleIndex, thenAfter]
  );

  // ── Tile sizing ──────────────────────────────────────────────────────────
  const size = difficulty === "easy" ? 3 : difficulty === "medium" ? 6 : 9;
  const tileSize = size <= 3 ? 72 : size <= 6 ? 56 : 44;
  const fontSize = size <= 3 ? 28 : size <= 6 ? 22 : 18;

  // ── Select difficulty ─────────────────────────────────────────────────────

  if (phase === "select-difficulty") {
    return (
      <div className="bg-wash-sky-lavender relative flex h-full w-full flex-col items-center justify-between gap-4 overflow-x-hidden overflow-y-auto px-6 py-6">
        <div className="flex w-full max-w-md items-center md:max-w-xl">
          <motion.button
            onClick={onHome}
            className="shadow-soft flex h-10 w-10 items-center justify-center rounded-2xl bg-white/70"
            whileTap={{ scale: 0.93 }}
            aria-label="Go back to main menu"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M3 12L5 10M5 10L12 3L19 10M5 10V20C5 20.5523 5.44772 21 6 21H9M19 10V20C19 20.5523 18.5523 21 18 21H15M9 21V15C9 14.4477 9.44772 14 10 14H14C14.5523 14 15 14.4477 15 15V21M9 21H15"
                stroke="#7C5CBF"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.button>
        </div>

        <motion.div
          className="flex flex-col items-center gap-2 text-center"
          initial={{ y: -16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <h2 className="font-rounded text-plum text-3xl font-black">Letter Order</h2>
          <p className="font-rounded text-plum/60 text-base font-semibold">
            Drag the letters into the right order!
          </p>
        </motion.div>

        <div className="flex w-full max-w-md flex-col gap-4 md:max-w-xl">
          {(["easy", "medium", "hard"] as Difficulty[]).map((diff, i) => {
            const labels = {
              easy: {
                title: "Easy",
                sub: "3 letters",
                color: "#C8F0D8",
                border: "#66CC94",
                text: "#3DAA72",
                example: "A B C",
              },
              medium: {
                title: "Medium",
                sub: "6 letters",
                color: "#DDD5F5",
                border: "#A882E8",
                text: "#7C5CBF",
                example: "D E F G H I",
              },
              hard: {
                title: "Hard",
                sub: "9 letters",
                color: "#FFD6BC",
                border: "#FFAA80",
                text: "#C06030",
                example: "J K L M N O P Q R",
              },
            }[diff];
            return (
              <motion.button
                key={diff}
                onClick={() => startGame(diff)}
                className="pl-swatch w-full rounded-3xl p-4 text-left shadow-lg"
                style={cssVars({ "--pl-bg": labels.color, "--pl-border": labels.border })}
                initial={{ x: -24, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.1 + i * 0.1 }}
                whileTap={{ scale: 0.97 }}
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p
                      className="pl-tint font-rounded text-lg font-black"
                      style={cssVars({ "--pl-color": labels.text })}
                    >
                      {labels.title}
                    </p>
                    <p
                      className="pl-tint font-rounded text-sm font-semibold opacity-70"
                      style={cssVars({ "--pl-color": labels.text })}
                    >
                      {labels.sub}
                    </p>
                    <p
                      className="pl-tint font-rounded mt-1 text-xs font-bold opacity-50"
                      style={cssVars({ "--pl-color": labels.text })}
                    >
                      e.g. {labels.example}
                    </p>
                  </div>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="pl-tint opacity-60"
                    style={cssVars({ "--pl-color": labels.text })}
                  >
                    <path
                      d="M9 18l6-6-6-6"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </motion.button>
            );
          })}
        </div>
        <div className="h-4" />
      </div>
    );
  }

  // ── Success ───────────────────────────────────────────────────────────────

  if (phase === "success") {
    return (
      // Shell + inner scroller: the confetti stays put and the mt-auto/mb-auto
      // pair is gone. Those two auto margins centred the OVERFLOW as well, so
      // on a short landscape screen the 🎉 and the heading sat above scroll
      // origin where nothing could reach them.
      <div className="bg-wash-lavender-mint pl-screen-shell">
        <div className="pointer-events-none absolute inset-0 z-40" aria-hidden="true">
          <CelebrationSparkles active width={dimensions.w} height={dimensions.h} />
        </div>
        <div className="pl-screen-scroll pl-safe-center flex flex-col items-center gap-6 px-6 py-6">
          <motion.div
            className="relative z-10 flex flex-col items-center gap-4 text-center"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 16 }}
          >
            <div className="text-6xl">🎉</div>
            <h2 className="font-rounded text-plum text-4xl font-black">
              {clipText("cheer-amazing")}
            </h2>
            <p className="font-rounded text-plum/70 text-lg font-semibold">
              You finished all the puzzles!
            </p>
          </motion.div>
          <motion.div
            className="relative z-10 flex w-full max-w-md flex-col gap-3 md:max-w-2xl"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <Button size="xl" onClick={() => startGame(difficulty)} className="w-full">
              Play Again
            </Button>
            <Button size="md" variant="secondary" onClick={onHome} className="w-full">
              Back to Menu
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── Game ──────────────────────────────────────────────────────────────────

  return (
    <div
      ref={containerRef}
      className="bg-wash-lavender-sky relative flex h-full w-full touch-none flex-col items-center justify-between gap-3 overflow-x-hidden overflow-y-auto px-5 py-4"
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <SceneDecor variant="minimal" />

      {/* Portrait-phone orientation prompt (CSS-only visibility) */}
      <RotateDevicePrompt />

      {celebrating && (
        <div className="pointer-events-none fixed inset-0 z-40" aria-hidden="true">
          <CelebrationSparkles active width={dimensions.w} height={dimensions.h} />
        </div>
      )}

      {/* Top bar */}
      <div className="relative z-10 flex w-full max-w-md items-center gap-3 md:max-w-2xl">
        <motion.button
          onClick={onHome}
          className="shadow-soft flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/70"
          whileTap={{ scale: 0.93 }}
          aria-label="Back to main menu"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M3 12L5 10M5 10L12 3L19 10M5 10V20C5 20.5523 5.44772 21 6 21H9M19 10V20C19 20.5523 18.5523 21 18 21H15M9 21V15C9 14.4477 9.44772 14 10 14H14C14.5523 14 15 14.4477 15 15V21M9 21H15"
              stroke="#7C5CBF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.button>
        <div className="flex-1">
          <p className="font-rounded text-plum/60 text-sm font-bold">
            Letter Order · <span className="capitalize">{difficulty}</span>
          </p>
          <p className="font-rounded text-plum/40 text-xs font-semibold">
            Puzzle {puzzleIndex + 1} of {PUZZLES[difficulty].length}
          </p>
        </div>
      </div>

      {/* Instruction + "Try Again" feedback */}
      <motion.div
        className="text-center"
        key={puzzleIndex}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="font-rounded text-plum/70 text-base font-bold">
          Put the letters in ABC order
        </p>
        <AnimatePresence>
          {tryAgainVisible ? (
            <motion.p
              key="try-again"
              className="font-rounded text-blush-soft text-sm font-bold"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              {clipText("instr-try-again")} 💪
            </motion.p>
          ) : (
            <motion.p
              key="instruction"
              className="font-rounded text-plum/45 text-sm font-semibold"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              Press and drag a letter into the right slot
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Answer slots */}
      <motion.div
        key={`slots-${puzzleIndex}`}
        className="flex flex-wrap justify-center gap-3"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {slots.map((slotLetter, i) => {
          const colors = slotLetter ? getTileColor(slotLetter) : null;
          const isBeingDragged = drag?.letter === slotLetter && drag?.sourceSlotIndex === i;
          return (
            <div
              key={i}
              ref={(el) => {
                slotRefs.current[i] = el;
              }}
              className="lt-slot flex items-center justify-center rounded-2xl border-2 border-dashed transition-colors"
              style={cssVars({
                "--pl-size": `${tileSize}px`,
                ...(colors &&
                  !isBeingDragged && { "--pl-bg": colors.bg, "--pl-border": colors.border }),
              } as Record<PlayLabCssVar, string | number>)}
            >
              {slotLetter && !isBeingDragged && (
                <motion.div
                  className="pl-bg flex h-full w-full cursor-grab items-center justify-center rounded-2xl"
                  style={cssVars({ "--pl-bg": colors?.bg ?? "white" })}
                  animate={shakeLetter === slotLetter ? { x: [-6, 6, -5, 5, -3, 3, 0] } : { x: 0 }}
                  transition={{ duration: 0.4 }}
                  onPointerDown={(e) => startDrag(slotLetter, -1, i, e)}
                >
                  <span
                    className="pl-glyph pl-tint font-rounded font-black select-none"
                    style={cssVars({
                      "--pl-font-size": `${fontSize}px`,
                      "--pl-color": colors?.text ?? "inherit",
                    })}
                  >
                    {slotLetter}
                  </span>
                </motion.div>
              )}
            </div>
          );
        })}
      </motion.div>

      {hint && !drag && <TeachingHand fx={hint.fx} fy={hint.fy} tx={hint.tx} ty={hint.ty} />}

      {/* Available letters */}
      <div className="flex w-full max-w-md flex-col items-center gap-3 md:max-w-2xl">
        <p className="font-rounded text-plum/50 text-sm font-semibold">
          Drag a letter to the right slot
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <AnimatePresence>
            {available.map((letter, idx) => {
              const colors = getTileColor(letter);
              const isBeingDragged = drag?.letter === letter && drag?.sourceAvailableIndex === idx;
              return (
                <motion.div
                  key={letter}
                  ref={(el) => {
                    if (el) cardRefs.current.set(letter, el);
                    else cardRefs.current.delete(letter);
                  }}
                  className={`lt-tile flex touch-none items-center justify-center rounded-2xl shadow-lg ${
                    isBeingDragged ? "cursor-grabbing opacity-35" : "cursor-grab"
                  }`}
                  style={cssVars({
                    "--pl-size": `${tileSize}px`,
                    "--pl-bg": colors.bg,
                    "--pl-border": colors.border,
                  })}
                  initial={{ scale: 0 }}
                  animate={
                    shakeLetter === letter
                      ? { scale: 1, x: [-6, 6, -5, 5, -3, 3, 0] }
                      : { scale: 1, x: 0 }
                  }
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{
                    x: {
                      type: "tween",
                      duration: 0.4,
                      ease: "easeInOut",
                    },
                    scale: {
                      type: "spring",
                      stiffness: 300,
                      damping: 18,
                    },
                  }}
                  onPointerDown={(e) => startDrag(letter, idx, -1, e)}
                  aria-label={`Drag letter ${letter}`}
                >
                  <span
                    className="pl-glyph pl-tint font-rounded font-black select-none"
                    style={cssVars({
                      "--pl-font-size": `${fontSize}px`,
                      "--pl-color": colors.text,
                    })}
                  >
                    {letter}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Reset nudge */}
      <motion.button
        onClick={() => {
          setSlots(new Array(currentPuzzle.letters.length).fill(null));
          setAvailable([...currentPuzzle.shuffled]);
          setDrag(null);
        }}
        className="font-rounded text-plum/40 text-sm font-semibold underline-offset-2 hover:underline"
        whileTap={{ scale: 0.95 }}
      >
        Start over
      </motion.button>

      {/* Drag ghost — follows the pointer */}
      <AnimatePresence>
        {drag &&
          (() => {
            const colors = getTileColor(drag.letter);
            return (
              <motion.div
                key="ghost"
                ref={ghostRef}
                className="lt-tile pl-at pointer-events-none fixed z-50 flex items-center justify-center rounded-2xl shadow-2xl"
                style={cssVars({
                  "--pl-size": `${tileSize}px`,
                  "--pl-bg": colors.bg,
                  "--pl-border": colors.border,
                  "--pl-x": `${drag.x - tileSize / 2}px`,
                  "--pl-y": `${drag.y - tileSize / 2}px`,
                })}
                initial={{ scale: 1.1, opacity: 0.9, rotate: 5 }}
                animate={{ scale: 1.18, opacity: 0.95, rotate: 5 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
              >
                <span
                  className="pl-glyph pl-tint font-rounded font-black select-none"
                  style={cssVars({ "--pl-font-size": `${fontSize}px`, "--pl-color": colors.text })}
                >
                  {drag.letter}
                </span>
              </motion.div>
            );
          })()}
      </AnimatePresence>
    </div>
  );
}
