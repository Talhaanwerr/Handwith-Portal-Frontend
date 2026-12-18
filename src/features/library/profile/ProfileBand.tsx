"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Plus } from "lucide-react";
import { ROUTES } from "@/constants";
import { useActiveChild } from "@/features/library/active-child";
import { isProfileTabActive, PROFILE_TABS } from "@/features/library/components/ProfileSubNav";
import { Avatar, PARENT_TINT } from "@/features/library/profile/Avatar";
import { ChildFormDialog } from "@/features/library/profile/ChildForm";
import {
  slotsUsedLabel,
  useChildSlots,
  type ChildSlots,
} from "@/features/library/profile/child-slots";
import { initialOf } from "@/features/library/profile/format";
import { LibMenuSelect } from "@/features/library/components/LibMenuSelect";

export type ProfileParent = {
  name: string;
  initials: string;
  email: string | null;
  tier: "FREE" | "PREMIUM";
  verified: boolean;
};

/**
 * The top of every profile tab, inside the white profile container. From md up: the parent
 * (name in Massilia Black, email, plan) on the left, and a "Viewing" chip on the right that
 * switches child (or adds one) and says how full the plan is. On phones, one line: the tab's
 * name and the same picker (the header's menu has the tabs and Log out).
 * Log out lives in the header only.
 */
export function ProfileBand({ parent }: { parent: ProfileParent }) {
  const pathname = usePathname();
  const { kids, active, setActive, isLoading } = useActiveChild();
  const slots = useChildSlots();
  const [adding, setAdding] = useState(false);
  // the Children tab has its own Add card and plan line
  const onChildrenTab =
    pathname.startsWith(ROUTES.LIBRARY_CHILDREN) || pathname.startsWith(ROUTES.LIBRARY_SETUP_CHILD);
  const showAdd = !onChildrenTab && !slots.isLoading;
  const tabLabel = PROFILE_TABS.find((t) => isProfileTabActive(pathname, t))?.label ?? "Profile";

  const picker = (
    <ViewingPicker
      kids={kids}
      active={active}
      isLoading={isLoading}
      canAdd={showAdd && slots.canAdd}
      onPick={setActive}
      onAdd={() => setAdding(true)}
    />
  );

  return (
    <>
      {/* phones and small tablets: one line */}
      <div className="text-lib-ink flex items-center justify-between gap-3 py-2 pr-2 pl-4 md:hidden">
        <p className="min-w-0 truncate text-lg font-[700]">{tabLabel}</p>
        {picker}
      </div>

      {/* md and up */}
      <div className="text-lib-ink hidden items-center justify-between gap-6 px-8 pt-7 md:flex">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar
            label={parent.initials}
            tint={PARENT_TINT}
            size="xl"
            className="bg-white ring-4 ring-white/40"
          />
          <div className="min-w-0">
            {parent.name ? (
              <p className="truncate text-[33px] leading-[1.1] font-[800] tracking-[-0.02em] [font-stretch:104%]">
                {parent.name}
              </p>
            ) : (
              <span
                aria-label="Loading your name"
                className="bg-lib-ink/10 my-1.5 block h-7 w-44 animate-pulse rounded-md"
              />
            )}
            {parent.email ? (
              <p className="text-lib-ink/85 truncate text-[15px] font-[400]">{parent.email}</p>
            ) : null}
            <p className="text-lib-ink/85 mt-1.5 flex items-center gap-2 text-[13px] font-[600]">
              <Link href={ROUTES.LIBRARY_PROFILE_PLAN} className="hover:text-lib-ink">
                {parent.tier === "PREMIUM" ? "Premium plan" : "Free plan"}
              </Link>
              {parent.verified ? (
                <>
                  <i aria-hidden className="h-[3px] w-[3px] rounded-full bg-current" />
                  Email verified
                </>
              ) : null}
            </p>
          </div>
        </div>

        <div className="flex flex-none items-center gap-2">
          {picker}
          {!onChildrenTab && !slots.isLoading && active ? <SlotsNote slots={slots} /> : null}
        </div>
      </div>

      <ChildFormDialog open={adding} onOpenChange={setAdding} />
    </>
  );
}

type Kid = ReturnType<typeof useActiveChild>["kids"][number];

/**
 * The "Viewing" chip: the open child's initial and name. With more than one child (or room
 * to add one) it opens the Library's own dropdown (LibMenuSelect), not the browser's list.
 */
function ViewingPicker({
  kids,
  active,
  isLoading,
  canAdd,
  onPick,
  onAdd,
}: {
  kids: Kid[];
  active: Kid | null | undefined;
  isLoading: boolean;
  canAdd: boolean;
  onPick: (id: string) => void;
  onAdd: () => void;
}) {
  if (isLoading) return <span className="text-lib-ink/75 text-sm">Loading…</span>;
  if (!active) {
    return canAdd ? (
      <button
        type="button"
        onClick={onAdd}
        className="bg-lib-wash hover:bg-lib-lilac text-lib-ink flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-[700] transition"
      >
        <Plus aria-hidden className="h-4 w-4" />
        Add a child
      </button>
    ) : null;
  }
  const switchable = kids.length > 1 || canAdd;
  const chip = (
    <span className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden
        className="grid h-[34px] w-[34px] flex-none place-items-center rounded-full bg-white font-[700]"
      >
        {initialOf(active.name)}
      </span>
      <span className="min-w-0 truncate">
        <span className="hidden sm:inline">Viewing </span>
        <span className="font-[700]">{active.name}</span>
      </span>
    </span>
  );
  if (!switchable) {
    return (
      <span className="bg-lib-wash text-lib-ink flex min-w-0 items-center rounded-full py-1.5 pr-4 pl-1.5 text-sm">
        {chip}
      </span>
    );
  }
  return (
    <LibMenuSelect
      label="Viewing child"
      value={active.id}
      options={kids.map((kid) => ({
        value: kid.id,
        label: kid.name,
        lead: (
          <span
            aria-hidden
            className="bg-lib-wash grid h-7 w-7 flex-none place-items-center rounded-full text-[13px] font-[700]"
          >
            {initialOf(kid.name)}
          </span>
        ),
      }))}
      onChange={onPick}
      action={canAdd ? { label: "Add a child", onSelect: onAdd } : undefined}
    >
      <button
        type="button"
        className="bg-lib-wash text-lib-ink hover:bg-lib-lilac focus-visible:outline-lib-violet data-[state=open]:bg-lib-lilac flex min-w-0 items-center gap-2 rounded-full py-1.5 pr-3 pl-1.5 text-sm transition-colors focus-visible:outline-2"
      >
        {chip}
        <ChevronDown
          aria-hidden
          className="h-4 w-4 flex-none transition-transform duration-200 [[data-state=open]>&]:rotate-180"
        />
      </button>
    </LibMenuSelect>
  );
}

/** "1 of 1 child" beside the chip; on a full Free plan it links to the plans. */
function SlotsNote({ slots }: { slots: ChildSlots }) {
  const text = `${slots.used} of ${slots.limit} ${slots.limit === 1 ? "child" : "children"}`;
  if (slots.blocked === "unverified") {
    return <span className="text-lib-ink/75 text-[13px]">Verify email to add</span>;
  }
  return slots.blocked === "limit" && slots.tier === "FREE" ? (
    <Link
      href={ROUTES.LIBRARY_PROFILE_PLAN}
      title={slotsUsedLabel(slots)}
      className="text-lib-ink/75 hover:text-lib-orange-ink text-[13px] underline-offset-2 hover:underline"
    >
      {text}
    </Link>
  ) : (
    <span className="text-lib-ink/75 text-[13px]">{text}</span>
  );
}
