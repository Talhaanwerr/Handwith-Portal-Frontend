"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { useLibraryAuthStore, type LibraryAuthStatus } from "@/features/library/auth-store";

/**
 * Who is using the Library. Only a Library (parent) account counts: staff signed
 * in to the therapy portal browse it as visitors, because every parent feature
 * (children, play history, reports) needs a Library account.
 */
export type LibraryAuthMode = "anonymous" | "library";

interface LibraryContextValue {
  /** True when serving from library.* host (standalone chrome). */
  isStandalone: boolean;
  /**
   * Library-only session cookie present (set on library login/register).
   * Checked client-side via document.cookie for UX only.
   */
  hasLibrarySession: boolean;
  authMode: LibraryAuthMode;
  /** The confirmed state: use this for anything a signed-out visitor must not see. */
  status: LibraryAuthStatus;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

function readHasLibrarySessionCookie(): boolean {
  if (typeof document === "undefined") return false;
  return /(?:^|;\s*)library-session=/.test(document.cookie);
}

export function LibraryProvider({
  isStandalone,
  children,
}: {
  isStandalone: boolean;
  children: ReactNode;
}) {
  const libraryUser = useLibraryAuthStore((s) => s.user);
  const status = useLibraryAuthStore((s) => s.status);
  const check = useLibraryAuthStore((s) => s.check);

  // confirm the session with the backend once per page load
  useEffect(() => {
    void check();
  }, [check]);

  // Library login/logout write or clear the cookie and then change the store user
  // or status, so read the cookie again whenever either changes. Without this, a
  // soft navigation after login kept the header signed out until a reload.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const hasLibrarySession = useMemo(() => readHasLibrarySessionCookie(), [libraryUser, status]);

  const value = useMemo<LibraryContextValue>(
    () => ({
      isStandalone,
      hasLibrarySession,
      authMode: hasLibrarySession ? "library" : "anonymous",
      status,
    }),
    [isStandalone, hasLibrarySession, status]
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error("useLibrary must be used within LibraryProvider");
  }
  return ctx;
}
