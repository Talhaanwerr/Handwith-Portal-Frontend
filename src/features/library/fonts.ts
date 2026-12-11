import { Fredoka, Nunito, Rubik } from "next/font/google";

/*
 * The library's type set:
 * - display (Rubik): game names and the header, a lighter stand-in for Nex Playground's BD Karlo;
 * - heading (Fredoka): page and section titles, buttons;
 * - body (Nunito): everything you read; the games already use it.
 * `globals.css` (.library-type) maps them to font-display, font-heading and font-sans.
 */
const display = Rubik({ subsets: ["latin"], variable: "--font-lib-display", display: "swap" });
const heading = Fredoka({ subsets: ["latin"], variable: "--font-lib-heading", display: "swap" });
const body = Nunito({ subsets: ["latin"], variable: "--font-lib-body", display: "swap" });

/** Put on every library root, including anything portalled to <body>. */
export const libraryFonts = `${display.variable} ${heading.variable} ${body.variable} library-type`;
