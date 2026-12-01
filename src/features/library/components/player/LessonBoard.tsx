"use client";

import { useEffect, useState } from "react";
import { ChevronRight, House, Loader2, Lock, RotateCcw, Star } from "lucide-react";
import { formatClock, starsFor } from "../../title-content";
import { cn } from "@/lib/utils";

type Props = {
  /** 1-based; null when the lesson's place in its game is not known yet */
  lessonNumber: number | null;
  lessonCount: number;
  lessonName: string;
  score: number | null;
  completionPct: number | null;
  durationSecs: number;
  onHome: () => void;
  onReplay: () => void;
  /** Missing on a game's last lesson. */
  onNext?: () => void;
  nextLocked?: boolean;
  busy?: boolean;
  /** Short or narrow player (a phone held sideways, or the minimized player). */
  compact?: boolean;
};

/**
 * The end of a lesson: a board slides up over the game, whose own last screen
 * stays behind it. It shows only what the backend saves for a lesson — score,
 * how much was done, time played — plus 3 stars worked out from the score.
 * Three round buttons, like Nex: Home, Replay and the bigger Next.
 */
export function LessonBoard({
  lessonNumber,
  lessonCount,
  lessonName,
  score,
  completionPct,
  durationSecs,
  onHome,
  onReplay,
  onNext,
  nextLocked,
  busy,
  compact,
}: Props) {
  const [up, setUp] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setUp(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const stars = starsFor(score, completionPct);
  // the three numbers the backend saves; "—" until a game reports a score
  const figures = [
    { value: score != null ? `${Math.round(score)}%` : "—", label: "score" },
    { value: completionPct != null ? `${completionPct}%` : "—", label: "done" },
    { value: formatClock(durationSecs), label: "time played" },
  ];

  return (
    <div
      className={cn(
        "absolute inset-0 z-20 grid place-items-center p-3",
        // no scrollbar while the board slides up from below
        up ? "overflow-auto" : "overflow-hidden"
      )}
    >
      <div
        role="dialog"
        aria-label="Lesson finished"
        className={cn(
          "relative w-full rounded-[2rem] bg-stone-200 p-3 shadow-[0_34px_70px_-22px_rgba(0,0,0,0.6)] transition duration-500 ease-out",
          compact ? "max-w-xl" : "max-w-md",
          up ? "translate-y-0 opacity-100" : "translate-y-[60vh] opacity-0"
        )}
      >
        <span
          className="absolute -top-4 left-1/2 h-10 w-32 -translate-x-1/2 rounded-xl bg-stone-500 shadow-[inset_0_-6px_0_rgba(0,0,0,0.18)]"
          aria-hidden
        />
        <div
          className={cn(
            "rounded-3xl bg-white text-center",
            compact
              ? "grid grid-cols-[11rem_1fr] items-center gap-5 px-5 pt-7 pb-5"
              : "px-7 pt-11 pb-7"
          )}
        >
          <div>
            <p className="text-[11px] font-bold tracking-[0.18em] text-stone-400 uppercase">
              {lessonNumber ? `Lesson ${lessonNumber} of ${lessonCount}` : "Lesson finished"}
            </p>
            <p
              className={cn(
                "mt-1 font-serif leading-tight text-stone-900",
                compact ? "text-xl" : "text-3xl"
              )}
            >
              {lessonName}
            </p>
            <div className={cn("flex justify-center gap-1.5", compact ? "mt-2" : "mt-3")}>
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={cn(
                    compact ? "h-7 w-7" : "h-12 w-12",
                    n <= stars ? "fill-amber-400 text-amber-500" : "fill-stone-100 text-stone-200"
                  )}
                  aria-hidden
                />
              ))}
              <span className="sr-only">{stars} of 3 stars</span>
            </div>
          </div>

          <div>
            <dl
              className={cn(
                "grid grid-cols-3 divide-x divide-stone-200 border-y border-stone-200",
                compact ? "mb-3" : "mt-5 mb-6"
              )}
            >
              {figures.map((f) => (
                <div
                  key={f.label}
                  className={cn("flex flex-col-reverse", compact ? "py-2" : "py-3.5")}
                >
                  <dt className="text-xs font-medium text-stone-500">{f.label}</dt>
                  <dd className={cn("font-bold text-stone-900", compact ? "text-lg" : "text-2xl")}>
                    {f.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className={cn("flex items-end justify-center", compact ? "gap-5" : "gap-7")}>
              <RoundButton label="Home" onClick={onHome} size={compact ? "sm" : "md"}>
                <House className={compact ? "h-5 w-5" : "h-7 w-7"} aria-hidden />
              </RoundButton>
              <RoundButton
                label="Replay"
                onClick={onReplay}
                size={compact ? "sm" : "md"}
                disabled={busy}
              >
                <RotateCcw className={compact ? "h-5 w-5" : "h-7 w-7"} aria-hidden />
              </RoundButton>
              {onNext && (
                <RoundButton
                  label="Next lesson"
                  onClick={onNext}
                  size={compact ? "md" : "lg"}
                  primary
                  disabled={busy}
                  badge={
                    nextLocked ? (
                      <span className="absolute -top-1 -right-1 grid h-7 w-7 place-items-center rounded-full bg-white text-stone-700 shadow ring-2 ring-stone-200">
                        <Lock className="h-3.5 w-3.5" aria-hidden />
                      </span>
                    ) : null
                  }
                >
                  {busy ? (
                    <Loader2 className="h-7 w-7 animate-spin" aria-hidden />
                  ) : (
                    <ChevronRight className={compact ? "h-7 w-7" : "h-10 w-10"} aria-hidden />
                  )}
                </RoundButton>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RoundButton({
  label,
  onClick,
  size,
  primary,
  disabled,
  badge,
  children,
}: {
  label: string;
  onClick: () => void;
  size: "sm" | "md" | "lg";
  primary?: boolean;
  disabled?: boolean;
  badge?: React.ReactNode;
  children: React.ReactNode;
}) {
  const dims = size === "sm" ? "h-12 w-12" : size === "md" ? "h-16 w-16" : "h-24 w-24";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex flex-col items-center gap-2 disabled:opacity-60"
    >
      <span
        className={cn(
          "relative grid place-items-center rounded-full transition",
          dims,
          primary
            ? "bg-indigo-600 text-white hover:bg-indigo-700"
            : "bg-stone-100 text-stone-700 hover:bg-stone-200"
        )}
      >
        {children}
        {badge}
      </span>
      <span className="text-sm font-semibold text-stone-700">{label}</span>
    </button>
  );
}
