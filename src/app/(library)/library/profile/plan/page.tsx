"use client";

import Link from "next/link";
import { ROUTES } from "@/constants";
import { useLibrary } from "@/providers/library-provider";
import { useLibraryAuthStore } from "@/features/library/auth-store";
import { readLibrarySessionCookie } from "@/lib/library-session-cookie";

/**
 * Plan overview only — no billing / upgrade deep-link (not built yet).
 */
export default function LibraryProfilePlanPage() {
  const { authMode } = useLibrary();
  const libraryUser = useLibraryAuthStore((s) => s.user);
  const session = readLibrarySessionCookie();

  if (authMode === "anonymous") {
    return (
      <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-6">
        <p className="text-stone-700">Sign in to view your plan.</p>
        <Link href={ROUTES.LIBRARY_LOGIN} className="text-sm font-medium text-stone-900 underline">
          Log in
        </Link>
      </div>
    );
  }

  const tier = libraryUser?.tier ?? session?.tier ?? (authMode === "portal" ? "PREMIUM" : "FREE");
  const isPremium = tier === "PREMIUM" || authMode === "portal";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-stone-900">Plan</h1>
        <p className="mt-1 text-stone-600">
          Your library access level. Billing and self-serve upgrades are not available yet.
        </p>
      </div>
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
        <div
          className={
            isPremium
              ? "rounded-xl border border-amber-200 bg-amber-50 p-5"
              : "rounded-xl border border-emerald-200 bg-emerald-50 p-5"
          }
        >
          <p className="text-xs font-medium tracking-wide text-stone-500 uppercase">Current plan</p>
          <p className="mt-1 font-serif text-2xl text-stone-900">
            {isPremium ? "Premium" : "Free"}
          </p>
          <ul className="mt-4 list-inside list-disc space-y-1 text-sm text-stone-700">
            {isPremium ? (
              <>
                <li>All free and premium lessons</li>
                <li>Full play history and reports</li>
                {authMode === "portal" ? (
                  <li>Included with your therapy-center account</li>
                ) : (
                  <li>Managed by Handwith (contact support to change)</li>
                )}
              </>
            ) : (
              <>
                <li>Free lessons and games</li>
                <li>Child profiles and play history</li>
                <li>Premium titles stay locked until upgraded</li>
              </>
            )}
          </ul>
        </div>

        {!isPremium ? (
          <p className="text-sm text-stone-500">
            Want Premium? Ask your therapy center or Handwith support — online upgrade is coming
            later.
          </p>
        ) : null}
      </section>
    </div>
  );
}
