"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useScheduler } from "@shared/hooks/useScheduler";
import { useStopVoiceOnLeave } from "@shared/hooks/useStopVoiceOnLeave";
import { cssVars } from "@shared/styles/cssVars";
import { playClickSound, playCorrectSound } from "@shared/audio/sfx";
import { clipText, sayAfter } from "@shared/audio/voice";
import { cheerFor } from "@shared/audio/cheers";
import { ROUND_COUNT } from "@shared/kits/ng/constants/kit";
import { PromptCard, StarBar, WoodButton } from "@shared/kits/wood-ui/components/WoodUi";
import { MeiPortrait } from "@games/number-groups/components/CmArt";

/**
 * Count & Match's chrome, built from the Wood UI kit: the wooden buttons
 * along the top, the star bar, Mei's prompt card, the dice patterns things
 * sit in, and the clock that moves a won round on.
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

/** A wooden button that clicks. */
export function CmButton(props: Parameters<typeof WoodButton>[0]) {
  const { onClick } = props;
  return (
    <WoodButton
      {...props}
      onClick={() => {
        playClickSound();
        onClick?.();
      }}
    />
  );
}

/** Back (to the game's title screen), the stars, Back to Games. */
export const CmTop = memo(function CmTop({
  round,
  solved,
  title,
  onHome,
  onExitPortal,
}: {
  round: number;
  solved: boolean;
  title: string;
  onHome: () => void;
  onExitPortal: () => void;
}) {
  const done = round + (solved ? 1 : 0);
  return (
    <>
      <CmButton
        className="cm-nav cm-nav--l"
        icon="back"
        label="Back"
        ariaLabel={`Back to the ${title} title screen`}
        onClick={onHome}
      />
      <div className="cm-trail">
        <StarBar total={ROUND_COUNT} done={done} />
      </div>
      <CmButton
        className="cm-nav cm-nav--r"
        label="Back to Games"
        ariaLabel="Back to the game portal"
        onClick={onExitPortal}
      />
    </>
  );
});

/** The lone pill of the title screen and the finish. */
export function CmLeave({ onExitPortal }: { onExitPortal: () => void }) {
  return (
    <CmButton
      className="cm-nav cm-nav--l"
      icon="back"
      label="Back to Games"
      ariaLabel="Back to the game portal"
      onClick={onExitPortal}
    />
  );
}

/** Mei and what she is asking (or, once won, her cheer). */
export const CmPrompt = memo(function CmPrompt({
  title,
  subtitle,
  cheer,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  cheer?: boolean;
}) {
  return (
    <div className={`cm-prompt ${cheer ? "is-cheer" : ""}`}>
      <PromptCard portrait={<MeiPortrait />} title={title} subtitle={subtitle} />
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
