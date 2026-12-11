"use client";

import { StickerStudioIcon } from "@shared/kits/sticker-studio/components/StickerStudioShell";
import { makeStickerStudio } from "@shared/kits/sticker-studio/components/StickerStudioShell";

/**
 * STICKER-STUDIO — every Library card of this kit, as data: each card
 * is the kit's game for one key plus its card picture. (These used to be one
 * folder per card under games/; the card ids, export names and saved-progress
 * keys are unchanged.)
 */

export const StickerStudioGardenGame = makeStickerStudio("garden");
export const StickerStudioGardenIcon = () => <StickerStudioIcon id="garden" />;
export const StickerStudioSpaceGame = makeStickerStudio("space");
export const StickerStudioSpaceIcon = () => <StickerStudioIcon id="space" />;
export const StickerStudioFarmGame = makeStickerStudio("farm");
export const StickerStudioFarmIcon = () => <StickerStudioIcon id="farm" />;
export const StickerStudioParkGame = makeStickerStudio("park");
export const StickerStudioParkIcon = () => <StickerStudioIcon id="park" />;
export const StickerStudioStreetGame = makeStickerStudio("street");
export const StickerStudioStreetIcon = () => <StickerStudioIcon id="street" />;
export const StickerStudioPartyGame = makeStickerStudio("party");
export const StickerStudioPartyIcon = () => <StickerStudioIcon id="party" />;
