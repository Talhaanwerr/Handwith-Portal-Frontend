import { cn } from "@/lib/utils";

/**
 * A small ring that fills with how much of a lesson was done (the backend's
 * completionPct: a lesson played to its end is 100%, one left early counts by
 * its time, 2 minutes being all of it). Shows "—" when unknown.
 * Violet while it fills; a finished lesson also gets a neon centre.
 */
export function DoneRing({
  pct,
  size = 40,
  className,
}: {
  pct: number | null | undefined;
  size?: number;
  className?: string;
}) {
  const known = pct != null;
  const value = known ? Math.max(0, Math.min(100, Math.round(pct))) : 0;
  const done = value >= 100;
  const stroke = Math.max(3, Math.round(size / 11));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const inner = size - stroke * 2 - 4;
  return (
    <span
      className={cn("relative inline-grid flex-none place-items-center", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={known ? `${value}% done` : "Done amount not recorded"}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-lib-track"
        />
        {known && value > 0 ? (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - value / 100)}
            className="stroke-lib-fill"
          />
        ) : null}
      </svg>
      {done ? (
        <span
          aria-hidden
          className="bg-lib-neon absolute rounded-full"
          style={{ width: inner, height: inner }}
        />
      ) : null}
      <span
        aria-hidden
        className="text-lib-ink absolute font-bold tabular-nums"
        style={{ fontSize: Math.max(9, Math.round(size / 4.2)) }}
      >
        {known ? `${value}%` : "—"}
      </span>
    </span>
  );
}

/** A thin bar for "x of y" progress. */
export function ProgressBar({
  value,
  max,
  className,
}: {
  value: number;
  max: number;
  className?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <span
      className={cn("bg-lib-track block h-2 w-full overflow-hidden rounded-full", className)}
      aria-hidden
    >
      <span className="bg-lib-fill block h-full rounded-full" style={{ width: `${pct}%` }} />
    </span>
  );
}
