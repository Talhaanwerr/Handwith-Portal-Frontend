/** Single source of truth for cross-game navigation targets. Every game's
 *  "Back to Games" exit must use PORTAL_ROUTE — never a per-button string —
 *  so the portal can move without hunting through the games.
 *
 *  Leave with `router.replace(PORTAL_ROUTE)`, never `router.push`: a game that
 *  has ended must not stay in the browser history, or Back from the page the
 *  child lands on opens the finished game again. */

/** Where "Back to Games" goes when the game is opened from the admin. */
export const ADMIN_PORTAL_ROUTE = "/super-admin/library";

/**
 * Where "Back to Games" goes RIGHT NOW. A game can be opened from several
 * places — the admin preview, a Library lesson, a therapy homework — and each
 * must be returned to (a parent sent to the admin page lands on the login).
 * GamePlayer sets it for the game it shows (`setPortalRoute`) and puts it
 * back when the game closes. It is an ES module live binding, so every
 * `router.replace(PORTAL_ROUTE)` in the games reads the current value.
 */
export let PORTAL_ROUTE: string = ADMIN_PORTAL_ROUTE;

export function setPortalRoute(route: string = ADMIN_PORTAL_ROUTE): void {
  PORTAL_ROUTE = route;
}
