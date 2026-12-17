import Link from "next/link";
import { Check, Ear, Layers, Sparkles } from "lucide-react";
import type { GameTitleDetail } from "../../api";
import { CATEGORY_ICONS } from "../../labels";
import { ageFigure } from "../../title-content";
import { cn } from "@/lib/utils";
import { libChip, libEyebrow, libLink, libMarker, libPlanChip } from "../../theme";
import { SafeImage } from "./SafeImage";

/**
 * One sticker per line. Lilac is the page's "about this course" colour (neon means
 * Free, light blue means Premium, violet is for buttons), so all three are lilac.
 */
const LINE_STYLES = [
  { Icon: Ear, tile: "bg-lib-lilac-deep text-lib-ink" },
  { Icon: Layers, tile: "bg-lib-lilac-deep text-lib-ink" },
  { Icon: Sparkles, tile: "bg-lib-lilac-deep text-lib-ink" },
] as const;

/** Where "See Premium" goes, or null to hide it (the account already has Premium). */
export type PremiumLink = { href: string } | null;

type Props = {
  title: GameTitleDetail;
  /** Short "what your child does" lines (from the description, or the skill tags). */
  lines: string[];
  /** Lessons shown on the page (the course count matches the path). */
  lessonCount: number;
  premium: PremiumLink;
};

/**
 * The top of a game page, laid out like TinyTap's course header: the game's
 * name, what the child does and the course numbers sit on the banner, with one
 * see-through Free and Premium card beside them. On a phone the banner is too
 * small for text, so the same header sits just under it as one joined block.
 */
export function TitleHero({ title, lines, lessonCount, premium }: Props) {
  return (
    <section className="border-lib-ink overflow-hidden rounded-[28px] border-2 bg-white shadow-[0_5px_0_#1b2547] md:relative md:min-h-[340px]">
      <div className="from-lib-ink/10 via-lib-ink/5 relative aspect-[4/3] w-full bg-gradient-to-br to-white sm:aspect-[16/9] md:absolute md:inset-0 md:aspect-auto">
        <SafeImage
          src={title.thumbnailUrl}
          className="h-full w-full object-cover"
          fallback={
            <span
              className="absolute top-[12%] right-[8%] text-7xl opacity-60 md:top-auto md:bottom-[12%] md:text-8xl"
              aria-hidden
            >
              {CATEGORY_ICONS[title.category] ?? "🎮"}
            </span>
          }
        />
        {/* keeps the header text readable over any banner picture */}
        <div className="absolute inset-0 hidden bg-gradient-to-r from-white/95 via-white/70 to-transparent md:block" />
      </div>

      <div className="border-lib-ink bg-lib-lilac relative flex flex-col gap-6 border-t-2 p-5 sm:p-6 md:min-h-[340px] md:flex-row md:items-center md:justify-between md:gap-8 md:border-t-0 md:bg-transparent md:p-10">
        <div className="min-w-0 md:max-w-[26rem] lg:max-w-[32rem]">
          <h1 className="font-display text-lib-ink text-[2.15rem] leading-[1.02] font-bold text-balance md:text-[3.1rem]">
            <span className={libMarker}>{title.name}</span>
          </h1>

          {lines.length > 0 && (
            <ul className="mt-4 space-y-1.5">
              {lines.slice(0, 3).map((line, i) => {
                const { Icon, tile } = LINE_STYLES[i % LINE_STYLES.length]!;
                return (
                  <li
                    key={line}
                    className="text-lib-ink/80 flex items-center gap-3 text-[15px] font-semibold"
                  >
                    <span
                      className={cn(
                        "border-lib-ink grid h-8 w-8 shrink-0 -rotate-3 place-items-center rounded-xl border-2",
                        tile
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    {line}
                  </li>
                );
              })}
            </ul>
          )}

          <dl className="divide-lib-ink/10 mt-5 flex divide-x-2">
            <Figure
              value={String(lessonCount)}
              label={lessonCount === 1 ? "lesson" : "lessons"}
              first
            />
            <Figure value={ageFigure(title.ageRange)} label="years old" />
            <Figure value="Any device" label="tablet, laptop or phone" />
          </dl>
        </div>

        {/* below the title on phones, so it never covers the game picture */}
        <PlanCard premium={premium} className="w-full md:w-80 lg:w-[27rem]" />
      </div>
    </section>
  );
}

function Figure({ value, label, first }: { value: string; label: string; first?: boolean }) {
  return (
    <div className={cn("px-4", first && "pl-0")}>
      <dt className="sr-only">{label}</dt>
      <dd>
        <span className="font-heading text-lib-ink block text-xl font-semibold">{value}</span>
        <span className="text-lib-ink/75 text-xs">{label}</span>
      </dd>
    </div>
  );
}

/**
 * Free vs Premium in one see-through card. There is no Play or Unlock button:
 * Premium opens every game in the library, not one course. "See Premium" goes
 * to sign-up when signed out and to the account's Plan page when signed in on
 * Free. A Premium account does not see it.
 */
function PlanCard({ premium, className }: { premium: PremiumLink; className?: string }) {
  const freePoints = ["Introductory lessons free", "Saves your place"];
  const premiumPoints = ["Every lesson in the library", "Progress for each child"];
  return (
    <div
      className={cn(
        "border-lib-ink rounded-3xl border-2 bg-white/90 p-4 shadow-[0_4px_0_#1b2547] backdrop-blur-md",
        className
      )}
    >
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <p className={libEyebrow}>Free and Premium</p>
        {premium && (
          <Link href={premium.href} className={cn(libLink, "text-xs")}>
            See Premium
          </Link>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-1 lg:grid-cols-2">
        <PlanColumn name="Free" points={freePoints} tone="free" />
        <PlanColumn name="Premium" points={premiumPoints} tone="premium" />
      </div>
    </div>
  );
}

function PlanColumn({
  name,
  points,
  tone,
  className,
}: {
  name: string;
  points: string[];
  tone: "free" | "premium";
  className?: string;
}) {
  return (
    // each plan sits on its own colour: neon for Free, light blue for Premium, as on the lesson path
    <div
      className={cn(
        "min-w-0 rounded-2xl p-3",
        tone === "free" ? "bg-lib-neon-soft" : "bg-lib-sky",
        className
      )}
    >
      <p className="mb-1.5 flex flex-wrap items-center gap-1.5">
        <span
          className={cn(
            libChip,
            "border-lib-ink border-2",
            tone === "free" ? libPlanChip.FREE : libPlanChip.PREMIUM
          )}
        >
          {name}
        </span>
        {tone === "premium" && (
          <span className="text-lib-ink/75 text-[11px] font-bold whitespace-nowrap">All games</span>
        )}
      </p>
      <ul className="space-y-1">
        {points.map((p) => (
          <li key={p} className="text-lib-ink/80 flex items-start gap-1.5 text-[13px] leading-snug">
            <span
              aria-hidden
              className={cn(
                "border-lib-ink text-lib-ink mt-px grid h-4 w-4 shrink-0 place-items-center rounded-full border-[1.5px]",
                tone === "free" ? "bg-lib-neon" : "bg-lib-sky-deep"
              )}
            >
              <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
            </span>
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}
