"use client";

import "@/features/landing/landing.css";
import { landingFonts } from "@/features/landing/fonts";
import { Header } from "@/features/landing/parts";

/**
 * The one library header — the landing page's floating pill — for every page
 * outside the landing story (which tints it per scene itself). White pill,
 * ink text, so it reads on the orange canvas and on the auth panels alike.
 */
export function SiteHeader() {
  return (
    <div className={`lp ${landingFonts} !bg-transparent`}>
      <Header look={{ bg: "#FFFFFF", fg: "#1B2547" }} />
    </div>
  );
}

/** Room under the fixed header (announcement bar + pill) on normal pages. */
export function SiteHeaderSpacer() {
  return <div aria-hidden className="h-[112px] shrink-0" />;
}
