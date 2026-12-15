"use client";

import { TryItIcon } from "@shared/kits/try-it/components/TryItShell";
import { makeTryIt } from "@shared/kits/try-it/components/TryItShell";

/**
 * TRY-IT — every Library card of this kit, as data: each card
 * is the kit's game for one key plus its card picture. (These used to be one
 * folder per card under games/; the card ids, export names and saved-progress
 * keys are unchanged.)
 */

export const TryItFloatGame = makeTryIt("float");
export const TryItFloatIcon = () => <TryItIcon id="float" />;
export const TryItRollGame = makeTryIt("roll");
export const TryItRollIcon = () => <TryItIcon id="roll" />;
