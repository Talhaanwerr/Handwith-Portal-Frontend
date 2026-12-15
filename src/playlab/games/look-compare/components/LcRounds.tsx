"use client";

import { useState, type ComponentType, type ReactNode } from "react";
import { cssVars } from "@shared/styles/cssVars";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { LessonWorld } from "@shared/kits/word-lesson/components/LessonWorld";
import { LongThing, Pic } from "@shared/kits/compare/components/CmpArt";
import {
  ChoosePage,
  WatchPage,
  castOfNodes,
  type ChooseSpec,
  type WatchSpec,
} from "@shared/kits/compare/components/CmpPages";
import {
  ASK,
  LONG_PAGES,
  LONG_WATCH,
  SAME_PAGES,
  SAME_WATCH,
  SCENE,
  SIZE_PAGES,
  SIZE_WATCH,
  WATCH,
  WORD,
  longAnswer,
  sameAnswer,
  sizeAnswer,
  type LcModule,
  type Look,
} from "@games/look-compare/constants/game";

/** A picture at a share of its card, standing on the card's floor. */
function Sized({ thing, size, hue }: { thing: string; size: number; hue?: number }) {
  return (
    <span className="cmp-sized" style={cssVars({ "--cmp-s": String(size) })}>
      <Pic thing={thing} hue={hue} />
    </span>
  );
}

const LookPic = ({ look }: { look: Look }) => <Pic thing={look.thing} hue={look.hue} />;

/* ─── Each lesson's pages, as specs ───────────────────────────────────── */

function sizeWatch(): WatchSpec {
  const nodes = SIZE_WATCH.sizes.map((s) => <Sized key={s} thing={SIZE_WATCH.thing} size={s} />);
  return {
    page: "size",
    layout: "row",
    intro: WATCH.large,
    items: [
      { key: "large", node: nodes[0], word: WORD.large },
      { key: "small", node: nodes[1], word: WORD.small },
    ],
    cast: castOfNodes([<Pic key="t" thing={SIZE_WATCH.thing} />]),
  };
}

function sizeChoose(k: number): ChooseSpec {
  const pg = SIZE_PAGES[k];
  return {
    page: "size",
    layout: "row",
    ask: ASK[pg.ask],
    choices: pg.sizes.map((s, i) => ({
      key: `${s}`,
      label: `${pg.thing}, ${s === Math.max(...pg.sizes) ? "large" : "smaller"}`,
      node: <Sized thing={pg.thing} size={s} hue={pg.hues?.[i]} />,
    })),
    answer: sizeAnswer(pg),
    right: WORD[pg.ask],
    cast: castOfNodes([<Pic key="t" thing={pg.thing} />]),
  };
}

/** Two pictures side by side on one card (the Same / Different watch page). */
function Pair({ a, b }: { a: string; b: string }) {
  return (
    <span className="cmp-pair">
      <Pic thing={a} />
      <Pic thing={b} />
    </span>
  );
}

function sameWatch(): WatchSpec {
  return {
    page: "same-watch",
    layout: "row",
    intro: WATCH.same,
    items: [
      {
        key: "same",
        node: <Pair a={SAME_WATCH.same[0]} b={SAME_WATCH.same[1]} />,
        word: WORD.same,
      },
      {
        key: "different",
        node: <Pair a={SAME_WATCH.different[0]} b={SAME_WATCH.different[1]} />,
        word: WORD.different,
      },
    ],
    cast: castOfNodes([<Pic key="o" thing="owl" />]),
  };
}

function sameChoose(k: number): ChooseSpec {
  const pg = SAME_PAGES[k];
  return {
    page: "same",
    layout: "row",
    ask: ASK.same,
    target: <LookPic look={pg.target} />,
    choices: pg.choices.map((c) => ({
      key: `${c.thing}/${c.hue ?? 0}`,
      label: c.hue ? `${c.thing}, another colour` : c.thing,
      node: <LookPic look={c} />,
    })),
    answer: sameAnswer(pg),
    right: WORD.same,
    cast: castOfNodes([<LookPic key="t" look={pg.target} />]),
  };
}

function longWatch(): WatchSpec {
  return {
    page: "long",
    layout: "stack",
    intro: WATCH.long,
    items: LONG_WATCH.lens.map((len, i) => ({
      key: `${len}`,
      node: <LongThing kind={LONG_WATCH.kind} len={len} color={LONG_WATCH.colors[i]} />,
      word: i === 0 ? WORD.long : WORD.short,
    })),
    cast: castOfNodes([<LongThing key="p" kind="pencil" len={2} color="#3A8EDB" />]),
  };
}

function longChoose(k: number): ChooseSpec {
  const pg = LONG_PAGES[k];
  return {
    page: "long",
    layout: "stack",
    ask: ASK[pg.ask],
    choices: pg.lens.map((len, i) => ({
      key: `${len}`,
      label: `${pg.kind}, ${len} long`,
      node: <LongThing kind={pg.kind} len={len} color={pg.colors[i]} />,
    })),
    answer: longAnswer(pg),
    right: WORD[pg.ask],
    cast: castOfNodes([<LongThing key="t" kind={pg.kind} len={2} color={pg.colors[0]} />]),
  };
}

const PAGES: Readonly<
  Record<LcModule, { watch: () => WatchSpec; choose: (k: number) => ChooseSpec }>
> = {
  large: { watch: sizeWatch, choose: sizeChoose },
  same: { watch: sameWatch, choose: sameChoose },
  long: { watch: longWatch, choose: longChoose },
};

function makeRound(id: LcModule): ComponentType<RoundProps> {
  const world: ReactNode = <LessonWorld scene={SCENE[id]} />;
  const cls = `lkc-play lkc-play--${id}`;
  return function LcRound(props: RoundProps) {
    // a round is remounted per page, so its spec is built once
    const [spec] = useState(() =>
      props.round === 0 ? PAGES[id].watch() : PAGES[id].choose(props.round - 1)
    );
    if ("items" in spec) return <WatchPage {...props} world={world} cls={cls} spec={spec} />;
    return <ChoosePage {...props} world={world} cls={cls} spec={spec} />;
  };
}

export const LC_ROUNDS: Readonly<Record<LcModule, ComponentType<RoundProps>>> = {
  large: makeRound("large"),
  same: makeRound("same"),
  long: makeRound("long"),
};
