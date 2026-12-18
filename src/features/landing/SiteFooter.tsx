"use client";

import "@/features/landing/landing.css";
import Link from "next/link";
import { ROUTES } from "@/constants";
import { useLibrary } from "@/providers/library-provider";
import { AGES, CATEGORIES } from "@/features/landing/browse/catalog";
import { landingFonts } from "@/features/landing/fonts";

type FooterLink = { href: string; label: string };

const browse = (query: string) => `${ROUTES.LIBRARY_BROWSE}?${query}`;

/**
 * The one footer for every Library page (landing, Browse, courses, account).
 * Columns follow our references (WonderTree, TinyTap) but only link to pages
 * that exist: no contact, legal, blog, newsletter or social links until those exist.
 * Account links follow the confirmed session, like the header; landing-only links
 * (How it works, Questions) are for visitors, because signed-in parents skip the landing.
 */
export function SiteFooter() {
  const { status } = useLibrary();
  const signedIn = status === "signedIn";
  const signedOut = status === "signedOut";

  const explore: FooterLink[] = [
    { href: ROUTES.LIBRARY_BROWSE, label: "All lessons" },
    { href: browse("free=1"), label: "Free lessons" },
    // signed in, Premium is the Account column's "Plan"
    ...(signedOut
      ? [
          { href: `${ROUTES.LIBRARY}#scene-steps`, label: "How it works" },
          { href: `${ROUTES.LIBRARY}#faq`, label: "Questions" },
          { href: ROUTES.LIBRARY_REGISTER, label: "Premium" },
        ]
      : []),
  ];
  const skills: FooterLink[] = CATEGORIES.map((c) => ({
    href: browse(`category=${c.id}`),
    label: c.label,
  }));
  const ages: FooterLink[] = AGES.map((a) => ({ href: browse(`age=${a.id}`), label: a.label }));
  const account: FooterLink[] = signedIn
    ? [
        { href: ROUTES.LIBRARY_PROFILE, label: "Profile" },
        { href: ROUTES.LIBRARY_CHILDREN, label: "Children" },
        { href: ROUTES.LIBRARY_HISTORY, label: "History" },
        { href: ROUTES.LIBRARY_PROFILE_PLAN, label: "Plan" },
      ]
    : signedOut
      ? [
          { href: ROUTES.LIBRARY_LOGIN, label: "Log in" },
          { href: ROUTES.LIBRARY_REGISTER, label: "Sign up" },
        ]
      : [];

  return (
    // landingFonts: the footer can sit outside the .lp wrapper (Browse), so it brings the fonts itself
    <footer className={`${landingFonts} bg-lib-ink px-5 pt-14 pb-8 font-sans text-white`}>
      {/* phones: brand on top, then the link columns two across; tablets four across */}
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:grid-cols-[1.6fr_repeat(4,1fr)]">
        <div className="col-span-2 max-w-xs sm:col-span-4 lg:col-span-1">
          <Link
            href={signedIn ? ROUTES.LIBRARY_BROWSE : ROUTES.LIBRARY}
            className="lp-logo text-[1.75rem] leading-none"
          >
            Handwith
          </Link>
          <p className="mt-4 text-lg leading-snug font-extrabold">
            Learning games for every kind of mind.
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-white/70">
            Short, calm lessons made with therapists, for children aged 2 to 10.
          </p>
        </div>
        <Column title="Explore" links={explore} />
        <Column title="Skills" links={skills} />
        <Column title="By age" links={ages} />
        <Column title="Account" links={account} />
      </div>
      <p className="mx-auto mt-12 max-w-6xl border-t border-white/15 pt-6 text-sm font-semibold text-white/60">
        © {new Date().getFullYear()} Handwith
      </p>
    </footer>
  );
}

function Column({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <nav aria-label={title}>
      <p className="text-lib-violet text-sm font-extrabold tracking-wide uppercase">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="hover:text-lib-violet text-[15px] font-bold text-white/90 transition-colors"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
