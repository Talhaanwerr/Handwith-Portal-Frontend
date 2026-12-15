import { cn } from "@/lib/utils";

/*
 * Library look, taken from the landing page: orange canvas (#FF7017), ink text, white cards,
 * and the landing's three brightest colours with one job each (tokens in globals.css):
 * - violet  #573AFF: actions and "you are here";
 * - orange  #FF7017: the frame and Premium;
 * - neon    #C6FF1A: highlights and wins, always with ink text.
 * Buttons are the landing's chunky pills: a solid ink shadow that squashes on press.
 */

type ButtonTone = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const BUTTON_BASE =
  "inline-flex items-center justify-center gap-2 rounded-full font-heading font-semibold whitespace-nowrap transition-[transform,box-shadow,background-color,color] duration-150 select-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-lib-violet disabled:pointer-events-none disabled:opacity-50";

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm shadow-[0_3px_0_#1b2547] active:translate-y-[3px] active:shadow-[0_0_0_#1b2547]",
  md: "h-11 px-5 text-[15px] shadow-[0_4px_0_#1b2547] active:translate-y-1 active:shadow-[0_0_0_#1b2547]",
  lg: "h-12 px-6 text-base shadow-[0_5px_0_#1b2547] active:translate-y-[5px] active:shadow-[0_0_0_#1b2547]",
};

const BUTTON_TONES: Record<ButtonTone, string> = {
  primary: "border-2 border-lib-ink bg-lib-violet text-white hover:bg-lib-violet-deep",
  secondary: "border-2 border-lib-ink bg-white text-lib-ink hover:bg-lib-cream",
  ghost:
    "bg-transparent text-lib-ink shadow-none hover:bg-lib-ink/5 active:translate-y-0 active:shadow-none",
};

/** A chunky pill button (or link) class. */
export function libButton(
  tone: ButtonTone = "primary",
  size: ButtonSize = "md",
  className?: string
) {
  return cn(BUTTON_BASE, BUTTON_SIZES[size], BUTTON_TONES[tone], className);
}

/** White card on the orange canvas, with a thin ink edge and a short ink lift. */
export const libCard =
  "rounded-3xl border-2 border-lib-ink/10 bg-white shadow-[0_3px_0_rgba(27,37,71,0.08)]";

/** Small uppercase label chip. */
export const libChip =
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide uppercase";

/** Fixed plan colours: Premium is orange, Free is neon; both with ink text. */
export const libPlanChip = {
  PREMIUM: "bg-lib-orange text-lib-ink",
  FREE: "bg-lib-neon text-lib-ink",
} as const;

/** Small uppercase eyebrow over a section. */
export const libEyebrow = "text-[11px] font-extrabold tracking-[0.16em] text-lib-ink/55 uppercase";

/** The landing's neon marker stroke, drawn behind a heading's words. */
export const libMarker =
  "bg-[linear-gradient(transparent_58%,#c6ff1a_58%,#c6ff1a_94%,transparent_94%)] [box-decoration-break:clone] px-0.5";

/** Text link in the action colour. */
export const libLink =
  "font-semibold text-lib-violet underline-offset-4 hover:text-lib-violet-deep hover:underline";

/** Text field look for the shared <Input>: tall, rounded, violet focus. Pass as className. */
export const libInput =
  "h-12 rounded-2xl border-2 border-lib-ink/15 bg-white px-4 text-base text-lib-ink shadow-none placeholder:text-lib-ink/40 focus-visible:border-lib-violet focus-visible:ring-3 focus-visible:ring-lib-violet/20";

/** Labels inside a form: put on the <form> (the shared FormField draws plain labels). */
export const libFormLabels = "[&_label]:text-sm [&_label]:font-bold [&_label]:text-lib-ink";

/** A focused single-task panel (sign in, sign up, check your email): white, ink edge, ink lift. */
export const libPanel =
  "rounded-[28px] border-2 border-lib-ink bg-white text-lib-ink shadow-[0_6px_0_#1b2547]";
