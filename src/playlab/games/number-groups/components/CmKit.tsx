"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useScheduler } from "@shared/hooks/useScheduler";
import { useStopVoiceOnLeave } from "@shared/hooks/useStopVoiceOnLeave";
import { cssVars } from "@shared/styles/cssVars";
import { playClickSound, playCorrectSound } from "@shared/audio/sfx";
import { clipText, sayAfter } from "@shared/audio/voice";
import { cheerFor } from "@shared/audio/cheers";
import { ROUND_COUNT } from "@shared/kits/ng/constants/kit";
import { NavPillButton } from "@shared/components/ui/NavPillButton";
import { PromptCard, StarBar } from "@shared/kits/wood-ui/components/WoodUi";

/**
 * Count & Match's chrome: the stars and the ask in one block (the Wood UI
 * kit's star bar and prompt card, drawn big), the title screen's pill, the
 * dice patterns things sit in, and the clock that moves a won round on. The
 * corner pills of a round are the shared ones (`StageNav`).
 */

/** From a won round to the next one (the cheer must also have been said). */
const ROUND_MS = 2600;

/* ── Where things sit ─────────────────────────────────────────────────────── */

/** Dice patterns: where each of `n` things sits (centre, % of its box) and
 *  how big each is (% of the box). A pattern a child can see at a glance. */
export const SPOTS: Record<number, { size: number; at: readonly (readonly [number, number])[] }> = {
  1: { size: 62, at: [[50, 50]] },
  2: {
    size: 42,
    at: [
      [30, 28],
      [70, 72],
    ],
  },
  3: {
    size: 42,
    at: [
      [50, 28],
      [27, 70],
      [73, 70],
    ],
  },
  4: {
    size: 39,
    at: [
      [28, 29],
      [72, 29],
      [28, 71],
      [72, 71],
    ],
  },
  5: {
    size: 34,
    at: [
      [22, 26],
      [78, 26],
      [50, 50],
      [22, 74],
      [78, 74],
    ],
  },
};

/** `n` things in their dice pattern. The first `shown` wear their number. */
export const Spots = memo(function Spots({
  count,
  art,
  shown = 0,
}: {
  count: number;
  art: ReactNode;
  shown?: number;
}) {
  const spots = SPOTS[count];
  return (
    <span className="cm-spots" style={cssVars({ "--cm-spot": `${spots.size}%` })}>
      {spots.at.map(([x, y], k) => (
        <span
          key={k}
          className={`cm-spot ${k < shown ? "is-counted" : ""}`}
          style={cssVars({ "--cm-x": `${x}%`, "--cm-y": `${y}%`, "--cm-i": k })}
        >
          {art}
          {k < shown && (
            <span className="cm-count" aria-hidden="true">
              {k + 1}
            </span>
          )}
        </span>
      ))}
    </span>
  );
});

/* ── The top of a screen ──────────────────────────────────────────────────── */

/** The lone pill of the title screen — the one every game's title has. */
export function CmLeave({ onExitPortal }: { onExitPortal: () => void }) {
  return (
    <NavPillButton
      label="Back to Games"
      ariaLabel="Back to the game portal"
      tone="jungle"
      surface="strong"
      pinned
      onClick={() => {
        playClickSound();
        onExitPortal();
      }}
    />
  );
}

/**
 * What is being asked (or, once won, the cheer) and, on a round, the stars
 * won so far above it (`done`): one block, so the two stay together however
 * big a screen lets them be.
 */
export const CmPrompt = memo(function CmPrompt({
  title,
  subtitle,
  cheer,
  done,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  cheer?: boolean;
  /** Rounds won, of the four: draws the star bar. Left out on the title screen. */
  done?: number;
}) {
  return (
    <div className={`cm-prompt ${cheer ? "is-cheer" : ""}`}>
      {done !== undefined && <StarBar total={ROUND_COUNT} done={done} />}
      <PromptCard title={title} subtitle={subtitle} />
    </div>
  );
});

/** "Find the plate with three!" → "Find the plate with <em>three</em>!":
 *  the number word in the kit's red. */
export function markNumber(text: string, n: number): ReactNode {
  const words = ["", "one", "two", "three", "four", "five"];
  const re = new RegExp(`\\b(${n}|${words[n]})\\b`, "i");
  const m = re.exec(text);
  if (!m) return text;
  return (
    <>
      {text.slice(0, m.index)}
      <em>{m[0]}</em>
      {text.slice(m.index + m[0].length)}
    </>
  );
}

/* ── Winning a round ──────────────────────────────────────────────────────── */

/**
 * `finish()` wins the round once: the right-answer sound, the cheer said and
 * shown, and `onDone` only when BOTH the celebration and the spoken cheer are
 * over — never before the cheer has been heard.
 */
export function useRoundWin({ cheerSeed, onDone }: { cheerSeed: number; onDone: () => void }) {
  const schedule = useScheduler();
  const [solved, setSolved] = useState(false);
  const solvedRef = useRef(false);
  const alive = useRef(true);
  const cheerId = useMemo(() => cheerFor(cheerSeed), [cheerSeed]);
  // the narrator stops on leaving (Back, home, the end), never when the next
  // round has already mounted and is talking
  useStopVoiceOnLeave();
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const finish = useCallback(() => {
    if (solvedRef.current) return;
    solvedRef.current = true;
    setSolved(true);
    let animDone = false;
    let voiceDone = false;
    const next = () => {
      if (animDone && voiceDone && alive.current) onDone();
    };
    schedule(() => {
      playCorrectSound();
      void sayAfter(cheerId).then(() => {
        voiceDone = true;
        next();
      });
    }, 250);
    schedule(() => {
      animDone = true;
      next();
    }, ROUND_MS);
  }, [cheerId, onDone, schedule]);

  const isSolved = useCallback(() => solvedRef.current, []);
  const isAlive = useCallback(() => alive.current, []);
  return { solved, isSolved, finish, cheer: clipText(cheerId), isAlive };
}
