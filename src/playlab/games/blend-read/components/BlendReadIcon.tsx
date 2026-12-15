"use client";

import { Picture } from "@shared/art/PictureArt";
import { Diorama, At, Hand, LetterTile, Art } from "@shared/components/icons/IconParts";

/**
 * BLEND & SEEK — three letters sounded out into a word, and the picture they
 * name: the blend, then the match.
 */
export function BlendReadIcon() {
  return (
    <Diorama className="bg-[#DCEEFF]">
      <span className="absolute inset-x-0 bottom-0 h-[34%] bg-[#BFDCF5]" />
      <span className="absolute top-[6%] left-[8%] h-[12%] w-[22%] rounded-full bg-white/70" />

      <At x={28} y={8} w={44} z={2}>
        <Art>
          <Picture id="cat" />
        </Art>
      </At>

      <At x={6} y={56} w={26} z={3}>
        <LetterTile ch="c" border="#5FA8D6" />
      </At>
      <At x={37} y={56} w={26} z={3}>
        <LetterTile ch="a" border="#5FA8D6" />
      </At>
      <At x={68} y={56} w={26} z={3}>
        <LetterTile ch="t" border="#5FA8D6" />
      </At>

      <At x={56} y={70} w={22} z={5}>
        <Hand />
      </At>
    </Diorama>
  );
}
