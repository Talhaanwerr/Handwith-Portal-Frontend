"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ROUTES } from "@/constants";
import { useLibrary } from "@/providers/library-provider";
import { useAuthStore } from "@/store/auth-store";
import { useLibraryAuthStore } from "@/features/library/auth-store";
import { libraryAuthApi, type LibraryMeUser } from "@/features/library/auth-api";
import { ensureLibraryAccessToken } from "@/features/library/ensure-access-token";
import { libraryTokenManager } from "@/lib/library-token";
import { readLibrarySessionCookie } from "@/lib/library-session-cookie";
import { Loader2 } from "lucide-react";

export default function LibraryProfileAccountPage() {
  const { authMode } = useLibrary();
  const portalUser = useAuthStore((s) => s.user);
  const libraryUser = useLibraryAuthStore((s) => s.user);
  const setSession = useLibraryAuthStore((s) => s.setSession);
  const session = readLibrarySessionCookie();

  const meQuery = useQuery({
    queryKey: ["library", "auth", "me"],
    queryFn: async () => {
      await ensureLibraryAccessToken();
      return libraryAuthApi.me();
    },
    enabled: authMode === "library",
    retry: false,
  });

  useEffect(() => {
    const user = meQuery.data?.data;
    if (!user) return;
    const token = libraryTokenManager.getAccessToken();
    if (token) setSession(token, user);
  }, [meQuery.data, setSession]);

  if (authMode === "anonymous") {
    return (
      <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-6">
        <p className="text-stone-700">Sign in to view your account.</p>
        <Link href={ROUTES.LIBRARY_LOGIN} className="text-sm font-medium text-stone-900 underline">
          Log in
        </Link>
      </div>
    );
  }

  if (authMode === "library" && meQuery.isLoading && !libraryUser) {
    return (
      <div className="flex items-center gap-2 text-stone-500">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading account…
      </div>
    );
  }

  const meFromApi = meQuery.data?.data;
  const me = meFromApi ?? libraryUser;
  const email = me?.email ?? portalUser?.email ?? "—";
  const firstName = me?.firstName ?? portalUser?.firstName ?? "";
  const lastName = me?.lastName ?? portalUser?.lastName ?? "";
  const tier = me?.tier ?? session?.tier ?? (authMode === "portal" ? "PREMIUM" : "FREE");
  const verified =
    authMode === "portal" ? true : (me?.emailVerified ?? session?.emailVerified ?? false);
  const childCount: number | null =
    meFromApi && typeof (meFromApi as LibraryMeUser).childCount === "number"
      ? (meFromApi as LibraryMeUser).childCount
      : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-stone-900">Account</h1>
        <p className="mt-1 text-stone-600">Your library parent profile details.</p>
      </div>
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-base font-semibold text-stone-900">Details</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs tracking-wide text-stone-400 uppercase">Name</dt>
            <dd className="mt-1 text-stone-900">
              {[firstName, lastName].filter(Boolean).join(" ") || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs tracking-wide text-stone-400 uppercase">Email</dt>
            <dd className="mt-1 text-stone-900">{email}</dd>
          </div>
          <div>
            <dt className="text-xs tracking-wide text-stone-400 uppercase">Sign-in</dt>
            <dd className="mt-1 text-stone-900">
              {authMode === "portal" ? "Therapy center (portal)" : "Library account"}
            </dd>
          </div>
          <div>
            <dt className="text-xs tracking-wide text-stone-400 uppercase">Email status</dt>
            <dd className="mt-1 text-stone-900">{verified ? "Verified" : "Not verified"}</dd>
          </div>
          {authMode === "library" && childCount !== null ? (
            <div>
              <dt className="text-xs tracking-wide text-stone-400 uppercase">Children</dt>
              <dd className="mt-1 text-stone-900">
                {childCount}{" "}
                <Link
                  href={ROUTES.LIBRARY_CHILDREN}
                  className="ml-2 text-sm text-stone-600 underline hover:text-stone-900"
                >
                  Manage
                </Link>
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="text-xs tracking-wide text-stone-400 uppercase">Current plan</dt>
            <dd className="mt-1">
              <span
                className={
                  tier === "PREMIUM" ? "font-medium text-amber-800" : "font-medium text-emerald-800"
                }
              >
                {tier === "PREMIUM" ? "Premium" : "Free"}
              </span>
              <Link
                href={ROUTES.LIBRARY_PROFILE_PLAN}
                className="ml-2 text-sm text-stone-600 underline hover:text-stone-900"
              >
                View plan
              </Link>
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
