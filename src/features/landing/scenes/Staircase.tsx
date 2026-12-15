"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { skillOf, type CoverGame } from "@/features/landing/content";
import { GameArt } from "@/features/landing/parts";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * Nex Playground's "staircase" of game cards (Play Pass page), copied number
 * for number: 366×440 cards spread edge to edge and overlapping, each card
 * 6% smaller per step away from the active one, the active one on top with
 * its name and line lettered in below. Hover picks a card; it moves on its
 * own every 3s. Cards rise in from 120px with back.out(3), from the centre.
 */
const STEP = 0.06;
const CHAR_STAGGER = 0.012;
const LINE_STAGGER = 0.08;
const REVEAL = 0.4;
const AUTOPLAY_MS = 3000;

export function Staircase({ games }: { games: CoverGame[] }) {
  const root = useRef<HTMLDivElement>(null);
  const n = games.length;
  const active = useRef(Math.floor((n - 1) / 2));
  const hovering = useRef(false);
  const splits = useRef<{ title: SplitText; desc: SplitText }[]>([]);

  const parts = (i: number) => {
    const s = splits.current[i];
    return s ? { title: s.title.chars, desc: s.desc.lines } : { title: [], desc: [] };
  };

  // pose the stack around `k`: scale steps down 6% a card, nearest on top
  const pose = (k: number, animate: boolean) => {
    const cards = root.current?.querySelectorAll<HTMLElement>("[data-card]") ?? [];
    cards.forEach((c, i) => {
      const d = Math.abs(i - k);
      const inner = c.firstElementChild as HTMLElement;
      if (animate)
        gsap.to(inner, { scale: 1 - d * STEP, duration: 0.3, ease: "power2.out", overwrite: true });
      else gsap.set(inner, { scale: 1 - d * STEP });
      c.style.zIndex = String(n - d);
    });
  };

  // letter the active card's name in, fade every other card's out
  const label = (k: number, animate: boolean) => {
    games.forEach((_, i) => {
      const { title, desc } = parts(i);
      const all = [...title, ...desc];
      if (i === k) {
        if (!animate) return void gsap.set(all, { autoAlpha: 1, y: 0 });
        const base = { autoAlpha: 1, y: 0, duration: REVEAL, ease: "back.out(2)", overwrite: true };
        gsap.to(title, { ...base, stagger: CHAR_STAGGER });
        gsap.to(desc, {
          ...base,
          delay: Math.max(title.length - 1, 0) * CHAR_STAGGER,
          stagger: LINE_STAGGER,
        });
      } else if (animate)
        gsap.to(all, { autoAlpha: 0, y: 10, duration: 0.15, ease: "power2.in", overwrite: true });
      else gsap.set(all, { autoAlpha: 0, y: 10 });
    });
  };

  const go = (k: number) => {
    active.current = k;
    pose(k, true);
    label(k, true);
  };

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      splits.current = [...el.querySelectorAll<HTMLElement>("[data-info]")].map((info) => {
        gsap.set(info, { autoAlpha: 1 });
        return {
          title: SplitText.create(info.querySelector("[data-title]")!, {
            type: "words,chars",
            wordsClass: "lp-sw",
            charsClass: "lp-sc",
          }),
          desc: SplitText.create(info.querySelector("[data-desc]")!, { type: "lines" }),
        };
      });
      pose(active.current, false);
      label(active.current, false);
      gsap.fromTo(
        el.querySelectorAll("[data-card]"),
        { y: 120, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "back.out(3)",
          stagger: { each: 0.06, from: "center" },
          scrollTrigger: { trigger: el, start: "top 80%", once: true },
        }
      );
      return () => splits.current.forEach((s) => (s.title.revert(), s.desc.revert()));
    },
    { scope: root }
  );

  // walk along on its own every 3s while nobody is pointing at it
  useGSAP(() => {
    const t = setInterval(() => {
      if (!hovering.current) go((active.current + 1) % n);
    }, AUTOPLAY_MS);
    return () => clearInterval(t);
  });

  const enter = (i: number) => {
    hovering.current = true;
    if (i !== active.current) go(i);
  };

  return (
    <div
      ref={root}
      className="relative mx-auto mb-[120px] h-[calc(var(--card-w)*1.2)] w-full max-w-[1600px] px-[15px] [--card-w:180px] sm:[--card-w:240px] md:[--card-w:280px] lg:px-[30px] lg:[--card-w:366px]"
      onMouseLeave={() => (hovering.current = false)}
    >
      <div className="relative h-full w-full">
        {games.map((g, i) => {
          const s = skillOf(g.skill);
          return (
            <a
              key={g.id}
              data-card
              href={`/library/browse?skill=${g.skill}`}
              className="absolute top-0 block w-[var(--card-w)] opacity-0 will-change-transform"
              style={{
                left: `calc((100% - var(--card-w)) * ${i} / ${n - 1})`,
                transform: "translateY(120px)",
              }}
              onMouseEnter={() => enter(i)}
              aria-label={`${g.title}: ${g.line}`}
            >
              <div className="flex flex-col items-center will-change-transform">
                <div
                  className="relative h-[calc(var(--card-w)*1.2)] w-full overflow-hidden rounded-[14px] shadow-[0_18px_40px_rgba(0,0,0,.25)]"
                  style={{ background: s.color }}
                >
                  <GameArt
                    id={g.id}
                    className="absolute inset-x-0 top-1/2 w-full -translate-y-1/2"
                  />
                </div>
                <div
                  data-info
                  className="invisible flex w-full flex-col items-center gap-2 pt-10 text-center"
                >
                  <p data-title className="lp-display text-[20px] leading-none uppercase">
                    {g.title}
                  </p>
                  <p data-desc className="max-w-[200px] text-[14px] leading-[1.4] font-semibold">
                    {g.line}
                  </p>
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
