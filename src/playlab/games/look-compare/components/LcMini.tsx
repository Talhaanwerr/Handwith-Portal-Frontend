"use client";

import { cssVars } from "@shared/styles/cssVars";
import { LongThing, Pic } from "@shared/kits/compare/components/CmpArt";
import { IconPic, KidIcon } from "@shared/kits/compare/components/KidIcon";
import type { LcModule } from "@games/look-compare/constants/game";

/** Each lesson in miniature, for its home card and the star card. */
export function LcMini({ id }: { id: LcModule }) {
  if (id === "large")
    return (
      <span className="cmp-mini cmp-mini--floor">
        <span className="cmp-mini-pic" style={cssVars({ "--cmp-s": "1" })}>
          <Pic thing="toys" />
        </span>
        <span className="cmp-mini-pic" style={cssVars({ "--cmp-s": "0.5" })}>
          <Pic thing="toys" />
        </span>
      </span>
    );
  if (id === "same")
    return (
      <span className="cmp-mini cmp-mini--floor">
        <span className="cmp-mini-pic" style={cssVars({ "--cmp-s": "0.8" })}>
          <Pic thing="owl" />
        </span>
        <span className="cmp-mini-pic" style={cssVars({ "--cmp-s": "0.8" })}>
          <Pic thing="owl" />
        </span>
      </span>
    );
  return (
    <span className="cmp-mini cmp-mini--stack">
      <LongThing kind="pencil" len={4} color="#3A8EDB" />
      <LongThing kind="pencil" len={2} color="#E8554E" />
    </span>
  );
}

/* ─── Library cards ───────────────────────────────────────────────────── */

export function LookCompareLargeIcon() {
  return (
    <KidIcon kid="zara" bg="#CFE6FA" floor="#9CC8EE">
      <IconPic thing="toys" x={40} y={36} size={50} />
      <IconPic thing="toys" x={74} y={64} size={22} />
    </KidIcon>
  );
}

export function LookCompareSameIcon() {
  return (
    <KidIcon kid="zara" bg="#D8F0DC" floor="#A9DDB3">
      <IconPic thing="fish" x={44} y={22} size={30} />
      <IconPic thing="fish" x={44} y={58} size={30} />
      <IconPic thing="fish" x={70} y={40} size={26} hue={170} />
    </KidIcon>
  );
}

export function LookCompareLongIcon() {
  return (
    <KidIcon kid="zara" bg="#FDE9C6" floor="#F5CF8C">
      <LongThing kind="pencil" len={4} color="#3A8EDB" box={{ x: 40, y: 34, w: 56, h: 14 }} />
      <LongThing kind="pencil" len={2} color="#E8554E" box={{ x: 40, y: 56, w: 28, h: 14 }} />
    </KidIcon>
  );
}
