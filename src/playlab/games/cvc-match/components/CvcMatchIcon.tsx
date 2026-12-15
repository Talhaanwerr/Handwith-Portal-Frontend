"use client";

import { Picture } from "@shared/art/PictureArt";
import { Diorama, At, Hand, Art } from "@shared/components/icons/IconParts";

/**
 * WORD SITE — a picture card on the building site with its word being dropped
 * into place: the game is that drag, and nothing else.
 */
export function CvcMatchIcon() {
  return (
    <Diorama className="bg-[#7EC8EE]">
      <span className="absolute inset-x-0 top-0 h-[64%] bg-[linear-gradient(#2F8FD0,#B9E2F4)]" />
      <span className="absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(#B0793F,#8F5F2E)]" />
      {/* the city, three flat towers */}
      <span className="absolute bottom-[38%] left-[6%] h-[26%] w-[14%] bg-[#8FA6B8] opacity-60" />
      <span className="absolute bottom-[38%] left-[22%] h-[36%] w-[12%] bg-[#7F97AB] opacity-60" />
      <span className="absolute bottom-[38%] left-[36%] h-[22%] w-[13%] bg-[#8FA6B8] opacity-60" />

      {/* the card: a picture over its drop zone */}
      <At x={8} y={16} w={44} z={3}>
        <span className="block overflow-hidden rounded-[18%] border-[6px] border-[#8A5A1E] bg-[#FFFAF0] shadow-md">
          <span className="block p-[10%]">
            <Art>
              <Picture id="cat" />
            </Art>
          </span>
          <span className="block h-[22%] border-t-[5px] border-[#D9C49C] bg-[#DDF288]" />
        </span>
      </At>

      {/* the word tile, mid-drag */}
      <At x={54} y={52} w={40} z={4}>
        <span className="font-rounded flex items-center justify-center rounded-[26%] border-[6px] border-[#2B6D9E] bg-[#8FD0F5] py-[10%] text-[clamp(8px,2.6vw,22px)] font-black text-[#1F3550] shadow-md">
          cat
        </span>
      </At>
      <At x={78} y={66} w={22} z={5}>
        <Hand />
      </At>
    </Diorama>
  );
}
