"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { GameEnd } from "@shared/components/game/GameEnd";
import { ShapeGlyph } from "@shared/art/shapes/ShapeArt";
import { setOf, type Module } from "@games/shape-match/constants/modules";
import { SCENES } from "@games/shape-match/constants/scenes";
import { ScenePicture } from "@games/shape-match/components/SceneArt";
import { Leo } from "@games/shape-match/components/Leo";

/**
 * THE END OF A MODULE. The meadow goes away and the screen turns purple, the
 * one moment that looks like nothing else in the game: the picture the child
 * just made flies up in its white frame and Leo throws his arms up, while the
 * report comes up on top (GameEnd). Leo says what they made ("You made the
 * park!") and then "Hooray!".
 */
export function ModuleDone({ outing }: { outing: Module }) {
  const scene = SCENES[outing.scene];
  /** WHAT RAINS DOWN IS WHAT THE CHILD JUST MADE: the module's own six shapes
   *  fall among the confetti, so the party is about this picture. */
  const shapes = useMemo(
    () =>
      [...setOf(outing, 0).parts, ...setOf(outing, 1).parts].map((piece, i) => (
        <span key={i} className="ng-cast">
          <ShapeGlyph piece={piece} />
        </span>
      )),
    [outing]
  );

  return (
    <GameEnd
      world={
        <div className="sm-reward">
          <motion.div
            className="sm-reward-frame"
            initial={{ scale: 0.4, rotate: -6, opacity: 0 }}
            animate={{ scale: 1, rotate: -1.2, opacity: 1 }}
            transition={{ type: "spring", stiffness: 180, damping: 13, delay: 0.2 }}
          >
            <ScenePicture scene={scene} />
            {/* a light sweeping across what they made */}
            <span className="sm-shine" />
          </motion.div>
          <Leo mood="cheer" />
        </div>
      }
      cheerId={"leo-made-" + outing.scene}
      thenId="leo-hooray"
      cast={shapes}
    />
  );
}
