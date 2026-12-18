"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ROUTES } from "@/constants";
import { SKILLS, coversOf } from "@/features/landing/content";
import { Cover, Scene } from "@/features/landing/parts";
import { useMotionOK } from "@/features/landing/motion";

/**
 * FIVE WAYS TO GROW — the skill areas, as Bimi Boo lists theirs, but alive:
 * the tiles drop in one by one with a bounce, each icon bobs, and pointing at
 * a tile fans three of its games up out of it.
 */
export function Skills() {
  return (
    <Scene id="skills" auto next="meet" edge="dome">
      {() => <SkillsBody />}
    </Scene>
  );
}

function SkillsBody() {
  const ok = useMotionOK();
  return (
    <div className="relative mx-auto max-w-6xl px-5 pt-[clamp(90px,12vh,130px)] pb-[clamp(140px,16vw,220px)]">
      <motion.div
        initial={ok ? { opacity: 0, y: 30 } : false}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="text-center"
      >
        <p className="lp-eyebrow" style={{ color: "var(--lp-violet)" }}>
          Building early skills
        </p>
        <h2 className="lp-display mt-3 text-[clamp(2.8rem,7vw,6rem)]">Five ways to grow.</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg font-semibold opacity-75">
          Every game belongs to one of five skill areas, with one clear task at a time, so each
          child can practise at their own pace.
        </p>
      </motion.div>

      {/* five tiles: 3 + 2 on desktop and 2 + 2 + 1 on tablets, the short row centred */}
      <div className="mt-[clamp(48px,7vh,80px)] grid gap-6 sm:grid-cols-4 lg:grid-cols-6 sm:[&>*]:col-span-2 lg:[&>*:nth-child(4)]:col-start-2 sm:[&>*:nth-child(5)]:col-start-2 lg:[&>*:nth-child(5)]:col-start-auto">
        {SKILLS.map((s, i) => (
          <SkillTile key={s.id} skill={s} i={i} ok={ok} />
        ))}
      </div>
    </div>
  );
}

function SkillTile({ skill, i, ok }: { skill: (typeof SKILLS)[number]; i: number; ok: boolean }) {
  const [hover, setHover] = useState(false);
  const games = coversOf(skill.id).slice(0, 3);
  return (
    <motion.div
      initial={ok ? { opacity: 0, y: 90, rotate: i % 2 ? 5 : -5, scale: 0.9 } : false}
      whileInView={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{
        type: "spring",
        stiffness: 170,
        damping: 16,
        delay: (i % 3) * 0.09 + Math.floor(i / 3) * 0.12,
      }}
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
      className="relative"
      style={{ zIndex: hover ? 30 : 1 }}
    >
      {/* three games fan up out of the tile on hover */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center" aria-hidden>
        <AnimatePresence>
          {hover &&
            games.map((g, k) => (
              <motion.div
                key={g.id}
                className="absolute top-0 w-[92px]"
                initial={{ y: 40, rotate: 0, opacity: 0 }}
                animate={{ y: -78, x: (k - 1) * 70, rotate: (k - 1) * 12, opacity: 1 }}
                exit={{ y: 40, rotate: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 20, delay: k * 0.04 }}
              >
                <Cover game={g} wiggle={false} />
              </motion.div>
            ))}
        </AnimatePresence>
      </div>

      <Link
        href={`${ROUTES.LIBRARY_BROWSE}?skill=${skill.id}`}
        className="relative z-10 flex h-full flex-col rounded-[1.8rem] border-[3px] border-[var(--lp-ink)] bg-white p-7 shadow-[0_8px_0_var(--lp-ink)] transition-transform duration-300 hover:shadow-[0_11px_0_var(--lp-ink)]"
      >
        <div className="flex items-start justify-between">
          <span
            className="grid h-20 w-20 place-items-center rounded-[1.4rem]"
            style={{ background: `${skill.color}2E` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/landing/icons/${skill.icon}.png`}
              alt=""
              className="lp-float h-14 w-14"
              style={{ ["--d" as string]: `${3 + i * 0.35}s` }}
            />
          </span>
          <span
            className="grid h-10 w-10 place-items-center rounded-full text-lg font-black transition-transform duration-300"
            style={{
              background: skill.color,
              color: skill.fg,
              transform: hover ? "rotate(-45deg)" : undefined,
            }}
            aria-hidden
          >
            →
          </span>
        </div>
        <h3 className="lp-display mt-6 text-[clamp(1.6rem,2.3vw,2.1rem)]">{skill.title}</h3>
        <p className="mt-2 text-base font-semibold opacity-75">{skill.line}</p>
      </Link>
    </motion.div>
  );
}
