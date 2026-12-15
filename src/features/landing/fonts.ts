import { Be_Vietnam_Pro, Titan_One } from "next/font/google";

/*
 * The landing page's type: Titan One for the giant ALL-CAPS display lines
 * (the free stand-in closest to Nex Playground's BD Karlo), Be Vietnam Pro for
 * everything you read.
 */
const display = Titan_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--lp-display",
  display: "swap",
});
const body = Be_Vietnam_Pro({
  subsets: ["latin"],
  weight: ["400", "600", "800"],
  variable: "--lp-body",
  display: "swap",
});

export const landingFonts = `${display.variable} ${body.variable}`;
