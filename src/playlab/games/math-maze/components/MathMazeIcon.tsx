"use client";

import { Picture } from "@shared/art/PictureArt";
import { Diorama, At, Hand, Art } from "@shared/components/icons/IconParts";

const MZ_COL = [15, 39, 63] as const;

const MZ_ROW = [17, 41, 65] as const;

const MZ_TILE = 22;

function MazeIconTile({
  c,
  r,
  fill,
  stroke,
  dashed = false,
}: {
  c: 0 | 1 | 2;
  r: 0 | 1 | 2;
  fill: string;
  stroke: string;
  dashed?: boolean;
}) {
  return (
    <rect
      x={MZ_COL[c]}
      y={MZ_ROW[r]}
      width={MZ_TILE}
      height={MZ_TILE}
      rx="5"
      fill={fill}
      stroke={stroke}
      strokeWidth="1.6"
      strokeDasharray={dashed ? "2.6 2" : undefined}
    />
  );
}

function MazeIconNumber({
  c,
  r,
  n,
  faded = false,
}: {
  c: 0 | 1 | 2;
  r: 0 | 1 | 2;
  n: string;
  faded?: boolean;
}) {
  return (
    <text
      x={MZ_COL[c] + MZ_TILE / 2}
      y={MZ_ROW[r] + MZ_TILE / 2}
      textAnchor="middle"
      dominantBaseline="central"
      fontSize="15"
      fontWeight="900"
      fontFamily="Nunito, system-ui, sans-serif"
      fill="#F07A1E"
      opacity={faded ? 0.45 : 1}
    >
      {n}
    </text>
  );
}

/**
 * MATH MAZE — the maze itself on the building site's sky: start flag, 1 and
 * 2 lit on the trail, a wrong 2 crossed out in red, the hand on the 3 that
 * comes next, and the trophy waiting in the corner. Tiles in the game's own
 * colours.
 */
export function MathMazeIcon() {
  return (
    <Diorama className="bg-[#7EC8EE]">
      <span className="absolute inset-x-0 top-0 h-[64%] bg-[linear-gradient(#2F8FD0,#B9E2F4)]" />
      <span className="absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(#B0793F,#8F5F2E)]" />

      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" style={{ zIndex: 2 }}>
        {/* the board and its shadow */}
        <rect x="11" y="15.5" width="78" height="78" rx="10" fill="rgba(60,30,120,0.28)" />
        <rect
          x="11"
          y="13"
          width="78"
          height="78"
          rx="10"
          fill="#FFF8EC"
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />

        {/* the start */}
        <MazeIconTile c={0} r={0} fill="#ECE6F4" stroke="#ECE6F4" />

        {/* 1 and 2 on the trail: pale green, a dashed ring */}
        <MazeIconTile c={1} r={0} fill="#E6F8D8" stroke="#7CC95A" />
        <circle
          cx="50"
          cy="28"
          r="8"
          fill="none"
          stroke="#43A92F"
          strokeWidth="1.3"
          strokeDasharray="2 1.8"
        />
        <MazeIconNumber c={1} r={0} n="1" />
        <MazeIconTile c={1} r={1} fill="#E6F8D8" stroke="#7CC95A" />
        <circle
          cx="50"
          cy="52"
          r="8"
          fill="none"
          stroke="#43A92F"
          strokeWidth="1.3"
          strokeDasharray="2 1.8"
        />
        <MazeIconNumber c={1} r={1} n="2" />

        {/* the rest of the maze */}
        <MazeIconTile c={2} r={0} fill="#FFFFFF" stroke="#F1DCC0" />
        <MazeIconNumber c={2} r={0} n="5" />
        <MazeIconTile c={0} r={1} fill="#FFFFFF" stroke="#F1DCC0" />
        <MazeIconNumber c={0} r={1} n="4" />
        <MazeIconTile c={2} r={1} fill="#FFFFFF" stroke="#F1DCC0" />
        <MazeIconNumber c={2} r={1} n="6" />

        {/* the next number, warm — on the bottom row, so the hand's body
            falls off the board and the trophy stays in view */}
        <MazeIconTile c={1} r={2} fill="#FFF7E0" stroke="#F0B43C" />
        <MazeIconNumber c={1} r={2} n="3" />

        {/* a wrong 2, already tried: faded, a red cross on it */}
        <MazeIconTile c={0} r={2} fill="#FDECEB" stroke="#F2B8B4" />
        <MazeIconNumber c={0} r={2} n="2" faded />
        <path
          d="M20 70 L32 82 M32 70 L20 82"
          stroke="#E0413F"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* the prize corner */}
        <MazeIconTile c={2} r={2} fill="#FFE9A6" stroke="#F0B43C" dashed />
      </svg>

      <At x={18} y={20} w={16} z={3}>
        <Art>
          <Picture id="flag" />
        </Art>
      </At>
      <At x={66} y={68} w={16} z={3}>
        <Art>
          <Picture id="trophy" />
        </Art>
      </At>

      <At x={44} y={78} w={20} z={5}>
        <Hand />
      </At>
    </Diorama>
  );
}
