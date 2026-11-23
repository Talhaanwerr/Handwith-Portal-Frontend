import { API_URL } from "@/constants";
import { libraryTokenManager } from "@/lib/library-token";
import { clearLibrarySessionCookie } from "@/lib/library-session-cookie";

/**
 * Single-flight library refresh. Concurrent callers share one /library/auth/refresh
 * request so token rotation does not race and wipe a just-issued cookie.
 */
let inFlight: Promise<string | null> | null = null;

export async function refreshLibrarySessionOnce(): Promise<string | null> {
  const existing = libraryTokenManager.getAccessToken();
  if (existing) return existing;

  if (inFlight) return inFlight;

  inFlight = (async () => {
    try {
      const res = await fetch(`${API_URL}/library/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) {
        libraryTokenManager.clearAll();
        clearLibrarySessionCookie();
        return null;
      }
      const json = (await res.json()) as { data?: { accessToken?: string } };
      const token = json.data?.accessToken;
      if (!token || typeof token !== "string") {
        libraryTokenManager.clearAll();
        clearLibrarySessionCookie();
        return null;
      }
      libraryTokenManager.setAccessToken(token);
      return token;
    } catch {
      libraryTokenManager.clearAll();
      clearLibrarySessionCookie();
      return null;
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
}
