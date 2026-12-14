"use client";

import { PAINT_COLORS } from "@shared/art/paintColors";
import { IconFrame } from "@shared/kits/paint-studio/components/IconFrame";
import { MixDish } from "@games/mix-paint/components/MixDish";
import { MIXES, SOURCE_FILL, type MxModule } from "@games/mix-paint/constants/game";

/** Half a swirl across the palette, for the cards. */
const SWIRL: readonly (readonly [number, number])[] = [
  [118, 82],
  [150, 74],
  [190, 80],
  [214, 104],
  [204, 138],
  [172, 154],
  [140, 146],
  [130, 120],
  [150, 104],
  [178, 110],
];

/** Each lesson's card: its two paints on the palette, half mixed. */
export function MxMini({ id }: { id: MxModule }) {
  const m = MIXES[id];
  return (
    <span className={`ps-mini mx-mini mx-mini--${id}`}>
      <span className="mx-mini-dish">
        <MixDish
          a={SOURCE_FILL[m.a]}
          b={SOURCE_FILL[m.b]}
          hasA
          hasB
          make={PAINT_COLORS[m.make].fill}
          progress={0.55}
          trail={SWIRL}
        />
      </span>
    </span>
  );
}

const BG: Readonly<Record<MxModule, string>> = {
  orange: "#fff0e0",
  green: "#eaf7ec",
  purple: "#f1eaff",
  pink: "#ffecf4",
};

/** The Library card of each lesson (inline-styled: no playlab.css there). */
function MxIcon({ id }: { id: MxModule }) {
  const m = MIXES[id];
  return (
    <IconFrame bg={BG[id]}>
      <MixDish
        a={SOURCE_FILL[m.a]}
        b={SOURCE_FILL[m.b]}
        hasA
        hasB
        make={PAINT_COLORS[m.make].fill}
        progress={0.55}
        trail={SWIRL}
      />
    </IconFrame>
  );
}
export const MixOrangeIcon = () => <MxIcon id="orange" />;
export const MixGreenIcon = () => <MxIcon id="green" />;
export const MixPurpleIcon = () => <MxIcon id="purple" />;
export const MixPinkIcon = () => <MxIcon id="pink" />;
