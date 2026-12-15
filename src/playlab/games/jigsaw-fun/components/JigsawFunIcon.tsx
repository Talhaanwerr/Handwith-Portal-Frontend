"use client";

import {
  piecePath as jigsawPath,
  seedOf as jigsawSeed,
} from "@shared/kits/puzzles/constants/jigsaw";
import { JigsawScene } from "@games/jigsaw-fun/components/JigsawArt";
import { Diorama, At, Hand } from "@shared/components/icons/IconParts";

/**
 * JIGSAW FUN — the lion jigsaw on its wooden board, three pieces in and the
 * last one lifted beside it, cut by the game's own cutter and drawn with the
 * game's own picture. Sized inline: the Library page does not load
 * playlab.css. Ids are prefixed so icons can share a page.
 */
export function JigsawFunIcon() {
  const seed = jigsawSeed("lion", 0);
  const cut = (i: number) => jigsawPath(seed, 2, 2, i % 2, Math.floor(i / 2));
  return (
    <Diorama>
      <span
        className="absolute inset-0 block"
        style={{ background: "linear-gradient(#FFF6E8, #FFE2C2)" }}
      />
      <svg viewBox="-34 -34 300 300" className="absolute inset-0 block h-full w-full">
        <defs>
          {[0, 1, 2, 3].map((i) => (
            <clipPath key={i} id={`jf-ic-${i}`}>
              <path d={cut(i)} />
            </clipPath>
          ))}
        </defs>
        <rect x={-18} y={-18} width={236} height={236} rx={16} fill="#C98B4E" />
        <rect x={-6} y={-6} width={212} height={212} rx={8} fill="#F6EEDC" />
        {[0, 1, 2].map((i) => (
          <g key={i} clipPath={`url(#jf-ic-${i})`}>
            <JigsawScene module="lion" w={200} h={200} />
          </g>
        ))}
        <path d={cut(3)} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="10 7" />
        <g transform="translate(58 44) rotate(10 150 150)">
          <g clipPath="url(#jf-ic-3)">
            <JigsawScene module="lion" w={200} h={200} />
          </g>
          <path d={cut(3)} fill="none" stroke="#FFFFFF" strokeWidth={4} />
        </g>
      </svg>
      <At x={66} y={68} w={24} z={5}>
        <Hand />
      </At>
    </Diorama>
  );
}
