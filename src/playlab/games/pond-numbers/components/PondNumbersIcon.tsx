"use client";

import { Diorama, At, Hand } from "@shared/components/icons/IconParts";

/**
 * POND NUMBERS —the game's pond: the Quick Look card of dots on its post, and
 * a frog hopping onto the log where two more sit (One More). The frogs are the
 * Twemoji frog the game plays with. One SVG, colours inline — the Library page
 * does not load playlab.css. Ids are prefixed so icons can share a page.
 */
export function PondNumbersIcon() {
  const frog = "/games/blend-read/icons/frog.svg";
  return (
    <Diorama>
      <svg viewBox="0 0 100 100" className="absolute inset-0 block h-full w-full">
        <defs>
          <linearGradient id="pn-ic-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8FD3FF" />
            <stop offset="1" stopColor="#E3F6FF" />
          </linearGradient>
          <linearGradient id="pn-ic-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6CC6EF" />
            <stop offset="1" stopColor="#3FA6DC" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" fill="url(#pn-ic-sky)" />
        <circle cx="82" cy="16" r="8" fill="#FFD93D" />
        <ellipse cx="30" cy="52" rx="44" ry="16" fill="#9ED98B" />
        <rect y="50" width="100" height="50" fill="#6CC05F" />
        <ellipse cx="54" cy="76" rx="54" ry="20" fill="url(#pn-ic-water)" />

        {/* the Quick Look card on its post */}
        <rect x="16" y="46" width="4" height="22" fill="#A8703A" />
        <rect
          x="4"
          y="18"
          width="28"
          height="28"
          rx="4"
          fill="#FFFFFF"
          stroke="#FFD466"
          strokeWidth="2.4"
        />
        <g fill="#E5484D">
          <circle cx="11" cy="25" r="3.2" />
          <circle cx="25" cy="25" r="3.2" />
          <circle cx="18" cy="32" r="3.2" />
          <circle cx="11" cy="39" r="3.2" />
          <circle cx="25" cy="39" r="3.2" />
        </g>

        {/* the log, two frogs on it, and one more hopping on */}
        <rect x="38" y="68" width="42" height="8" rx="4" fill="#9A6130" />
        <ellipse cx="79" cy="72" rx="3" ry="4" fill="#E7B77E" />
        <image href={frog} x="40" y="54" width="16" height="16" />
        <image href={frog} x="57" y="54" width="16" height="16" />
        <path
          d="M89 66 Q84 44 74 52"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeDasharray="2.4 2"
          fill="none"
        />
        <image href={frog} x="70" y="36" width="16" height="16" />
        <ellipse cx="91" cy="82" rx="9" ry="4" fill="#5DBB63" />
      </svg>
      <At x={64} y={70} w={22} z={5}>
        <Hand />
      </At>
    </Diorama>
  );
}
