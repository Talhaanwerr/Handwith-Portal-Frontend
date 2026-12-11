"use client";

import { ShapeGlyph, ShapeHole } from "@shared/art/shapes/ShapeArt";
import { LeoFigure } from "@games/shape-match/components/Leo";
import { Diorama, At, Hand } from "@shared/components/icons/IconParts";

/**
 * SHAPES & PICTURES — Leo watching his board: a yellow circle and a green
 * square already in their holes, a blue triangle still waiting, and the
 * missing piece under a hand on the grass. The mechanic in one picture.
 */
export function ShapeMatchIcon() {
  return (
    <Diorama className="smicon-sky">
      <span className="smicon-ground" />

      <At x={15} y={6} w={70} z={2}>
        <span className="smicon-banner" />
      </At>

      <At x={27} y={25} w={70} z={3}>
        <span className="smicon-panel">
          <span className="smicon-slot">
            <ShapeGlyph piece={{ shape: "circle", hue: "sun" }} />
          </span>
          <span className="smicon-slot">
            <ShapeHole piece={{ shape: "triangle", hue: "sky" }} />
          </span>
          <span className="smicon-slot">
            <ShapeGlyph piece={{ shape: "square", hue: "leaf" }} />
          </span>
        </span>
      </At>

      <At x={0} y={33} w={32} z={4}>
        <span className="smicon-leo">
          <LeoFigure mood="watch" still />
        </span>
      </At>

      <At x={50} y={63} w={20} z={4}>
        <span className="smicon-piece">
          <ShapeGlyph piece={{ shape: "triangle", hue: "sky" }} />
        </span>
      </At>

      <At x={60} y={70} w={22} z={5}>
        <Hand />
      </At>
    </Diorama>
  );
}
