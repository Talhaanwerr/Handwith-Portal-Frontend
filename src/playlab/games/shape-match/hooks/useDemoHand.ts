"use client";

import { useEffect, useState } from "react";
import { sayAfter } from "@shared/audio/voice";
import { handDelay, markHandShown } from "@shared/hooks/useIdleHand";
import type { CarryPoint } from "@games/shape-match/hooks/useCarry";

/**
 * THE GHOST HAND THAT SHOWS A CHILD HOW A BOARD IS PLAYED.
 *
 * All four boards of this game teach themselves the same way: a hand picks
 * the right thing up and carries it where it belongs, on a loop, until the
 * child touches anything. The game's first hint shows at once; every later
 * one waits 10 s with no touch (`handDelay`), and each touch restarts that
 * wait. Its "watch carefully" is queued behind the
 * spoken banner, never over it. Each board used to
 * carry its own copy of that — the same state, the same timer, the same
 * "watch carefully", four times over, drifting apart one constant at a time.
 * The only thing that really differs is WHICH thing the hand should carry and
 * WHERE, so that is all a board passes in.
 *
 * WHY THE HAND REMEMBERS A TOUCH COUNT. The board reads `at` back against the
 * live count (`hand.at === touches`), so the first thing a child touches
 * dismisses the demonstration without this hook having to know anything about
 * the board's drag engine.
 */

/** The banner is asked 350 ms into a board; "watch carefully" is queued
 *  just after it, so it can never talk over the banner. */
const WATCH_AFTER_MS = 400;
/** A board not laid out yet is measured again this often. */
const LAYOUT_RETRY_MS = 100;
/** The pieces have finished arriving: a hand shown sooner than this is put
 *  on its route again once they have. */
const SETTLED_MS = 900;

/** "Watch carefully!" — the portal's own line, said as the hand appears. */
const WATCH_CLIP = "instr-watch-carefully";

export interface DemoHand {
  fx: number;
  fy: number;
  tx: number;
  ty: number;
  /** How many things had been touched when the hand set off. */
  at: number;
}

interface DemoOptions {
  /** Show the child how it is played, unasked. */
  teach: boolean;
  /** The board's live touch count, and the reader for it. */
  touches: number;
  touchCount: () => number;
  /**
   * Where the hand should travel, measured at the moment it sets off. Return
   * null when there is nothing to demonstrate; a board that has not been laid
   * out yet answers (0, 0) and is left alone until it has been.
   *
   * Must be memoised: it is this hook's dependency, so an unstable one keeps
   * restarting the timer and the hand never arrives.
   */
  route: () => { from: CarryPoint; to: CarryPoint } | null;
}

export function useDemoHand({ teach, touches, touchCount, route }: DemoOptions): DemoHand | null {
  const [hand, setHand] = useState<DemoHand | null>(null);

  useEffect(() => {
    if (!teach) return;
    const started = Date.now();
    // the first hint of the game is the one "watch carefully" goes with
    const first = handDelay() === 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, Math.max(0, ms)));
    /** The route, once the board has been laid out (null until then). */
    const measure = () => {
      const path = route();
      if (!path || (path.from.x === 0 && path.from.y === 0)) return null;
      return path;
    };
    const show = () => {
      if (!route()) return; // nothing to demonstrate
      const path = measure();
      if (!path) {
        later(show, LAYOUT_RETRY_MS);
        return;
      }
      markHandShown();
      setHand({ fx: path.from.x, fy: path.from.y, tx: path.to.x, ty: path.to.y, at: touchCount() });
      if (first) later(() => void sayAfter(WATCH_CLIP), started + WATCH_AFTER_MS - Date.now());
      later(
        () => {
          const settled = measure();
          if (!settled) return;
          setHand((now) =>
            now
              ? {
                  ...now,
                  fx: settled.from.x,
                  fy: settled.from.y,
                  tx: settled.to.x,
                  ty: settled.to.y,
                }
              : now
          );
        },
        started + SETTLED_MS - Date.now()
      );
    };
    // the game's first hint at once, every later one after 10 s
    later(show, handDelay());
    return () => timers.forEach(clearTimeout);
  }, [teach, touches, touchCount, route]);

  return hand;
}
