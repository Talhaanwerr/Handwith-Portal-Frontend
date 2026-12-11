"use client";

import { ShapeGlyph } from "@shared/art/shapes/ShapeArt";
import { BerryArt } from "@games/color-shape-friends/components/Friends";
import { Diorama, At, Hand } from "@shared/components/icons/IconParts";

/**
 * COLOR & SHAPE FRIENDS — Berry, the original red furry character, beside the
 * three big shapes he names (purple triangle, blue circle, orange square),
 * with a hand about to tap one. Shapes reuse Leo's Puzzles' ShapeGlyph.
 */
export function ColorShapeFriendsIcon() {
  return (
    <Diorama className="bg-[linear-gradient(#E7F6D8,#CFEFE6)]">
      <At x={-2} y={26} w={46} z={2}>
        <span className="[&>svg]:block [&>svg]:h-auto [&>svg]:w-full">
          <BerryArt still />
        </span>
      </At>
      <At x={44} y={10} w={26} z={2} r={-6}>
        <ShapeGlyph piece={{ shape: "triangle", hue: "grape" }} />
      </At>
      <At x={72} y={16} w={26} z={2}>
        <ShapeGlyph piece={{ shape: "circle", hue: "sky" }} />
      </At>
      <At x={56} y={52} w={28} z={2} r={6}>
        <ShapeGlyph piece={{ shape: "square", hue: "mango" }} />
      </At>
      <At x={70} y={64} w={20} z={4}>
        <Hand />
      </At>
    </Diorama>
  );
}
