import { API_URL } from "@/constants";
import { libraryTokenManager } from "@/lib/library-token";
import { clearLibrarySessionCookie } from "@/lib/library-session-cookie";

/**
 * What one refresh attempt learned:
 * - ok: a new access token
 * - rejected: the server said the session is over (the sign-in is cleared)
 * - unreachable: no answer (offline, or the request was cut off because the page
 *   is being left). Nothing is cleared: the session may still be fine, and the
 *   next page load checks again. Clearing here logged parents out whenever they
 *   changed page during the check (Dec 17).
 */
export type LibraryRefreshResult =
  { kind: "ok"; token: string } | { kind: "rejected" } | { kind: "unreachable" };

/**
 * Single-flight library refresh. Concurrent callers share one /library/auth/refresh
 * request so token rotation does not race and wipe a just-issued cookie.
 */
let inFlight: Promise<LibraryRefreshResult> | null = null;

/**
 * `refused`: the access token the server has just answered 401 to. A token already
 * in memory is handed back without a request (another caller has renewed), but
 * never that one. Handing it back meant a page left open never renewed: 15 minutes
 * after its last full load every signed-in call failed until a reload (Dec 30).
 */
export function refreshLibrarySession(refused?: string | null): Promise<LibraryRefreshResult> {
  const existing = libraryTokenManager.getAccessToken();
  if (existing && existing !== refused) return Promise.resolve({ kind: "ok", token: existing });

  inFlight ??= (async (): Promise<LibraryRefreshResult> => {
    const rejected = (): LibraryRefreshResult => {
      libraryTokenManager.clearAll();
      clearLibrarySessionCookie();
      return { kind: "rejected" };
    };
    // The backend swaps the refresh token on every refresh, with no grace period.
    // keepalive: if the parent leaves the page mid-refresh, the request still
    // finishes and the browser still stores the new cookie (without it the old
    // token is dead and the new one is lost).
    const call = () =>
      fetch(`${API_URL}/library/auth/refresh`, {
        method: "POST",
        credentials: "include",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
      });
    try {
      let res = await call();
      // a refresh from the page just left may still be landing its new cookie:
      // ask once more before calling the session over
      if (res.status === 401 || res.status === 403) {
        await new Promise((done) => setTimeout(done, 800));
        res = await call();
      }
      // only an auth answer ends the session; a server error is "try again later"
      if (res.status === 401 || res.status === 403) return rejected();
      if (!res.ok) return { kind: "unreachable" };
      const json = (await res.json()) as { data?: { accessToken?: string } };
      const token = json.data?.accessToken;
      if (!token || typeof token !== "string") return rejected();
      libraryTokenManager.setAccessToken(token);
      return { kind: "ok", token };
    } catch {
      return { kind: "unreachable" };
    } finally {
      inFlight = null;
    }
  })();
  return inFlight;
}

/** The token, or null when there is none (rejected or unreachable). */
export async function refreshLibrarySessionOnce(): Promise<string | null> {
  const r = await refreshLibrarySession();
  return r.kind === "ok" ? r.token : null;
}
