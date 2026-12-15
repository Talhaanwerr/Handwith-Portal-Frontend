"use client";

import { QuizPicture } from "@games/word-quiz/components/QuizArt";
import { Diorama, At, Hand, Art } from "@shared/components/icons/IconParts";

/**
 * SNOW WORDS — the bus on the ice with three words beside it, the right one
 * already tapped. The mechanic is the picture.
 */
export function WordQuizIcon() {
  return (
    <Diorama className="bg-[#CBE8F7]">
      <span className="absolute inset-x-0 bottom-0 h-[34%] bg-[#EAF6FD]" />
      <span className="absolute inset-x-[6%] top-[8%] bottom-[8%] rounded-[12%] border-[5px] border-[#2F6F96] bg-white/95" />

      {/* the three answer rows */}
      <At x={11} y={22} w={44} z={2}>
        <span className="block rounded-[22%] border-[4px] border-[#CFDAE4] bg-[#FBFCFE] py-[12%]" />
      </At>
      <At x={11} y={43} w={44} z={2}>
        <span className="font-rounded flex items-center rounded-[22%] border-[4px] border-[#4B8A34] bg-[#A8E08A] px-[8%] py-[6%] text-[clamp(6px,2vw,17px)] font-black text-[#1F3550]">
          bus
        </span>
      </At>
      <At x={11} y={64} w={44} z={2}>
        <span className="block rounded-[22%] border-[4px] border-[#CFDAE4] bg-[#FBFCFE] py-[12%]" />
      </At>

      {/* the picture being read against */}
      <At x={58} y={30} w={34} z={2}>
        <Art>
          <QuizPicture word="bus" />
        </Art>
      </At>

      {/* the segmented progress along the bottom */}
      <At x={11} y={83} w={78} z={3}>
        <span className="flex gap-[3%]">
          <span className="h-[6px] flex-1 rounded-full bg-[#3FAE68]" />
          <span className="h-[6px] flex-1 rounded-full bg-[#3FAE68]" />
          <span className="h-[6px] flex-1 rounded-full bg-[#3FAE68]" />
          <span className="h-[6px] flex-1 rounded-full border border-[#B9CBDB] bg-white" />
          <span className="h-[6px] flex-1 rounded-full border border-[#B9CBDB] bg-white" />
        </span>
      </At>

      <At x={44} y={48} w={20} z={5}>
        <Hand />
      </At>
    </Diorama>
  );
}

/* Math Maze's tile grid, in the icon's 100 x 100 space: three columns and
   three rows of 22-unit tiles on a cream board. */
