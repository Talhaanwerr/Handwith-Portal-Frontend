"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Compass, Loader2, LogOut, Plus, X } from "lucide-react";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";
import { landingFonts } from "@/features/landing/fonts";
import { useMotionOK } from "@/features/landing/motion";
import { useActiveChild } from "@/features/library/active-child";
import { Avatar } from "@/features/library/profile/Avatar";
import { initialOf } from "@/features/library/profile/format";
import { useChildSlots } from "@/features/library/profile/child-slots";
import { PROFILE_TABS, isProfileTabActive } from "@/features/library/components/ProfileSubNav";

const noSubscribe = () => () => {};

/**
 * The signed-in menu on phones: a side panel from the left with who is playing,
 * Browse, the six profile pages and Log out. The ✕, a tap outside, Escape or
 * opening a page closes it. Tablets and laptops keep the links in the header.
 */
export function MemberDrawer({
  open,
  onClose,
  onLogout,
  loggingOut,
}: {
  open: boolean;
  onClose: () => void;
  onLogout: () => void;
  loggingOut: boolean;
}) {
  // portals need document.body, which the server render does not have
  const mounted = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false
  );
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && <DrawerPanel onClose={onClose} onLogout={onLogout} loggingOut={loggingOut} />}
    </AnimatePresence>,
    document.body
  );
}

/** Mounted only while open, so the Log out question starts fresh each time. */
function DrawerPanel({
  onClose,
  onLogout,
  loggingOut,
}: {
  onClose: () => void;
  onLogout: () => void;
  loggingOut: boolean;
}) {
  const ok = useMotionOK();
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [confirming, setConfirming] = useState(false);
  const { kids, active, setActive, isLoading } = useActiveChild();
  const slots = useChildSlots();

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    // the page under the menu stays put
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, [onClose]);

  const linkClass = (on: boolean) =>
    cn(
      "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-semibold transition-colors",
      on ? "bg-lib-violet text-lib-ink" : "text-lib-ink hover:bg-lib-ink/5"
    );

  return (
    <div className={cn("lib-landing fixed inset-0 z-[70] md:hidden", landingFonts)}>
      <motion.button
        type="button"
        aria-label="Close menu"
        tabIndex={-1}
        onClick={onClose}
        className="bg-lib-ink/50 absolute inset-0"
        initial={ok ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.nav
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        data-lenis-prevent
        className="border-lib-ink text-lib-ink absolute inset-y-0 left-0 flex w-[min(84vw,320px)] flex-col overflow-y-auto border-r-2 bg-white pb-[max(1rem,env(safe-area-inset-bottom))]"
        initial={ok ? { x: "-100%" } : false}
        animate={{ x: 0 }}
        exit={ok ? { x: "-100%" } : { opacity: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 40 }}
      >
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <Link href={ROUTES.LIBRARY} onClick={onClose} className="lp-logo text-[1.35rem]">
            handwith
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="border-lib-ink grid h-10 w-10 place-items-center rounded-full border-2"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        {/* who is playing: the same choice as the profile band */}
        <div className="border-lib-ink/10 mx-4 mt-1 border-b-2 pb-3">
          <p className="text-lib-ink/55 text-[11px] font-extrabold tracking-[0.16em] uppercase">
            Playing
          </p>
          <div
            role="radiogroup"
            aria-label="Who is playing"
            className="mt-2 flex [scrollbar-width:none] items-start gap-2 overflow-x-auto"
          >
            {isLoading ? (
              <span className="text-lib-ink/60 flex h-12 items-center text-sm">
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden /> Loading
              </span>
            ) : null}
            {kids.map((kid, i) => {
              const on = kid.id === active?.id;
              return (
                <button
                  key={kid.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setActive(kid.id)}
                  className="flex w-14 flex-none flex-col items-center gap-1"
                >
                  <span
                    className={cn(
                      "rounded-full p-[2px]",
                      on ? "ring-lib-violet ring-[3px]" : "ring-2 ring-transparent"
                    )}
                  >
                    <Avatar label={initialOf(kid.name)} tint={i} size="md" className="h-10 w-10" />
                  </span>
                  <span
                    className={cn(
                      "max-w-full truncate text-xs",
                      on ? "font-extrabold" : "text-lib-ink/70"
                    )}
                  >
                    {kid.name}
                  </span>
                </button>
              );
            })}
            {/* only while the plan has room; the Children page says when it is full */}
            {slots.canAdd ? (
              <Link
                href={ROUTES.LIBRARY_SETUP_CHILD}
                onClick={onClose}
                className="flex w-14 flex-none flex-col items-center gap-1"
              >
                <span className="p-[2px]">
                  <span className="border-lib-ink/30 text-lib-ink/60 grid h-10 w-10 place-items-center rounded-full border-2 border-dashed">
                    <Plus className="h-4 w-4" aria-hidden />
                  </span>
                </span>
                <span className="text-lib-ink/70 text-xs">Add</span>
              </Link>
            ) : null}
          </div>
        </div>

        <ul className="mt-2 space-y-0.5 px-2">
          <li>
            <Link
              href={ROUTES.LIBRARY_BROWSE}
              onClick={onClose}
              aria-current={pathname === ROUTES.LIBRARY_BROWSE ? "page" : undefined}
              className={linkClass(pathname === ROUTES.LIBRARY_BROWSE)}
            >
              <Compass className="h-[18px] w-[18px]" aria-hidden /> Browse games
            </Link>
          </li>
          {PROFILE_TABS.map((tab) => {
            const on = isProfileTabActive(pathname, tab);
            const Icon = tab.icon;
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  onClick={onClose}
                  aria-current={on ? "page" : undefined}
                  className={linkClass(on)}
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden /> {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Log out asks first, in place */}
        <div className="mt-auto px-4 pt-4">
          {confirming ? (
            <div className="border-lib-ink/15 rounded-2xl border-2 p-3">
              <p className="text-sm font-semibold">Log out of Handwith on this device?</p>
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={onLogout}
                  disabled={loggingOut}
                  className="bg-lib-ink flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-sm font-extrabold text-white disabled:opacity-60"
                >
                  {loggingOut ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
                  Log out
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="border-lib-ink flex-1 rounded-full border-2 py-2 text-sm font-extrabold"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="text-lib-ink/70 hover:text-lib-ink flex items-center gap-2 px-1 py-2 text-sm font-extrabold"
            >
              <LogOut className="h-4 w-4" aria-hidden /> Log out
            </button>
          )}
        </div>
      </motion.nav>
    </div>
  );
}
