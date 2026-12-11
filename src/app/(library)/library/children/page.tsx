"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { INTEREST_OPTIONS, libraryApi, type ChildProfile } from "@/features/library/api";
import {
  LIBRARY_CHILDREN_KEY,
  useActiveChildStore,
  pickActiveChild,
} from "@/features/library/active-child";
import { ensureLibraryAccessToken } from "@/features/library/ensure-access-token";
import { libraryFonts } from "@/features/library/fonts";
import { Avatar } from "@/features/library/profile/Avatar";
import { ageInYears, initialOf } from "@/features/library/profile/format";
import { ApiError } from "@/lib/api-error";
import { ROUTES } from "@/constants";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { libButton, libCard, libChip, libFormLabels, libInput } from "@/features/library/theme";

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
  const [editName, setEditName] = useState("");
  const [editDob, setEditDob] = useState("");
  const [editInterests, setEditInterests] = useState<string[]>([]);
  const [editActive, setEditActive] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: LIBRARY_CHILDREN_KEY,
    queryFn: async () => {
      await ensureLibraryAccessToken();
      return libraryApi.listChildren();
    },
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

  function openEdit(child: ChildProfile) {
    setEditing(child);
    setEditName(child.name);
    setEditDob(child.dateOfBirth ? child.dateOfBirth.slice(0, 10) : "");
    setEditInterests(Array.isArray(child.primaryInterests) ? child.primaryInterests : []);
    setEditActive(child.isActive);
    setActionError(null);
  }

  function toggleInterest(label: string) {
    setEditInterests((prev) =>
      prev.includes(label) ? prev.filter((i) => i !== label) : [...prev, label]
    );
  }

  async function handleSaveEdit() {
    if (!editing) return;
    setIsSaving(true);
    setActionError(null);
    try {
      await libraryApi.updateChild(editing.id, {
        name: editName.trim(),
        dateOfBirth: editDob || undefined,
        primaryInterests: editInterests,
        isActive: editActive,
      });
      setEditing(null);
      await qc.invalidateQueries({ queryKey: LIBRARY_CHILDREN_KEY });
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not update profile.");
    } finally {
      setIsSaving(false);
    }
  }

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
          <Loader2 className="text-lib-violet h-8 w-8 animate-spin" />
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {children.map((child, i) => {
            const isViewing = child.id === viewing?.id;
            const interests = Array.isArray(child.primaryInterests) ? child.primaryInterests : [];
            return (
              <li
                key={child.id}
                className={cn(
                  libCard,
                  "flex flex-col items-center px-5 pt-6 pb-4 text-center",
                  isViewing && "border-lib-violet shadow-[0_5px_0_#573aff]",
                  !child.isActive && "bg-lib-cream"
                )}
              >
                <Avatar
                  label={initialOf(child.name)}
                  tint={tintOf(child, i)}
                  size="xl"
                  className={cn(!child.isActive && "opacity-60")}
                />
                <p className="font-heading text-lib-ink mt-3 text-2xl font-semibold">
                  {child.name}
                </p>
                <p className="text-lib-ink/60 text-xs">{bornLabel(child.dateOfBirth)}</p>
                <div className="mt-2.5 flex min-h-6 flex-wrap justify-center gap-1.5">
                  {interests.map((label) => (
                    <span
                      key={label}
                      className="bg-lib-cream text-lib-ink/75 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    >
                      {label}
                    </span>
                  ))}
                  {child.therapyChildId ? (
                    <span className="bg-lib-violet-soft text-lib-violet rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                      Therapy-linked
                    </span>
                  ) : null}
                </div>

                <div className="border-lib-ink/5 mt-4 w-full border-t-2 pt-3">
                  {!child.isActive ? (
                    <span className={cn(libChip, "bg-lib-ink/10 text-lib-ink/60 h-8 px-3")}>
                      Inactive
                    </span>
                  ) : isViewing ? (
                    <span
                      className={cn(
                        libChip,
                        "border-lib-ink bg-lib-neon text-lib-ink h-8 border-2 px-3"
                      )}
                    >
                      Viewing now
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActive(child.id)}
                      className={libButton("secondary", "sm", "h-8 px-3.5 text-xs")}
                    >
                      <Eye aria-hidden className="h-3.5 w-3.5" />
                      View
                    </button>
                  )}
                </div>
                <div className="border-lib-ink/5 mt-3 flex w-full items-center justify-center gap-2 border-t-2 pt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(child)}
                    className={libButton("ghost", "sm")}
                  >
                    <Pencil aria-hidden className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemoving(child)}
                    aria-label={`Remove ${child.name}`}
                    className={libButton(
                      "ghost",
                      "sm",
                      "text-lib-ink/60 w-9 px-0 hover:bg-red-50 hover:text-red-700"
                    )}
                  >
                    <Trash2 aria-hidden className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}

          <li>
            <Link
              href={ROUTES.LIBRARY_SETUP_CHILD}
              className="group border-lib-ink/25 text-lib-ink/60 hover:border-lib-violet hover:text-lib-ink flex h-full min-h-64 flex-col items-center justify-center rounded-3xl border-2 border-dashed px-5 py-8 text-center transition hover:bg-white"
            >
              <span className="border-lib-ink bg-lib-violet grid h-14 w-14 place-items-center rounded-full border-2 text-white shadow-[0_3px_0_#1b2547] transition group-hover:-translate-y-0.5">
                <Plus aria-hidden className="h-6 w-6" />
              </span>
              <span className="font-heading text-lib-ink mt-3 text-lg font-semibold">
                Add a child
              </span>
              <span className="text-xs">Name, birthday and interests</span>
            </Link>
          </li>
        </ul>
      )}

      <p className="text-lib-ink/50 text-xs">
        Free accounts can add 1 child. Premium accounts can add up to 5.
      </p>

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

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent
          className={cn(
            libraryFonts,
            "border-lib-ink text-lib-ink max-w-md rounded-3xl border-2 shadow-[0_6px_0_#1b2547]"
          )}
        >
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              Edit {editing?.name ?? "child"}
            </DialogTitle>
            <DialogDescription>
              {editing?.therapyChildId
                ? "Therapy-linked profiles can still update library fields. Therapy-sourced identity stays linked."
                : "Change the name, birthday or interests. Turning a profile off keeps its history."}
            </DialogDescription>
          </DialogHeader>

          <div className={cn("space-y-4", libFormLabels)}>
            <FormField label="Child name" required>
              <Input
                className={libInput}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </FormField>
            <FormField label="Date of birth">
              <Input
                className={libInput}
                type="date"
                value={editDob}
                onChange={(e) => setEditDob(e.target.value)}
              />
            </FormField>
            <div className="space-y-2">
              <p className="text-lib-ink text-sm font-semibold">Interests</p>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((label) => {
                  const selected = editInterests.includes(label);
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => toggleInterest(label)}
                      aria-pressed={selected}
                      className={cn(
                        "rounded-full border-2 px-3 py-1 text-xs font-semibold transition-colors",
                        selected
                          ? "border-lib-violet bg-lib-violet text-white"
                          : "border-lib-ink/15 text-lib-ink hover:border-lib-ink/40 bg-white"
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
            <label className="text-lib-ink flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="accent-lib-violet h-4 w-4"
                checked={editActive}
                onChange={(e) => setEditActive(e.target.checked)}
              />
              Active (turn off to hide this child; history is kept)
            </label>
          </div>

          <DialogFooter>
            <button
              type="button"
              className={libButton("secondary", "sm")}
              onClick={() => setEditing(null)}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="button"
              className={libButton("primary", "sm", "min-w-20")}
              onClick={handleSaveEdit}
              disabled={isSaving || !editName.trim()}
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
