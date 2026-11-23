import { libraryTokenManager } from "@/lib/library-token";
import { refreshLibrarySessionOnce } from "./refresh-library-session";

/**
 * Access tokens are in-memory only. After a full page reload, restore from the
 * httpOnly `lrt` refresh cookie when a library-session UX cookie is present.
 */
export async function ensureLibraryAccessToken(): Promise<string | null> {
  const existing = libraryTokenManager.getAccessToken();
  if (existing) return existing;
  return refreshLibrarySessionOnce();
}
