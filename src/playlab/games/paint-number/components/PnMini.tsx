"use client";

import { IconFrame } from "@shared/kits/paint-studio/components/IconFrame";
import { PAINT_COLORS } from "@shared/art/paintColors";
import { PICTURES } from "@shared/kits/paint-studio/constants/pictures";
import { PaintPicture, type PartLabel } from "@shared/kits/paint-studio/components/PaintPicture";
import {
  DOT_ROUNDS,
  NUMBER_ROUNDS,
  colourOf,
  coloursOf,
  type PnModule,
} from "@games/paint-number/constants/game";
import {
  CELL,
  COLS,
  MOSAICS,
  NUM_COLOURS,
  ROWS,
  numAt,
} from "@games/paint-number/constants/mosaics";

/** A lesson's first picture, half painted, the rest still marked. */
function PictureMini({ module }: { module: "dots" | "numbers" }) {
  const spec = (module === "dots" ? DOT_ROUNDS : NUMBER_ROUNDS)[0];
  const pic = PICTURES[spec.pic];
  const order = coloursOf(spec);
  const half = Math.ceil(pic.parts.length / 2);
  const paint = Object.fromEntries(
    pic.parts.slice(0, half).map((p) => [p.id, colourOf(spec, p.id)])
  );
  const labels: Record<string, PartLabel> = {};
  for (const p of pic.parts.slice(half)) {
    const c = colourOf(spec, p.id);
    labels[p.id] =
      module === "numbers"
        ? { kind: "num", n: order.indexOf(c) + 1, fill: PAINT_COLORS[c].fill }
        : { kind: "dot", fill: PAINT_COLORS[c].fill };
  }
  return <PaintPicture pic={pic} paint={paint} labels={labels} className="ps-mini-pic" />;
}

/** The first hidden picture with its top rows painted. */
function MosaicMini() {
  const m = MOSAICS[0];
  const cells = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const n = numAt(m, r, c);
      const on = r < 4;
      cells.push(
        <g key={`${r}-${c}`}>
          <rect
            x={c * CELL}
            y={r * CELL}
            width={CELL}
            height={CELL}
            fill={on ? NUM_COLOURS[n] : "#ffffff"}
            stroke="#cfd6e6"
            strokeWidth="3"
          />
          {!on && (
            <text
              x={c * CELL + 20}
              y={r * CELL + 27}
              textAnchor="middle"
              fontSize="20"
              fontWeight="800"
              fill="#7a7f95"
            >
              {n}
            </text>
          )}
        </g>
      );
    }
  return (
    <svg viewBox={`0 0 ${COLS * CELL} ${ROWS * CELL}`} className="ps-mini-pic" aria-hidden="true">
      {cells}
    </svg>
  );
}

export function PnMini({ id }: { id: PnModule }) {
  return (
    <span className={`ps-mini ps-mini--${id}`}>
      {id === "mosaic" ? <MosaicMini /> : <PictureMini module={id} />}
    </span>
  );
}

/** The Library card of each lesson (inline-styled: no playlab.css there). */
function PnIcon({ id }: { id: PnModule }) {
  return (
    <IconFrame bg="#eaf5ff">
      {id === "mosaic" ? <MosaicMini /> : <PictureMini module={id} />}
    </IconFrame>
  );
}
export const PaintNumberDotsIcon = () => <PnIcon id="dots" />;
export const PaintNumberNumbersIcon = () => <PnIcon id="numbers" />;
export const PaintNumberMosaicIcon = () => <PnIcon id="mosaic" />;
