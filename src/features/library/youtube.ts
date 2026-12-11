/**
 * YouTube-only helpers for GameTitle.youtubeUrl (admin + family embed).
 */

const YT_ID = /^[\w-]{11}$/;

export function parseYoutubeVideoId(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;

  let url: URL;
  try {
    url = new URL(value.startsWith("http") ? value : `https://${value}`);
  } catch {
    return null;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return null;

  const host = url.hostname.replace(/^www\./i, "").toLowerCase();

  if (host === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0]?.split("?")[0] ?? "";
    return YT_ID.test(id) ? id : null;
  }

  if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
    if (url.pathname === "/watch" || url.pathname.startsWith("/watch")) {
      const id = url.searchParams.get("v") ?? "";
      return YT_ID.test(id) ? id : null;
    }
    const m = url.pathname.match(/^\/(embed|shorts|live)\/([\w-]{11})\/?$/i);
    if (m?.[2] && YT_ID.test(m[2])) return m[2];
  }

  return null;
}

export function isValidYoutubeUrl(raw: string): boolean {
  if (!raw.trim()) return true;
  return parseYoutubeVideoId(raw) !== null;
}

export function youtubeUrlErrorMessage(raw: string): string | null {
  if (!raw.trim()) return null;
  if (isValidYoutubeUrl(raw)) return null;
  return "Use a YouTube link only (youtube.com/watch, youtu.be, or /shorts).";
}

export function youtubeEmbedUrl(raw: string): string | null {
  const id = parseYoutubeVideoId(raw);
  return id ? `https://www.youtube.com/embed/${id}` : null;
}
