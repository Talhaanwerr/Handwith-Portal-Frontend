"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { libraryApi, type ChildProfile } from "@/features/library/api";
import {
  fetchLibraryChildren,
  LIBRARY_CHILDREN_KEY,
  useActiveChildStore,
  pickActiveChild,
} from "@/features/library/active-child";
import { Avatar } from "@/features/library/profile/Avatar";
import { AddChildBlocked, ChildFormDialog } from "@/features/library/profile/ChildForm";
import { slotsUsedLabel, useChildSlots } from "@/features/library/profile/child-slots";
import { ageInYears, initialOf } from "@/features/library/profile/format";
import { ApiError } from "@/lib/api-error";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { cn } from "@/lib/utils";
import { libChip, libSoftButton, libSoftCard } from "@/features/library/theme";
import { LoadingBlocks } from "@/features/library/components/LoadingBlocks";

function bornLabel(dob: string | null): string {
  if (!dob) return "No birthday added";
  const age = ageInYears(dob);
  const born = new Date(dob).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return age != null ? `${age} ${age === 1 ? "year" : "years"} · born ${born}` : `Born ${born}`;
}

export default function LibraryChildrenPage() {
  const qc = useQueryClient();
  const storedId = useActiveChildStore((s) => s.childId);
  const setActive = useActiveChildStore((s) => s.setChildId);
  const [removing, setRemoving] = useState<ChildProfile | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [editing, setEditing] = useState<ChildProfile | null>(null);
  const [adding, setAdding] = useState(false);
  const slots = useChildSlots();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: LIBRARY_CHILDREN_KEY,
    queryFn: fetchLibraryChildren,
  });

  const children = data?.data ?? [];
  const activeKids = children.filter((c) => c.isActive);
  const viewing = pickActiveChild(activeKids, storedId);
  // same tint as the band's avatar (its order counts active children only)
  const tintOf = (child: ChildProfile, i: number) => {
    const j = activeKids.indexOf(child);
    return j >= 0 ? j : i;
  };
  const loadError =
    actionError ??
    (isError
      ? error instanceof ApiError
        ? error.message
        : "Could not load child profiles."
      : null);

  async function handleRemove() {
    if (!removing) return;
    setIsRemoving(true);
    setActionError(null);
    try {
      await libraryApi.deleteChild(removing.id);
      setRemoving(null);
      await qc.invalidateQueries({ queryKey: LIBRARY_CHILDREN_KEY });
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not remove profile.");
      setRemoving(null);
    } finally {
      setIsRemoving(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="sr-only">Children</h1>

      {loadError ? (
        <div
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200"
        >
          {loadError}
        </div>
      ) : null}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <LoadingBlocks />
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {children.map((child, i) => {
            const isViewing = child.id === viewing?.id;
            const interests = Array.isArray(child.primaryInterests) ? child.primaryInterests : [];
            return (
              <li
                key={child.id}
                className={cn(
                  libSoftCard,
                  "flex flex-col items-center px-3 pt-4 pb-3 text-center sm:px-5 sm:pt-6 sm:pb-4",
                  // the open child: a violet ring ("you are here"); turned-off ones go pale
                  isViewing && "ring-lib-violet ring-2",
                  !child.isActive && "bg-lib-cream shadow-none"
                )}
              >
                <Avatar
                  label={initialOf(child.name)}
                  tint={tintOf(child, i)}
                  size="lg"
                  className={cn("sm:h-16 sm:w-16 sm:text-2xl", !child.isActive && "opacity-60")}
                />
                <p className="text-lib-ink mt-2 max-w-full truncate text-lg font-[700] tracking-[-0.01em] sm:mt-3 sm:text-2xl">
                  {child.name}
                </p>
                <p className="text-lib-ink/75 text-[11px] sm:text-xs">
                  {bornLabel(child.dateOfBirth)}
                </p>
                <div className="mt-2 flex min-h-6 flex-wrap justify-center gap-1 sm:mt-2.5 sm:gap-1.5">
                  {interests.map((label) => (
                    <span
                      key={label}
                      className="text-lib-ink/80 bg-lib-wash rounded-full px-2 py-0.5 text-[10px] font-[600] sm:px-2.5 sm:text-[11px]"
                    >
                      {label}
                    </span>
                  ))}
                  {child.therapyChildId ? (
                    <span className="text-lib-orange-ink bg-lib-wash rounded-full px-2.5 py-0.5 text-[11px] font-[700]">
                      Therapy-linked
                    </span>
                  ) : null}
                </div>

                <div className="border-lib-track mt-3 w-full border-t pt-2.5 sm:mt-4 sm:pt-3">
                  {!child.isActive ? (
                    <span className={cn(libChip, "bg-lib-ink/10 text-lib-ink/80 h-8 px-3")}>
                      Inactive
                    </span>
                  ) : isViewing ? (
                    <span className={cn(libChip, "bg-lib-glance text-lib-ink h-8 px-3")}>
                      Viewing now
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActive(child.id)}
                      className={libSoftButton("secondary", "sm", "h-8 px-3.5 text-xs")}
                    >
                      <Eye aria-hidden className="h-3.5 w-3.5" />
                      View
                    </button>
                  )}
                </div>
                <div className="border-lib-track mt-2.5 flex w-full items-center justify-center gap-2 border-t pt-2.5 sm:mt-3 sm:pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActionError(null);
                      setEditing(child);
                    }}
                    className={libSoftButton("ghost", "sm")}
                  >
                    <Pencil aria-hidden className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemoving(child)}
                    aria-label={`Remove ${child.name}`}
                    className={libSoftButton(
                      "ghost",
                      "sm",
                      "text-lib-ink/75 w-9 px-0 hover:bg-red-50 hover:text-red-700"
                    )}
                  >
                    <Trash2 aria-hidden className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}

          {/* Add while the plan has room; when it is full, say so here instead of after a form */}
          {slots.isLoading ? null : slots.canAdd ? (
            <li>
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="group border-lib-glance-line text-lib-ink/75 hover:border-lib-violet hover:text-lib-ink flex h-full min-h-40 w-full flex-col items-center justify-center rounded-[20px] border-2 border-dashed bg-white/60 px-4 py-5 text-center transition hover:bg-white sm:min-h-64 sm:px-5 sm:py-8"
              >
                <span className="bg-lib-violet text-lib-ink grid h-11 w-11 place-items-center rounded-full sm:h-14 sm:w-14">
                  <Plus aria-hidden className="h-5 w-5 sm:h-6 sm:w-6" />
                </span>
                <span className="text-lib-ink mt-2.5 text-base font-[700] sm:mt-3 sm:text-lg">
                  Add a child
                </span>
                <span className="text-[11px] sm:text-xs">Name, birthday and interests</span>
              </button>
            </li>
          ) : (
            <li
              className={cn(libSoftCard, "col-span-2 flex items-center p-4 sm:col-span-1 sm:p-5")}
            >
              <AddChildBlocked slots={slots} />
            </li>
          )}
        </ul>
      )}

      {/* how full the plan is; when it is full, the card above already says so */}
      {slots.isLoading ? null : slots.canAdd ? (
        <p className="text-lib-ink/70 text-xs">
          {slots.tier === "PREMIUM" ? "Premium plan" : "Free plan"}: {slotsUsedLabel(slots)},{" "}
          {slots.left} left.
          {children.some((c) => !c.isActive) ? " Turned-off profiles count too." : ""}
        </p>
      ) : children.some((c) => !c.isActive) ? (
        <p className="text-lib-ink/60 text-xs">
          Turned-off profiles still use a place. Removing one frees it.
        </p>
      ) : null}

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={handleRemove}
        isLoading={isRemoving}
        variant="destructive"
        title={removing ? `Remove ${removing.name}?` : "Remove child?"}
        description="The profile leaves this account and its history can no longer be opened here. This cannot be undone from the library."
        confirmLabel="Remove"
      />

      <ChildFormDialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        child={editing}
      />
      <ChildFormDialog open={adding} onOpenChange={setAdding} />
    </div>
  );
}
