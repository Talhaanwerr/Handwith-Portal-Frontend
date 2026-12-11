"use client";

import { GoesTogetherIcon } from "@shared/kits/goes-together/components/GoesTogether";
import { makeGoesTogether } from "@shared/kits/goes-together/components/GoesTogether";

/**
 * GOES-TOGETHER — every Library card of this kit, as data: each card
 * is the kit's game for one key plus its card picture. (These used to be one
 * folder per card under games/; the card ids, export names and saved-progress
 * keys are unchanged.)
 */

export const GoesTogetherWeatherGame = makeGoesTogether("weather");
export const GoesTogetherWeatherIcon = () => <GoesTogetherIcon id="weather" />;
export const GoesTogetherHomesGame = makeGoesTogether("homes");
export const GoesTogetherHomesIcon = () => <GoesTogetherIcon id="homes" />;
export const GoesTogetherThingsGame = makeGoesTogether("things");
export const GoesTogetherThingsIcon = () => <GoesTogetherIcon id="things" />;
