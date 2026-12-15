"use client";

import { useQuery } from "@tanstack/react-query";
import { useLibrary } from "@/providers/library-provider";
import { useAuthStore } from "@/store/auth-store";
import { useLibraryAuthStore } from "@/features/library/auth-store";
import { readLibrarySessionCookie } from "@/lib/library-session-cookie";
import { fetchLibraryChildren, LIBRARY_CHILDREN_KEY } from "@/features/library/active-child";

/** The backend's CHILD_LIMITS (library-children.service.ts): keep the two in step. */
export const CHILD_LIMITS = { FREE: 1, PREMIUM: 5 } as const;

export type LibraryPlan = keyof typeof CHILD_LIMITS;

/** The parent's plan and email state. Portal (therapy-centre) parents count as Premium. */
export function useLibraryAccount(): { tier: LibraryPlan; verified: boolean } {
  const { authMode } = useLibrary();
  const portalUser = useAuthStore((s) => s.user);
  const libraryUser = useLibraryAuthStore((s) => s.user);
  if (authMode === "portal") {
    return { tier: "PREMIUM", verified: portalUser?.emailVerified ?? true };
  }
  const session = readLibrarySessionCookie();
  const tier = libraryUser?.tier ?? session?.tier ?? "FREE";
  return {
    tier: tier === "PREMIUM" ? "PREMIUM" : "FREE",
    verified: libraryUser?.emailVerified ?? session?.emailVerified ?? false,
  };
}

export type ChildSlots = {
  tier: LibraryPlan;
  /** Profiles that take a place: every child not removed, turned-off ones included. */
  used: number;
  limit: number;
  left: number;
  /** Why a new child cannot be added right now, or null when one can. */
  blocked: "limit" | "unverified" | null;
  canAdd: boolean;
  isLoading: boolean;
};

/**
 * How many child places the plan has left, so Add can say "full" before the
 * parent fills in a form (the backend refuses the save with the same rule).
 */
export function useChildSlots(): ChildSlots {
  const { tier, verified } = useLibraryAccount();
  const query = useQuery({ queryKey: LIBRARY_CHILDREN_KEY, queryFn: fetchLibraryChildren });
  const used = query.data?.data?.length ?? 0;
  const limit = CHILD_LIMITS[tier];
  const left = Math.max(0, limit - used);
  const blocked = !verified ? "unverified" : left === 0 ? "limit" : null;
  return {
    tier,
    used,
    limit,
    left,
    blocked,
    canAdd: !query.isLoading && blocked === null,
    isLoading: query.isLoading,
  };
}

/** "1 of 1 child profile used" for the plan. */
export function slotsUsedLabel(s: Pick<ChildSlots, "used" | "limit">): string {
  return `${s.used} of ${s.limit} child ${s.limit === 1 ? "profile" : "profiles"} used`;
}

/** One sentence on why Add is not offered. */
export function blockedMessage(s: Pick<ChildSlots, "blocked" | "tier" | "limit">): string {
  if (s.blocked === "unverified") return "Verify your email to add a child profile.";
  return s.tier === "FREE"
    ? "The Free plan has room for 1 child profile. Premium has room for 5."
    : `Premium has room for ${s.limit} child profiles.`;
}
