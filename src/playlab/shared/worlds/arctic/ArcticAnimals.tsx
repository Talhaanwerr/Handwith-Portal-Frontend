"use client";

import { useId } from "react";
import { A } from "@shared/worlds/arctic/palette";

/**
 * THE ARCTIC PENGUIN — soft, rounded and friendly (small eyes, gentle
 * smiles; nothing documentary, nothing sticker-cartoonish). Pose props
 * change the DRAWING, never start an animation — the portal's character
 * convention: stillness by default, and a consumer that wants idle motion
 * wraps the wrapper.
 */

export type PenguinPose = "standing" | "sliding" | "chick";

/** The penguin — upright, sliding on its belly, or a fluffy chick. */
export function Penguin({
  pose = "standing",
  className = "",
}: {
  pose?: PenguinPose;
  className?: string;
}) {
  const uid = useId();
  const gid = `${uid}-peng`;
  const body = pose === "chick" ? A.OWL_MARK : A.PENGUIN_INK;
  const line = pose === "chick" ? A.SNOW_LINE : A.PENGUIN_DEEP;

  if (pose === "sliding") {
    return (
      <svg
        viewBox="0 0 180 90"
        className={`pl-art ${className}`}
        role="img"
        aria-label="A penguin sliding on its belly"
      >
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={A.PENGUIN_INK} />
            <stop offset="1" stopColor={A.PENGUIN_DEEP} />
          </linearGradient>
        </defs>
        <path
          d="M18 62 Q30 30 84 30 Q140 30 158 54 Q166 66 150 70 L34 74 Q18 72 18 62 Z"
          fill={`url(#${gid})`}
          stroke={A.PENGUIN_DEEP}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path d="M44 62 Q90 46 140 60 L138 68 L44 70 Z" fill={A.WHITE} />
        <path
          d="M64 34 Q84 18 104 34 Q86 40 64 34 Z"
          fill={`url(#${gid})`}
          stroke={A.PENGUIN_DEEP}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="150" cy="44" r="4" fill={A.WHITE} />
        <circle cx="151" cy="44" r="2" fill={A.INK} />
        <path
          d="M160 50 L174 54 L160 58 Z"
          fill={A.CARROT}
          stroke={A.FIRE_DEEP}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <ellipse cx="88" cy="80" rx="66" ry="6" fill={A.ICE_CORE} opacity="0.15" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 160"
      className={`pl-art ${className}`}
      role="img"
      aria-label={pose === "chick" ? "A penguin chick" : "A penguin"}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={body} />
          <stop offset="1" stopColor={line} />
        </linearGradient>
      </defs>
      {/* body */}
      <path
        d="M28 108 Q24 44 60 40 Q96 44 92 108 Q90 142 60 144 Q30 142 28 108 Z"
        fill={`url(#${gid})`}
        stroke={line}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* belly */}
      <path d="M42 100 Q40 62 60 60 Q80 62 78 100 Q76 130 60 132 Q44 130 42 100 Z" fill={A.WHITE} />
      {/* flippers */}
      <path
        d="M28 78 Q10 92 16 114 Q30 106 34 88 Z"
        fill={`url(#${gid})`}
        stroke={line}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M92 78 Q110 92 104 114 Q90 106 86 88 Z"
        fill={`url(#${gid})`}
        stroke={line}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* face */}
      <circle cx="50" cy="66" r="4.5" fill={pose === "chick" ? A.INK : A.WHITE} />
      <circle cx="70" cy="66" r="4.5" fill={pose === "chick" ? A.INK : A.WHITE} />
      {pose !== "chick" && (
        <>
          <circle cx="51" cy="67" r="2.2" fill={A.INK} />
          <circle cx="71" cy="67" r="2.2" fill={A.INK} />
        </>
      )}
      <path
        d="M54 76 L60 84 L66 76 Z"
        fill={A.CARROT}
        stroke={A.FIRE_DEEP}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* feet */}
      <path
        d="M44 144 L38 152 L54 152 Z"
        fill={A.CARROT}
        stroke={A.FIRE_DEEP}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M76 144 L66 152 L82 152 Z"
        fill={A.CARROT}
        stroke={A.FIRE_DEEP}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {pose === "chick" && (
        // downy tufts
        <g stroke={A.SNOW_LINE} strokeWidth="2.5" strokeLinecap="round">
          <path d="M52 42 q2 -8 8 -10" fill="none" />
          <path d="M64 42 q0 -8 6 -12" fill="none" />
        </g>
      )}
    </svg>
  );
}
