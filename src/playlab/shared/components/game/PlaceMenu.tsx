"use client";

import { createContext, useContext, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { NavPillButton } from "@shared/components/ui/NavPillButton";
import { PLACES, type LessonMenu } from "@shared/constants/menuPlaces";
import { cssVars } from "@shared/styles/cssVars";
import { useSayOnEnter } from "@shared/hooks/useSayOnEnter";
import { playClickSound } from "@shared/audio/sfx";
import { stopVoice } from "@shared/audio/voice";

const MenuContext = createContext<LessonMenu | undefined>(undefined);

/** GamePlayer hands the open lesson's menu (if it has one) to its game. */
export function PlaceMenuProvider({
  menu,
  children,
}: {
  menu: LessonMenu | undefined;
  children: ReactNode;
}) {
  return <MenuContext.Provider value={menu}>{children}</MenuContext.Provider>;
}

/** The painted start menu of the lesson that is open, or `undefined` when it
 *  has none: the game then shows its own title screen, as before. */
export const usePlaceMenu = (): LessonMenu | undefined => useContext(MenuContext);

/** "Tap Play to start." */
export const TAP_PLAY: readonly string[] = ["instr-tap-play"];
const SILENT: readonly string[] = [];

interface PlaceMenuProps {
  /** Said as the menu lands. Default: nothing (the game says its own lines). */
  say?: readonly string[];
  /** Play was tapped. The click is played and any queued line dropped here;
   *  the caller opens the How to Play card and starts. */
  onPlay: () => void;
  onExit: () => void;
}

/**
 * THE START MENU OF A LESSON: one quiet painted place, the lesson's name on
 * the wooden sign and one big round Play over the door. Nothing on it moves.
 *
 * The sign and Play are placed in % of the picture, so they stay on the
 * building at every screen size (see place-menu.css); the places, and which
 * course uses which, are in constants/menuPlaces.ts.
 */
export function PlaceMenu({
  menu,
  say = SILENT,
  onPlay,
  onExit,
}: PlaceMenuProps & { menu: LessonMenu }) {
  useSayOnEnter(say);
  const { wide, tall, sky } = PLACES[menu.place];
  const art = `/games/menu/${menu.place}`;
  return (
    <div
      className="pm-root font-rounded"
      style={cssVars({
        "--pm-sky": sky,
        "--pm-wide": `url("${art}-wide.webp")`,
        "--pm-tall": `url("${art}-tall.webp")`,
        "--pm-sign-w": `${wide.sign}%`,
        "--pm-play-w": `${wide.play}%`,
        "--pm-sign-t": `${tall.sign}%`,
        "--pm-play-t": `${tall.play}%`,
        "--pm-n": menu.lesson.length,
      })}
    >
      <div className="pm-place">
        <div className="pm-pic" aria-hidden="true" />
        <div className="pm-sign">
          {/* a lesson named after its course is written once */}
          {menu.course !== menu.lesson && <p className="pm-course">{menu.course}</p>}
          <h1 className="pm-lesson">{menu.lesson}</h1>
        </div>
        <button
          type="button"
          className="pm-play"
          aria-label={`Play ${menu.lesson}`}
          onClick={() => {
            playClickSound();
            stopVoice();
            onPlay();
          }}
        >
          <svg viewBox="0 0 10 11" aria-hidden="true">
            <path
              d="M1.2 1.6v7.8a.7.7 0 0 0 1 .6l6.6-3.9a.7.7 0 0 0 0-1.2L2.2 1a.7.7 0 0 0-1 .6z"
              fill="currentColor"
              stroke="currentColor"
              strokeWidth=".7"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
      <NavPillButton
        label="Back to Games"
        ariaLabel="Back to the game portal"
        tone="builder"
        surface="strong"
        pinned
        onClick={() => {
          playClickSound();
          onExit();
        }}
      />
    </div>
  );
}

/**
 * The same menu for a game that draws its screens inside a canvas of its own
 * shape: mounted once beside that canvas, it covers the whole stage while the
 * game is on its title screen. The game leaves its own title screen out when
 * `usePlaceMenu()` returns a menu.
 */
export function PlaceMenuLayer({ show, ...props }: PlaceMenuProps & { show: boolean }) {
  const menu = usePlaceMenu();
  return (
    <AnimatePresence initial={false}>
      {menu && show && (
        <motion.div
          key="place-menu"
          className="pm-layer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: "none" }}
          transition={{ duration: 0.3 }}
        >
          <PlaceMenu menu={menu} {...props} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
