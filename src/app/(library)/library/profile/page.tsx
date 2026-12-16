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
import { useActiveChild } from "@/features/library/active-child";
import { Avatar } from "@/features/library/profile/Avatar";
import { initialOf } from "@/features/library/profile/format";
import {
  libSoftButton,
  libChip,
  libEyebrow,
  libLink,
  libPlanChip,
  libSoftCard,
  libSoftTitle,
} from "@/features/library/theme";
import { cn } from "@/lib/utils";
import {
  Check,
  KeyRound,
  Loader2,
  Mail,
  MailCheck,
  Star,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export default function LibraryProfileAccountPage() {
  const { authMode } = useLibrary();
  const { kids } = useActiveChild(authMode !== "anonymous");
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
      <div className={cn(libSoftCard, "space-y-3 p-6")}>
        <p className="text-lib-ink/75">Sign in to view your account.</p>
        <Link href={ROUTES.LIBRARY_LOGIN} className={libLink}>
          Log in
        </Link>
      </div>
    );
  }

  if (authMode === "library" && meQuery.isLoading && !libraryUser) {
    return (
      <div className="text-lib-ink/70 flex items-center gap-2">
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

  const shownChildCount = childCount ?? kids.length;

  return (
    <div className="space-y-4">
      <h1 className="sr-only">Account</h1>
      <div className="grid gap-3.5 sm:gap-5 lg:grid-cols-2">
        <section aria-labelledby="about-you" className={cn(libSoftCard, "p-4 sm:p-6")}>
          <h2 id="about-you" className={cn(libSoftTitle, "mb-1 sm:mb-2")}>
            About you
          </h2>
          <dl className="divide-lib-track divide-y">
            <Row
              icon={UserRound}
              label="Name"
              value={[firstName, lastName].filter(Boolean).join(" ") || "—"}
            />
            <Row icon={Mail} label="Email" value={email} />
            <Row
              icon={KeyRound}
              label="Sign-in"
              value={authMode === "portal" ? "Therapy centre account (portal)" : "Library account"}
            />
          </dl>
        </section>

        <section aria-labelledby="account-status" className={cn(libSoftCard, "p-4 sm:p-6")}>
          <h2 id="account-status" className={cn(libSoftTitle, "mb-1 sm:mb-2")}>
            Account status
          </h2>
          <dl className="divide-lib-track divide-y">
            <Row
              icon={MailCheck}
              label="Email status"
              value={verified ? "Verified" : "Not verified yet"}
              extra={
                verified ? (
                  <span className={cn(libChip, "bg-lib-neon-soft text-lib-ink")}>
                    <Check aria-hidden className="h-3 w-3" />
                    Done
                  </span>
                ) : (
                  <span className={cn(libChip, "text-lib-ink bg-lib-wash normal-case")}>
                    Check your inbox
                  </span>
                )
              }
            />
            <Row
              icon={UsersRound}
              label="Children"
              value={`${shownChildCount} ${shownChildCount === 1 ? "profile" : "profiles"}`}
              extra={
                <Link
                  href={ROUTES.LIBRARY_CHILDREN}
                  aria-label="Manage children"
                  className="flex -space-x-1.5"
                >
                  {kids.slice(0, 4).map((kid, i) => (
                    <Avatar
                      key={kid.id}
                      label={initialOf(kid.name)}
                      tint={i}
                      size="sm"
                      className="ring-2 ring-white"
                    />
                  ))}
                </Link>
              }
            />
            <Row
              icon={Star}
              label="Current plan"
              value={tier === "PREMIUM" ? "Premium" : "Free"}
              chip={libPlanChip[tier === "PREMIUM" ? "PREMIUM" : "FREE"]}
              extra={
                <Link
                  href={ROUTES.LIBRARY_PROFILE_PLAN}
                  className={libSoftButton("secondary", "sm", "h-8 px-3.5 text-xs")}
                >
                  View plan
                </Link>
              }
            />
          </dl>
        </section>
      </div>
    </div>
  );
}

function Row({
  icon: Icon,
  label,
  value,
  extra,
  chip,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  extra?: React.ReactNode;
  /** Shows the value as a coloured chip (the plan). */
  chip?: string;
}) {
  return (
    <div className="flex items-center gap-3 py-2.5 sm:py-3">
      <span
        className={cn(
          "text-lib-ink bg-lib-wash grid h-8 w-8 flex-none place-items-center rounded-full sm:h-10 sm:w-10"
        )}
      >
        <Icon aria-hidden className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <dt className={libEyebrow}>{label}</dt>
        <dd className="text-lib-ink mt-0.5 truncate text-[15px] font-[600]">
          {chip ? <span className={cn(libChip, chip, "text-xs")}>{value}</span> : value}
        </dd>
      </div>
      {extra}
    </div>
  );
}
