/**
 * Scroll hand-off for the landing's smooth scroll (useLenis in parts.tsx): anything that needs
 * the page held still can set `locked` before Lenis starts, or call stop/start once it runs.
 * (The landing's own full-screen loader was removed Dec 16 2026; nothing locks it today.)
 */
export const scrollLock = {
  locked: false,
  stop: null as null | (() => void),
  start: null as null | (() => void),
};
