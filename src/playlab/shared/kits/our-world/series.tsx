"use client";

import { OurWorldIcon } from "@shared/kits/our-world/components/OurWorldShell";
import { makeOurWorld } from "@shared/kits/our-world/components/OurWorldShell";

/**
 * OUR-WORLD — every Library card of this kit, as data: each card
 * is the kit's game for one key plus its card picture. (These used to be one
 * folder per card under games/; the card ids, export names and saved-progress
 * keys are unchanged.)
 */

export const OurWorldAnimalsGame = makeOurWorld("animals");
export const OurWorldAnimalsIcon = () => <OurWorldIcon id="animals" />;
export const OurWorldSeaGame = makeOurWorld("sea");
export const OurWorldSeaIcon = () => <OurWorldIcon id="sea" />;
export const OurWorldRoadGame = makeOurWorld("road");
export const OurWorldRoadIcon = () => <OurWorldIcon id="road" />;
export const OurWorldFoodGame = makeOurWorld("food");
export const OurWorldFoodIcon = () => <OurWorldIcon id="food" />;
export const OurWorldPlayGame = makeOurWorld("play");
export const OurWorldPlayIcon = () => <OurWorldIcon id="play" />;
export const OurWorldBodyGame = makeOurWorld("body");
export const OurWorldBodyIcon = () => <OurWorldIcon id="body" />;
