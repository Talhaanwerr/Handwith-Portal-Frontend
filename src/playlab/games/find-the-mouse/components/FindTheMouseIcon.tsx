"use client";

import { Diorama, At, Hand } from "@shared/components/icons/IconParts";

/**
 * WHERE IS THE MOUSE? — the game's kitchen: a tiled wall, the counter, the
 * big block of cheese with its mouse-holes, the game's own mouse (the Twemoji
 * face it plays with) poking its head out of one hole, and a hand about to
 * tap it. One SVG, colours inline — the Library page does not load
 * playlab.css. Ids are prefixed so several icons can share a page.
 */
export function FindTheMouseIcon() {
  return (
    <Diorama>
      <svg viewBox="0 0 100 100" className="absolute inset-0 block h-full w-full">
        <defs>
          <pattern id="ftm-ic-tiles" width="12.5" height="12.5" patternUnits="userSpaceOnUse">
            <rect width="12.5" height="12.5" fill="#CDEEED" />
            <path d="M0 0.5 H12.5 M0.5 0 V12.5" stroke="#FFFFFF" strokeWidth="1" opacity="0.8" />
          </pattern>
          <linearGradient id="ftm-ic-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFD957" />
            <stop offset="1" stopColor="#F6AC22" />
          </linearGradient>
          <radialGradient id="ftm-ic-hole" cx="0.5" cy="0.64" r="0.6">
            <stop offset="0" stopColor="#2A1402" />
            <stop offset="0.55" stopColor="#4A2506" />
            <stop offset="1" stopColor="#8A4B10" />
          </radialGradient>
          <clipPath id="ftm-ic-peek">
            <circle cx="61" cy="59" r="10.4" />
          </clipPath>
        </defs>

        <rect width="100" height="100" fill="url(#ftm-ic-tiles)" />
        <rect y="80" width="100" height="20" fill="#B57A42" />
        <rect y="80" width="100" height="4" fill="#E3B178" />

        {/* the cheese block: top, side, front */}
        <ellipse cx="50" cy="86" rx="40" ry="3" fill="#5A320A" opacity="0.25" />
        <polygon points="10,38 18,27 92,27 84,38" fill="#FFE78F" />
        <polygon points="84,38 92,27 92,75 84,86" fill="#E4960F" />
        <rect x="10" y="38" width="74" height="48" fill="url(#ftm-ic-front)" />
        <path
          d="M10 38 L18 27 L92 27 L92 75 L84 86 L10 86 Z M10 38 H84 V86 M84 38 L92 27"
          fill="none"
          stroke="#C77D0A"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <g fill="#DB9316">
          <circle cx="46" cy="45" r="2.2" />
          <circle cx="78" cy="77" r="2" />
          <circle cx="15" cy="78" r="1.7" />
          <circle cx="44" cy="78" r="2.6" />
          <ellipse cx="38" cy="32" rx="3" ry="1.4" fill="#EBA521" />
          <ellipse cx="70" cy="31" rx="2.4" ry="1.2" fill="#EBA521" />
        </g>

        {/* an empty mouse-hole, and the one with a mouse in it */}
        <circle cx="29" cy="60" r="11" fill="url(#ftm-ic-hole)" />
        <path d="M18.4 62.6 A11 11 0 0 0 39.6 62.6" stroke="#FFF2C4" strokeWidth="1" fill="none" />
        <circle cx="61" cy="59" r="11" fill="url(#ftm-ic-hole)" />
        <image
          href="/games/blend-read/icons/mouse.svg"
          x="51.5"
          y="50"
          width="19"
          height="19"
          clipPath="url(#ftm-ic-peek)"
        />
        <path d="M50.4 61.6 A11 11 0 0 0 71.6 61.6" stroke="#FFF2C4" strokeWidth="1" fill="none" />
      </svg>

      <At x={64} y={64} w={24} z={5}>
        <Hand />
      </At>
    </Diorama>
  );
}
