"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ROUTES } from "@/constants";
import type { CoverGame } from "@/features/landing/content";
import { GameRows } from "@/features/landing/scenes/GameRows";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const WORDS = ["Endless", "new", "ways", "to", "learn."];

/**
 * Nex's "Endless new ways to play." block: the headline words rise in with
 * back.out(1.7), the badge pops from 0.8, the line under it fades; three
 * characters drop around the headline one after another (at 75%, 50% and 25%
 * down the section), squash on landing and settle at a tilt. Ours are the
 * children: Ayaan, Leo and Mei.
 */
const DROPPERS = [
  {
    name: "ayaan",
    tilt: -8,
    cls: "-top-[110px] right-[6%] h-[150px] lg:-top-[170px] lg:right-[calc(50%-480px)] lg:h-[260px]",
  },
  {
    name: "leo",
    tilt: 12,
    cls: "top-[40px] left-[2%] h-[140px] lg:top-0 lg:left-[calc(50%-520px)] lg:h-[240px]",
  },
  {
    name: "mei",
    tilt: 16,
    cls: "-bottom-[80px] right-[4%] h-[130px] lg:-bottom-[150px] lg:right-[calc(50%-440px)] lg:h-[220px]",
  },
];

export function EndlessHead({ rows }: { rows: [CoverGame[], CoverGame[], CoverGame[]] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const words = el.querySelectorAll("[data-word]");
      const badge = el.querySelector("[data-badge]");
      const sub = el.querySelector("[data-sub]");
      const reset = () => {
        gsap.set(words, { autoAlpha: 0, y: 60 });
        gsap.set(badge, { autoAlpha: 0, scale: 0.8 });
        gsap.set(sub, { autoAlpha: 0 });
      };
      reset();
      let tl: gsap.core.Timeline | null = null;
      ScrollTrigger.create({
        trigger: el,
        start: "top 80%",
        onEnter: () => {
          tl?.kill();
          tl = gsap
            .timeline()
            .to(
              words,
              { autoAlpha: 1, y: 0, duration: 0.8, ease: "back.out(1.7)", overwrite: true },
              0
            )
            .to(
              badge,
              { autoAlpha: 1, scale: 1, duration: 0.7, ease: "back.out(1.7)", overwrite: true },
              0
            )
            .to(sub, { autoAlpha: 1, duration: 0.6, ease: "power2.out", overwrite: true }, 0);
        },
        onLeaveBack: () => {
          tl?.kill();
          gsap.to([...words, badge, sub], {
            autoAlpha: 0,
            duration: 0.25,
            overwrite: true,
            onComplete: reset,
          });
        },
      });

      // the drop: fall from above stretched, squash on landing, settle with a bounce
      const fall = {
        y: -(window.innerWidth >= 1024 ? 220 : 140),
        scaleX: 0.85,
        scaleY: 1.25,
        rotation: 0,
      };
      const drops = [...el.querySelectorAll<HTMLElement>("[data-drop]")];
      gsap.set(drops, { autoAlpha: 0, transformOrigin: "bottom center", ...fall });
      ["top 75%", "top 50%", "top 25%"].forEach((start, i) => {
        const d = drops[i];
        ScrollTrigger.create({
          trigger: el,
          start,
          onEnter: () => {
            gsap.set(d, fall);
            gsap.to(d, {
              autoAlpha: 1,
              overwrite: true,
              keyframes: [
                { y: 0, scaleX: 0.9, scaleY: 1.15, duration: 0.34, ease: "power2.in" },
                {
                  scaleX: 1.18,
                  scaleY: 0.8,
                  rotation: DROPPERS[i].tilt,
                  duration: 0.12,
                  ease: "power1.out",
                },
                { scaleX: 1, scaleY: 1, duration: 0.4, ease: "back.out(3)" },
              ],
            });
          },
          onLeaveBack: () =>
            gsap.to(d, {
              autoAlpha: 0,
              scale: 0.9,
              duration: 0.35,
              ease: "power1.out",
              overwrite: true,
            }),
        });
      });
    },
    { scope: root }
  );

  return (
    <div
      ref={root}
      className="relative overflow-x-clip pt-[120px] pb-[160px] lg:pt-[180px] lg:pb-[220px]"
    >
      <div className="relative z-[1] w-full text-center">
        {DROPPERS.map((d) => (
          <div
            key={d.name}
            data-drop
            className={`pointer-events-none invisible absolute z-0 opacity-0 ${d.cls}`}
          >
            <Image
              src={`/landing/characters/${d.name}.png`}
              alt=""
              width={300}
              height={600}
              className="lp-bob h-full w-auto"
            />
          </div>
        ))}
        <h2 className="lp-display relative z-[1] mx-auto flex max-w-[7.5em] flex-wrap justify-center gap-x-[0.25em] text-[52px] leading-[0.84] uppercase lg:text-[100px]">
          {WORDS.map((w) => (
            <span key={w} data-word className="inline-block">
              {w}
            </span>
          ))}
        </h2>
        <div className="relative z-[1] mt-9 flex flex-col items-center lg:mt-8">
          <span
            data-badge
            className="lp-display rounded-full bg-[var(--lp-neon)] px-5 py-2 text-xl text-[var(--lp-ink)] lg:text-2xl"
          >
            Handwith Library
          </span>
          <p data-sub className="mt-[5px] text-lg font-semibold lg:mt-5">
            Over 200 lessons, new ones every month
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link href={ROUTES.LIBRARY_REGISTER} className="lp-btn lp-btn--ink">
              Start free <span aria-hidden>→</span>
            </Link>
            <Link href={ROUTES.LIBRARY_BROWSE} className="lp-btn lp-btn--white">
              Browse the library
            </Link>
          </div>
        </div>
      </div>
      <div className="relative z-[2] mt-[150px] min-[1600px]:mt-[200px] lg:mt-[180px]">
        <GameRows rows={rows} />
      </div>
    </div>
  );
}
