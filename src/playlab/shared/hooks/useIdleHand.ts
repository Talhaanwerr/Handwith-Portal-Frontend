"use client";

import { Fragment, createElement, useEffect, useState, type ReactNode } from "react";

/**
 * WHEN THE TEACHING HAND SHOWS — one rule for every game in PlayLab:
 *
 *   • the FIRST hint of a game (or lesson) shows at once, one time only —
 *     the child sees the very first move demonstrated straight away;
 *   • every hint after that waits until the child has not touched the
 *     screen for IDLE_HAND_MS (10 s).
 *
 * "A game" is one mount of it: `useGameSession` calls `resetHandSession()`
 * when a game opens, so every game and every lesson gets its one instant
 * hint. Games that time a hand themselves use `handDelay()` for the wait and
 * call `markHandShown()` when their hand appears.
 */
export const IDLE_HAND_MS = 10_000;

let shownThisSession = false;

/** A game has just opened: its first hint shows at once again. */
export function resetHandSession(): void {
  shownThisSession = false;
}

/** How long to wait before showing a hint now: 0 for the game's very first
 *  hint, IDLE_HAND_MS for every one after it. */
export function handDelay(): number {
  return shownThisSession ? IDLE_HAND_MS : 0;
}

/** A hint is on screen: every later one waits the full idle time. */
export function markHandShown(): void {
  shownThisSession = true;
}

/**
 * Kept for the games that wrap their first round in it; the instant first
 * hint is now the rule for every game, so it only passes its children on.
 */
export function FirstPlayHand({ children }: { on?: boolean; children: ReactNode }) {
  return createElement(Fragment, null, children);
}

/**
 * The idle teaching hand's clock, shared by every drag and tap game.
 *
 * Returns true once the board is waiting for a move (`armed`) and the wait is
 * over: at once for the game's first hint, after IDLE_HAND_MS without a touch
 * for every later one. Any touch anywhere hides the hand again and restarts
 * the clock, and so does a change of `resetKey` (pass the round or the number
 * of pieces placed, so the clock starts over after every move). The game
 * decides WHAT the hand demonstrates and mounts the shared `TeachingHand`
 * while this is true:
 *
 *   const idle = useIdleHand(phase === "play" && !dragging, placed.size);
 *   {idle && next && <TeachingHand fx={…} fy={…} tx={…} ty={…} />}
 *
 * The third argument is ignored: every game follows the same rule.
 */
export function useIdleHand(armed: boolean, resetKey?: unknown, _ms?: number) {
  const [touches, setTouches] = useState(0);
  // Which wait the timer last fired for. A touch or a new resetKey starts a
  // new wait, so a hand fired for an older one simply stops matching — no
  // state has to be cleared by hand.
  const wait = `${String(resetKey)}#${touches}`;
  const [firedFor, setFiredFor] = useState<string | null>(null);

  useEffect(() => {
    const onTouch = () => setTouches((n) => n + 1);
    window.addEventListener("pointerdown", onTouch, true);
    return () => window.removeEventListener("pointerdown", onTouch, true);
  }, []);

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => {
      markHandShown();
      setFiredFor(wait);
    }, handDelay());
    return () => clearTimeout(t);
  }, [armed, wait]);

  return armed && firedFor === wait;
}
