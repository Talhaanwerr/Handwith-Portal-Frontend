"use client";

import { Picture } from "@shared/art/PictureArt";
import { Diorama, At, Hand, Art } from "@shared/components/icons/IconParts";

/**
 * SORT IT — two labelled boards with the presenter between them and a thing
 * being carried to the big one. The rule is shown, never written.
 */
export function SortItIcon() {
  return (
    <Diorama className="bg-[#B4DDF0]">
      <span className="absolute top-[8%] left-[10%] h-[14%] w-[26%] rounded-full bg-white/70" />
      <span className="absolute top-[14%] right-[12%] h-[10%] w-[20%] rounded-full bg-white/60" />

      {/* BIG */}
      <At x={4} y={30} w={36} z={2}>
        <span className="flex aspect-square items-center justify-center rounded-[20%] border-[6px] border-[#2F7BA6] bg-white p-[12%] shadow-md">
          <Art>
            <Picture id="apple" />
          </Art>
        </span>
      </At>
      {/* SMALL */}
      <At x={60} y={30} w={36} z={2}>
        <span className="flex aspect-square items-center justify-center rounded-[20%] border-[6px] border-[#2F7BA6] bg-white p-[26%] shadow-md">
          <Art>
            <Picture id="apple" />
          </Art>
        </span>
      </At>

      {/* the presenter, between the two — the position IS the idea */}
      <At x={41} y={34} w={18} z={4}>
        <Art>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/games/asset/bigsmall-trimmed.png" alt="" />
        </Art>
      </At>

      {/* one more thing still to be sorted, under a hand */}
      <At x={30} y={72} w={22} z={4}>
        <Art>
          <Picture id="ball" />
        </Art>
      </At>
      <At x={44} y={78} w={22} z={5}>
        <Hand />
      </At>
    </Diorama>
  );
}
