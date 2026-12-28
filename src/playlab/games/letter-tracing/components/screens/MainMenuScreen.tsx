"use client";

import { motion } from "framer-motion";
import { HomeEnvironment } from "@shared/components/animations/HomeEnvironment";
import type { Module } from "@shared/kits/tracing/types";
import { cssVars } from "@shared/styles/cssVars";
import { NavPillButton } from "@shared/components/ui/NavPillButton";

interface MainMenuScreenProps {
  onSelectModule: (module: Module) => void;
  /** Optional: the pinned "Back to Games" pill returning to the game portal */
  onExitPortal?: () => void;
  /** Opened as ONE LESSON: only that module's card shows — it is the Play
   *  button — and nothing asks the child to choose. */
  only?: Module;
}

/** The cards communicate their purpose visually — big glyphs, minimal text */
const MODULES = [
  {
    id: "uppercase" as Module,
    glyph: "ABC",
    aria: "Uppercase letter tracing",
    bg: "#DDD5F5",
    border: "#A882E8",
    text: "#7C5CBF",
  },
  {
    id: "lowercase" as Module,
    glyph: "abc",
    aria: "Lowercase letter tracing",
    bg: "#C8F0D8",
    border: "#66CC94",
    text: "#3DAA72",
  },
  {
    id: "numbers" as Module,
    glyph: "123",
    aria: "Number tracing, one to ten",
    bg: "#D4EEFF",
    border: "#74B9FF",
    text: "#2980B9",
  },
  {
    id: "sequencing" as Module,
    glyph: "A → B → C",
    aria: "Letter order game — drag letters into place",
    bg: "#FFD6BC",
    border: "#FFAA80",
    text: "#C06030",
  },
];

export function MainMenuScreen({ onSelectModule, onExitPortal, only }: MainMenuScreenProps) {
  const cards = only ? MODULES.filter((m) => m.id === only) : MODULES;
  return (
    // Shell / scroller split: the birds and the pinned pill sit on the
    // non-scrolling shell, so the pill stays in its corner however the content
    // scrolls (it used to scroll away with it). The painted garden behind it
    // is the game's (LetterTracingGame).
    <div className="pl-screen-shell">
      {/* Garden environment: birds & butterflies in the outer bands */}
      <HomeEnvironment />

      {/* Back to the game portal — the home screen's pill, in a lesson too */}
      {onExitPortal && (
        <NavPillButton
          label="Back to Games"
          ariaLabel="Back to the game portal"
          tone="plum"
          surface="soft"
          pinned
          animated
          onClick={onExitPortal}
        />
      )}

      <div className="pl-screen-scroll pl-safe-center flex flex-col items-center gap-4 px-5 py-6 pt-16">
        {/* Logo — on a white board so the title reads on the painting */}
        <motion.div
          className="lt-title-board relative z-10 flex flex-col items-center gap-2"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Custom logo */}
          <div className="flex items-end gap-2">
            {["A", "B", "C"].map((letter, i) => (
              <motion.div
                key={letter}
                className="pl-box pl-swatch flex items-center justify-center rounded-2xl shadow-lg"
                style={cssVars({
                  "--pl-size": `${52 + i * 4}px`,
                  "--pl-bg": ["#DDD5F5", "#C8F0D8", "#FFD6BC"][i],
                  "--pl-border": ["#A882E8", "#66CC94", "#FFAA80"][i],
                  "--pl-bw": "3px",
                })}
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 2.5, delay: i * 0.3, repeat: Infinity, ease: "easeInOut" }}
              >
                <span
                  className="pl-glyph pl-tint font-rounded font-black"
                  style={cssVars({
                    "--pl-font-size": `${28 + i * 2}px`,
                    "--pl-color": ["#7C5CBF", "#3DAA72", "#C06030"][i],
                  })}
                >
                  {letter}
                </span>
              </motion.div>
            ))}
          </div>
          <div className="text-center">
            <h1 className="font-rounded text-plum text-2xl font-black tracking-tight">
              Letter Tracing
            </h1>
            <p className="font-rounded text-plum/70 text-sm font-bold">
              Trace letters and numbers with your finger
            </p>
            {!only && (
              <p className="font-rounded text-plum/70 text-sm font-bold">
                Choose what to learn today
              </p>
            )}
          </div>
        </motion.div>

        {/* Module cards — four big visual tiles, no text-heavy labels, on
            one white board so they never mix with the busy painting */}
        <div
          className={`lt-card-board relative z-10 grid w-full gap-4 md:gap-5 ${
            only ? "max-w-[14rem] grid-cols-1" : "max-w-md grid-cols-2 md:max-w-lg"
          }`}
        >
          {cards.map((mod, i) => (
            <motion.button
              key={mod.id}
              onClick={() => onSelectModule(mod.id)}
              className="lt-module-card pl-swatch flex items-center justify-center rounded-4xl shadow-lg"
              style={cssVars({ "--pl-bg": mod.bg, "--pl-border": mod.border, "--pl-bw": "3px" })}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15 + i * 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.04 }}
              aria-label={mod.aria}
            >
              <span
                className={`pl-tint font-rounded leading-none font-black whitespace-nowrap ${
                  mod.glyph.length > 4 ? "lt-module-glyph--long" : "lt-module-glyph"
                }`}
                style={cssVars({ "--pl-color": mod.text })}
              >
                {mod.glyph}
              </span>
            </motion.button>
          ))}
        </div>

        {/* Bottom hint */}
        <motion.p
          className="lt-paint-label font-rounded text-plum/50 relative z-10 text-xs font-semibold"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          {only ? "Tap to begin" : "Tap a mode to begin"}
        </motion.p>
      </div>
    </div>
  );
}
