/**
 * Search setup for the public library site (landing, browse, game pages).
 * The words here are what Google shows: keep them honest and specific.
 */

/** Public address of the library, no trailing slash. Set NEXT_PUBLIC_LIBRARY_URL in production. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_LIBRARY_URL ??
  `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3007"}/library`
).replace(/\/$/, "");

/** Bare origin of SITE_URL, for metadataBase. */
export const SITE_ORIGIN = new URL(SITE_URL).origin;

/** Path prefix the library lives under on SITE_URL ("" on library.* hosts, "/library" on the portal). */
export const SITE_BASE = new URL(SITE_URL).pathname.replace(/\/$/, "");

/** Turns a library route ("/library/browse") into its public URL. */
export function siteUrl(libraryPath: string): string {
  const rest = libraryPath.replace(/^\/library/, "");
  return `${SITE_ORIGIN}${SITE_BASE}${rest}` || SITE_ORIGIN;
}

export const SITE_NAME = "Handwith";

export const SITE_TITLE =
  "Handwith: Learning Games for Autistic Children and Special Needs Kids | UAE";

export const SITE_DESCRIPTION =
  "Therapist-made learning games for autistic children and kids with ADHD, speech delay and other special needs, ages 2 to 10. Maths, reading, phonics, speech and motor skills, played at home. For families in the UAE, Dubai, Abu Dhabi and everywhere.";

export const SITE_KEYWORDS = [
  "autism games for kids",
  "games for autistic children",
  "autism learning games UAE",
  "special needs games Dubai",
  "special needs learning Abu Dhabi",
  "educational games for autistic kids",
  "speech therapy games for children",
  "ADHD learning games",
  "occupational therapy activities at home",
  "early intervention games",
  "phonics games for kids",
  "maths games for kids",
  "sensory games for toddlers",
  "therapist designed games",
  "SEN learning UAE",
  "People of Determination learning",
];

/** Server-side base for the backend API (the same target the /api/v1 proxy uses). */
export function apiBase(): string {
  const target = process.env.API_PROXY_TARGET?.replace(/\/$/, "") ?? "http://localhost:4601";
  return `${target}/api/v1`;
}
