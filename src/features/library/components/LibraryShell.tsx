"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ROUTES } from "@/constants";
import { useLibrary } from "@/providers/library-provider";
import { useLibraryAuthStore } from "@/features/library/auth-store";
import { readLibrarySessionCookie } from "@/lib/library-session-cookie";
import { isLibraryMembersPath as isMembersPath } from "@/lib/library-routes";
import {
  isProfileSectionPath,
  ProfileSectionLayout,
} from "@/features/library/components/ProfileSectionLayout";
import { SiteHeader, SiteHeaderSpacer } from "@/features/landing/SiteHeader";
import { SiteFooter } from "@/features/landing/SiteFooter";
import { landingFonts } from "@/features/landing/fonts";
import Link from "next/link";
import { useLibraryAccount } from "@/features/library/profile/child-slots";
import { cn } from "@/lib/utils";

/** A lesson or game being played: /library/lesson/{id}/play, /library/game/{id}/play. */
const isPlayPath = (pathname: string) =>
  /^\/library\/(lesson|game)\/[^/]+\/play\/?$/.test(pathname);

/** Library chrome is always standalone — no Portal back-link (separate domain). */
export function LibraryShell({ children }: { children: React.ReactNode }) {
  const { authMode, status } = useLibrary();
  const pathname = usePathname();
  const router = useRouter();
  const libraryUser = useLibraryAuthStore((s) => s.user);
  const account = useLibraryAccount();

  const librarySession = readLibrarySessionCookie();
  const libraryEmailVerified = libraryUser?.emailVerified ?? librarySession?.emailVerified ?? false;
  /** Member nav only for a library parent with a verified email (and not a session that just failed). */
  const showMemberNav = authMode === "library" && libraryEmailVerified && status !== "signedOut";
  const inProfileSection = showMemberNav && isProfileSectionPath(pathname);

  // Once the session check settles, put people on the right side of the door
  // (the proxy does the same on a full page load, from the cookie alone):
  // - signed in: the landing is for visitors, so go to Browse (not Log in or
  //   Sign up here: the log-in form sends the parent on itself, and two
  //   redirects would race);
  // - the session turned out to be expired on a members' page: log in again.
  useEffect(() => {
    if (status === "signedIn" && pathname === ROUTES.LIBRARY) {
      router.replace(ROUTES.LIBRARY_BROWSE);
    } else if (status === "signedOut" && isMembersPath(pathname)) {
      router.replace(`${ROUTES.LIBRARY_LOGIN}?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [status, pathname, router]);

  const firstName = libraryUser?.firstName ?? null;
  const lastName = libraryUser?.lastName ?? "";
  const parentInitials = `${firstName?.charAt(0) ?? ""}${lastName.charAt(0)}`.toUpperCase() || "Me";
  // empty until the account loads; the band shows a placeholder bar meanwhile
  const accountLoaded = Boolean(libraryUser);
  const parentName =
    [firstName, lastName].filter(Boolean).join(" ").trim() || (accountLoaded ? "Your account" : "");
  const parentEmail = libraryUser?.email ?? null;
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
    // every page is white (Dec 16), the profile tabs included
    <div
      className={cn(
        "lib-page lib-landing text-lib-ink flex min-h-screen flex-col",
        landingFonts,
        "bg-lib-canvas"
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
        {/* the way back sits at the top, under the header (not in the footer);
            the lesson player has its own Back to Games */}
        {!isPlayPath(pathname) && (
          <Link
            href={ROUTES.LIBRARY_BROWSE}
            className="text-lib-ink/75 hover:text-lib-orange-ink mb-4 inline-flex items-center gap-1.5 py-1 text-sm font-extrabold transition-colors md:mb-6"
          >
            <span aria-hidden>←</span> Back to games
          </Link>
        )}
        {mainContent}
      </main>
      <SiteFooter />
    </div>
  );
}
