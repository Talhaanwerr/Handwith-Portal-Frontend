"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";

export const PROFILE_SUB_NAV = [
  { href: ROUTES.LIBRARY_DASHBOARD, label: "Dashboard" },
  { href: ROUTES.LIBRARY_HISTORY, label: "History" },
  { href: ROUTES.LIBRARY_REPORT, label: "Report" },
  { href: ROUTES.LIBRARY_CHILDREN, label: "Children" },
  { href: ROUTES.LIBRARY_PROFILE, label: "Account", match: "exact" as const },
  { href: ROUTES.LIBRARY_PROFILE_PLAN, label: "Plan" },
] as const;

function isActive(pathname: string, href: string, match?: "exact") {
  if (match === "exact") {
    return pathname === href || pathname === `${href}/`;
  }
  if (href === ROUTES.LIBRARY_PROFILE_PLAN) {
    return pathname.startsWith(ROUTES.LIBRARY_PROFILE_PLAN);
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

type Props = {
  onLogout: () => void;
  loggingOut?: boolean;
};

/**
 * Profile area sub-nav — links keep existing dashboard/history/report/children routes.
 */
export function ProfileSubNav({ onLogout, loggingOut }: Props) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Profile"
      className="flex flex-wrap gap-1 border-b border-stone-200 pb-3 sm:flex-col sm:gap-0.5 sm:border-r sm:border-b-0 sm:pr-6 sm:pb-0"
    >
      {PROFILE_SUB_NAV.map((item) => {
        const active = isActive(pathname, item.href, "match" in item ? item.match : undefined);
        return (
          <Link
            key={item.href + item.label}
            href={item.href}
            className={cn(
              "rounded-md px-3 py-2 text-sm transition-colors",
              active
                ? "bg-stone-900 font-medium text-white"
                : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
            )}
          >
            {item.label}
          </Link>
        );
      })}
      <button
        type="button"
        onClick={onLogout}
        disabled={loggingOut}
        className="rounded-md px-3 py-2 text-left text-sm text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 disabled:opacity-50 sm:mt-2"
      >
        {loggingOut ? "Signing out…" : "Log out"}
      </button>
    </nav>
  );
}

/** True when the current path belongs under the Profile hub. */
export function isProfileSectionPath(pathname: string): boolean {
  return (
    pathname.startsWith(ROUTES.LIBRARY_PROFILE) ||
    pathname.startsWith(ROUTES.LIBRARY_DASHBOARD) ||
    pathname.startsWith(ROUTES.LIBRARY_HISTORY) ||
    pathname.startsWith(ROUTES.LIBRARY_REPORT) ||
    pathname.startsWith(ROUTES.LIBRARY_CHILDREN) ||
    pathname.startsWith(ROUTES.LIBRARY_SETUP_CHILD)
  );
}
