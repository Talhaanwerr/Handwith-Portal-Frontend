"use client";

import { memo, useId } from "react";
import { C } from "@shared/worlds/construction/palette";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";

/**
 * THE GARAGE — the painted workshop from the toddler series' scenes (open
 * roller door, tool walls, tyres, a cone), so the only motion on screen is
 * the car the child is building.
 */
export const GarageWorld = memo(function GarageWorld() {
  return <TotWorld scene="garage" />;
});

/**
 * The car lift the car is built on — a low scissor lift: a steel platform
 * with a hazard-striped edge on yellow scissor legs, and a ramp down at the
 * front so the finished car can drive off it. The platform's top is the
 * line the car's wheels stand on (y = 0 of the viewBox, 240 wide like the
 * car). Machine yellow, because a lift is a machine.
 */
export const CarLift = memo(function CarLift() {
  const hazard = `${useId().replace(/:/g, "")}-hazard`;
  const legs = [36, 120];
  return (
    <svg viewBox="0 -2 240 34" className="bcg-lift-svg" aria-hidden="true">
      <defs>
        <pattern
          id={hazard}
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="6" height="12" fill={C.YELLOW} />
          <rect x="6" width="6" height="12" fill={C.HAZARD_INK} />
        </pattern>
      </defs>
      {/* the scissor legs */}
      {legs.map((x) => (
        <g key={x} stroke={C.YELLOW_LINE} strokeWidth="2.5" strokeLinecap="round">
          <path d={`M${x} 10 L${x + 64} 28`} stroke={C.YELLOW_DEEP} strokeWidth="5" />
          <path d={`M${x} 28 L${x + 64} 10`} stroke={C.YELLOW} strokeWidth="5" />
          <circle
            cx={x + 32}
            cy="19"
            r="3.4"
            fill={C.STEEL_DEEP}
            stroke={C.STEEL_LINE}
            strokeWidth="1.5"
          />
        </g>
      ))}
      {/* the base on the ground */}
      <rect
        x="24"
        y="27"
        width="184"
        height="5"
        rx="2"
        fill={C.STEEL_DEEP}
        stroke={C.STEEL_LINE}
        strokeWidth="1.5"
      />
      {/* the ramp down from the front of the platform */}
      <path
        d="M200 1 L238 31 L200 31 Z"
        fill={C.STEEL}
        stroke={C.STEEL_LINE}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* the platform: steel top, hazard edge */}
      <rect
        x="10"
        y="0"
        width="194"
        height="6"
        rx="2.5"
        fill={C.CONCRETE}
        stroke={C.STEEL_LINE}
        strokeWidth="2"
      />
      <rect
        x="10"
        y="5"
        width="194"
        height="6"
        rx="2"
        fill={`url(#${hazard})`}
        stroke={C.STEEL_LINE}
        strokeWidth="2"
      />
    </svg>
  );
});
