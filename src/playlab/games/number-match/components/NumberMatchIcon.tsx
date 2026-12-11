"use client";

import { ThingArt } from "@shared/art/numbers/MatchArt";
import { cssVars } from "@shared/styles/cssVars";
import { Diorama, At, Hand } from "@shared/components/icons/IconParts";

/**
 * NUMBER MATCH — two cards of things with their numbers under them, the
 * third number still waiting in the tray and a hand reaching for it. The
 * whole game in one picture: count the card, put the number below it.
 */
export function NumberMatchIcon() {
  return (
    <Diorama className="nmicon-room">
      <At x={6} y={10} w={40} z={2}>
        <span className="nmicon-card" style={cssVars({ "--pl-color": "#BFE3F7" })}>
          <span className="nmicon-thing nmicon-thing--a">
            <ThingArt thing="cupcake" />
          </span>
          <span className="nmicon-thing nmicon-thing--b">
            <ThingArt thing="cupcake" />
          </span>
        </span>
      </At>
      <At x={54} y={10} w={40} z={2}>
        <span className="nmicon-card" style={cssVars({ "--pl-color": "#FFD9E4" })}>
          <span className="nmicon-thing nmicon-thing--c">
            <ThingArt thing="cupcake" />
          </span>
        </span>
      </At>

      {/* the numbers, one placed and one still being reached for */}
      <At x={14} y={58} w={24} z={3}>
        <span className="nmicon-chip font-rounded font-black">2</span>
      </At>
      <At x={62} y={58} w={24} z={3}>
        <span className="nmicon-chip font-rounded font-black">1</span>
      </At>
      <At x={72} y={68} w={22} z={4}>
        <Hand />
      </At>
    </Diorama>
  );
}
