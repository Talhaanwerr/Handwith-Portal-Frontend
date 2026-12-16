"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChartColumn,
  Clock,
  LayoutGrid,
  Star,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";

type ProfileTab = { href: string; label: string; icon: LucideIcon; match?: "exact" };

/** The six profile tabs, in order. The header menus list the same ones. */
export const PROFILE_TABS: readonly ProfileTab[] = [
  { href: ROUTES.LIBRARY_DASHBOARD, label: "Dashboard", icon: LayoutGrid },
  { href: ROUTES.LIBRARY_HISTORY, label: "History", icon: Clock },
  { href: ROUTES.LIBRARY_REPORT, label: "Report", icon: ChartColumn },
  { href: ROUTES.LIBRARY_CHILDREN, label: "Children", icon: UsersRound },
  { href: ROUTES.LIBRARY_PROFILE, label: "Account", icon: UserRound, match: "exact" },
  { href: ROUTES.LIBRARY_PROFILE_PLAN, label: "Plan", icon: Star },
];

export function isProfileTabActive(pathname: string, tab: ProfileTab): boolean {
  if (tab.match === "exact") return pathname === tab.href || pathname === `${tab.href}/`;
  // adding a child is part of the Children tab
  if (tab.href === ROUTES.LIBRARY_CHILDREN && pathname.startsWith(ROUTES.LIBRARY_SETUP_CHILD))
    return true;
  return pathname === tab.href || pathname.startsWith(`${tab.href}/`);
}

/** Tab row inside the white profile container: icon + label, the open tab bold and underlined in ink. */
export function ProfileTabs({ className }: { className?: string }) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);

  // on a phone the row is wider than the screen: bring the current tab into view
  useEffect(() => {
    const nav = navRef.current;
    const current = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !current || nav.scrollWidth <= nav.clientWidth) return;
    const left =
      current.getBoundingClientRect().left - nav.getBoundingClientRect().left + nav.scrollLeft;
    nav.scrollLeft = left - (nav.clientWidth - current.offsetWidth) / 2;
  }, [pathname]);

  return (
    <nav
      ref={navRef}
      aria-label="Profile"
      className={cn("flex [scrollbar-width:none] gap-7 overflow-x-auto", className)}
    >
      {PROFILE_TABS.map((tab) => {
        const on = isProfileTabActive(pathname, tab);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "flex flex-none items-center gap-2 border-b-2 px-0.5 pb-3.5 text-[15px] whitespace-nowrap transition-colors",
              on
                ? "border-lib-violet text-lib-ink font-[700]"
                : "text-lib-ink/75 hover:text-lib-ink hover:border-lib-violet/40 border-transparent font-[500]"
            )}
          >
            <Icon aria-hidden className="h-4 w-4" />
            {tab.label}
          </Link>
        );
      })}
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
