"use client";

import { useEffect, useRef, useState } from "react";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { libButton } from "@/features/library/theme";

/**
 * Log out asks first, in a small popover right under the button (style B).
 * The page is not dimmed; Escape or a click outside closes it.
 */
export function LogoutButton({
  onLogout,
  loggingOut,
}: {
  onLogout: () => void;
  loggingOut?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    confirmRef.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={loggingOut ? "Signing out" : "Log out"}
        disabled={loggingOut}
        // icon only on phones, where the band has no room for the word
        className={libButton(
          "secondary",
          "sm",
          cn("px-3 sm:px-4", open && "bg-lib-neon hover:bg-lib-neon")
        )}
      >
        <LogOut aria-hidden className="h-4 w-4" />
        <span className="hidden sm:inline">{loggingOut ? "Signing out…" : "Log out"}</span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Log out?"
          className="border-lib-ink text-lib-ink absolute top-full right-0 z-40 mt-3 w-72 rounded-3xl border-2 bg-white p-4 shadow-[0_6px_0_#1b2547]"
        >
          <p className="font-heading text-base font-semibold">Log out?</p>
          <p className="text-lib-ink/65 mt-1 text-sm leading-snug">
            Plays are saved. You can sign back in any time with your email and password.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                trigger.current?.focus();
              }}
              className={libButton("secondary", "sm")}
            >
              Cancel
            </button>
            <button
              ref={confirmRef}
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className={libButton("primary", "sm")}
            >
              <LogOut aria-hidden className="h-4 w-4" />
              Log out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
