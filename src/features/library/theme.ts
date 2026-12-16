import { cn } from "@/lib/utils";

/*
 * Library look (Dec 16, final): a white page, ink text, white cards, and two accents
 * (tokens in globals.css): orange (the lead: actions with ink text, "you are here", tints,
 * Premium, Streak) and mint (highlights, Free, wins). Orange text on white uses
 * orange-ink. The token names are older than the colours: violet = orange,
 * lilac / sky / orange = orange tints, neon = mint.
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
  primary: "border-2 border-lib-ink bg-lib-violet text-lib-ink hover:bg-lib-violet-deep",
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

/** White card on the white page, with a thin ink edge and a short ink lift. */
export const libCard =
  "rounded-3xl border-2 border-lib-ink/10 bg-white shadow-[0_3px_0_rgba(27,37,71,0.08)]";

/**
 * Profile containers (Dec 15): each is one palette tone, the light tint as the fill and its
 * deep tint as the edge and the lift. Text on them stays ink, /70 or darker for small text.
 */
export type LibTone = "lilac" | "sky" | "neon";
export const LIB_TONES: readonly LibTone[] = ["lilac", "sky", "neon"];
export const libTone: Record<LibTone, string> = {
  lilac:
    "rounded-3xl border-2 border-lib-lilac-deep bg-lib-lilac shadow-[0_4px_0_var(--color-lib-lilac-deep)]",
  sky: "rounded-3xl border-2 border-lib-sky-deep bg-lib-sky shadow-[0_4px_0_var(--color-lib-sky-deep)]",
  neon: "rounded-3xl border-2 border-lib-neon bg-lib-neon-soft shadow-[0_4px_0_var(--color-lib-neon)]",
};
/** The deep tint alone, for small fills inside a tinted container (icon circles, tiles). */
export const libToneDeep: Record<LibTone, string> = {
  lilac: "bg-lib-lilac-deep",
  sky: "bg-lib-sky-deep",
  neon: "bg-lib-neon",
};
/** The tone for the i-th item of a list, so neighbours differ. */
export const toneAt = (i: number): LibTone => LIB_TONES[i % LIB_TONES.length];

/** Small uppercase label chip. */
export const libChip =
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide uppercase";

/** Fixed plan colours: Premium is light blue, Free is neon; both with ink text. */
export const libPlanChip = {
  PREMIUM: "bg-lib-orange text-lib-ink",
  FREE: "bg-lib-neon text-lib-ink",
} as const;

/** Small uppercase eyebrow over a section. */
export const libEyebrow = "text-[11px] font-extrabold tracking-[0.16em] text-lib-ink/70 uppercase";

/** A neon marker stroke, drawn behind a heading's words. */
export const libMarker =
  "bg-[linear-gradient(transparent_58%,var(--color-lib-neon)_58%,var(--color-lib-neon)_94%,transparent_94%)] [box-decoration-break:clone] px-0.5";

/** Text link in the action colour. */
export const libLink =
  "font-semibold text-lib-orange-ink underline-offset-4 hover:text-lib-orange-ink hover:underline";

/** Text field look for the shared <Input>: tall, rounded, violet focus. Pass as className. */
export const libInput =
  "h-12 rounded-2xl border-2 border-lib-ink/15 bg-white px-4 text-base text-lib-ink shadow-none placeholder:text-lib-ink/40 focus-visible:border-lib-violet focus-visible:ring-3 focus-visible:ring-lib-violet/20";

/** Labels inside a form: put on the <form> (the shared FormField draws plain labels). */
export const libFormLabels = "[&_label]:text-sm [&_label]:font-bold [&_label]:text-lib-ink";

/** A focused single-task panel (sign in, sign up, check your email): white, ink edge, ink lift. */
export const libPanel =
  "rounded-[28px] border-2 border-lib-ink bg-white text-lib-ink shadow-[0_6px_0_#1b2547]";

/*
 * Profile area (Dec 15, "white top", Anek Latin): white cards on the pale lilac wash, no
 * edges and no ink lift; one lilac card for the at-a-glance numbers; soft lilac bar fills;
 * violet only for Play and links. Used by every profile tab (Dashboard to Plan).
 */
export const libSoftCard = "rounded-[20px] bg-white shadow-[0_1px_2px_rgba(60,40,140,0.06)]";
export const libGlanceCard = "rounded-[20px] bg-lib-glance";
/** A pale lilac tile or empty-state box inside a white card. */
export const libSoftTint = "rounded-2xl bg-lib-wash";
/** Section title on a profile card. */
export const libSoftTitle =
  "text-[21px] font-[700]! tracking-[-0.01em] text-lib-ink sm:text-[23px]";
/** Flat pill buttons (same arguments as libButton): violet for the main action, pale lilac
 *  for the rest, no edge and no lift. */
export function libSoftButton(
  tone: ButtonTone = "primary",
  size: ButtonSize = "md",
  className?: string
) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-[700] whitespace-nowrap transition-colors select-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-lib-violet disabled:pointer-events-none disabled:opacity-50",
    size === "sm"
      ? "h-9 px-4 text-sm"
      : size === "lg"
        ? "h-12 px-7 text-base"
        : "h-11 px-6 text-[15px]",
    tone === "primary"
      ? "bg-lib-violet hover:bg-lib-violet-deep text-lib-ink"
      : tone === "secondary"
        ? "bg-lib-wash text-lib-ink hover:bg-lib-lilac"
        : "text-lib-ink hover:bg-lib-wash bg-transparent",
    className
  );
}
