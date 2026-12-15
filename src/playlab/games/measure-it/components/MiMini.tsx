"use client";

import {
  Cubes,
  LongThing,
  Pic,
  SCALE,
  ScaleArt,
  ScaleTool,
  Thermometer,
  Tower,
} from "@shared/kits/compare/components/CmpArt";
import { IconPic, KidIcon } from "@shared/kits/compare/components/KidIcon";
import type { MiModule } from "@games/measure-it/constants/game";

/** Each lesson in miniature, for its home card and the star card. */
export function MiMini({ id }: { id: MiModule }) {
  if (id === "tall")
    return (
      <span className="cmp-mini cmp-mini--floor msr-mini--tall">
        <Tower n={4} color="#3A8EDB" edge="#1F5C9C" />
        <Tower n={2} color="#F0A223" edge="#BE7A0C" />
      </span>
    );
  if (id === "heavy")
    return (
      <span className="cmp-mini cmp-mini--scale">
        <span className="cmp-scale-board is-tilt-left">
          <ScaleArt tilt={-1} />
          {["elephant", "mouse"].map((t) => (
            <span key={t} className="cmp-slot cmp-slot--scale is-still">
              <span className="cmp-thing">
                <span className="cmp-bare cmp-bare--scale">
                  <Pic thing={t} />
                </span>
              </span>
            </span>
          ))}
        </span>
      </span>
    );
  if (id === "blocks")
    return (
      <span className="cmp-mini cmp-mini--stack msr-mini--blocks">
        <span className="cmp-measure">
          <LongThing kind="pencil" len={3} color="#3A8EDB" />
          <Cubes n={3} lit={3} />
        </span>
      </span>
    );
  return (
    <span className="cmp-mini cmp-mini--floor msr-mini--tools">
      <span className="cmp-mini-pic">
        <Pic thing="ruler" />
      </span>
      <span className="cmp-mini-pic">
        <Thermometer />
      </span>
    </span>
  );
}

/* ─── Library cards ───────────────────────────────────────────────────── */

export function MeasureItTallIcon() {
  return (
    <KidIcon kid="ayaan" bg="#FDE3CF" floor="#F4BE92">
      <Tower n={4} color="#3A8EDB" edge="#1F5C9C" box={{ x: 50, y: 30, w: 15, h: 60 }} />
      <Tower n={2} color="#F0A223" edge="#BE7A0C" box={{ x: 74, y: 60, w: 15, h: 30 }} />
    </KidIcon>
  );
}

export function MeasureItHeavyIcon() {
  // the balance in the box x 40–98, things standing on its pans
  const w = 58;
  const h = (w * SCALE.h) / SCALE.w;
  const x0 = 40;
  const y0 = 46;
  const at = (fx: number) => x0 + (fx / SCALE.w) * w;
  const panY = y0 + ((SCALE.pivotY + SCALE.drop) / SCALE.h) * h;
  const dy = (40 / SCALE.h) * h;
  return (
    <KidIcon kid="ayaan" bg="#E6DCFA" floor="#C7B4EE">
      <ScaleArt tilt={-1} still box={{ x: x0, y: y0, w, h }} />
      <IconPic thing="elephant" x={at(90) - 9} y={panY + dy - 17} size={18} />
      <IconPic thing="mouse" x={at(510) - 6} y={panY - dy - 11} size={12} />
    </KidIcon>
  );
}

export function MeasureItBlocksIcon() {
  return (
    <KidIcon kid="ayaan" bg="#D3F0EE" floor="#9ED9D5">
      <LongThing kind="pencil" len={3} color="#E8554E" box={{ x: 44, y: 44, w: 51, h: 17 }} />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={44.5 + i * 17}
          y={63}
          width={16}
          height={16}
          rx={3}
          fill={["#3A8EDB", "#F0A223", "#4CAF6A"][i]}
        />
      ))}
    </KidIcon>
  );
}

export function MeasureItToolsIcon() {
  return (
    <KidIcon kid="ayaan" bg="#FBDAD8" floor="#F2AEAA">
      <IconPic thing="ruler" x={44} y={26} size={26} />
      <IconPic thing="clock" x={70} y={26} size={26} />
      <ScaleTool box={{ x: 44, y: 54, w: 26, h: 26 }} />
      <Thermometer box={{ x: 70, y: 54, w: 26, h: 26 }} />
    </KidIcon>
  );
}
