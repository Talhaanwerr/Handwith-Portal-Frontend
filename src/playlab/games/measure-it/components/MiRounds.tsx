"use client";

import { useState, type ComponentType, type ReactNode } from "react";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { LessonWorld } from "@shared/kits/word-lesson/components/LessonWorld";
import {
  Cubes,
  Flower,
  LongThing,
  Pic,
  ScaleArt,
  ScaleTool,
  Thermometer,
  Tower,
  type LongKind,
} from "@shared/kits/compare/components/CmpArt";
import {
  ChoosePage,
  WatchPage,
  castOfNodes,
  type ChooseSpec,
  type WatchSpec,
} from "@shared/kits/compare/components/CmpPages";
import { clipText } from "@shared/audio/voice";
import {
  ASK,
  BLOCKS_DONE,
  BLOCKS_PAGES,
  BLOCKS_WATCH,
  HEAVY_PAGES,
  HEAVY_WATCH,
  SCENE,
  TALL_PAGES,
  TALL_WATCH,
  TOOLS_PAGES,
  TOOLS_WATCH,
  TOOL_WORD,
  TOWER_EDGE,
  WATCH,
  WORD,
  blocksAnswer,
  heavyAnswer,
  numberClip,
  tallAnswer,
  tiltOf,
  toolsAnswer,
  type MiModule,
  type TallKind,
  type Tool,
} from "@games/measure-it/constants/game";

/* ─── The things ──────────────────────────────────────────────────────── */

function Tall({ kind, n, color }: { kind: TallKind; n: number; color: string }) {
  if (kind === "flower") return <Flower n={n} color={color} />;
  return <Tower n={n} color={color} edge={TOWER_EDGE[color] ?? "#333"} />;
}

/** A long thing lying on a row of blocks as long as it is. */
function Measured({
  kind,
  len,
  color,
  lit = 0,
}: {
  kind: LongKind;
  len: number;
  color: string;
  lit?: number;
}) {
  return (
    <span className="cmp-measure">
      <LongThing kind={kind} len={len} color={color} />
      <Cubes n={len} lit={lit} />
    </span>
  );
}

function ToolPic({ tool }: { tool: Tool }) {
  if (tool === "scale") return <ScaleTool />;
  if (tool === "thermometer") return <Thermometer />;
  return <Pic thing={tool} />;
}

const NumTile = ({ n }: { n: number }) => (
  <span className="cmp-num font-rounded font-black">{n}</span>
);

const wordOf = (clip: string) => clipText(clip).replace(/[!.]$/, "");

/* ─── Tall & Short ─────────────────────────────────────────────────────── */

function tallWatch(): WatchSpec {
  const pg = TALL_WATCH;
  return {
    page: "tall",
    layout: "floor",
    intro: WATCH.tall,
    items: pg.heights.map((h, i) => ({
      key: `${h}`,
      node: <Tall kind={pg.kind} n={h} color={pg.colors[i]} />,
      word: i === 0 ? WORD.tall : WORD.short,
    })),
    cast: castOfNodes([<Tall key="t" kind="tower" n={2} color={pg.colors[0]} />]),
  };
}

function tallChoose(k: number): ChooseSpec {
  const pg = TALL_PAGES[k];
  return {
    page: "tall",
    layout: "floor",
    ask: ASK[pg.ask],
    choices: pg.heights.map((h, i) => ({
      key: `${h}`,
      label: `${pg.kind}, ${h} blocks tall`,
      node: <Tall kind={pg.kind} n={h} color={pg.colors[i]} />,
    })),
    answer: tallAnswer(pg),
    right: WORD[pg.ask],
    cast: castOfNodes([<Tall key="t" kind={pg.kind} n={2} color={pg.colors[0]} />]),
  };
}

/* ─── Heavy & Light ────────────────────────────────────────────────────── */

/** The watch page's balance: it tips as "Heavy!" is said; each word comes up
 *  over its thing. Built like the question pages' board (see compare.css). */
function heavyWatch(): WatchSpec {
  const pg = HEAVY_WATCH;
  const words = [WORD.heavy, WORD.light];
  const tilt = tiltOf(pg);
  return {
    page: "heavy",
    layout: "scale",
    intro: WATCH.heavy,
    items: pg.pair.map((t, i) => ({ key: t, node: null, word: words[pg.heavy === i ? 0 : 1] })),
    render: (named) => (
      <div
        className={`cmp-scale-board ${named >= 1 ? (tilt < 0 ? "is-tilt-left" : "is-tilt-right") : ""}`}
      >
        <ScaleArt tilt={named >= 1 ? tilt : 0} />
        {pg.pair.map((t, i) => (
          <div key={t} className="cmp-slot cmp-slot--scale is-still">
            <span
              className={`cmp-word font-rounded font-black ${named > i ? "is-on" : ""}`}
              aria-hidden="true"
            >
              {wordOf(words[pg.heavy === i ? 0 : 1])}
            </span>
            <span className={`cmp-thing ${named === i + 1 ? "is-named" : ""}`}>
              <span className="cmp-bare cmp-bare--scale">
                <Pic thing={t} />
              </span>
            </span>
          </div>
        ))}
      </div>
    ),
    cast: castOfNodes(pg.pair.map((t) => <Pic key={t} thing={t} />)),
  };
}

function heavyChoose(k: number): ChooseSpec {
  const pg = HEAVY_PAGES[k];
  const tilt = tiltOf(pg);
  return {
    page: "heavy",
    layout: "scale",
    ask: ASK[pg.ask],
    choices: pg.pair.map((t) => ({ key: t, label: t, node: <Pic thing={t} /> })),
    answer: heavyAnswer(pg),
    right: WORD[pg.ask],
    stage: (found) => <ScaleArt tilt={found ? tilt : 0} />,
    foundCls: tilt < 0 ? "is-tilt-left" : "is-tilt-right",
    cast: castOfNodes(pg.pair.map((t) => <Pic key={t} thing={t} />)),
  };
}

/* ─── Measure with Blocks ──────────────────────────────────────────────── */

/** The watch page: the blocks under a pencil light up one by one as they are
 *  counted, then "Three blocks long!". */
function blocksWatch(): WatchSpec {
  const w = BLOCKS_WATCH;
  const counts = Array.from({ length: w.len }, (_, i) => numberClip(i + 1));
  return {
    page: "blocks",
    layout: "row",
    intro: WATCH.blocks,
    items: [...counts, BLOCKS_DONE].map((c) => ({ key: c, node: null, word: c })),
    render: (named) => (
      <div className="cmp-slot cmp-slot--measure is-still">
        <span className={`cmp-thing ${named > w.len ? "is-named" : ""}`}>
          <span className="owd-card cmp-card cmp-card--measure">
            <Measured kind={w.kind} len={w.len} color={w.color} lit={Math.min(named, w.len)} />
          </span>
        </span>
        <span
          className={`cmp-word font-rounded font-black ${named > w.len ? "is-on" : ""}`}
          aria-hidden="true"
        >
          {wordOf(BLOCKS_DONE)}
        </span>
      </div>
    ),
    cast: castOfNodes([<LongThing key="p" kind={w.kind} len={2} color={w.color} />]),
  };
}

function blocksChoose(k: number): ChooseSpec {
  const pg = BLOCKS_PAGES[k];
  return {
    page: "blocks",
    layout: "row",
    ask: ASK.blocks,
    target: <Measured kind={pg.kind} len={pg.len} color={pg.color} />,
    choices: pg.nums.map((n) => ({ key: `${n}`, label: `${n}`, node: <NumTile n={n} /> })),
    answer: blocksAnswer(pg),
    right: numberClip(pg.len),
    cast: castOfNodes([<LongThing key="t" kind={pg.kind} len={2} color={pg.color} />]),
  };
}

/* ─── Measuring Tools ──────────────────────────────────────────────────── */

/** The four tools, met before they are asked about: each lights up in turn
 *  (the ruler first) and says its name when the child taps it. */
function toolsWatch(): WatchSpec {
  return {
    page: "tools",
    layout: "row",
    tap: true,
    intro: WATCH.tools,
    items: TOOLS_WATCH.map((t) => ({ key: t, node: <ToolPic tool={t} />, word: TOOL_WORD[t] })),
    cast: castOfNodes(TOOLS_WATCH.map((t) => <ToolPic key={t} tool={t} />)),
  };
}

function toolsChoose(k: number): ChooseSpec {
  const pg = TOOLS_PAGES[k];
  return {
    page: "tools",
    layout: "row",
    ask: pg.ask,
    choices: pg.order.map((t) => ({ key: t, label: t, node: <ToolPic tool={t} /> })),
    answer: toolsAnswer(pg),
    right: TOOL_WORD[pg.tool],
    cast: castOfNodes([<ToolPic key="t" tool={pg.tool} />]),
  };
}

/* ─── The rounds ───────────────────────────────────────────────────────── */

const PAGES: Readonly<
  Record<MiModule, { watch: () => WatchSpec; choose: (k: number) => ChooseSpec }>
> = {
  tall: { watch: tallWatch, choose: tallChoose },
  heavy: { watch: heavyWatch, choose: heavyChoose },
  blocks: { watch: blocksWatch, choose: blocksChoose },
  tools: { watch: toolsWatch, choose: toolsChoose },
};

function makeRound(id: MiModule): ComponentType<RoundProps> {
  const world: ReactNode = <LessonWorld scene={SCENE[id]} />;
  const cls = `msr-play msr-play--${id}`;
  return function MiRound(props: RoundProps) {
    // a round is remounted per page, so its spec is built once
    const [spec] = useState(() =>
      props.round === 0 ? PAGES[id].watch() : PAGES[id].choose(props.round - 1)
    );
    if ("items" in spec) return <WatchPage {...props} world={world} cls={cls} spec={spec} />;
    return <ChoosePage {...props} world={world} cls={cls} spec={spec} />;
  };
}

export const MI_ROUNDS: Readonly<Record<MiModule, ComponentType<RoundProps>>> = {
  tall: makeRound("tall"),
  heavy: makeRound("heavy"),
  blocks: makeRound("blocks"),
  tools: makeRound("tools"),
};
