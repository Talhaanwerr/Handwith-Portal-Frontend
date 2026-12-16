import { anek } from "@/features/landing/fonts";

/*
 * The library's type (Dec 15): Anek Latin for everything, the same font the landing uses.
 * `globals.css` (.library-type) maps font-display, font-heading and font-sans to it.
 * The games keep their own `--font-rounded` (Nunito).
 */

/** Put on every library root, including anything portalled to <body>. */
export const libraryFonts = `${anek.variable} library-type`;
