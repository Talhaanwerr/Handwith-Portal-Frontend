"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "../profile/Avatar";
import { libButton, libEyebrow } from "../theme";
import type { ChildProfile } from "../api";

type Props = {
  childrenList: ChildProfile[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
  isStarting?: boolean;
};

/** "Who is playing?" before a tracked play: one big choice per child, then Play. */
export function ChildSelectModal({
  childrenList,
  selectedId,
  onSelect,
  onConfirm,
  onCancel,
  isStarting,
}: Props) {
  return (
    <div className="bg-lib-ink/50 fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="child-select-title"
        className="border-lib-ink text-lib-ink w-full max-w-md space-y-5 rounded-[28px] border-2 bg-white p-6 shadow-[0_6px_0_#1b2547]"
      >
        <div className="space-y-1">
          <p className={libEyebrow}>Before we start</p>
          <h2 id="child-select-title" className="font-heading text-lib-ink text-2xl font-semibold">
            Who is playing?
          </h2>
          <p className="text-lib-ink/65 text-sm">
            Choose a child profile so we can track this play.
          </p>
        </div>

        <ul className="space-y-2.5">
          {childrenList.map((child, i) => {
            const selected = selectedId === child.id;
            return (
              <li key={child.id}>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelect(child.id)}
                  className={cn(
                    "font-heading flex w-full items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left text-lg font-semibold transition",
                    selected
                      ? "border-lib-violet bg-lib-violet-soft text-lib-ink shadow-[0_4px_0_var(--color-lib-violet)]"
                      : "border-lib-ink/15 text-lib-ink hover:border-lib-ink/40 bg-white"
                  )}
                >
                  <Avatar label={child.name.charAt(0).toUpperCase()} tint={i} size="lg" />
                  <span className="min-w-0 flex-1 truncate">{child.name}</span>
                  <span
                    aria-hidden
                    className={cn(
                      "grid h-7 w-7 flex-none place-items-center rounded-full border-2",
                      selected
                        ? "border-lib-ink bg-lib-violet text-lib-ink"
                        : "border-lib-ink/20 bg-white"
                    )}
                  >
                    {selected ? <Check className="h-4 w-4" strokeWidth={3} /> : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            className={libButton("secondary", "md", "flex-1")}
            onClick={onCancel}
            disabled={isStarting}
          >
            Cancel
          </button>
          <button
            type="button"
            className={libButton("primary", "md", "flex-1")}
            onClick={onConfirm}
            disabled={!selectedId || isStarting}
          >
            {isStarting ? "Starting…" : "Play now"}
          </button>
        </div>
      </div>
    </div>
  );
}
