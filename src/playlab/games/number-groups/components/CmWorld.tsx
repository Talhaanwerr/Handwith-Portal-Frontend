"use client";

import { memo, type ReactNode } from "react";
import { WoodScene } from "@shared/kits/wood-ui/components/WoodUi";
import { ART, SunPic, TablePic } from "@games/number-groups/components/CmArt";

/**
 * The world behind every Count & Match screen: the painted meadow full-bleed,
 * the sun, and — on the rounds — the picnic table.
 *
 * Everything is laid out on one FRAME: 16:9, centred, `--wu` (1% of its
 * height) its unit, so a screen is placed once and looks the same on any
 * size of landscape screen. The meadow alone fills past the frame.
 */
export const CmWorld = memo(function CmWorld({
  table,
  children,
}: {
  table: boolean;
  children: ReactNode;
}) {
  return (
    // `tot-wood`: the painted look's rim on the shared pills and Play
    <WoodScene className="cm-root tot-wood">
      <div className="cm-scene" aria-hidden="true">
        <picture>
          <source media="(orientation: portrait)" srcSet={`${ART}meadow-tall.webp`} />
          <img src={`${ART}meadow.webp`} alt="" className="cm-scene-bg" />
        </picture>
        <div className="cm-frame">
          <SunPic />
          <span className={`cm-table-wrap ${table ? "" : "is-away"}`}>
            <TablePic />
          </span>
        </div>
      </div>
      {children}
    </WoodScene>
  );
});
