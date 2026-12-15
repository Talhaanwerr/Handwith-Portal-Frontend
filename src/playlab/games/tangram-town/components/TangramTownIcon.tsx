"use client";

import {
  FIGURES,
  PIECE_COLORS,
  figureBox,
  pointsAttr,
} from "@games/tangram-town/constants/tangram";
import { Diorama, At, Hand } from "@shared/components/icons/IconParts";

/**
 * TANGRAM TOWN — the tangram cat built from the seven real pieces (the game's
 * own figure data, not a redrawing) on its squared drawing paper, a hand
 * reaching in. Sized inline: the Library page does not load playlab.css.
 */
export function TangramTownIcon() {
  const cat = FIGURES.find((f) => f.id === "cat") ?? FIGURES[0];
  const b = figureBox(cat, 0.5);
  return (
    <Diorama>
      <span
        className="absolute inset-0 block"
        style={{
          background:
            "linear-gradient(rgba(46,94,158,0.08) 1px, transparent 1px) 0 0 / 12% 12%, linear-gradient(90deg, rgba(46,94,158,0.08) 1px, transparent 1px) 0 0 / 12% 12%, linear-gradient(#F6F8FF, #E3E8FB)",
        }}
      />
      <svg
        viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`}
        className="absolute block"
        style={{ left: "8%", top: "8%", width: "84%", height: "84%" }}
      >
        {cat.slots.map((s, i) => (
          <polygon
            key={i}
            points={pointsAttr(s.pts)}
            fill={PIECE_COLORS[i]}
            stroke="#FFFFFF"
            strokeWidth={0.14}
            strokeLinejoin="round"
          />
        ))}
      </svg>
      <At x={64} y={66} w={24} z={5}>
        <Hand />
      </At>
    </Diorama>
  );
}
