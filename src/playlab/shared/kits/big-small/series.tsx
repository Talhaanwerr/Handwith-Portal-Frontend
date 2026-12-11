"use client";

import { BigSmallIcon } from "@shared/kits/big-small/components/BigSmall";
import { makeBigSmall } from "@shared/kits/big-small/components/BigSmall";

/**
 * BIG-SMALL — every Library card of this kit, as data: each card
 * is the kit's game for one key plus its card picture. (These used to be one
 * folder per card under games/; the card ids, export names and saved-progress
 * keys are unchanged.)
 */

export const BigSmallAnimalsGame = makeBigSmall("animals");
export const BigSmallAnimalsIcon = () => <BigSmallIcon id="animals" />;
export const BigSmallFoodGame = makeBigSmall("food");
export const BigSmallFoodIcon = () => <BigSmallIcon id="food" />;
export const BigSmallToysGame = makeBigSmall("toys");
export const BigSmallToysIcon = () => <BigSmallIcon id="toys" />;
