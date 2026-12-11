"use client";

import Link from "next/link";
import { BadgeCheck, Plus, Star } from "lucide-react";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";
import { useActiveChild } from "@/features/library/active-child";
import { Avatar, PARENT_TINT } from "@/features/library/profile/Avatar";
import { LogoutButton } from "@/features/library/profile/LogoutButton";
import { initialOf } from "@/features/library/profile/format";
import { libChip, libPlanChip } from "@/features/library/theme";

export type ProfileParent = {
  name: string;
  initials: string;
  email: string | null;
  tier: "FREE" | "PREMIUM";
  verified: boolean;
};

/**
 * Style B header band, the same on every profile tab: the parent with plan and
 * email chips, the children as avatars to switch between ("Viewing"), and Log out.
 * Violet like a landing scene: white text, the brights as small stickers on it.
 */
export function ProfileBand({
  parent,
  onLogout,
  loggingOut,
}: {
  parent: ProfileParent;
  onLogout: () => void;
  loggingOut?: boolean;
}) {
  const { kids, active, setActive, isLoading } = useActiveChild();

  return (
    <div className="bg-lib-violet relative flex flex-col gap-5 rounded-t-[26px] px-5 pt-5 pb-4 text-white sm:px-7 sm:pt-6 lg:flex-row lg:items-center lg:justify-between">
      {/* two soft rings, like the landing's scene shapes; clipped in their own box so the
          Log out popover can still hang below the band */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-t-[26px]"
      >
        <span className="absolute -top-16 -right-10 h-48 w-48 rounded-full border-[18px] border-white/[0.08]" />
        <span className="absolute -bottom-20 left-1/3 h-40 w-40 rounded-full border-[14px] border-white/[0.06]" />
      </span>

      <div className="relative flex min-w-0 items-center gap-4">
        <Avatar
          label={parent.initials}
          tint={PARENT_TINT}
          size="xl"
          className="shadow-[0_4px_0_#1b2547]"
        />
        <div className="min-w-0">
          {parent.name ? (
            <p className="font-heading truncate text-2xl font-semibold">{parent.name}</p>
          ) : (
            <span
              aria-label="Loading your name"
              className="my-1.5 block h-6 w-40 animate-pulse rounded-md bg-white/25"
            />
          )}
          {parent.email ? <p className="truncate text-sm text-white/85">{parent.email}</p> : null}
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className={cn(libChip, libPlanChip[parent.tier], "border-lib-ink border-2")}>
              <Star aria-hidden className="h-3 w-3" />
              {parent.tier === "PREMIUM" ? "Premium plan" : "Free plan"}
            </span>
            {parent.verified ? (
              <span className={cn(libChip, "border-2 border-white/30 text-white")}>
                <BadgeCheck aria-hidden className="h-3 w-3" />
                Email verified
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="relative flex items-end justify-between gap-3 sm:gap-4 lg:justify-end">
        <div className="flex min-w-0 items-end gap-3">
          <span className="hidden pb-6 text-[11px] font-extrabold tracking-[0.16em] text-white/75 uppercase sm:block">
            Viewing
          </span>
          <div
            role="radiogroup"
            aria-label="Viewing child"
            className="flex min-w-0 items-start gap-1.5 overflow-x-auto sm:gap-2.5"
          >
            {isLoading ? <span className="pb-6 text-sm text-white/75">Loading…</span> : null}
            {kids.map((kid, i) => {
              const on = kid.id === active?.id;
              return (
                <button
                  key={kid.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setActive(kid.id)}
                  className="group flex w-14 flex-none flex-col items-center gap-1"
                >
                  <span
                    className={cn(
                      "rounded-full p-[3px] transition",
                      on
                        ? "ring-lib-neon ring-[3px]"
                        : "ring-2 ring-transparent group-hover:ring-white/40"
                    )}
                  >
                    <Avatar label={initialOf(kid.name)} tint={i} size="lg" />
                  </span>
                  <span
                    className={cn(
                      "max-w-full truncate text-xs",
                      on ? "font-extrabold text-white" : "text-white/80 group-hover:text-white"
                    )}
                  >
                    {kid.name}
                  </span>
                </button>
              );
            })}
            <Link
              href={ROUTES.LIBRARY_SETUP_CHILD}
              className="group flex w-14 flex-none flex-col items-center gap-1"
            >
              <span className="p-[3px]">
                <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-dashed border-white/50 text-white/80 transition group-hover:border-white group-hover:text-white">
                  <Plus aria-hidden className="h-5 w-5" />
                </span>
              </span>
              <span className="text-xs text-white/80 group-hover:text-white">Add</span>
            </Link>
          </div>
        </div>
        <div className="pb-6">
          <LogoutButton onLogout={onLogout} loggingOut={loggingOut} />
        </div>
      </div>
    </div>
  );
}
