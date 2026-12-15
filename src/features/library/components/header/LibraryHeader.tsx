"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  Compass,
  House,
  LogOut,
  Menu,
  Plus,
  Search,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";
import type { ChildProfile } from "@/features/library/api";
import { useActiveChild } from "@/features/library/active-child";
import {
  isProfileSectionPath,
  isProfileTabActive,
  PROFILE_TABS,
} from "@/features/library/components/ProfileSubNav";
import { libraryFonts } from "@/features/library/fonts";
import { Avatar, PARENT_TINT } from "@/features/library/profile/Avatar";
import { libButton, libEyebrow, libPlanChip } from "@/features/library/theme";

/**
 * Library header, option B ("one bar, one menu"), laid out like Nex Playground's bar:
 * - desktop: Home / Browse / Profile on the left (the current one a violet pill), the
 *   Handwith word mark in the middle with its orange "Library" sticker, then search that is
 *   always open and one "me" menu with who's playing, the six profile tabs and Log out;
 * - phone: ☰, the word mark centred, and the child's avatar; ☰ opens a side panel with
 *   the same places, the children and Log out, with search on its own row under the bar.
 * Inside a lesson the player covers the header, so nothing changes there.
 */

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  memberOnly?: boolean;
  isActive: (path: string) => boolean;
};

const NAV: NavItem[] = [
  { href: ROUTES.LIBRARY, label: "Home", icon: House, isActive: (p) => p === ROUTES.LIBRARY },
  {
    href: ROUTES.LIBRARY_BROWSE,
    label: "Browse",
    icon: Compass,
    // a game, its lessons and old content items are all reached from Browse
    isActive: (p) =>
      [
        ROUTES.LIBRARY_BROWSE,
        ROUTES.LIBRARY_TITLE,
        ROUTES.LIBRARY_LESSON,
        ROUTES.LIBRARY_GAME,
      ].some((r) => p === r || p.startsWith(`${r}/`)),
  },
  {
    href: ROUTES.LIBRARY_PROFILE,
    label: "Profile",
    icon: UserRound,
    memberOnly: true,
    isActive: isProfileSectionPath,
  },
];

const initial = (name: string) => name.trim().charAt(0).toUpperCase() || "?";

type Props = {
  /** Portal parent, or library parent with a verified email. */
  signedIn: boolean;
  /** Library session whose email is not verified yet. */
  unverified: boolean;
  parentFirstName: string | null;
  parentInitials: string;
  tier: "FREE" | "PREMIUM";
  onLogout: () => void;
  loggingOut: boolean;
};

export function LibraryHeader(props: Props) {
  const { signedIn } = props;
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  // stable, so the side panel's focus and scroll lock run once per opening
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const { kids, active, setActive, isLoading } = useActiveChild(signedIn);
  const nav = NAV.filter((n) => signedIn || !n.memberOnly);

  return (
    <header className="border-lib-ink/10 text-lib-ink sticky top-0 z-30 border-b-2 bg-white/95 backdrop-blur">
      {/* desktop: places on the left, the name in the middle, search and me on the right */}
      <div className="mx-auto hidden h-[76px] max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-6 px-4 md:grid">
        <nav aria-label="Main" className="flex items-center gap-1 justify-self-start">
          {nav.map((item) => {
            const on = item.isActive(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "font-display rounded-full px-4 py-2 text-[15px] font-semibold whitespace-nowrap transition-colors",
                  on
                    ? "bg-lib-violet text-white shadow-[0_3px_0_#1b2547]"
                    : "text-lib-ink/75 hover:bg-lib-ink/5 hover:text-lib-ink"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <Wordmark />
        <div className="flex items-center justify-end gap-2.5">
          <HeaderSearch className="hidden w-44 lg:flex xl:w-52" />
          <Link
            href={ROUTES.LIBRARY_BROWSE}
            aria-label="Search games"
            className="text-lib-ink/70 hover:bg-lib-ink/5 hover:text-lib-ink grid h-10 w-10 place-items-center rounded-full lg:hidden"
          >
            <Search className="h-5 w-5" />
          </Link>
          {signedIn ? (
            <MeMenu
              {...props}
              kids={kids}
              active={active}
              setActive={setActive}
              kidsLoading={isLoading}
            />
          ) : (
            <SignedOutActions {...props} />
          )}
        </div>
      </div>

      {/* phone */}
      <div className="md:hidden">
        <div className="grid h-14 grid-cols-[1fr_auto_1fr] items-center gap-2 px-3">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            className="text-lib-ink hover:bg-lib-ink/5 grid h-10 w-10 place-items-center rounded-full"
          >
            <Menu className="h-6 w-6" />
          </button>
          <Wordmark small />
          <span className="justify-self-end">
            {signedIn ? (
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label={active ? `Playing as ${active.name}. Open menu` : "Open menu"}
                className="ring-lib-violet block rounded-full p-0.5 ring-2"
              >
                <Avatar
                  label={active ? initial(active.name) : props.parentInitials}
                  tint={active ? Math.max(0, kids.indexOf(active)) : PARENT_TINT}
                />
              </button>
            ) : (
              <Link
                href={ROUTES.LIBRARY_LOGIN}
                className="font-display text-lib-ink px-2 text-sm font-semibold"
              >
                Log in
              </Link>
            )}
          </span>
        </div>
        <div className="px-3 pb-3">
          <HeaderSearch className="flex w-full" />
        </div>
      </div>

      {menuOpen ? (
        <MobileMenu
          {...props}
          nav={nav}
          pathname={pathname}
          kids={kids}
          active={active}
          setActive={setActive}
          onClose={closeMenu}
        />
      ) : null}
    </header>
  );
}

/** The name as a chunky word mark, with "Library" as a tilted orange sticker. */
function Wordmark({ small }: { small?: boolean }) {
  return (
    <Link
      href={ROUTES.LIBRARY}
      aria-label="Handwith Library home"
      className="group font-display text-lib-ink flex items-center gap-1.5 leading-none whitespace-nowrap"
    >
      <span
        className={cn(
          "font-extrabold tracking-[-0.01em] uppercase",
          small ? "text-[21px]" : "text-[26px]"
        )}
      >
        Handwith
      </span>
      <span
        className={cn(
          "border-lib-ink bg-lib-orange text-lib-ink -rotate-6 rounded-md border-2 font-extrabold tracking-[0.12em] uppercase shadow-[0_2px_0_#1b2547] transition-transform group-hover:rotate-0",
          small ? "px-1 py-[2px] text-[8.5px]" : "px-1.5 py-[3px] text-[10px]"
        )}
      >
        Library
      </span>
    </Link>
  );
}

/** Always-open search; Enter goes to Browse with the words filled in. */
function HeaderSearch({ className, onDone }: { className?: string; onDone?: () => void }) {
  const router = useRouter();
  const [text, setText] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    const q = text.trim();
    router.push(q ? `${ROUTES.LIBRARY_BROWSE}?q=${encodeURIComponent(q)}` : ROUTES.LIBRARY_BROWSE);
    onDone?.();
  }

  return (
    <form role="search" onSubmit={submit} className={cn("relative items-center", className)}>
      <Search
        aria-hidden
        className="text-lib-ink/45 pointer-events-none absolute left-3.5 h-4 w-4"
      />
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search games"
        aria-label="Search games"
        className="bg-lib-cream text-lib-ink placeholder:text-lib-ink/45 focus:border-lib-violet focus:ring-lib-violet/20 h-10 w-full rounded-full border-2 border-transparent pr-3 pl-10 text-sm focus:bg-white focus:ring-3 focus:outline-none"
      />
    </form>
  );
}

function SignedOutActions({ unverified, onLogout, loggingOut }: Props) {
  if (unverified) {
    return (
      <div className="flex items-center gap-3 text-sm">
        <span className="text-lib-ink/60">Verify your email</span>
        <Link
          href={ROUTES.LIBRARY_LOGIN}
          className="font-display text-lib-ink hover:text-lib-violet font-semibold"
        >
          Log in
        </Link>
        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          className={libButton("secondary", "sm")}
        >
          {loggingOut ? "Signing out…" : "Log out"}
        </button>
      </div>
    );
  }
  return (
    <div className="font-display flex items-center gap-1.5 text-[15px]">
      <Link
        href={ROUTES.LIBRARY_LOGIN}
        className={libButton("ghost", "sm", "font-display text-[15px]")}
      >
        Log in
      </Link>
      <Link
        href={ROUTES.LIBRARY_REGISTER}
        className={libButton("primary", "sm", "font-display text-[15px]")}
      >
        Sign up
      </Link>
    </div>
  );
}

type ChildProps = {
  kids: ChildProfile[];
  active: ChildProfile | null;
  setActive: (id: string) => void;
};

/** The six profile tabs as menu rows (Plan shows the plan label). */
function ProfileLinks({
  pathname,
  tier,
  onPick,
  roomy,
}: {
  pathname: string;
  tier: "FREE" | "PREMIUM";
  onPick: () => void;
  roomy?: boolean;
}) {
  return (
    <>
      {PROFILE_TABS.map((tab) => {
        const on = isProfileTabActive(pathname, tab);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            role="menuitem"
            onClick={onPick}
            aria-current={on ? "page" : undefined}
            className={cn(
              "text-lib-ink hover:bg-lib-cream flex items-center gap-2.5 rounded-xl px-2.5 text-sm",
              roomy ? "py-2.5" : "py-2",
              on && "bg-lib-violet-soft text-lib-violet hover:bg-lib-violet-soft font-bold"
            )}
          >
            <Icon
              aria-hidden
              className={cn("h-4 w-4", on ? "text-lib-violet" : "text-lib-ink/50")}
            />
            <span className="flex-1">{tab.label}</span>
            {tab.href === ROUTES.LIBRARY_PROFILE_PLAN ? <PlanLabel tier={tier} /> : null}
          </Link>
        );
      })}
    </>
  );
}

/** Log out asks first, inside the menu: the same words as the profile band's popover. */
function LogoutConfirm({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  const confirm = useRef<HTMLButtonElement>(null);
  useEffect(() => confirm.current?.focus(), []);
  return (
    <div role="group" aria-label="Log out?" className="bg-lib-cream rounded-2xl p-3 pb-4">
      <p className="font-heading text-lib-ink text-base font-semibold">Log out?</p>
      <p className="text-lib-ink/65 mt-1 text-sm leading-snug">
        Plays are saved. You can sign back in any time with your email and password.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={onCancel} className={libButton("secondary", "sm")}>
          Cancel
        </button>
        <button
          ref={confirm}
          type="button"
          onClick={onConfirm}
          className={libButton("primary", "sm")}
        >
          <LogOut aria-hidden className="h-4 w-4" />
          Log out
        </button>
      </div>
    </div>
  );
}

/** One menu for everything personal: who's playing, the six profile tabs, Log out (asks first). */
function MeMenu({
  kids,
  active,
  setActive,
  kidsLoading,
  parentFirstName,
  parentInitials,
  tier,
  onLogout,
  loggingOut,
}: Props & ChildProps & { kidsLoading: boolean }) {
  const [open, setOpenState] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const pathname = usePathname();
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const setOpen = useCallback((next: boolean | ((o: boolean) => boolean)) => {
    setOpenState(next);
    setConfirming(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  const parentName = parentFirstName ?? "Me";
  const activeTint = active ? Math.max(0, kids.indexOf(active)) : PARENT_TINT;

  return (
    <div ref={box} className="relative">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(
          "font-display text-lib-ink flex h-11 items-center gap-2 rounded-full border-2 bg-white py-0 pr-3 pl-1 text-[15px] font-semibold whitespace-nowrap transition",
          open
            ? "border-lib-violet ring-lib-violet/20 ring-3"
            : "border-lib-ink/15 hover:border-lib-ink/40"
        )}
      >
        <Avatar label={active ? initial(active.name) : parentInitials} tint={activeTint} />
        <span>{active ? active.name : parentName}</span>
        {active ? (
          <span className="text-lib-ink/45 hidden font-medium xl:inline">· {parentName}</span>
        ) : null}
        <ChevronDown
          aria-hidden
          className={cn("text-lib-ink/45 h-4 w-4 transition-transform", open && "rotate-180")}
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Your menu"
          className="border-lib-ink absolute top-full right-0 z-40 mt-2.5 w-72 rounded-3xl border-2 bg-white p-2 shadow-[0_6px_0_#1b2547]"
        >
          <p className={cn(libEyebrow, "px-2.5 pt-2 pb-1.5")}>Who&apos;s playing?</p>
          {kidsLoading ? <p className="text-lib-ink/60 px-2.5 py-2 text-sm">Loading…</p> : null}
          {kids.map((kid, i) => {
            const on = kid.id === active?.id;
            return (
              <button
                key={kid.id}
                type="button"
                role="menuitemradio"
                aria-checked={on}
                onClick={() => {
                  setActive(kid.id);
                  setOpen(false);
                }}
                className={cn(
                  "text-lib-ink hover:bg-lib-cream flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm",
                  on && "bg-lib-violet-soft hover:bg-lib-violet-soft font-bold"
                )}
              >
                <Avatar label={initial(kid.name)} tint={i} size="sm" />
                <span className="flex-1 truncate">{kid.name}</span>
                {on ? (
                  <span
                    aria-hidden
                    className="bg-lib-violet grid h-5 w-5 place-items-center rounded-full text-white"
                  >
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                ) : null}
              </button>
            );
          })}
          <Link
            href={ROUTES.LIBRARY_SETUP_CHILD}
            role="menuitem"
            onClick={() => setOpen(false)}
            className="text-lib-ink/70 hover:bg-lib-cream hover:text-lib-ink flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm"
          >
            <span
              aria-hidden
              className="border-lib-ink/25 grid h-7 w-7 place-items-center rounded-full border-2 border-dashed"
            >
              <Plus className="h-4 w-4" />
            </span>
            Add a child
          </Link>

          <div className="bg-lib-ink/10 mx-1 my-1.5 h-0.5 rounded-full" />
          <p className={cn(libEyebrow, "px-2.5 pt-1 pb-1")}>Profile</p>
          <ProfileLinks pathname={pathname} tier={tier} onPick={() => setOpen(false)} />

          <div className="bg-lib-ink/10 mx-1 my-1.5 h-0.5 rounded-full" />
          {confirming ? (
            <LogoutConfirm
              onCancel={() => setConfirming(false)}
              onConfirm={() => {
                setOpen(false);
                onLogout();
              }}
            />
          ) : (
            <button
              type="button"
              role="menuitem"
              onClick={() => setConfirming(true)}
              disabled={loggingOut}
              className="text-lib-ink/70 hover:bg-lib-cream hover:text-lib-ink flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm disabled:opacity-50"
            >
              <LogOut aria-hidden className="h-4 w-4" />
              {loggingOut ? "Signing out…" : "Log out"}
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}

function PlanLabel({ tier }: { tier: "FREE" | "PREMIUM" }) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-[10px] font-extrabold tracking-wide uppercase",
        libPlanChip[tier]
      )}
    >
      {tier === "PREMIUM" ? "Premium" : "Free"}
    </span>
  );
}

/** Phone side panel: the same places, who's playing, and Log out (or Log in / Sign up). */
function MobileMenu({
  nav,
  pathname,
  kids,
  active,
  setActive,
  onClose,
  signedIn,
  unverified,
  tier,
  onLogout,
  loggingOut,
}: Props & ChildProps & { nav: NavItem[]; pathname: string; onClose: () => void }) {
  const closeButton = useRef<HTMLButtonElement>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  // Portalled to <body>: the header's backdrop blur would otherwise become the box
  // that `fixed` is measured against and clip the panel to the header's height.
  // the library's fonts live on its layout, so the portal carries them too
  return createPortal(
    <div className={cn("fixed inset-0 z-50 md:hidden", libraryFonts)}>
      <button
        type="button"
        aria-label="Close menu"
        onClick={onClose}
        className="bg-lib-ink/50 absolute inset-0"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="border-lib-ink text-lib-ink absolute inset-y-0 left-0 flex w-[86%] max-w-xs flex-col overflow-y-auto border-r-2 bg-white px-4 pt-5 pb-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <Wordmark small />
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="text-lib-ink/70 hover:bg-lib-ink/5 grid h-10 w-10 place-items-center rounded-full"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Main" className="grid gap-1">
          {nav.map((item) => {
            const on = item.isActive(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "font-display text-lib-ink flex items-center gap-3 rounded-2xl px-3 py-3 text-base font-semibold",
                  on ? "bg-lib-violet-soft text-lib-violet" : "hover:bg-lib-cream"
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid h-8 w-8 place-items-center rounded-full",
                    on ? "bg-lib-violet text-white" : "bg-lib-cream text-lib-ink/70"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {signedIn ? (
          <>
            <div className="bg-lib-ink/10 my-4 h-0.5 rounded-full" />
            <p className={cn(libEyebrow, "mb-2.5")}>Who&apos;s playing?</p>
            <div className="flex flex-wrap gap-3">
              {kids.map((kid, i) => {
                const on = kid.id === active?.id;
                return (
                  <button
                    key={kid.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setActive(kid.id)}
                    className={cn(
                      "grid justify-items-center gap-1 text-xs font-semibold",
                      on ? "text-lib-violet" : "text-lib-ink/75"
                    )}
                  >
                    <Avatar
                      label={initial(kid.name)}
                      tint={i}
                      size="lg"
                      className={cn(
                        "border-[3px] border-white",
                        on ? "ring-lib-violet ring-3" : "ring-lib-ink/10 ring-2"
                      )}
                    />
                    <span className="max-w-16 truncate">{kid.name}</span>
                  </button>
                );
              })}
              <Link
                href={ROUTES.LIBRARY_SETUP_CHILD}
                onClick={onClose}
                className="text-lib-ink/60 grid justify-items-center gap-1 text-xs font-semibold"
              >
                <span
                  aria-hidden
                  className="border-lib-ink/25 grid h-12 w-12 place-items-center rounded-full border-2 border-dashed"
                >
                  <Plus className="h-5 w-5" />
                </span>
                Add
              </Link>
            </div>

            <div className="bg-lib-ink/10 my-4 h-0.5 rounded-full" />
            <p className={cn(libEyebrow, "mb-1")}>Profile</p>
            <div className="grid gap-0.5">
              <ProfileLinks pathname={pathname} tier={tier} onPick={onClose} roomy />
            </div>
          </>
        ) : null}

        <div className="mt-auto grid gap-1 pt-6">
          {signedIn ? (
            confirming ? (
              <LogoutConfirm
                onCancel={() => setConfirming(false)}
                onConfirm={() => {
                  onClose();
                  onLogout();
                }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                disabled={loggingOut}
                className="text-lib-ink/70 hover:bg-lib-cream hover:text-lib-ink flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left text-sm disabled:opacity-50"
              >
                <LogOut aria-hidden className="h-4 w-4" />
                {loggingOut ? "Signing out…" : "Log out"}
              </button>
            )
          ) : (
            <div className="grid gap-3">
              {unverified ? (
                <p className="text-lib-ink/60 px-1 text-sm">Verify your email to start playing.</p>
              ) : null}
              <Link
                href={ROUTES.LIBRARY_LOGIN}
                onClick={onClose}
                className={libButton("secondary", "md")}
              >
                Log in
              </Link>
              {unverified ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onLogout();
                  }}
                  disabled={loggingOut}
                  className={libButton("ghost", "md")}
                >
                  {loggingOut ? "Signing out…" : "Log out"}
                </button>
              ) : (
                <Link
                  href={ROUTES.LIBRARY_REGISTER}
                  onClick={onClose}
                  className={libButton("primary", "md")}
                >
                  Sign up
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
