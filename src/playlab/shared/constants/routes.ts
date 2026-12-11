/** Single source of truth for cross-game navigation targets. Every game's
 *  "Back to Games" exit must use PORTAL_ROUTE — never a per-button string —
 *  so the portal can move without hunting through the games. */

/** Where "Back to Games" goes when the game is opened from the admin. */
export const ADMIN_PORTAL_ROUTE = "/super-admin/library";

/**
 * Where "Back to Games" goes RIGHT NOW. A game can be opened from several
 * places — the admin preview, a Library lesson, a therapy homework — and each
 * must be returned to (a parent sent to the admin page lands on the login).
 * GamePlayer sets it for the game it shows (`setPortalRoute`) and puts it
 * back when the game closes. It is an ES module live binding, so every
 * `router.push(PORTAL_ROUTE)` in the games reads the current value.
 */
export let PORTAL_ROUTE: string = ADMIN_PORTAL_ROUTE;

export function setPortalRoute(route: string = ADMIN_PORTAL_ROUTE): void {
  PORTAL_ROUTE = route;
}
