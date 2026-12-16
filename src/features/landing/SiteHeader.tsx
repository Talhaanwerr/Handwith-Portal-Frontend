"use client";

import "@/features/landing/landing.css";
import { landingFonts } from "@/features/landing/fonts";
import { Header } from "@/features/landing/parts";

/**
 * The library header for pages outside the landing story: the same rounded white bar
 * under a lilac notice strip that the landing shows (Dec 15), in the landing's fonts.
 */
export function SiteHeader() {
  return (
    <div className={`lp ${landingFonts} !bg-transparent`}>
      <Header />
    </div>
  );
}

/** Room under the fixed header (notice strip, gap, bar: 120px, 136px from md) plus a little air. */
export function SiteHeaderSpacer() {
  return <div aria-hidden className="h-[128px] shrink-0 md:h-[148px]" />;
}
