"use client";

import { WordBuilderIcon } from "@shared/kits/word-builder/components/WbdMini";
import { makeWordBuilder } from "@shared/kits/word-builder/components/WordBuilderShell";

/**
 * WORD-BUILDER — every Library card of this kit, as data: each card
 * is the kit's game for one key plus its card picture. (These used to be one
 * folder per card under games/; the card ids, export names and saved-progress
 * keys are unchanged.)
 */

export const WordBuilderAGame = makeWordBuilder("a");
export const WordBuilderAIcon = () => <WordBuilderIcon word="cat" />;
export const WordBuilderEGame = makeWordBuilder("e");
export const WordBuilderEIcon = () => <WordBuilderIcon word="bed" />;
export const WordBuilderIGame = makeWordBuilder("i");
export const WordBuilderIIcon = () => <WordBuilderIcon word="pin" />;
export const WordBuilderOGame = makeWordBuilder("o");
export const WordBuilderOIcon = () => <WordBuilderIcon word="dog" />;
export const WordBuilderUGame = makeWordBuilder("u");
export const WordBuilderUIcon = () => <WordBuilderIcon word="bus" />;
