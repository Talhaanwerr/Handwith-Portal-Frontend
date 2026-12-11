"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CalendarDays, ChevronRight, LayoutList, Loader2, Lock, Rows3 } from "lucide-react";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";
import type { HistoryRecord } from "@/features/library/api";
import { useActiveChild } from "@/features/library/active-child";
import { LessonThumb } from "@/features/library/components/LessonThumb";
import { TitleThumb } from "@/features/library/components/TitleThumb";
import { DoneRing, ProgressBar } from "@/features/library/profile/DoneRing";
import { GameProgressDrawer } from "@/features/library/profile/GameProgressDrawer";
import {
  dayKey,
  dayLabel,
  formatClock,
  formatTotal,
  timeOfDay,
  whenPlayed,
} from "@/features/library/profile/format";
import {
  groupByGame,
  HISTORY_RANGES,
  lessonStatus,
  useAllGameTitles,
  useAllHistory,
  type GameProgress,
  type HistoryRange,
} from "@/features/library/profile/history-data";
import {
  libButton,
  libCard,
  libChip,
  libEyebrow,
  libLink,
  libPlanChip,
} from "@/features/library/theme";

type View = "games" | "plays";

const PLAYS_STEP = 40;

function Spinner() {
  return (
    <div className="flex justify-center py-16">
      <Loader2 className="text-lib-violet h-8 w-8 animate-spin" />
    </div>
  );
}

function HistoryInner() {
  const searchParams = useSearchParams();
  const linkedChild = searchParams.get("childId");
  const { kids, active, setActive, isLoading: kidsLoading } = useActiveChild();
  const [view, setView] = useState<View>("games");
  const [range, setRange] = useState<HistoryRange>("30d");
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [shownPlays, setShownPlays] = useState(PLAYS_STEP);

  // a link with ?childId= picks that child once (the band's avatars switch after that)
  const appliedLink = useRef(false);
  useEffect(() => {
    if (appliedLink.current || !linkedChild || !kids.some((k) => k.id === linkedChild)) return;
    appliedLink.current = true;
    setActive(linkedChild);
  }, [linkedChild, kids, setActive]);

  const history = useAllHistory(active?.id ?? null, range);
  const titles = useAllGameTitles();
  const data = history.data;

  const titleById = useMemo(
    () => new Map((titles.data ?? []).map((t) => [t.id, t])),
    [titles.data]
  );
  const games = useMemo(() => {
    const grouped = groupByGame(data?.items ?? []);
    // the history rows carry no game picture; the game list does
    return grouped.map((g) =>
      g.titleId ? { ...g, thumbnailUrl: titleById.get(g.titleId)?.thumbnailUrl ?? null } : g
    );
  }, [data?.items, titleById]);
  const openGame = games.find((g) => g.key === openKey) ?? null;

  const totals = useMemo(() => {
    const items = data?.items ?? [];
    return { plays: items.length, secs: items.reduce((n, r) => n + (r.durationSecs ?? 0), 0) };
  }, [data?.items]);

  const rangeLabel = HISTORY_RANGES.find((r) => r.value === range)?.label ?? "";
  const isFree = data?.tier === "FREE";

  if (kidsLoading) return <Spinner />;

  if (!active) {
    return (
      <div className="border-lib-ink/20 rounded-3xl border-2 border-dashed bg-white px-6 py-12 text-center">
        <p className="font-heading text-lib-ink text-xl font-semibold">No child yet</p>
        <p className="text-lib-ink/65 mt-1 text-sm">Add a child to see what they played.</p>
        <Link href={ROUTES.LIBRARY_SETUP_CHILD} className={libButton("primary", "md", "mt-5")}>
          Add a child
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <h1 className="sr-only">History</h1>

      {/* toolbar: view, range, and what the numbers cover */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Show history"
          className="border-lib-ink/10 inline-flex w-fit gap-1 rounded-full border-2 bg-white p-1"
        >
          {(
            [
              { value: "games", label: "By game", icon: LayoutList },
              { value: "plays", label: "Every play", icon: Rows3 },
            ] as const
          ).map((v) => {
            const on = view === v.value;
            const Icon = v.icon;
            return (
              <button
                key={v.value}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setView(v.value)}
                className={cn(
                  "font-display flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition",
                  on
                    ? "bg-lib-violet text-white"
                    : "text-lib-ink/65 hover:bg-lib-ink/5 hover:text-lib-ink"
                )}
              >
                <Icon aria-hidden className="h-4 w-4" />
                {v.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {data ? (
            <p className="text-lib-ink/60 text-sm">
              <span className="text-lib-ink font-bold">{active.name}</span> · {totals.plays}{" "}
              {totals.plays === 1 ? "play" : "plays"} · {formatTotal(totals.secs)}
              {view === "games"
                ? ` · ${games.length} ${games.length === 1 ? "game" : "games"}`
                : ""}
            </p>
          ) : null}
          <label className="border-lib-ink/15 text-lib-ink focus-within:border-lib-violet focus-within:ring-lib-violet/20 hover:border-lib-ink/40 relative flex h-10 items-center gap-2 rounded-full border-2 bg-white pr-3 pl-3.5 text-sm font-semibold focus-within:ring-3">
            <CalendarDays aria-hidden className="text-lib-violet h-4 w-4" />
            <span className="sr-only">Date range</span>
            <select
              value={range}
              onChange={(e) => {
                setRange(e.target.value as HistoryRange);
                setShownPlays(PLAYS_STEP);
              }}
              className="font-display appearance-none bg-transparent pr-4 focus:outline-none"
            >
              {HISTORY_RANGES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <ChevronRight
              aria-hidden
              className="text-lib-ink/40 pointer-events-none absolute right-2.5 h-3.5 w-3.5 rotate-90"
            />
          </label>
        </div>
      </div>

      {isFree ? (
        <p className="text-lib-ink/65 flex flex-wrap items-center gap-2 text-xs">
          <Lock aria-hidden className="h-3.5 w-3.5" />
          <span className={cn(libChip, libPlanChip.FREE, "text-[10px]")}>Free plan only</span>
          Free accounts show the last {data?.historyWindowDays ?? 7} days of play history.
          <Link href={ROUTES.LIBRARY_PROFILE_PLAN} className={libLink}>
            Compare plans
          </Link>
        </p>
      ) : null}

      {history.isLoading ? <Spinner /> : null}
      {history.isError ? (
        <p className={cn(libCard, "text-lib-ink px-4 py-6 text-center text-sm font-semibold")}>
          Could not load the history. Try again in a moment.
        </p>
      ) : null}

      {data && data.items.length === 0 ? (
        <div className="border-lib-ink/20 rounded-3xl border-2 border-dashed bg-white px-6 py-12 text-center">
          <p className="font-heading text-lib-ink text-xl font-semibold">No plays in this time</p>
          <p className="text-lib-ink/65 mt-1 text-sm">
            {range === "all"
              ? `${active.name} has not played anything yet.`
              : "Try a longer date range, or play a lesson."}
          </p>
          <Link href={ROUTES.LIBRARY_BROWSE} className={libButton("primary", "md", "mt-5")}>
            Browse games
          </Link>
        </div>
      ) : null}

      {data && data.items.length > 0 && view === "games" ? (
        <ul className="grid gap-3">
          {games.map((game) => (
            <GameRow
              key={game.key}
              game={game}
              lessonCount={game.titleId ? (titleById.get(game.titleId)?.lessonCount ?? null) : null}
              categoryLabel={
                game.titleId ? (titleById.get(game.titleId)?.categoryLabel ?? null) : null
              }
              onOpen={() => setOpenKey(game.key)}
            />
          ))}
        </ul>
      ) : null}

      {data && data.items.length > 0 && view === "plays" ? (
        <PlayTimeline
          items={data.items}
          shown={shownPlays}
          onMore={() => setShownPlays((n) => n + PLAYS_STEP)}
          gamePicture={(id) => titleById.get(id)?.thumbnailUrl ?? null}
        />
      ) : null}

      {data?.capped ? (
        <p className="text-lib-ink/50 text-center text-xs">
          Showing the newest {data.items.length} of {data.total} plays.
        </p>
      ) : null}

      <GameProgressDrawer
        game={openGame}
        childName={active.name}
        rangeLabel={rangeLabel}
        categoryLabel={
          openGame?.titleId ? (titleById.get(openGame.titleId)?.categoryLabel ?? null) : null
        }
        onOpenChange={(open) => {
          if (!open) setOpenKey(null);
        }}
      />
    </div>
  );
}

/** One game: its picture, lessons played out of all, plays, time, last played, View details. */
function GameRow({
  game,
  lessonCount,
  categoryLabel,
  onOpen,
}: {
  game: GameProgress;
  lessonCount: number | null;
  categoryLabel: string | null;
  onOpen: () => void;
}) {
  const played = game.lessons.length;
  const finished = game.lessons.filter((l) => lessonStatus(l) === "finished").length;
  return (
    <li className={cn(libCard, "flex flex-col gap-4 p-4 sm:flex-row sm:items-center")}>
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <TitleThumb
          thumbnailUrl={game.thumbnailUrl}
          category={game.category ?? undefined}
          className="h-16 w-16 flex-none rounded-2xl text-2xl sm:h-[72px] sm:w-[72px]"
          fallbackClassName="bg-lib-ink/5"
        />
        <div className="min-w-0 flex-1">
          <p className="font-heading text-lib-ink truncate text-lg font-semibold">{game.name}</p>
          <p className="text-lib-ink/60 truncate text-xs">
            {[categoryLabel, `Last played ${whenPlayed(game.lastPlayedAt)}`]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {game.titleId ? (
            <div className="mt-2 max-w-xs space-y-1.5">
              {lessonCount ? <ProgressBar value={played} max={lessonCount} /> : null}
              <p className="text-lib-ink flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold">
                <span>
                  {played} {lessonCount ? `of ${lessonCount} ` : ""}
                  {played === 1 && !lessonCount ? "lesson" : "lessons"} played
                </span>
                {finished ? (
                  <span className={cn(libChip, "bg-lib-neon text-lib-ink px-2 text-[10px]")}>
                    {finished} finished
                  </span>
                ) : null}
              </p>
            </div>
          ) : (
            <p className="text-lib-ink/70 mt-2 text-xs font-semibold">Single activity</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <dl className="flex gap-5 text-left">
          <div>
            <dt className={libEyebrow}>Plays</dt>
            <dd className="font-display text-lib-ink text-xl font-bold tabular-nums">
              {game.plays}
            </dd>
          </div>
          <div>
            <dt className={libEyebrow}>Time</dt>
            <dd className="font-display text-lib-ink text-xl font-bold whitespace-nowrap tabular-nums">
              {formatTotal(game.totalSecs)}
            </dd>
          </div>
        </dl>
        <button type="button" onClick={onOpen} className={libButton("secondary", "sm", "pr-3")}>
          View details
          <ChevronRight aria-hidden className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}

/** Every play, newest first, grouped by day, each with its done ring. */
function PlayTimeline({
  items,
  shown,
  onMore,
  gamePicture,
}: {
  items: HistoryRecord[];
  shown: number;
  onMore: () => void;
  /** A game's picture, for lessons that have none of their own. */
  gamePicture: (titleId: string) => string | null;
}) {
  const days = useMemo(() => {
    const out: { key: string; label: string; plays: HistoryRecord[]; secs: number }[] = [];
    for (const row of items.slice(0, shown)) {
      const key = dayKey(row.playedAt);
      let day = out.find((d) => d.key === key);
      if (!day) {
        day = { key, label: dayLabel(row.playedAt), plays: [], secs: 0 };
        out.push(day);
      }
      day.plays.push(row);
      day.secs += row.durationSecs ?? 0;
    }
    return out;
  }, [items, shown]);

  return (
    <div className="space-y-4">
      {days.map((day) => (
        <section
          key={day.key}
          aria-label={day.label}
          className="grid gap-2 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-0"
        >
          {/* the day on the left of a line, one card per play on the right */}
          <h2 className="flex items-baseline gap-2 px-1 sm:relative sm:block sm:px-0 sm:pt-4 sm:pr-6 sm:text-right">
            <span className="font-display text-lib-ink text-xs font-extrabold tracking-wider uppercase">
              {day.label}
            </span>
            <span className="text-lib-ink/55 text-xs sm:mt-0.5 sm:block">
              {day.plays.length} {day.plays.length === 1 ? "play" : "plays"} ·{" "}
              {formatTotal(day.secs)}
            </span>
            <span
              aria-hidden
              className="border-lib-ink bg-lib-neon absolute top-[16px] -right-[7px] hidden h-3.5 w-3.5 rounded-full border-2 sm:block"
            />
          </h2>
          <ul className="sm:border-lib-ink/15 space-y-2.5 sm:border-l-2 sm:pl-5">
            {day.plays.map((row) => {
              const lesson = row.gameLesson;
              const name = lesson?.name ?? row.content?.title ?? "—";
              const href = lesson
                ? `${ROUTES.LIBRARY_LESSON}/${lesson.id}`
                : `${ROUTES.LIBRARY_GAME}/${row.content?.id}`;
              return (
                <li
                  key={row.id}
                  className={cn(libCard, "flex items-center gap-3 rounded-2xl px-3 py-2.5 sm:px-4")}
                >
                  <LessonThumb
                    thumbnailUrl={
                      lesson
                        ? lesson.thumbnailUrl || gamePicture(lesson.parentTitle.id)
                        : row.content?.thumbnailUrl || null
                    }
                    fileId={row.content?.fileId ?? null}
                    className="h-11 w-16 flex-none rounded-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={href}
                      className="font-display text-lib-ink hover:text-lib-violet block truncate text-[15px] font-semibold hover:underline"
                    >
                      {name}
                    </Link>
                    <p className="text-lib-ink/60 truncate text-xs">
                      {lesson?.parentTitle.name ?? "Activity"} · {timeOfDay(row.playedAt)}
                    </p>
                  </div>
                  <span className="text-lib-ink/60 hidden text-xs tabular-nums sm:block">
                    <span className="text-lib-ink font-bold">{formatClock(row.durationSecs)}</span>{" "}
                    played
                  </span>
                  <DoneRing pct={row.completionPct} size={40} />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {items.length > shown ? (
        <div className="flex justify-center">
          <button type="button" onClick={onMore} className={libButton("secondary", "sm")}>
            Show more plays
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default function LibraryHistoryPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <HistoryInner />
    </Suspense>
  );
}
