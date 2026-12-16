"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { playStarPop } from "@shared/audio/sfx";
import { clipText, playClip, playSequence } from "@shared/audio/voice";
import { usePlayPage } from "@shared/kits/ng/components/usePlayPage";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { usePageHand } from "@shared/kits/word-lesson/components/usePage";
import { ENTER, Frame } from "@shared/kits/our-world/components/OwdRounds";
import { wait } from "@shared/utils/wait";

/**
 * COMPARE PAGES — the two pages most lessons of Look & Compare, Measure It!
 * and Sort & Spot are made of:
 *
 *   WATCH   nothing to tap: the lesson's two words are shown before they are
 *           asked — each thing bounces and its word ("Large", "Short") comes
 *           up under it as it is said. The page wins itself.
 *   CHOOSE  one question, two to four things: tap the right one. A wrong one
 *           wiggles, stays crossed out and the question is asked again;
 *           after two misses the right one pulses (and the hand shows it).
 *
 * A page is laid out one of five ways, the same on every page of a lesson:
 * `row` (white cards side by side), `floor` (things standing on one shelf,
 * bottoms level — heights), `stack` (things lying on their side, one under
 * the other, left ends level — lengths), `grid` (cards two by two) and
 * `scale` (two things on the pans of a balance, drawn by the page's `stage`).
 */

export type Layout = "row" | "floor" | "stack" | "grid" | "scale";

export interface Choice {
  key: string;
  /** Read to screen readers. */
  label: string;
  node: ReactNode;
}

export interface ChooseSpec {
  /** The page's own class tail (`cmp-page--<page>`), for its sizes. */
  page: string;
  layout: Layout;
  /** The question (a clip id): said as the page opens and after a miss. */
  ask: string;
  /** Said first, before the question (a clip id), if any. */
  lead?: string;
  choices: readonly Choice[];
  answer: number;
  /** A picture above the choices (Same & Different: "the same as this"). */
  target?: ReactNode;
  /** Said on the right tap, before the cheer (a clip id), if any. */
  right?: string;
  /** What rains in the cheer. */
  cast: readonly ReactNode[];
  /** Drawn behind the choices, told when the right one is found (the
   *  balance, which tips then). */
  stage?: (found: boolean) => ReactNode;
  /** Added to the choices' box once the right one is found (the pans move). */
  foundCls?: string;
}

export interface WatchSpec {
  page: string;
  layout: Layout;
  /** "Look! Large and small." (a clip id). */
  intro: string;
  /** Each thing and the word said as it is shown (clip id; its text, without
   *  the "!", is the label that comes up). */
  items: readonly { key: string; node: ReactNode; word: string }[];
  cast: readonly ReactNode[];
  /** The whole board drawn by the lesson instead of the items in a layout,
   *  given how many items have been named (blocks lit one by one as they are
   *  counted; the balance tipping as "Heavy!" is said). */
  render?: (named: number) => ReactNode;
}

export type PageProps = RoundProps & { world: ReactNode; cls: string };

/** A choice's place in its layout: a white card, or the bare thing. */
function Slot({ layout, children }: { layout: Layout; children: ReactNode }) {
  if (layout === "row" || layout === "grid")
    return <span className="owd-card cmp-card">{children}</span>;
  return <span className={`cmp-bare cmp-bare--${layout}`}>{children}</span>;
}

/** The word that comes up under (or beside) a thing. */
const wordOf = (clip: string) => clipText(clip).replace(/[!.]$/, "");

/* ─── WATCH ────────────────────────────────────────────────────────────── */

export function WatchPage(props: PageProps & { spec: WatchSpec }) {
  const { spec } = props;
  const [intro] = useState(() => [spec.intro]);
  const p = usePlayPage({ ...props, intro, cast: spec.cast });
  const { finish, ready } = p;
  /** How many of the things have been named so far (the last one bounces). */
  const [named, setNamed] = useState(0);
  const boardRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (!ready || started.current) return;
    started.current = true;
    let live = true;
    void (async () => {
      await wait(500);
      for (let k = 0; k < spec.items.length; k++) {
        if (!live) return;
        setNamed(k + 1);
        playStarPop();
        await playClip(spec.items[k].word);
        await wait(800);
      }
      if (live) finish(boardRef.current);
    })();
    return () => {
      live = false;
    };
  }, [ready, finish, spec.items]);

  return (
    <Frame
      page="cmp"
      rp={{ ...props, cls: `${props.cls} cmp-play cmp-play--watch cmp-page--${spec.page}` }}
      p={p}
      say={clipText(spec.intro)}
      hand={null}
    >
      <div
        ref={boardRef}
        className={`cmp-choices cmp-choices--${spec.layout} cmp-choices--n${spec.items.length}`}
      >
        {spec.render?.(named)}
        {!spec.render &&
          spec.items.map((it, k) => (
            <div key={it.key} className={`cmp-slot cmp-slot--${spec.layout} is-still`}>
              <span className={`cmp-thing ${named === k + 1 ? "is-named" : ""}`}>
                <Slot layout={spec.layout}>{it.node}</Slot>
              </span>
              <span
                className={`cmp-word font-rounded font-black ${named > k ? "is-on" : ""}`}
                aria-hidden="true"
              >
                {wordOf(it.word)}
              </span>
            </div>
          ))}
      </div>
    </Frame>
  );
}

/* ─── CHOOSE ───────────────────────────────────────────────────────────── */

export function ChoosePage(props: PageProps & { spec: ChooseSpec }) {
  const { spec, round } = props;
  const { choices, answer, ask, layout } = spec;
  const [intro] = useState(() => (spec.lead ? [spec.lead, ask] : [ask]));
  const p = usePlayPage({ ...props, intro, cast: spec.cast });
  const { finish, burst, isSolved, act, miss } = p;
  const [found, setFound] = useState(false);
  const [wiggle, setWiggle] = useState<readonly number[]>(() => choices.map(() => 0));
  // a wrong one stays crossed out: it cannot be tapped (or missed) again
  const wrongRef = useRef<ReadonlySet<number>>(new Set());
  const [wrong, setWrong] = useState<ReadonlySet<number>>(() => new Set());
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const tap = useCallback(
    (k: number) => {
      if (isSolved() || wrongRef.current.has(k)) return;
      act();
      if (k === answer) {
        setFound(true);
        playStarPop();
        if (spec.right) void playClip(spec.right);
        burst(refs.current[k]);
        finish(refs.current[k]);
        return;
      }
      wrongRef.current = new Set(wrongRef.current).add(k);
      setWrong(wrongRef.current);
      setWiggle((w) => w.map((n, j) => (j === k ? n + 1 : n)));
      miss();
      void playSequence(["instr-try-again", ask], 200);
    },
    [act, answer, ask, burst, finish, isSolved, miss, spec.right]
  );

  const target = useCallback(() => refs.current[answer], [answer]);
  const hand = usePageHand({
    armed: p.ready && !p.solved,
    resetKey: "tap",
    misses: p.misses,
    round,
    stageRef: p.stageRef,
    from: target,
    to: target,
  });

  return (
    <Frame
      page="cmp"
      rp={{ ...props, cls: `${props.cls} cmp-play cmp-page--${spec.page}` }}
      p={p}
      say={clipText(ask)}
      hand={hand}
    >
      {spec.target && (
        <motion.div
          className="cmp-target"
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={ENTER}
        >
          <span className="owd-card cmp-card cmp-card--target">{spec.target}</span>
        </motion.div>
      )}
      <div
        className={`cmp-choices cmp-choices--${layout} cmp-choices--n${choices.length} ${
          found ? (spec.foundCls ?? "") : ""
        }`}
      >
        {spec.stage?.(found)}
        {choices.map((c, k) => (
          <motion.button
            key={c.key}
            type="button"
            ref={(el) => {
              refs.current[k] = el;
            }}
            className={`cmp-slot cmp-slot--${layout} ${wrong.has(k) ? "is-wrong" : ""}`}
            onClick={() => tap(k)}
            aria-label={c.label}
            aria-disabled={wrong.has(k) || undefined}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...ENTER, delay: 0.15 + k * 0.1 }}
          >
            <span
              key={wiggle[k]}
              className={`cmp-thing owd-wiggle ${wiggle[k] > 0 ? "is-wiggling" : ""} ${
                found && k === answer ? "is-found" : ""
              } ${!found && k === answer && p.misses >= 2 ? "is-pulse" : ""}`}
            >
              <Slot layout={layout}>{c.node}</Slot>
            </span>
          </motion.button>
        ))}
      </div>
    </Frame>
  );
}

/** What rains in a page's cheer: the page's own things, small. */
export const castOfNodes = (nodes: readonly ReactNode[]) =>
  nodes.map((n, k) => (
    <span key={k} className="ng-cast cmp-cast">
      {n}
    </span>
  ));
