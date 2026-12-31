"use client";

import { Picture } from "@shared/art/PictureArt";
import { Plate } from "@shared/art/counting/CountingArt";
import { Diorama, At, Hand, DottedRoute, Art } from "@shared/components/icons/IconParts";

/** The game's own green apple photo. */
function GreenApple() {
  return (
    <Art>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/games/photos/apple-green.webp" alt="" />
    </Art>
  );
}

/**
 * SORTING FOOD — the first table in the kitchen: the chef, a red apple on
 * one plate, a green apple's shadow on the other, and the green apple on its
 * way there in the hand. The rule is shown, never written.
 */
export function FoodSortIcon() {
  return (
    <Diorama>
      {/* the kitchen: the warm wall, a tiled splashback, the counter's lip,
          the counter */}
      <span className="absolute inset-0" style={{ background: "#FBE7A2" }} />
      <span
        className="absolute inset-x-0"
        style={{
          top: "50%",
          height: "22%",
          background: "repeating-linear-gradient(90deg, #FFF6D8 0 11%, #EBD9A0 11% 12%)",
        }}
      />
      <span
        className="absolute inset-x-0 bottom-0"
        style={{ height: "30%", background: "linear-gradient(#C98A4E, #A86B35)" }}
      />
      <span
        className="absolute inset-x-0"
        style={{ bottom: "28%", height: "4%", background: "#E0A56A" }}
      />

      {/* the chef, behind the counter */}
      <At x={-6} y={22} w={46} z={2}>
        <Art>
          <Picture id="chef" />
        </Art>
      </At>

      {/* the red plate: done */}
      <At x={34} y={62} w={32} z={3}>
        <Art>
          <Plate />
        </Art>
      </At>
      <At x={39} y={44} w={22} z={4}>
        <Art>
          <Picture id="apple" />
        </Art>
      </At>

      {/* the green plate: one shadow still to fill */}
      <At x={66} y={62} w={32} z={3}>
        <Art>
          <Plate />
        </Art>
      </At>
      <At x={71} y={44} w={22} z={4}>
        <span className="block" style={{ filter: "brightness(0)", opacity: 0.75 }}>
          <GreenApple />
        </span>
      </At>

      {/* the green apple, on its way */}
      <At x={46} y={6} w={24} z={5}>
        <GreenApple />
      </At>
      <DottedRoute d="M71 20 Q82 23 83 37" color="#E0457B" head={[83, 39, 175]} />
      <At x={51} y={19} w={20} z={6}>
        <Hand />
      </At>
    </Diorama>
  );
}
