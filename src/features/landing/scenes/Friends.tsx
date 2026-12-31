"use client";

import Image from "next/image";
import { AnimatePresence, motion, useMotionValueEvent, type MotionValue } from "framer-motion";
import { useState } from "react";
import { skillOf, type SkillId } from "@/features/landing/content";
import { Scene, Playroom } from "@/features/landing/parts";

/** The three friends of the games, and the skills each one hosts (the same courses they
 *  stand beside in the lessons: see playlab/shared/art/Friend.tsx). */
const FRIENDS: { name: string; skills: readonly SkillId[]; line: string }[] = [
  {
    name: "Mushi",
    skills: ["maths", "thinking"],
    line: "Mushi counts everything: blocks, trains, even the stars. And no puzzle stays unfinished.",
  },
  {
    name: "Yaya",
    skills: ["reading"],
    line: "Yaya reads to anyone who will listen, and knows a rhyme for every word.",
  },
  {
    name: "Mini",
    skills: ["art", "world"],
    line: "Mini paints with every colour, and asks about everything: boats, birds, the sea and the sky.",
  },
];

const img = (n: string) => `/landing/characters/${n.toLowerCase()}.png`;

export function Friends() {
  return (
    <Scene id="friends" height={3} next="steps" edge="dome" pinOnPhone={false}>
      {(p, pinned) =>
        pinned ? (
          <FriendsStage p={p} />
        ) : (
          <div className="mx-auto max-w-5xl px-6 py-24">
            <Heading />
            <div className="mt-10 grid grid-cols-3 gap-4 sm:gap-8">
              {FRIENDS.map((f) => (
                <div key={f.name} className="text-center">
                  <Image
                    src={img(f.name)}
                    alt={f.name}
                    width={300}
                    height={600}
                    className="mx-auto h-56 w-auto object-contain sm:h-72"
                  />
                  <p className="lp-display mt-2 text-2xl">{f.name}</p>
                  {f.skills.map((id) => (
                    <p key={id} className="text-sm font-bold">
                      {skillOf(id).title}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )
      }
    </Scene>
  );
}

function Heading() {
  return (
    <div className="text-center">
      <p className="lp-eyebrow">Meet the friends</p>
      <h2 className="lp-display mt-2 text-[clamp(2rem,4.6vw,3.8rem)]">A friend for every skill.</h2>
    </div>
  );
}

function FriendsStage({ p }: { p: MotionValue<number> }) {
  const [i, setI] = useState(0);
  useMotionValueEvent(p, "change", (v) =>
    setI(Math.min(FRIENDS.length - 1, Math.max(0, Math.floor(v * FRIENDS.length))))
  );
  const f = FRIENDS[i];
  const s = skillOf(f.skills[0]);

  return (
    <div className="relative isolate flex h-full flex-col items-center justify-start gap-[2vh] px-[5vw] pt-[calc(var(--lp-head)+3vh)] pb-[var(--lp-edge)]">
      {/* no sunlight wash at the top: it made the section lighter than the wave above it (a visible seam) */}
      <Playroom tint="rgba(255,255,255,0)" grid={false} />
      <Heading />
      <div className="grid min-h-[50vh] w-full max-w-6xl grid-cols-[1fr_1.1fr] items-center gap-[4vw]">
        {/* the child, big, on a soft disc in their skill colour */}
        <div className="relative flex h-[50vh] items-end justify-center">
          <motion.div
            className="absolute bottom-[4%] aspect-square w-[min(30vw,42vh)] rounded-full"
            animate={{ backgroundColor: s.color }}
            transition={{ duration: 0.5 }}
            style={{ opacity: 0.9 }}
          />
          <AnimatePresence mode="popLayout">
            <motion.div
              key={f.name}
              className="relative h-full"
              initial={{ y: 80, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 40, opacity: 0, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 220, damping: 20 }}
            >
              <Image
                src={img(f.name)}
                alt={f.name}
                width={500}
                height={1000}
                priority
                className="h-full w-auto object-contain drop-shadow-xl"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* name, skill, line and their game */}
        <AnimatePresence mode="wait">
          <motion.div
            key={f.name}
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -30, opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="flex flex-wrap gap-2">
              {f.skills.map((id) => (
                <span
                  key={id}
                  className="inline-block rounded-full px-4 py-1 text-sm font-extrabold"
                  style={{ background: skillOf(id).color, color: skillOf(id).fg }}
                >
                  {skillOf(id).title}
                </span>
              ))}
            </div>
            <h3 className="lp-display mt-3 text-[clamp(3rem,7vw,6rem)] leading-none">{f.name}</h3>
            <p className="mt-3 max-w-md text-[clamp(1rem,1.4vw,1.25rem)] font-semibold">{f.line}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* the row of friends: who is next */}
      <div className="relative z-10 mt-[1vh] flex gap-3">
        {FRIENDS.map((x, k) => (
          <div
            key={x.name}
            className="flex h-16 w-16 items-end justify-center overflow-hidden rounded-full border-4 transition-all duration-300"
            style={{
              borderColor: k === i ? skillOf(x.skills[0]).color : "transparent",
              background: "#fff",
              transform: k === i ? "scale(1.15)" : "scale(1)",
            }}
          >
            <Image
              src={img(x.name)}
              alt=""
              width={80}
              height={160}
              className="h-[150%] w-auto translate-y-[38%] object-cover object-top"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
