"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { skillOf, type CoverGame } from "@/features/landing/content";
import { GameArt } from "@/features/landing/parts";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Nex Playground's three tilted rows of game cards (the /games hero). Each row is tilted
 * and slides along its own slope as you scroll; its cards start stacked and fan out to their
 * spacing. (Dec 16: the 3° step-jitter on every card was removed: the user wants nothing to jitter.)
 * Dec 16: the user asked for flatter top rows (14° and −10° became 7° and −5°), every row
 * spaced like the third (xStep 90 on desktop, 34 on phones), and less room between rows.
 * Dec 16, 2nd pass ("a lot of gap between the rows", "go on a bit slowly"): a row was its 7
 * games, about one screen wide and pushed to one side, so half of every row was empty blue.
 * Now each row is its games twice over (wider than the screen the whole time), moves as one
 * strip (no fan-out) over a shorter distance, and the rows are spaced by the poster height.
 */
const DESKTOP = {
  // Dec 16, 3rd pass: "make them less diagonal" (was 7, −5, 1)
  tilt: [3.5, -2.5, 1],
  spread: [2.3, 2.3, 2.3],
  leadPx: [400, 200, 600],
  // travel over the whole scroll (was −20, 16, −23 plus the fan-out); each start keeps the
  // doubled row (about 200vw) past both screen edges from start to end
  speedVw: [-14, 11, -16],
  initX: [-40, -55, -40],
  xStep: [90, 90, 90],
  duration: [1.1, 1.0, 1.1],
  reverse: [false, true, false],
};
const MOBILE = {
  ...DESKTOP,
  leadPx: [0, 300, 200],
  speedVw: [-28, 10, -29],
  initX: [-70, -90, -70],
  xStep: [34, 34, 34],
};
const BP = 1025;
// each row shows its games this many times over, so it is always wider than the screen
const COPIES = 2;
// room between two rows, on top of the poster height
const ROW_GAP_PX = 16;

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

      rowEls.forEach((row, r) => {
        const cards = [...row.querySelectorAll<HTMLElement>("[data-rcard]")];
        const step = o.xStep[r] * o.spread[r] * xs;
        const first = cards[0];
        // tilt about the point that sits at the middle of the screen, so every row crosses the
        // middle on its slot's centre line however long the row is
        const pivotX = w / 2 - (slots[r].getBoundingClientRect().left + row.offsetLeft);
        gsap.set(row, {
          autoAlpha: 0,
          x: `${o.initX[r]}vw`,
          y: `${slopeY(o.initX[r], o.tilt[r])}vw`,
          rotation: o.tilt[r],
          transformOrigin: `${pivotX}px ${first.offsetHeight / 2}px`,
        });
        // cards at their full spacing from the start: the row moves as one strip
        gsap.set(cards, {
          x: (i: number) => (o.reverse[r] ? cards.length - 1 - i : i) * step,
          y: 0,
        });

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
      });
    },
    { scope: root }
  );

  // each slot is one poster tall plus ROW_GAP_PX (it was 300px with 10px and 50px margins on
  // laptops, and 400px from 1600px), so the rows sit the same small gap apart at every width
  const slotHeight = `calc(125px * var(--scale) * 6 / 5 + ${ROW_GAP_PX}px)`;

  return (
    <div ref={root} className="pointer-events-none relative z-0 [--scale:1] [--xs:1]">
      {rows.map((games, r) => (
        <div key={r} data-slot className="relative overflow-visible" style={{ height: slotHeight }}>
          <div
            data-row
            className="invisible absolute left-[calc(-40px*var(--xs))] overflow-visible opacity-0 will-change-transform min-[1025px]:left-[calc(-28px*var(--xs))]"
            style={{ top: "calc((100% - 125px * var(--scale) * 6 / 5) / 2)" }}
          >
            {Array.from({ length: COPIES }, () => games)
              .flat()
              .map((g, i) => (
                <div
                  key={`${g.id}-${i}`}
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
