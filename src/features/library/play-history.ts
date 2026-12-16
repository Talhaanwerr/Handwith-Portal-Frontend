"use client";

import type { useRouter } from "next/navigation";

/**
 * Browser history around a Library game (and in-page Back buttons).
 *
 * A game is ONE history entry (see useScreenHistorySync's lesson mode), and a
 * game that has ended must not be reachable again with Back:
 *  - leaving the end board REPLACES the game's entry (or steps back to the
 *    page it came from), so Back from that page never reopens the game;
 *  - a game opened as the first page of a tab (a shared link, a new tab) gets
 *    its course page put behind it, so Back goes to the course page instead of
 *    out of the site.
 */

type Router = ReturnType<typeof useRouter>;

type NavigationEntry = { url: string | null; index: number };
type NavigationApi = { currentEntry: NavigationEntry | null; entries(): NavigationEntry[] };

/** The Navigation API (Chrome, Edge, Safari 26.2+, Firefox 147+), when there is one. */
function navigationApi(): NavigationApi | null {
  if (typeof window === "undefined") return null;
  const nav = (window as unknown as { navigation?: NavigationApi }).navigation;
  return nav && typeof nav.entries === "function" ? nav : null;
}

/**
 * The page right behind this one in the tab, if it is on this site:
 * `undefined` = unknown (no Navigation API), `null` = nothing of ours behind
 * (the game is the tab's first page here).
 */
function entryBehind(): URL | null | undefined {
  const nav = navigationApi();
  const current = nav?.currentEntry;
  if (!nav || !current) return undefined;
  if (current.index <= 0) return null;
  const behind = nav.entries()[current.index - 1];
  return behind?.url ? new URL(behind.url) : null;
}

/**
 * Leave a finished game for `href`. When `href` is the page right behind the
 * game, step back to it (so Back from there goes where it would have gone
 * before the game); otherwise put `href` in the game's place. Either way the
 * finished game is no longer behind the page the parent lands on.
 */
export function leaveFinishedGame(router: Router, href: string): void {
  const behind = entryBehind();
  const target = new URL(href, window.location.origin);
  if (behind && behind.pathname === target.pathname) router.back();
  else router.replace(href);
}

/**
 * In-page "Back" / "Cancel": step back when the page behind is ours,
 * otherwise go to `fallback`, so the button never takes the parent out of the
 * site (a page opened from a link or a new tab has nothing of ours behind it).
 */
export function goBackOr(router: Router, fallback: string): void {
  const behind = entryBehind();
  if (behind === null || (behind === undefined && window.history.length <= 1)) {
    router.replace(fallback);
  } else {
    router.back();
  }
}

/**
 * A game opened as the tab's first page of this site has nothing of ours
 * behind it, so Back would leave the site. Put `href` (its course page) behind
 * it. Next.js ignores history states marked `_N` (its old router's), and on
 * Back to such an entry it loads the page in full, which is what we want here.
 */
export function ensureEntryBehind(href: string): void {
  if (entryBehind() !== null) return;
  const here = window.location.href;
  const state = window.history.state as Record<string, unknown> | null;
  if (!state?.__NA) return; // not an entry Next.js made: leave it alone
  window.history.replaceState({ _N: true }, "", href);
  window.history.pushState(state, "", here);
}
