"use client";

import { PeekABooIcon } from "@shared/kits/peek-a-boo/components/PeekABoo";
import { makePeekABoo } from "@shared/kits/peek-a-boo/components/PeekABoo";

/**
 * PEEK-A-BOO — every Library card of this kit, as data: each card
 * is the kit's game for one key plus its card picture. (These used to be one
 * folder per card under games/; the card ids, export names and saved-progress
 * keys are unchanged.)
 */

export const PeekABooGardenGame = makePeekABoo("garden");
export const PeekABooGardenIcon = () => <PeekABooIcon id="garden" />;
export const PeekABooHomeGame = makePeekABoo("home");
export const PeekABooHomeIcon = () => <PeekABooIcon id="home" />;
export const PeekABooFarmGame = makePeekABoo("farm");
export const PeekABooFarmIcon = () => <PeekABooIcon id="farm" />;
