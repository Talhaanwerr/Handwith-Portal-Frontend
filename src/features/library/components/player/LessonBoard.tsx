"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronRight, House, Loader2, Lock, RotateCcw, Star } from "lucide-react";
import { formatClock, starsFor } from "../../title-content";
import { cn } from "@/lib/utils";
import { libEyebrow } from "../../theme";

type Props = {
  /** 1-based; null when the lesson's place in its game is not known yet */
  lessonNumber: number | null;
  lessonCount: number;
  lessonName: string;
  /** Stars the game gave at its end; missing when it was left before the end. */
  stars?: number;
  /** Null while games do not report a score: its tile is left out. */
  score: number | null;
  completionPct: number | null;
  durationSecs: number;
  onHome: () => void;
  onReplay: () => void;
  /** Missing on a game's last lesson. */
  onNext?: () => void;
  nextLocked?: boolean;
  busy?: boolean;
};

/**
 * The end of a lesson, and the only finish card there is: when the game's last
 * round is done (or the parent ends it) this board slides up over the game's
 * own world. It shows only what the backend saves for a lesson — score, how
 * much was done, time played — plus 3 stars: the ones the game gave, or worked
 * out from the score when it was left early.
 * Three round buttons, like Nex: Home, Replay and the bigger Next.
 */
export function LessonBoard({
  lessonNumber,
  lessonCount,
  lessonName,
  stars: earned,
  score,
  completionPct,
  durationSecs,
  onHome,
  onReplay,
  onNext,
  nextLocked,
  busy,
}: Props) {
  // two columns when the player is short (a phone held sideways, or the
  // minimized player)
  const layerRef = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useLayoutEffect(() => {
    const el = layerRef.current;
    if (!el) return;
    const measure = () => setCompact(el.clientHeight < 500 && el.clientWidth >= 520);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [up, setUp] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setUp(true));
    // the ✕ that ended the lesson hides now: keyboard focus moves onto the board
    boardRef.current?.focus({ preventScroll: true });
    return () => cancelAnimationFrame(raf);
  }, []);

  const stars = earned ?? starsFor(score, completionPct);
  // the numbers the backend saves, each on its own deep tone, like the
  // profile's "at a glance" tiles
  const figures = [
    ...(score != null
      ? [{ value: `${Math.round(score)}%`, label: "score", tile: "bg-lib-lilac-deep" }]
      : []),
    {
      value: completionPct != null ? `${completionPct}%` : "—",
      label: "done",
      tile: "bg-lib-sky-deep",
    },
    { value: formatClock(durationSecs), label: "time played", tile: "bg-lib-neon" },
  ];

  return (
    <div
      ref={layerRef}
      className={cn(
        "absolute inset-0 z-20 grid place-items-center p-3",
        // no scrollbar while the board slides up from below
        up ? "overflow-auto" : "overflow-hidden"
      )}
    >
      <div
        ref={boardRef}
        tabIndex={-1}
        role="dialog"
        aria-label="Lesson finished"
        className={cn(
          // the frame in the deep lilac → deep light blue (violet stays for buttons)
          "border-lib-ink relative w-full rounded-[2rem] border-2 bg-[linear-gradient(135deg,var(--color-lib-lilac-deep),var(--color-lib-sky-deep))] p-3 shadow-[0_8px_0_#1b2547] transition duration-500 ease-out outline-none",
          compact ? "max-w-xl" : "max-w-md",
          up ? "translate-y-0 opacity-100" : "translate-y-[60vh] opacity-0"
        )}
      >
        <span
          className="border-lib-ink bg-lib-neon absolute -top-4 left-1/2 h-10 w-32 -translate-x-1/2 rounded-xl border-2 shadow-[inset_0_-6px_0_rgba(0,0,0,0.15)]"
          aria-hidden
        />
        <div
          className={cn(
            "border-lib-ink text-lib-ink rounded-3xl border-2 bg-white text-center",
            compact
              ? "grid grid-cols-[11rem_1fr] items-center gap-5 px-5 pt-7 pb-5"
              : "px-7 pt-11 pb-7"
          )}
        >
          <div>
            <p className={libEyebrow}>
              {lessonNumber ? `Lesson ${lessonNumber} of ${lessonCount}` : "Lesson finished"}
            </p>
            <p
              className={cn(
                "font-heading text-lib-ink mt-1 leading-tight font-semibold",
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
                    n <= stars ? "fill-lib-neon text-lib-ink" : "fill-lib-lilac text-lib-lilac-deep"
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
                "grid auto-cols-fr grid-flow-col gap-2",
                compact ? "mb-3" : "mt-5 mb-6"
              )}
            >
              {figures.map((f) => (
                <div
                  key={f.label}
                  className={cn(
                    "border-lib-ink flex flex-col-reverse rounded-2xl border-2",
                    f.tile,
                    compact ? "py-2" : "py-3"
                  )}
                >
                  <dt className="text-lib-ink/80 text-xs font-bold">{f.label}</dt>
                  <dd
                    className={cn(
                      "font-heading text-lib-ink font-semibold",
                      compact ? "text-lg" : "text-2xl"
                    )}
                  >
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
                      <span className="border-lib-ink bg-lib-orange text-lib-ink absolute -top-1 -right-1 grid h-7 w-7 place-items-center rounded-full border-2">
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
      className="group flex flex-col items-center gap-2 disabled:opacity-60"
    >
      <span
        className={cn(
          "border-lib-ink relative grid place-items-center rounded-full border-2 shadow-[0_4px_0_#1b2547] transition group-active:translate-y-1 group-active:shadow-none",
          dims,
          primary
            ? "bg-lib-violet group-hover:bg-lib-violet-deep text-lib-ink"
            : "text-lib-ink group-hover:bg-lib-lilac bg-white"
        )}
      >
        {children}
        {badge}
      </span>
      <span className="text-lib-ink text-sm font-bold">{label}</span>
    </button>
  );
}
