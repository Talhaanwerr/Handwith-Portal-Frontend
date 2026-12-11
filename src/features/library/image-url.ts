/**
 * Client-side checks for direct image URLs (not search/result pages).
 */

const IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif|svg)(\?.*)?$/i;

const BAD_HOST_HINTS = [
  "bing.com/images",
  "google.com/search",
  "google.com/imgres",
  "images.search.yahoo",
  "duckduckgo.com",
  "pinterest.com/search",
  "gettyimages.com/search",
  "shutterstock.com/search",
];

export function isLikelyDirectImageUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value) return true; // empty = optional field, ok

  // Same-origin / uploaded library media
  if (value.startsWith("/api/v1/library/media/") || value.startsWith("/api/v1/files/")) {
    return true;
  }

  let url: URL;
  try {
    url = new URL(
      value,
      typeof window !== "undefined" ? window.location.origin : "http://localhost"
    );
  } catch {
    return false;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return false;

  const hostPath = `${url.hostname}${url.pathname}`.toLowerCase();
  if (BAD_HOST_HINTS.some((h) => hostPath.includes(h))) return false;

  // Search-like paths
  if (/\/search(\/|$)/i.test(url.pathname) && /q=|query=|image=/i.test(url.search)) {
    return false;
  }

  // Extension on path is a strong positive signal
  if (IMAGE_EXT.test(url.pathname)) return true;

  // CDN / known image hosts without extension (e.g. cloudinary transforms)
  if (/cloudinary|imgix|cloudfront|amazonaws|googleusercontent|fbcdn|twimg/i.test(url.hostname)) {
    return true;
  }

  // No extension and unknown host — reject (forces .png/.jpg or upload)
  return false;
}

export function imageUrlErrorMessage(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  if (isLikelyDirectImageUrl(value)) return null;
  return "Use a direct image link (.png, .jpg, .webp, .gif) or upload a file. Search pages (e.g. Bing/Google) are not allowed.";
}
