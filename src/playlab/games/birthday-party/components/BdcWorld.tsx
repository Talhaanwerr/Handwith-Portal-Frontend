"use client";

import { memo } from "react";
import { CandyDefs } from "@shared/art/candy/CandyDefs";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";

/**
 * BIRTHDAY PARTY'S WORLD — the toddler series' painted party stage. The
 * animal guests are Letter Treats' candy art, painted with `CandyDefs`'
 * gradients, so those defs are mounted here too. Behind the title screen,
 * the star card and every round.
 */
export const PartyWorld = memo(function PartyWorld() {
  return (
    <>
      <CandyDefs />
      <TotWorld scene="party" />
    </>
  );
});

/** The party table the guests sit behind: a wooden top and a frilled cloth.
 *  It spans the whole row; the plates stand on it. */
export const PartyTable = memo(function PartyTable() {
  return (
    <span className="bdc-table" aria-hidden="true">
      <span className="bdc-table-top" />
      <span className="bdc-table-cloth" />
    </span>
  );
});
