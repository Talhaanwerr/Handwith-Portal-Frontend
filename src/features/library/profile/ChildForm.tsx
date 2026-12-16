"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Lock } from "lucide-react";
import { ROUTES } from "@/constants";
import { INTEREST_OPTIONS, libraryApi, type ChildProfile } from "@/features/library/api";
import { LIBRARY_CHILDREN_KEY, useActiveChildStore } from "@/features/library/active-child";
import { libraryFonts } from "@/features/library/fonts";
import { landingFonts } from "@/features/landing/fonts";
import {
  blockedMessage,
  slotsUsedLabel,
  useChildSlots,
  type ChildSlots,
} from "@/features/library/profile/child-slots";
import { libFormLabels, libInput, libLink, libSoftButton } from "@/features/library/theme";
import { ApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/** Today as YYYY-MM-DD in the parent's own time zone (the date box's latest day). */
function todayIso(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/**
 * The one child form: name, birthday and interests, plus "Active" when editing.
 * Adding and editing both use it, in the dialog or on the Add page, with one Save.
 */
export function ChildForm({
  child,
  onCancel,
  onSaved,
  className,
}: {
  /** The child to edit; leave out to add a new one. */
  child?: ChildProfile | null;
  onCancel?: () => void;
  onSaved: (saved: ChildProfile | null) => void;
  className?: string;
}) {
  const qc = useQueryClient();
  const setActive = useActiveChildStore((s) => s.setChildId);
  const dobId = useId();
  const [name, setName] = useState(child?.name ?? "");
  const [dob, setDob] = useState(child?.dateOfBirth ? child.dateOfBirth.slice(0, 10) : "");
  const [interests, setInterests] = useState<string[]>(
    Array.isArray(child?.primaryInterests) ? child.primaryInterests : []
  );
  const [active, setActiveFlag] = useState(child?.isActive ?? true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const today = todayIso();
  // the date box's max stops the picker, but a typed date can still go past it
  const dobError = dob && dob > today ? "A birthday can't be in the future." : undefined;
  const canSave = name.trim().length > 0 && !dobError && !saving;

  function toggleInterest(label: string) {
    setInterests((prev) =>
      prev.includes(label) ? prev.filter((i) => i !== label) : [...prev, label]
    );
  }

  async function save() {
    if (!canSave) return;
    setSaving(true);
    setError(null);
    try {
      let saved: ChildProfile | null;
      if (child) {
        const res = await libraryApi.updateChild(child.id, {
          name: name.trim(),
          dateOfBirth: dob || undefined,
          primaryInterests: interests,
          isActive: active,
        });
        saved = res.data ?? null;
      } else {
        const res = await libraryApi.createChild({
          name: name.trim(),
          dateOfBirth: dob || undefined,
          primaryInterests: interests,
        });
        saved = res.data ?? null;
        if (saved) {
          const added = saved;
          // in the list straight away, so the tabs can switch to the new child at once
          qc.setQueryData<Awaited<ReturnType<typeof libraryApi.listChildren>>>(
            LIBRARY_CHILDREN_KEY,
            (old) => (old ? { ...old, data: [...(old.data ?? []), added] } : old)
          );
          // the parent just added this child, so the profile tabs show them next
          setActive(added.id);
        }
      }
      onSaved(saved);
      void qc.invalidateQueries({ queryKey: LIBRARY_CHILDREN_KEY });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : child
            ? "Could not update the profile."
            : "Could not save the profile."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className={cn("space-y-4", libFormLabels, className)}
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      {error ? (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200"
        >
          {error}
        </p>
      ) : null}
      <FormField label="Child name" required>
        <Input
          className={libInput}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="off"
          maxLength={80}
        />
      </FormField>
      <FormField label="Date of birth" htmlFor={dobId} error={dobError}>
        <Input
          id={dobId}
          className={libInput}
          type="date"
          max={today}
          value={dob}
          onChange={(e) => setDob(e.target.value)}
          aria-invalid={dobError ? true : undefined}
        />
      </FormField>
      <fieldset className="space-y-2">
        <legend className="text-lib-ink text-sm font-bold">
          Interests <span className="text-lib-ink/55 font-semibold">(optional)</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {INTEREST_OPTIONS.map((label) => {
            const selected = interests.includes(label);
            return (
              <button
                key={label}
                type="button"
                onClick={() => toggleInterest(label)}
                aria-pressed={selected}
                className={cn(
                  "rounded-full border-2 px-3 py-1 text-xs font-semibold transition-colors",
                  selected
                    ? "border-lib-violet bg-lib-glance text-lib-ink"
                    : "border-lib-ink/15 text-lib-ink hover:border-lib-ink/40 bg-white"
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </fieldset>
      {child ? (
        <label className="text-lib-ink flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="accent-lib-violet h-4 w-4"
            checked={active}
            onChange={(e) => setActiveFlag(e.target.checked)}
          />
          Active (turn off to hide this child; history is kept)
        </label>
      ) : null}

      <div className="flex justify-end gap-2 pt-1">
        {onCancel ? (
          <button
            type="button"
            className={libSoftButton("secondary", "sm")}
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>
        ) : null}
        <button
          type="submit"
          className={libSoftButton("primary", "sm", "min-w-20")}
          disabled={!canSave}
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
        </button>
      </div>
    </form>
  );
}

/** Shown instead of the Add form when the plan is full or the email is not verified yet. */
export function AddChildBlocked({
  slots,
  className,
}: {
  slots: Pick<ChildSlots, "blocked" | "tier" | "limit" | "used">;
  className?: string;
}) {
  return (
    <div className={cn("text-lib-ink flex items-start gap-3", className)}>
      <span className="bg-lib-glance grid h-9 w-9 flex-none place-items-center rounded-full">
        <Lock aria-hidden className="h-4 w-4" />
      </span>
      <div className="min-w-0 space-y-1 text-sm">
        {slots.blocked === "limit" ? <p className="font-bold">{slotsUsedLabel(slots)}</p> : null}
        <p className="text-lib-ink/70">{blockedMessage(slots)}</p>
        {slots.blocked === "limit" && slots.tier === "FREE" ? (
          <Link href={ROUTES.LIBRARY_PROFILE_PLAN} className={cn(libLink, "inline-block")}>
            Compare plans
          </Link>
        ) : null}
      </div>
    </div>
  );
}

/** Add or edit a child in a dialog. Opening it to add when the plan is full shows why instead. */
export function ChildFormDialog({
  open,
  onOpenChange,
  child,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  child?: ChildProfile | null;
}) {
  const slots = useChildSlots();
  const adding = !child;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          libraryFonts,
          landingFonts,
          "lib-landing text-lib-ink max-w-md rounded-[24px] border-0 shadow-[0_16px_48px_rgba(60,40,140,0.18)]"
        )}
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-[700] tracking-[-0.01em]">
            {adding ? "Add a child" : `Edit ${child.name}`}
          </DialogTitle>
          <DialogDescription>
            {adding
              ? "Name, birthday and interests. You can change them later."
              : child.therapyChildId
                ? "Therapy-linked profiles can still update library fields. Therapy-sourced identity stays linked."
                : "Change the name, birthday or interests. Turning a profile off keeps its history."}
          </DialogDescription>
        </DialogHeader>
        {/* mounts with the dialog, so the form opens fresh every time */}
        <DialogBody child={child} slots={slots} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function DialogBody({
  child,
  slots,
  onClose,
}: {
  child?: ChildProfile | null;
  slots: ChildSlots;
  onClose: () => void;
}) {
  // once saved, keep the form through the closing fade (the new child may fill the plan)
  const [saved, setSaved] = useState(false);
  if (!child && slots.blocked && !saved) return <AddChildBlocked slots={slots} />;
  return (
    <ChildForm
      child={child}
      onCancel={onClose}
      onSaved={() => {
        setSaved(true);
        onClose();
      }}
    />
  );
}
