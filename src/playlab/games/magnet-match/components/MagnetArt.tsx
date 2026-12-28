"use client";

import { MAGNET_COLORS, caseLetter } from "@games/magnet-match/constants/letters";
import { useMagnetStore } from "@games/magnet-match/store/magnetStore";
import { cssVars } from "@shared/styles/cssVars";

/**
 * Magnet Match characters — hand-drawn SVG in the platform's pastel style,
 * matched to the provided references: a cute round-faced boy chef with a
 * tall white hat and double-breasted coat, a big friendly steel soup pot,
 * and a small owl mascot for the progress bar. Front-facing, preschool
 * proportions, nothing realistic.
 */

/**
 * The chef — the game's mascot, a clay figure to match the landing cast
 * (public/games/asset/cast). `happy` swaps to the celebrating pose. The
 * picture keeps the old drawing's 200×240 box, standing on its bottom edge,
 * so every screen that sizes the chef by width still lays out the same.
 */
export function ChefArt({ happy = false }: { happy?: boolean }) {
  return (
    <span className="mm-chef-art" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- a fixed local cut-out */}
      <img
        src={happy ? "/games/asset/cast/chef-happy.webp" : "/games/asset/cast/chef.webp"}
        alt=""
        draggable={false}
      />
    </span>
  );
}

/** Big friendly steel soup pot; children render inside via the slot layer. */
export function SoupPot() {
  return (
    <svg
      viewBox="0 0 260 240"
      className="h-full w-full"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* handles */}
      <path d="M8 66 Q-4 78 8 92 L26 86 L26 72 Z" fill="#8C99A6" />
      <path d="M252 66 Q264 78 252 92 L234 86 L234 72 Z" fill="#8C99A6" />
      {/* body */}
      <path d="M22 52 L28 214 Q30 232 130 232 Q230 232 232 214 L238 52 Z" fill="#C3CDD6" />
      <path d="M22 52 L28 214 Q29 226 74 230 L66 52 Z" fill="#D5DEE6" />
      <path d="M238 52 L232 214 Q231 224 196 229 L204 52 Z" fill="#AAB6C1" />
      {/* rim */}
      <ellipse cx="130" cy="52" rx="108" ry="22" fill="#8C99A6" />
      {/* soup surface */}
      <ellipse cx="130" cy="52" rx="94" ry="16" fill="#F2B84D" />
      <ellipse cx="102" cy="48" rx="16" ry="4.5" fill="#F8CE7E" />
      <ellipse cx="160" cy="55" rx="11" ry="3.5" fill="#F8CE7E" />
    </svg>
  );
}

/** Small owl mascot — perches by the progress bar, hops when it advances. */
export function OwlArt() {
  return (
    <svg viewBox="0 0 60 60" className="h-full w-full" aria-hidden="true">
      <ellipse cx="30" cy="34" rx="22" ry="23" fill="#E8B33D" />
      <path d="M12 18 Q8 8 18 12 Z" fill="#C08A2D" />
      <path d="M48 18 Q52 8 42 12 Z" fill="#C08A2D" />
      <ellipse cx="30" cy="42" rx="13" ry="12" fill="#F8E3B0" />
      <circle cx="22" cy="28" r="8.5" fill="white" />
      <circle cx="38" cy="28" r="8.5" fill="white" />
      <circle cx="23" cy="29" r="4" fill="#2B2B3A" />
      <circle cx="37" cy="29" r="4" fill="#2B2B3A" />
      <circle cx="24.5" cy="27.5" r="1.4" fill="white" />
      <circle cx="38.5" cy="27.5" r="1.4" fill="white" />
      <path d="M27 36 L30 41 L33 36 Z" fill="#E8863D" />
    </svg>
  );
}

/** Jigsaw path shared by pieces and their holes: knob on top, notch in the
 *  bottom — stacked slots read as an interlocking puzzle column, and a
 *  colored piece visibly COMPLETES its gray cutout because the silhouettes
 *  are identical. viewBox includes the knob overhang. */
const PIECE_PATH =
  "M14 2 H36 C36 2 38 -11 50 -11 C62 -11 64 2 64 2 H86 Q98 2 98 14 V86 Q98 98 86 98 " +
  "H64 C64 98 62 87 50 87 C38 87 36 98 36 98 H14 Q2 98 2 86 V14 Q2 2 14 2 Z";

/** A puzzle-piece letter — colored (raised, glossy) or gray (recessed hole). */
export function PuzzleMagnet({
  letter,
  colorIndex,
  gray = false,
  size,
}: {
  letter: string;
  colorIndex: number;
  gray?: boolean;
  size: string;
}) {
  const c = MAGNET_COLORS[colorIndex % MAGNET_COLORS.length];
  const shown = caseLetter(
    letter,
    useMagnetStore((s) => s.letterCase)
  );
  return (
    // `size` is already a complete CSS length (a var()/calc() tied to
    // --mm-pot), so it is passed through verbatim — appending "px" here
    // produced "calc(...)px", which browsers drop outright, leaving every
    // magnet with no width at all.
    <span className="pl-box block" style={cssVars({ "--pl-size": size })} aria-hidden="true">
      <svg viewBox="0 -13 100 113" className={`h-full w-full ${gray ? "" : "mm-piece-shadow"}`}>
        {gray ? (
          <>
            {/* recessed hole: dark fill, dashed edge, soft inner shadow lip */}
            <path d={PIECE_PATH} fill="rgba(90,90,104,0.18)" />
            <path
              d={PIECE_PATH}
              fill="none"
              stroke="rgba(120,120,132,0.6)"
              strokeWidth="3"
              strokeDasharray="7 6"
            />
            <path
              d="M14 2 H36 C36 2 38 -11 50 -11 C62 -11 64 2 64 2 H86 Q98 2 98 14"
              fill="none"
              stroke="rgba(60,60,72,0.25)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <text
              x="50"
              y="50"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="48"
              fontWeight="900"
              fill="#8A8A96"
              fontFamily="Nunito, sans-serif"
            >
              {shown}
            </text>
          </>
        ) : (
          <>
            <path
              d={PIECE_PATH}
              fill={c.fill}
              stroke={c.edge}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* glossy top highlight */}
            <path d="M14 6 Q50 -2 86 6 Q86 16 50 13 Q14 16 14 6 Z" fill="rgba(255,255,255,0.35)" />
            {/* letter with a soft press shadow (SVG has no text-shadow) */}
            <text
              x="51.5"
              y="52"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="48"
              fontWeight="900"
              fill="rgba(0,0,0,0.22)"
              fontFamily="Nunito, sans-serif"
            >
              {shown}
            </text>
            <text
              x="50"
              y="50"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="48"
              fontWeight="900"
              fill="white"
              fontFamily="Nunito, sans-serif"
            >
              {shown}
            </text>
          </>
        )}
      </svg>
    </span>
  );
}
