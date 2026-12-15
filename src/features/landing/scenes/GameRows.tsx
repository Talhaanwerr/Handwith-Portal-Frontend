"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { skillOf, type CoverGame } from "@/features/landing/content";
import { GameArt } from "@/features/landing/parts";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Nex Playground's three tilted rows of game cards (the /games hero), with
 * their desktop numbers. Each row is tilted (14°, −10°, 1°) and slides along
 * its own slope as you scroll; its cards start stacked and fan out to their
 * spacing; every card jitters in small 3° steps so the rows feel alive.
 */
const DESKTOP = {
  tilt: [14, -10, 1],
  spread: [2.3, 2.3, 2.3],
  leadPx: [400, 200, 600],
  speedVw: [-40, 32, -46],
  initX: [60, -70, 64],
  xStep: [100, 128, 90],
  duration: [1.1, 1.0, 1.1],
  reverse: [false, true, false],
};
const MOBILE = {
  ...DESKTOP,
  leadPx: [0, 300, 200],
  speedVw: [-80, 30, -85],
  initX: [110, -110, 120],
  xStep: [40, 40, 34],
};
const WIGGLE = { base: -3, step: 3, steps: 3, stepDuration: 0.08 };
const BP = 1025;

const scaleFor = (w: number) =>
  w >= BP
    ? w <= 1440
      ? 1.8 * (w / 1440)
      : 1.8 + Math.min((w - 1440) / (2560 - 1440), 1) * (2.2 - 1.8)
    : w <= 375
      ? w / 375
      : 1 + ((Math.min(w, BP) - 375) / (BP - 375)) * 0.45;
const spacingFor = (w: number) => (w >= BP ? w / 1440 : Math.min(w, BP) / 375);
const slopeY = (xVw: number, tilt: number) => xVw * Math.tan((tilt * Math.PI) / 180);

export function GameRows({ rows }: { rows: [CoverGame[], CoverGame[], CoverGame[]] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const w = window.innerWidth;
      const o = w >= BP ? DESKTOP : MOBILE;
      const xs = spacingFor(w);
      el.style.setProperty("--scale", String(scaleFor(w)));
      el.style.setProperty("--xs", String(xs));

      const rowEls = [...el.querySelectorAll<HTMLElement>("[data-row]")];
      const slots = [...el.querySelectorAll<HTMLElement>("[data-slot]")];
      const inners = [...el.querySelectorAll<HTMLElement>("[data-inner]")];
      gsap.set(inners, { rotation: WIGGLE.base });

      rowEls.forEach((row, r) => {
        const cards = [...row.querySelectorAll<HTMLElement>("[data-rcard]")];
        const step = o.xStep[r] * o.spread[r] * xs;
        const first = cards[0];
        gsap.set(row, {
          autoAlpha: 0,
          x: `${o.initX[r]}vw`,
          y: `${slopeY(o.initX[r], o.tilt[r])}vw`,
          rotation: o.tilt[r],
          transformOrigin: `${((cards.length - 1) * step + first.offsetWidth) / 2}px ${first.offsetHeight / 2}px`,
        });
        // start half fanned so every card is readable from the first frame
        const at = (i: number) => (o.reverse[r] ? cards.length - 1 - i : i) * step;
        gsap.set(cards, { x: (i: number) => at(i) * 0.55, y: 0 });

        const endX = o.initX[r] + o.speedVw[r];
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: slots[r],
            start: `top bottom+=${o.leadPx[r]}`,
            end: "bottom top",
            scrub: true,
            onToggle: (st) =>
              gsap.to(row, {
                autoAlpha: st.isActive || st.progress > 0 ? 1 : 0,
                duration: st.isActive ? 0.6 : 0.15,
                overwrite: "auto",
              }),
          },
        });
        tl.to(
          row,
          {
            x: `${endX}vw`,
            y: `${slopeY(endX, o.tilt[r])}vw`,
            duration: o.duration[r],
            ease: "none",
          },
          0
        );
        tl.to(
          cards,
          {
            x: (i: number) => (o.reverse[r] ? cards.length - 1 - i : i) * step,
            duration: o.duration[r],
            ease: "none",
          },
          "<"
        );
      });

      // the jitter: cards in four groups (by i % 7) each tick 3° at a time, −3° → 6° and back
      const groups: HTMLElement[][] = [[], [], [], []];
      inners.forEach((c, i) => {
        const m = i % 7;
        groups[m === 0 ? 0 : m === 1 || m === 4 ? 1 : m === 2 || m === 5 ? 2 : 3].push(c);
      });
      let wiggle: gsap.core.Timeline | null = null;
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onToggle: (st) => {
          if (st.isActive && !wiggle) {
            wiggle = gsap.timeline({ repeat: -1 });
            const top = WIGGLE.base + WIGGLE.step * WIGGLE.steps;
            const at = (rot: number) =>
              groups.forEach((g) =>
                wiggle!.to(g, { rotation: rot, duration: WIGGLE.stepDuration, ease: "steps(1)" })
              );
            for (let s = 0; s < WIGGLE.steps; s++) at(WIGGLE.base + WIGGLE.step * (s + 1));
            for (let s = 0; s < WIGGLE.steps; s++) at(top - WIGGLE.step * (s + 1));
          } else if (!st.isActive && wiggle) {
            wiggle.kill();
            wiggle = null;
            gsap.set(inners, { rotation: WIGGLE.base });
          }
        },
      });
      return () => wiggle?.kill();
    },
    { scope: root }
  );

  // slot spacing from Nex: 300px slots (400px from 1600px), the 2nd pulled up 50px, the 3rd pushed down 120px
  const slotClass = [
    "",
    "mt-[40px] lg:mt-[70px] min-[1600px]:mt-[90px]",
    "mt-[120px] lg:mt-[190px] min-[1600px]:mt-[230px]",
  ];

  return (
    <div ref={root} className="pointer-events-none relative z-0 [--scale:1] [--xs:1]">
      {rows.map((games, r) => (
        <div
          key={r}
          data-slot
          className={`relative h-[200px] overflow-visible min-[1600px]:h-[400px] lg:h-[300px] ${slotClass[r]}`}
        >
          <div
            data-row
            className="invisible absolute left-[calc(-40px*var(--xs))] overflow-visible opacity-0 will-change-transform min-[1025px]:left-[calc(-28px*var(--xs))]"
            style={{ top: "calc((100% - 125px * var(--scale) * 6 / 5) / 2)" }}
          >
            {games.map((g) => (
              <div
                key={g.id}
                data-rcard
                className="absolute top-0 left-0 h-[calc(125px*var(--scale)*1.2)] w-[calc(125px*var(--scale))] will-change-transform"
              >
                <div
                  data-inner
                  className="absolute inset-0 overflow-hidden rounded-[20px] will-change-transform min-[1025px]:rounded-[calc(20px*var(--scale))]"
                  style={{ background: skillOf(g.skill).color }}
                >
                  <div className="lp-cover-art" style={{ inset: 0 }}>
                    <GameArt id={g.id} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
