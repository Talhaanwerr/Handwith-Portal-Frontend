"use client";

import { useState, type ComponentType, type ReactNode } from "react";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { LessonWorld } from "@shared/kits/word-lesson/components/LessonWorld";
import { Pic, SortPage, castOf } from "@shared/kits/our-world/components/OwdRounds";
import { sayOf } from "@shared/kits/our-world/constants/rounds";
import { ChoosePage, type ChooseSpec } from "@shared/kits/compare/components/CmpPages";
import {
  ODD_PAGES,
  SCENE,
  lessonOf,
  type SortModule,
  type SsModule,
} from "@games/sort-spot/constants/game";

const worldOf = (id: SsModule): ReactNode => <LessonWorld scene={SCENE[id]} />;
const clsOf = (id: SsModule) => `ssp-play ssp-play--${id}`;

/** A sorting lesson: each page is Our World's sort page with a lesson of its
 *  own; the halves alternate so the things never come in the same order. */
function makeSortRound(id: SortModule): ComponentType<RoundProps> {
  const world = worldOf(id);
  const cls = clsOf(id);
  return function SsSortRound(props: RoundProps) {
    const [lesson] = useState(() => lessonOf(id, props.round));
    return <SortPage {...props} lesson={lesson} half={props.round % 2} world={world} cls={cls} />;
  };
}

function oddSpec(k: number): ChooseSpec {
  const pg = ODD_PAGES[k];
  return {
    page: "odd",
    layout: "row",
    ask: pg.ask,
    choices: pg.things.map((t) => ({ key: t, label: t, node: <Pic thing={t} /> })),
    answer: pg.odd,
    right: sayOf(pg.things[pg.odd]) || undefined,
    cast: castOf([...pg.things]),
  };
}

const ODD_WORLD = worldOf("odd");

function OddRound(props: RoundProps) {
  const [spec] = useState(() => oddSpec(props.round));
  return <ChoosePage {...props} world={ODD_WORLD} cls={clsOf("odd")} spec={spec} />;
}

export const SS_ROUNDS: Readonly<Record<SsModule, ComponentType<RoundProps>>> = {
  kind: makeSortRound("kind"),
  type: makeSortRound("type"),
  colour: makeSortRound("colour"),
  odd: OddRound,
};
