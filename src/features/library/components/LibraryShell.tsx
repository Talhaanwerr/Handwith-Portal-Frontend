"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ROUTES } from "@/constants";
import { useLibrary } from "@/providers/library-provider";
import { useAuthStore } from "@/store/auth-store";
import { useLibraryAuthStore } from "@/features/library/auth-store";
import { libraryAuthApi } from "@/features/library/auth-api";
import { ensureLibraryAccessToken } from "@/features/library/ensure-access-token";
import { readLibrarySessionCookie } from "@/lib/library-session-cookie";
import {
  isProfileSectionPath,
  ProfileSectionLayout,
} from "@/features/library/components/ProfileSectionLayout";
import { SiteHeader, SiteHeaderSpacer } from "@/features/landing/SiteHeader";
import { landingFonts } from "@/features/landing/fonts";
import Link from "next/link";
import { useLibraryAccount } from "@/features/library/profile/child-slots";
import { cn } from "@/lib/utils";

/** Library chrome is always standalone — no Portal back-link (separate domain). */
export function LibraryShell({ children }: { children: React.ReactNode }) {
  const { authMode } = useLibrary();
  const pathname = usePathname();
  const portalUser = useAuthStore((s) => s.user);
  const libraryUser = useLibraryAuthStore((s) => s.user);
  const setSession = useLibraryAuthStore((s) => s.setSession);
  const account = useLibraryAccount();

  const librarySession = readLibrarySessionCookie();
  const libraryEmailVerified = libraryUser?.emailVerified ?? librarySession?.emailVerified ?? false;
  /** Member nav only after real access: portal parent, or library parent with verified email. */
  const showMemberNav = authMode === "portal" || (authMode === "library" && libraryEmailVerified);
  const inProfileSection = showMemberNav && isProfileSectionPath(pathname);

  useEffect(() => {
    if (authMode !== "library" || !libraryEmailVerified || libraryUser) return;
    let cancelled = false;
    (async () => {
      try {
        const token = await ensureLibraryAccessToken();
        if (!token || cancelled) return;
        const res = await libraryAuthApi.me();
        if (cancelled || !res.data) return;
        setSession(token, res.data);
      } catch {
        // Stay on cookie-only session; greeting falls back to "Signed in".
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authMode, libraryEmailVerified, libraryUser, setSession]);

  const firstName = libraryUser?.firstName ?? portalUser?.firstName ?? null;
  const lastName = libraryUser?.lastName ?? portalUser?.lastName ?? "";
  const parentInitials = `${firstName?.charAt(0) ?? ""}${lastName.charAt(0)}`.toUpperCase() || "Me";
  // empty until the account loads; the band shows a placeholder bar meanwhile
  const accountLoaded = Boolean(libraryUser ?? portalUser);
  const parentName =
    [firstName, lastName].filter(Boolean).join(" ").trim() || (accountLoaded ? "Your account" : "");
  const parentEmail = libraryUser?.email ?? portalUser?.email ?? null;
  const mainContent = inProfileSection ? (
    <ProfileSectionLayout
      parent={{
        name: parentName,
        initials: parentInitials,
        email: parentEmail,
        // same rule as the Plan page: portal parents are Premium
        tier: account.tier,
        verified: account.verified,
      }}
    >
      {children}
    </ProfileSectionLayout>
  ) : (
    children
  );

  // the landing story and the browse page bring the header themselves
  if (pathname === ROUTES.LIBRARY || pathname === ROUTES.LIBRARY_BROWSE) return <>{children}</>;
  // log in / sign up are full-screen panels: just the header on top
  if (pathname === ROUTES.LIBRARY_LOGIN || pathname === ROUTES.LIBRARY_REGISTER)
    return (
      <>
        <SiteHeader />
        {children}
      </>
    );

  return (
    // lib-page: the orange-canvas text rules in globals.css hang off this class
    // the profile tabs sit on a pale lilac wash so their white cards read without edges
    <div
      className={cn(
        "lib-page lib-landing text-lib-ink flex min-h-screen flex-col",
        landingFonts,
        inProfileSection ? "bg-lib-wash" : "bg-lib-canvas"
      )}
    >
      <SiteHeader />
      <SiteHeaderSpacer />
      <main
        className={cn(
          "mx-auto w-full max-w-6xl flex-1 px-4",
          // profile tabs: less empty space above the band on phones
          inProfileSection ? "pt-4 pb-8 md:py-10" : "py-10"
        )}
      >
        {mainContent}
      </main>
      {/* same footer as Browse */}
      <footer className="border-lib-ink/8 text-lib-ink/70 border-t bg-white px-5 py-10 text-sm font-extrabold">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-6">
          <Link href={ROUTES.LIBRARY} className="inline-block py-2">
            ← Back to home
          </Link>
          <p className="opacity-60">Learning games for every kind of mind.</p>
        </div>
      </footer>
    </div>
  );
}
