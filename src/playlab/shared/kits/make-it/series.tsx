"use client";

import { MakeItIcon } from "@shared/kits/make-it/components/MakeIt";
import { makeMakeIt } from "@shared/kits/make-it/components/MakeIt";

/**
 * MAKE-IT — every Library card of this kit, as data: each card
 * is the kit's game for one key plus its card picture. (These used to be one
 * folder per card under games/; the card ids, export names and saved-progress
 * keys are unchanged.)
 */

export const MakeItGardenGame = makeMakeIt("garden");
export const MakeItGardenIcon = () => <MakeItIcon id="garden" />;
export const MakeItSkyGame = makeMakeIt("sky");
export const MakeItSkyIcon = () => <MakeItIcon id="sky" />;
export const MakeItPartyGame = makeMakeIt("party");
export const MakeItPartyIcon = () => <MakeItIcon id="party" />;
