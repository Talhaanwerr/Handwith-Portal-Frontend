"use client";

import { AnimatePresence, motion } from "framer-motion";
import { FriendPic } from "@shared/art/Friend";

/**
 * THE FRIEND — Mushi, standing in the scene beside the cards with a soft
 * shadow under him. This game keeps him on the right, so the stylesheet turns
 * his picture round and he points at the cards.
 */
interface PalProps {
  /** Mid-celebration: he jumps or claps. */
  cheer: boolean;
  /** What is in the speech bubble, if anything. */
  say?: string;
  /** Bigger, for a screen where the friend IS the picture. */
  big?: boolean;
}

export function Pal({ cheer, say, big }: PalProps) {
  return (
    <div className="nm-pal" data-big={big ? "yes" : undefined}>
      <AnimatePresence>
        {say && (
          <motion.span
            className="nm-pal-says font-rounded font-black"
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
          >
            {say}
          </motion.span>
        )}
      </AnimatePresence>
      <span className="nm-pal-shadow" aria-hidden="true" />
      <FriendPic who="mushi" cheer={cheer} />
    </div>
  );
}
