"use client";

import { Fragment, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import Link from "next/link";
import { ROUTES } from "@/constants";
import { C } from "@/features/landing/palette";

/**
 * The hero's words, used by the hero (HeroWarp): the eyebrow, the headline split
 * into single letters (so each can move on its own), the turning last word, the small line,
 * the two buttons and a hint chip. Screen readers get the plain sentence once.
 */
export const LINES = [
  ["A", "giant", "leap"],
  ["for", "little"],
];
export const DRUM = ["learners.", "readers.", "counters.", "talkers.", "thinkers."];
const SIZE = "text-[clamp(34px,min(8.4vw,11.5vh),138px)]";

/** The headline drawn as letters. `ghost` is a second copy for effects (hidden from readers). */
export function Headline({
  ghost = false,
  className = "",
  style,
  lineColor,
  drumColor = C.orange,
}: {
  ghost?: boolean;
  className?: string;
  style?: CSSProperties;
  lineColor?: string;
  drumColor?: string;
}) {
  const tag = ghost ? "g" : "m";
  return (
    <div
      aria-hidden
      data-headline={tag}
      className={`lp-display ${SIZE} leading-[0.92] uppercase select-none ${className}`}
      style={{ color: lineColor, ...style }}
    >
      {LINES.map((line, li) => (
        <div key={li}>
          {line.map((w, wi) => (
            <Fragment key={w}>
              <span className="inline-block whitespace-nowrap">
                {[...w].map((c, ci) => (
                  <span key={ci} data-ch={tag} className="hl-ch inline-block">
                    {c}
                  </span>
                ))}
              </span>
              {wi < line.length - 1 && " "}
            </Fragment>
          ))}
        </div>
      ))}
      {/* the typed word: every word sits invisibly in one cell so the box is as wide as the
          longest; the typing runs from its left edge, so letters never shift as it grows */}
      <div
        data-drumbox={tag}
        className="grid justify-center py-[0.05em]"
        style={{ color: drumColor }}
      >
        {DRUM.map((w) => (
          <span key={w} className="invisible [grid-area:1/1]">
            {w}
          </span>
        ))}
        <span
          data-drum={tag}
          className="hl-ch justify-self-start whitespace-nowrap [grid-area:1/1]"
        >
          <span data-type={tag}>{DRUM[0]}</span>
          <span aria-hidden className="hl-caret" />
        </span>
      </div>
    </div>
  );
}

export function HeroFoot({ hint }: { hint: ReactNode }) {
  return (
    <>
      <p data-soft className="mt-[2.5vh] max-w-xl text-lg font-semibold text-white/85 md:text-xl">
        Short, calm lessons made with therapists. Every word is spoken, so little ones can play on
        their own.
      </p>
      <div data-soft className="mt-[3.5vh] flex flex-wrap justify-center gap-4">
        <Link href={ROUTES.LIBRARY_REGISTER} className="lp-btn lp-btn--white">
          Start free <span aria-hidden>→</span>
        </Link>
        <Link href={ROUTES.LIBRARY_BROWSE} className="lp-btn lp-btn--orange">
          See the games
        </Link>
      </div>
      <p
        data-hint
        className="pointer-events-none mt-[3vh] flex items-center gap-2 text-xs font-extrabold tracking-[0.18em] text-white/70 uppercase"
      >
        {hint}
      </p>
    </>
  );
}

/** The plain sentence for screen readers, inside the real <h1>. */
export const SR_HEADLINE = "A giant leap for little learners.";

/**
 * The last word types itself: the old word is rubbed out letter by letter from the end, a
 * short pause, then the next is typed in at a slightly uneven, human pace. One typer can drive
 * several copies of the word (the lens version has two).
 */
export function makeTyper(targets: HTMLElement[]) {
  let text = DRUM[0];
  let word = 0;
  let tl: gsap.core.Timeline | null = null;
  const set = (t: string) => {
    text = t;
    targets.forEach((el) => (el.textContent = t));
  };
  const typeWord = (w: string, from: string) => {
    tl?.kill();
    tl = gsap.timeline();
    for (let i = from.length - 1; i >= 0; i--) tl.call(set, [from.slice(0, i)], "+=0.04");
    tl.to({}, { duration: from ? 0.18 : 0 });
    for (let i = 1; i <= w.length; i++)
      tl.call(set, [w.slice(0, i)], `+=${0.06 + Math.random() * 0.05}`);
    return tl;
  };
  return {
    /** start empty (before the intro) */
    clear: () => set(""),
    /** type the current word in from nothing */
    typeIn: () => typeWord(DRUM[word], ""),
    /** rub out this word and type the next */
    next: () => {
      word = (word + 1) % DRUM.length;
      return typeWord(DRUM[word], text);
    },
    busy: () => !!tl?.isActive(),
    kill: () => tl?.kill(),
  };
}
