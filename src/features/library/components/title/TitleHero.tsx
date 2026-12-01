import Link from "next/link";
import { Check, Ear, Layers, Sparkles } from "lucide-react";
import type { GameTitleDetail } from "../../api";
import { CATEGORY_ICONS } from "../../labels";
import { ageFigure } from "../../title-content";
import { cn } from "@/lib/utils";
import { SafeImage } from "./SafeImage";

const LINE_STYLES = [
  { Icon: Ear, tile: "bg-emerald-50 text-emerald-700" },
  { Icon: Layers, tile: "bg-amber-50 text-amber-700" },
  { Icon: Sparkles, tile: "bg-indigo-50 text-indigo-700" },
] as const;

/** Where "See Premium" goes: a page, greyed out (payments not built yet), or hidden. */
export type PremiumLink = { href: string } | { soon: true } | null;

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
    <section className="overflow-hidden rounded-3xl border border-stone-200 bg-white md:relative md:min-h-[340px] md:border-0 md:bg-transparent">
      <div className="relative aspect-[4/3] w-full bg-gradient-to-br from-stone-200 via-stone-100 to-amber-50 sm:aspect-[16/9] md:absolute md:inset-0 md:aspect-auto">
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
        <div className="absolute inset-0 hidden bg-gradient-to-r from-white/90 via-white/60 to-transparent md:block" />
        <PlanCard premium={premium} className="absolute inset-x-2 bottom-2 md:hidden" />
      </div>

      <div className="relative flex flex-col gap-6 p-5 sm:p-6 md:min-h-[340px] md:flex-row md:items-center md:justify-between md:gap-8 md:p-10">
        <div className="min-w-0 md:max-w-[26rem] lg:max-w-[32rem]">
          <h1 className="font-serif text-3xl leading-tight text-stone-900 md:text-[2.75rem]">
            {title.name}
          </h1>

          {lines.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {lines.slice(0, 3).map((line, i) => {
                const { Icon, tile } = LINE_STYLES[i % LINE_STYLES.length]!;
                return (
                  <li key={line} className="flex items-center gap-3 text-[15px] text-stone-700">
                    <span
                      className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg", tile)}
                    >
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    {line}
                  </li>
                );
              })}
            </ul>
          )}

          <dl className="mt-5 flex divide-x divide-stone-300/70">
            <Figure
              value={String(lessonCount)}
              label={lessonCount === 1 ? "lesson" : "lessons"}
              first
            />
            <Figure value={ageFigure(title.ageRange)} label="years old" />
            <Figure value="Any device" label="tablet, laptop or phone" />
          </dl>
        </div>

        <PlanCard premium={premium} className="hidden w-full md:block md:w-80 lg:w-[27rem]" />
      </div>
    </section>
  );
}

function Figure({ value, label, first }: { value: string; label: string; first?: boolean }) {
  return (
    <div className={cn("px-4", first && "pl-0")}>
      <dt className="sr-only">{label}</dt>
      <dd>
        <span className="block text-lg font-semibold text-stone-900">{value}</span>
        <span className="text-xs text-stone-500">{label}</span>
      </dd>
    </div>
  );
}

/**
 * Free vs Premium in one see-through card. There is no Play or Unlock button:
 * Premium opens every game in the library, not one course. "See Premium" goes
 * to sign-up when signed out; payments are not built yet, so a signed-in Free
 * account sees it greyed out. A Premium account does not see it.
 */
function PlanCard({ premium, className }: { premium: PremiumLink; className?: string }) {
  const freePoints = ["Lesson 1 of every game", "Saves your place"];
  const premiumPoints = ["Every lesson in the library", "Progress for each child"];
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/70 bg-white/65 p-4 shadow-lg shadow-stone-900/10 backdrop-blur-md",
        className
      )}
    >
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold tracking-wider text-stone-500 uppercase">
          Free and Premium
        </p>
        {premium &&
          ("href" in premium ? (
            <Link
              href={premium.href}
              className="text-xs font-semibold text-stone-900 underline underline-offset-2 hover:text-indigo-700"
            >
              See Premium
            </Link>
          ) : (
            <span
              className="cursor-not-allowed text-xs font-semibold text-stone-400 underline underline-offset-2"
              title="Payments coming soon"
            >
              See Premium
            </span>
          ))}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
        <PlanColumn name="Free" points={freePoints} tone="free" />
        <PlanColumn
          name="Premium"
          points={premiumPoints}
          tone="premium"
          className="border-l border-stone-900/10 pl-3 md:mt-3 md:border-t md:border-l-0 md:pt-3 md:pl-0 lg:mt-0 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4"
        />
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
    <div className={cn("min-w-0 pr-2", className)}>
      <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-stone-900">
        {name}
        {tone === "premium" && (
          <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wide whitespace-nowrap text-amber-800 uppercase">
            All games
          </span>
        )}
      </p>
      <ul className="space-y-1">
        {points.map((p) => (
          <li key={p} className="flex items-start gap-1.5 text-[13px] leading-snug text-stone-700">
            <Check
              className={cn(
                "mt-0.5 h-3.5 w-3.5 shrink-0",
                tone === "free" ? "text-emerald-600" : "text-amber-600"
              )}
              aria-hidden
            />
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}
