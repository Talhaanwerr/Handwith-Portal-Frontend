"use client";

import { useState } from "react";
import { motion, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import { C } from "@/features/landing/palette";
import { COVERS, SKILLS } from "@/features/landing/content";
import { Cover, GameCard, Scene } from "@/features/landing/parts";

/** The three things a parent sees, each lighting up its own part of the dashboard. */
const STEPS = [
  {
    key: "time",
    title: "See every minute.",
    text: "How long they played each day, and which lessons they finished.",
  },
  {
    key: "skills",
    title: "Watch skills grow.",
    text: "Progress in each of the six skill areas, filling up as they play.",
  },
  {
    key: "next",
    title: "Know what's next.",
    text: "A suggested next lesson, picked from what they find hard.",
  },
] as const;
type StepKey = (typeof STEPS)[number]["key"];

const WEEK = [12, 18, 9, 22, 16, 25, 14];
const SKILL_FILL = [0.72, 0.58, 0.81, 0.46, 0.64, 0.38];
const RECENT = [
  { id: "number-train", name: "Number Train", stars: 3 },
  { id: "rhyme-families", name: "Rhyme Houses", stars: 2 },
  { id: "rainbow-words-red", name: "Rainbow Words", stars: 3 },
];

export function Parents() {
  return (
    <Scene id="parents" height={3.2} next="promise" edge="valley" pinOnPhone={false}>
      {(p, pinned) => <ParentsStage p={p} pinned={pinned} />}
    </Scene>
  );
}

function ParentsStage({ p, pinned }: { p: MotionValue<number>; pinned: boolean }) {
  const [scrolled, setStep] = useState<StepKey>("time");
  // stacked (phones, reduced motion): every part of the board is lit
  const step: StepKey | "all" = pinned ? scrolled : "all";
  useMotionValueEvent(p, "change", (v) => {
    if (!pinned) return;
    const s: StepKey = v < 0.38 ? "time" : v < 0.7 ? "skills" : "next";
    setStep((cur) => (cur === s ? cur : s));
  });
  const boardY = useTransform(p, [0, 0.18], ["30vh", "0vh"]);
  const boardRot = useTransform(p, [0, 0.18], [4, 0]);
  // the tablet starts lying back and turned, and stands up to face you
  const tiltX = useTransform(p, [0, 0.22], [28, 0]);
  const tiltY = useTransform(p, [0, 0.22, 1], [-22, 0, 6]);
  const glareX = useTransform(p, [0, 1], ["-60%", "130%"]);
  const lit = (k: StepKey) => step === "all" || step === k;

  return (
    <div className="relative mx-auto grid h-full max-w-7xl items-center gap-8 px-5 pt-24 pb-10 md:grid-cols-[0.9fr_1.1fr] md:px-10 md:pt-[calc(var(--lp-head)+24px)]">
      <div>
        <p className="lp-eyebrow" style={{ color: C.violet }}>
          For parents
        </p>
        <h2 className="lp-display mt-2 text-[clamp(2.2rem,min(5vw,8vh),4.8rem)]">
          Watch them grow.
        </h2>
        <div className="mt-5 space-y-2">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.key}
              animate={{ opacity: lit(s.key) ? 1 : 0.35, x: lit(s.key) && step !== "all" ? 10 : 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="flex gap-4 rounded-2xl p-3"
              style={{ background: lit(s.key) && step !== "all" ? C.white : "transparent" }}
            >
              <span className="lp-display grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--lp-violet)] text-xl text-white">
                {i + 1}
              </span>
              <div>
                <p className="lp-display text-[clamp(1.3rem,2vw,1.8rem)]">{s.title}</p>
                <p className="mt-1 text-base font-semibold opacity-75">{s.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* the tablet */}
      <div style={{ perspective: 1600 }}>
        <motion.div
          style={
            pinned
              ? {
                  y: boardY,
                  rotateX: tiltX,
                  rotateY: tiltY,
                  rotateZ: boardRot,
                  transformStyle: "preserve-3d",
                }
              : undefined
          }
          className="relative"
        >
          {/* aluminium body: a brushed gradient edge, two side buttons, a deep soft shadow */}
          <div
            className="relative rounded-[2.6rem] p-[3px] shadow-[0_60px_90px_-30px_rgba(16,22,46,0.65),0_20px_40px_-20px_rgba(16,22,46,0.5)]"
            style={{
              background:
                "linear-gradient(145deg,#f4f6f8 0%,#b9c0c8 22%,#eef1f4 46%,#9aa3ad 72%,#dde2e7 100%)",
            }}
          >
            <span
              aria-hidden
              className="absolute top-[18%] -right-[3px] h-14 w-[4px] rounded-r bg-gradient-to-b from-[#c9cfd6] to-[#8d96a0]"
            />
            <span
              aria-hidden
              className="absolute top-[30%] -right-[3px] h-9 w-[4px] rounded-r bg-gradient-to-b from-[#c9cfd6] to-[#8d96a0]"
            />
            {/* black glass bezel with the camera */}
            <div className="relative rounded-[2.45rem] bg-[#0b0f1a] p-[14px]">
              <span
                aria-hidden
                className="absolute top-[6px] left-1/2 h-[7px] w-[7px] -translate-x-1/2 rounded-full bg-[#1d2536] ring-1 ring-[#2c3850]"
              >
                <span className="absolute inset-[2px] rounded-full bg-[#3a5b8c] opacity-70" />
              </span>
              {/* the screen */}
              <div className="relative overflow-hidden rounded-[1.7rem] bg-white p-5">
                {/* glass glare that sweeps across as the tablet turns */}
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 z-20 w-[45%] -skew-x-12"
                  style={{
                    left: glareX,
                    background:
                      "linear-gradient(90deg,transparent,rgba(255,255,255,.38),transparent)",
                  }}
                />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="lp-display grid h-11 w-11 place-items-center rounded-2xl bg-[var(--lp-lilac-deep)] text-xl">
                      A
                    </span>
                    <div>
                      <p className="font-extrabold">Aliya, 4</p>
                      <p className="text-xs font-semibold opacity-75">This week</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[var(--lp-neon)] px-3 py-1 text-[11px] font-extrabold text-[var(--lp-ink)]">
                    Sample
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-[1.25fr_1fr] gap-3">
                  {/* time */}
                  <Panel lit={lit("time")}>
                    <div className="flex items-baseline justify-between">
                      <p className="text-sm font-extrabold">Minutes played</p>
                      <p className="lp-display text-2xl">116</p>
                    </div>
                    <div className="mt-3 flex h-24 items-end gap-1.5">
                      {WEEK.map((m, i) => (
                        <div key={i} className="flex flex-1 flex-col items-center gap-1">
                          <motion.span
                            className="block w-full rounded-md"
                            style={{ background: i === 5 ? C.violet : C.skyDeep }}
                            animate={{ height: lit("time") ? m * 3.2 : m * 1.4 }}
                            transition={{
                              type: "spring",
                              stiffness: 160,
                              damping: 16,
                              delay: i * 0.04,
                            }}
                          />
                          <span className="text-[10px] font-extrabold opacity-60">
                            {"MTWTFSS"[i]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </Panel>
                  {/* streak + stars */}
                  <Panel lit={lit("time")}>
                    <p className="text-sm leading-tight font-extrabold">Finished</p>
                    <div className="mt-3 space-y-2">
                      {RECENT.map((r) => (
                        <div key={r.id} className="flex items-center gap-2">
                          <GameCard id={r.id} className="h-8 w-8 shrink-0 !rounded-lg" />
                          <p className="flex-1 truncate text-xs font-extrabold">{r.name}</p>
                          <p className="text-xs font-extrabold text-[var(--lp-violet)]">
                            {"★".repeat(r.stars)}
                            <span className="opacity-25">{"★".repeat(3 - r.stars)}</span>
                          </p>
                        </div>
                      ))}
                    </div>
                  </Panel>
                </div>

                {/* skills */}
                <Panel lit={lit("skills")} className="mt-3">
                  <p className="text-sm font-extrabold">Skills</p>
                  <div className="mt-3 grid grid-cols-3 gap-x-4 gap-y-3 sm:grid-cols-6">
                    {SKILLS.map((s, i) => (
                      <div key={s.id} className="flex flex-col items-center gap-1.5 text-center">
                        <Ring fill={lit("skills") ? SKILL_FILL[i] : 0.12} color={s.color} />
                        <span className="text-[10px] leading-tight font-extrabold">
                          {s.title.split(" ")[0]}
                        </span>
                      </div>
                    ))}
                  </div>
                </Panel>

                {/* next */}
                <Panel lit={lit("next")} className="mt-3">
                  <div className="flex items-center gap-4">
                    <div className="w-16 shrink-0">
                      <Cover
                        game={COVERS.find((c) => c.id === "pond-numbers") ?? COVERS[0]}
                        wiggle={lit("next")}
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-extrabold opacity-75">Up next for Aliya</p>
                      <p className="lp-display text-xl">Pond Numbers</p>
                      <p className="text-xs font-semibold opacity-70">
                        Numbers to 10 need a little more practice.
                      </p>
                    </div>
                    <span className="rounded-full bg-[var(--lp-violet)] px-4 py-2 text-xs font-extrabold text-white">
                      Play
                    </span>
                  </div>
                </Panel>
              </div>
            </div>
          </div>
          {/* the screen's soft glow on the wall behind */}
          <div
            aria-hidden
            className="absolute -inset-10 -z-10 rounded-[4rem] bg-[radial-gradient(closest-side,rgba(149,202,200,.55),transparent)] blur-2xl"
          />
        </motion.div>
      </div>
    </div>
  );
}

function Panel({
  lit,
  children,
  className = "",
}: {
  lit: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      animate={{ opacity: lit ? 1 : 0.32, scale: lit ? 1 : 0.985 }}
      transition={{ duration: 0.35 }}
      className={`rounded-2xl bg-white p-3.5 ${lit ? "ring-[3px] ring-[var(--lp-violet)]" : ""} ${className}`}
    >
      {children}
    </motion.div>
  );
}

function Ring({ fill, color }: { fill: number; color: string }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 44 44" className="h-11 w-11 -rotate-90" aria-hidden>
      <circle cx="22" cy="22" r={r} fill="none" stroke="#ECE6FF" strokeWidth="6" />
      <motion.circle
        cx="22"
        cy="22"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c * (1 - fill) }}
        transition={{ type: "spring", stiffness: 90, damping: 18 }}
      />
    </svg>
  );
}
