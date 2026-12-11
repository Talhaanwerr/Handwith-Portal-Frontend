"use client";

import { RainbowWordsIcon } from "@shared/kits/rainbow-words/components/RbwMini";
import { makeRainbowWords } from "@shared/kits/rainbow-words/components/RainbowWordsShell";

/**
 * RAINBOW-WORDS — every Library card of this kit, as data: each card
 * is the kit's game for one key plus its card picture. (These used to be one
 * folder per card under games/; the card ids, export names and saved-progress
 * keys are unchanged.)
 */

export const RainbowWordsRedGame = makeRainbowWords("red");
export const RainbowWordsRedIcon = () => <RainbowWordsIcon id="red" />;
export const RainbowWordsOrangeGame = makeRainbowWords("orange");
export const RainbowWordsOrangeIcon = () => <RainbowWordsIcon id="orange" />;
export const RainbowWordsYellowGame = makeRainbowWords("yellow");
export const RainbowWordsYellowIcon = () => <RainbowWordsIcon id="yellow" />;
export const RainbowWordsGreenGame = makeRainbowWords("green");
export const RainbowWordsGreenIcon = () => <RainbowWordsIcon id="green" />;
export const RainbowWordsBlueGame = makeRainbowWords("blue");
export const RainbowWordsBlueIcon = () => <RainbowWordsIcon id="blue" />;
export const RainbowWordsIndigoGame = makeRainbowWords("indigo");
export const RainbowWordsIndigoIcon = () => <RainbowWordsIcon id="indigo" />;
export const RainbowWordsVioletGame = makeRainbowWords("violet");
export const RainbowWordsVioletIcon = () => <RainbowWordsIcon id="violet" />;
