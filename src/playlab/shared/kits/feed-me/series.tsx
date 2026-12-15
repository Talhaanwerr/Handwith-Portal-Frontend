"use client";

import { FeedMeIcon } from "@shared/kits/feed-me/components/FeedMe";
import { makeFeedMe } from "@shared/kits/feed-me/components/FeedMe";

/**
 * FEED-ME — every Library card of this kit, as data: each card
 * is the kit's game for one key plus its card picture. (These used to be one
 * folder per card under games/; the card ids, export names and saved-progress
 * keys are unchanged.)
 */

export const FeedMeFarmGame = makeFeedMe("farm");
export const FeedMeFarmIcon = () => <FeedMeIcon id="farm" />;
export const FeedMeJungleGame = makeFeedMe("jungle");
export const FeedMeJungleIcon = () => <FeedMeIcon id="jungle" />;
export const FeedMeWildGame = makeFeedMe("wild");
export const FeedMeWildIcon = () => <FeedMeIcon id="wild" />;
