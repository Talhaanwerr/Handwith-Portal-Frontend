"use client";

import { motion } from "framer-motion";
import { Character, CHARACTER_NAMES } from "@shared/art/counting/Characters";
import { ANT_COLORS } from "@shared/art/counting/CountingArt";
import { CnThing, CnWorld } from "@games/counting-numbers/components/CnArt";
import { StarBurst } from "@shared/art/counting/Placement";
import type { CharacterId } from "@shared/art/counting-numbers/levels";
import { Confetti } from "@shared/components/game/Confetti";
import { cssVars } from "@shared/styles/cssVars";
import { GameEnd } from "@shared/components/game/GameEnd";

/**
 * The screens around the levels: the title, the friend who pops up between
 * levels, and the summary at the end.
 */

/** TITLE — the name of the game over five ants, Pip waving from the corner,
 *  and a strip below. Tap anywhere to begin. */
export function TitleScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="cn-title cn-scene--field">
      <CnWorld scene="field" />
      <button type="button" className="cn-tap" onClick={onStart} aria-label="Start" />
      <motion.div
        className="cn-friend cn-title-friend"
        initial={{ y: "40%", opacity: 0 }}
        animate={{ y: ["0%", "-3%", "0%"], opacity: 1 }}
        transition={{
          opacity: { duration: 0.4, delay: 0.5 },
          y: { duration: 2.4, delay: 0.5, repeat: Infinity, ease: "easeInOut" },
        }}
        aria-hidden="true"
      >
        <Character id="pip" pose="wave" />
      </motion.div>
      <span className="cn-title-badge font-rounded font-black">
        <span className="cn-title-badge-top">123</span>
        <span className="cn-title-badge-sign">PLAYLAB</span>
      </span>
      <motion.h1
        className="cn-title-heading font-rounded font-black"
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 16 }}
      >
        Numbers 1 - 5
      </motion.h1>
      <div className="cn-title-ants" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n, i) => (
          <motion.span
            key={n}
            className="cn-title-ant"
            style={cssVars({ "--pl-color": ANT_COLORS[i] })}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15 + i * 0.08, type: "spring", stiffness: 240, damping: 18 }}
          >
            <span className="cn-title-ant-number font-rounded font-black">{n}</span>
            <span className="cn-title-ant-thing">
              <CnThing theme="ant" />
            </span>
          </motion.span>
        ))}
      </div>
      <span className="cn-title-strip font-rounded font-black">Counting Numbers 1-5</span>
    </div>
  );
}

/** A friend rises up from below the screen to cheer, waves, and drops away
 *  again while the screen stays dimmed. */
export function CelebrationBreak({ id }: { id: CharacterId }) {
  return (
    <motion.div
      className="cn-break"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      role="status"
      aria-label={`${CHARACTER_NAMES[id]} is cheering!`}
    >
      <Confetti count={40} />
      <StarBurst delay={0.6} />
      <motion.div
        className="cn-break-friend"
        initial={{ y: "110%" }}
        animate={{ y: ["110%", "0%", "-8%", "0%", "0%", "110%"] }}
        transition={{ duration: 2.3, times: [0, 0.28, 0.42, 0.55, 0.75, 1], ease: "easeInOut" }}
      >
        <motion.div
          className="h-full w-full"
          animate={{ rotate: [0, -6, 6, -6, 6, 0] }}
          transition={{ delay: 0.7, duration: 1.0, ease: "easeInOut" }}
        >
          <Character id={id} pose="cheer" />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** THE END — the whole cast dancing in the last scene while the report comes
 *  up on top (GameEnd): "Well done!", then "You're a number star!". */
export function FinalScreen() {
  return (
    <GameEnd
      world={
        <div className="cn-final">
          <CnWorld scene="final" />
          <div className="cn-final-cast">
            {(["momo", "dot", "pip", "rusty"] as const).map((id, i) => (
              <motion.span
                key={id}
                className={`cn-final-friend cn-final-friend--${id}`}
                animate={{ y: [0, -10, 0], rotate: [0, i % 2 ? 4 : -4, 0] }}
                transition={{ duration: 1.1 + i * 0.15, repeat: Infinity, ease: "easeInOut" }}
              >
                <Character id={id} pose="cheer" />
              </motion.span>
            ))}
          </div>
        </div>
      }
      cheerId="cheer-well-done"
      thenId="count-done"
    />
  );
}
