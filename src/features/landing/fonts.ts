import { Anek_Latin, Titan_One } from "next/font/google";

/*
 * Library type (Dec 15): Anek Latin for all text on every page (variable weight plus its
 * width axis). It replaced Be Vietnam Pro on the landing and Fredoka + Be Vietnam Pro on the
 * inner pages; the landing's text runs a step lighter than before (weights in landing.css).
 * Titan One stays for the landing's big ALL-CAPS headlines (.lp-display) and the HANDWITH
 * wordmark (header, phone menu, footer).
 */
export const anek = Anek_Latin({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-anek",
  display: "swap",
});
const logo = Titan_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--lp-logo",
  display: "swap",
});

/** `lp-fonts` (globals.css) points --lp-display at Titan One and --lp-body at Anek Latin. */
export const landingFonts = `${anek.variable} ${logo.variable} lp-fonts`;
