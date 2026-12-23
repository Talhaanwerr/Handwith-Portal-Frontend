/**
 * Which Library pages are for whom. Shared by the proxy (full page loads, from
 * the session cookie) and LibraryShell (after the session check, on the client).
 */

/** Members' pages: a signed-in parent with a verified email. */
export const LIBRARY_MEMBERS_PREFIXES = [
  "/library/dashboard",
  "/library/history",
  "/library/children",
  "/library/setup-child",
  "/library/report",
  // Account and Plan tabs (also /library/profile/plan)
  "/library/profile",
];

/** Visitors' pages: a signed-in parent is sent to Browse instead. */
export const LIBRARY_SIGNED_OUT_ONLY: ReadonlySet<string> = new Set([
  "/library",
  "/library/login",
  "/library/register",
]);

export function isLibraryMembersPath(pathname: string): boolean {
  return LIBRARY_MEMBERS_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}
