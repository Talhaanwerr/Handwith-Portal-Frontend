"use client";

import { Thing as CountingThing } from "@shared/art/counting/CountingArt";
import { Diorama, At, Hand, Art } from "@shared/components/icons/IconParts";

/** A number in a coloured circle — the counting games' one control. */
function NumberPip({ n, fill = "#2E7FD6" }: { n: string; fill?: string }) {
  return (
    <svg viewBox="0 0 100 100" className="block h-auto w-full drop-shadow-md">
      <circle cx="50" cy="50" r="46" fill={fill} />
      <circle cx="50" cy="38" r="38" fill="#FFFFFF" opacity="0.18" />
      <text
        x="50"
        y="50"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="58"
        fontWeight="900"
        fontFamily="Nunito, system-ui, sans-serif"
        fill="#FFFFFF"
      >
        {n}
      </text>
    </svg>
  );
}

/**
 * NUMBER SAFARI — the ants' line with one number missing and the answer in a
 * hand: how many, and which one is gone, in one picture.
 */
export function NumberSafariIcon() {
  return (
    <Diorama className="bg-[#B4DC2E]">
      <span className="absolute -top-[18%] -left-[10%] h-[62%] w-[78%] rounded-[50%] bg-[#7FA81C]" />
      <span className="absolute top-[8%] right-[8%] h-[16%] w-[16%] rounded-full bg-[#FFE36A]" />

      <At x={4} y={44} w={22} z={2}>
        <NumberPip n="1" />
      </At>
      <At x={4} y={62} w={26} z={2}>
        <Art>
          <CountingThing theme="ant" index={0} />
        </Art>
      </At>

      <At x={33} y={44} w={22} z={2}>
        <NumberPip n="2" />
      </At>
      <At x={33} y={62} w={26} z={2}>
        <Art>
          <CountingThing theme="ant" index={1} />
        </Art>
      </At>

      {/* the gap — the whole mechanic */}
      <At x={62} y={44} w={22} z={2}>
        <svg viewBox="0 0 100 100" className="block h-auto w-full">
          <circle cx="50" cy="50" r="46" fill="#2B2B2B" />
        </svg>
      </At>
      <At x={62} y={62} w={26} z={2}>
        <Art>
          <CountingThing theme="ant" index={2} />
        </Art>
      </At>

      {/* the answer, on its way */}
      <At x={70} y={12} w={26} z={4}>
        <NumberPip n="3" />
      </At>
      <At x={84} y={26} w={22} z={5}>
        <Hand />
      </At>
    </Diorama>
  );
}
