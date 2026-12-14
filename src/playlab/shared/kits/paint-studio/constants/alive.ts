/**
 * How a finished picture comes alive: a happy wiggle on the studio table, or
 * off into its own world the way the animal moves. Magic Fill's, shared with
 * Brush Painter. Tweens (many keyframes), never springs.
 */

import type { TargetAndTransition } from "framer-motion";
import type { Motion } from "@shared/kits/paint-studio/constants/pictures";

/** A finished picture on the table: a happy wiggle and a hop. */
export const JOY: TargetAndTransition = {
  rotate: [0, -5, 5, -4, 3, 0],
  y: ["0%", "-8%", "0%", "-5%", "0%", "0%"],
  scale: [1, 1.06, 1.04, 1.06, 1.02, 1],
  transition: { duration: 1.4, ease: "easeInOut" },
};

/** How each animal leaves into its world. */
export const EXITS: Readonly<Record<Motion, TargetAndTransition>> = {
  swim: {
    x: ["0%", "-4%", "8%", "40%", "140%"],
    y: ["0%", "3%", "-3%", "3%", "-2%"],
    rotate: [0, 3, -3, 3, 0],
    transition: { duration: 2.4, times: [0, 0.2, 0.45, 0.7, 1], ease: "easeIn" },
  },
  fly: {
    x: ["0%", "4%", "-6%", "30%", "120%"],
    y: ["0%", "-10%", "-4%", "-30%", "-110%"],
    scale: [1, 1.05, 0.95, 0.85, 0.6],
    transition: { duration: 2.4, times: [0, 0.2, 0.45, 0.7, 1], ease: "easeIn" },
  },
  hop: {
    x: ["0%", "15%", "30%", "50%", "70%", "140%"],
    y: ["0%", "-35%", "0%", "-35%", "0%", "-30%"],
    transition: { duration: 2.4, times: [0, 0.18, 0.36, 0.54, 0.72, 1], ease: "easeInOut" },
  },
  walk: {
    x: ["0%", "20%", "45%", "75%", "140%"],
    y: ["0%", "-4%", "0%", "-4%", "0%"],
    rotate: [0, -3, 3, -3, 0],
    transition: { duration: 2.6, times: [0, 0.25, 0.5, 0.75, 1], ease: "easeIn" },
  },
};
