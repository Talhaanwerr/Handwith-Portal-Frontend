import { create } from "zustand";
import { libraryAuthApi, type LibraryAuthUser, type LibraryRegisterInput } from "./auth-api";
import { libraryTokenManager } from "@/lib/library-token";
import {
  setLibrarySessionCookie,
  clearLibrarySessionCookie,
  readLibrarySessionCookie,
  type LibraryTier,
} from "@/lib/library-session-cookie";
import { ROUTES } from "@/constants";
import { refreshLibrarySession } from "./refresh-library-session";
import { ApiError } from "@/lib/api-error";

/**
 * Is a parent signed in? The library-session cookie is only a hint: it outlives
 * an expired sign-in. "checking" lasts until the backend has confirmed it
 * (refresh + me), so the header never shows signed-in links for a dead session.
 * A parent who has not verified their email yet counts as signed out here.
 */
export type LibraryAuthStatus = "checking" | "signedIn" | "signedOut";

type LibraryAuthState = {
  user: LibraryAuthUser | null;
  status: LibraryAuthStatus;
  isLoading: boolean;
  /** Confirms the session once per page load (safe to call again). */
  check: () => Promise<void>;
  login: (email: string, password: string) => Promise<LibraryAuthUser>;
  register: (input: LibraryRegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  setSession: (accessToken: string, user: LibraryAuthUser) => void;
  clearSession: () => void;
};

function applySession(accessToken: string, user: LibraryAuthUser) {
  libraryTokenManager.setAccessToken(accessToken);
  setLibrarySessionCookie({
    tier: user.tier as LibraryTier,
    emailVerified: user.emailVerified,
  });
}

const statusOf = (user: LibraryAuthUser): LibraryAuthStatus =>
  user.emailVerified ? "signedIn" : "signedOut";

let checking: Promise<void> | null = null;

export const useLibraryAuthStore = create<LibraryAuthState>((set, get) => ({
  user: null,
  status: "checking",
  isLoading: false,

  check() {
    if (get().status !== "checking") return Promise.resolve();
    // one check at a time (React Strict Mode mounts effects twice)
    checking ??= (async () => {
      const hint = readLibrarySessionCookie();
      if (!hint?.emailVerified) {
        set({ status: "signedOut" });
        return;
      }
      const endSession = () => {
        libraryTokenManager.clearAll();
        clearLibrarySessionCookie();
        set({ user: null, status: "signedOut" });
      };
      try {
        let r = await refreshLibrarySession();
        // no answer: often the page is being left mid-check. Wait, try once more, and
        // never clear the sign-in for it (the next page load checks again).
        if (r.kind === "unreachable") {
          await new Promise((done) => setTimeout(done, 1500));
          r = await refreshLibrarySession();
        }
        if (r.kind === "rejected") return endSession();
        if (r.kind === "unreachable") {
          set({ status: "signedOut" });
          return;
        }
        const res = await libraryAuthApi.me();
        if (!res?.data) return endSession();
        applySession(r.token, res.data);
        set({ user: res.data, status: statusOf(res.data) });
      } catch (err) {
        if (err instanceof ApiError && (err.statusCode === 401 || err.statusCode === 403)) {
          endSession();
        } else {
          set({ status: "signedOut" });
        }
      }
    })().finally(() => {
      checking = null;
    });
    return checking;
  },

  setSession(accessToken, user) {
    applySession(accessToken, user);
    set({ user, status: statusOf(user) });
  },

  clearSession() {
    libraryTokenManager.clearAll();
    clearLibrarySessionCookie();
    set({ user: null, status: "signedOut" });
  },

  async login(email, password) {
    set({ isLoading: true });
    try {
      const res = await libraryAuthApi.login({ email, password });
      if (!res.data) throw new Error("Login failed");
      const { accessToken, user } = res.data;
      applySession(accessToken, user);
      set({ user, status: statusOf(user) });
      return user;
    } finally {
      set({ isLoading: false });
    }
  },

  async register(input) {
    set({ isLoading: true });
    try {
      const res = await libraryAuthApi.register(input);
      if (!res.data) throw new Error("Registration failed");
      const { accessToken, user } = res.data;
      applySession(accessToken, user);
      set({ user, status: statusOf(user) });
      if (typeof window !== "undefined") {
        window.location.assign(
          new URL(`${ROUTES.LIBRARY_VERIFY_EMAIL}?pending=1`, window.location.origin).href
        );
      }
    } finally {
      set({ isLoading: false });
    }
  },

  async logout() {
    set({ isLoading: true });
    try {
      await libraryAuthApi.logout().catch(() => undefined);
    } finally {
      libraryTokenManager.clearAll();
      clearLibrarySessionCookie();
      set({ user: null, status: "signedOut", isLoading: false });
      if (typeof window !== "undefined") {
        window.location.assign(new URL(ROUTES.LIBRARY, window.location.origin).href);
      }
    }
  },
}));
