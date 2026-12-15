"use client";

import Link from "next/link";
import { ArrowUpRight, CircleCheck, CircleDashed, Loader2, Play } from "lucide-react";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { libraryFonts } from "@/features/library/fonts";
import { LessonThumb } from "@/features/library/components/LessonThumb";
import { TitleThumb } from "@/features/library/components/TitleThumb";
import { DoneRing, ProgressBar } from "@/features/library/profile/DoneRing";
import { formatTotal, whenPlayed } from "@/features/library/profile/format";
import {
  lessonStatus,
  mergeLessons,
  useGameTitleDetail,
  type GameProgress,
  type LessonProgress,
  type LessonStatus,
} from "@/features/library/profile/history-data";
import { libButton, libEyebrow } from "@/features/library/theme";

const STATUS: Record<LessonStatus, { label: string; className: string }> = {
  finished: { label: "Finished", className: "border-lib-ink bg-lib-neon text-lib-ink" },
  started: { label: "Started", className: "border-transparent bg-lib-violet-soft text-lib-violet" },
  "not-played": {
    label: "Not played yet",
    className: "border-dashed border-lib-ink/25 bg-white text-lib-ink/55",
  },
};

function StatusChip({ status }: { status: LessonStatus }) {
  const s = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border-2 px-2 py-px text-[11px] font-extrabold",
        s.className
      )}
    >
      {status === "finished" ? <CircleCheck aria-hidden className="h-3 w-3" /> : null}
      {status === "not-played" ? <CircleDashed aria-hidden className="h-3 w-3" /> : null}
      {s.label}
    </span>
  );
}

/** One number; the "win" number (finished lessons) sits on neon. */
function Stat({ label, value, win }: { label: string; value: string; win?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-2xl border-2 px-3 py-2.5",
        win ? "border-lib-ink bg-lib-neon shadow-[0_3px_0_#1b2547]" : "border-lib-ink/10 bg-white"
      )}
    >
      <dt className={cn(libEyebrow, win && "text-lib-ink/70")}>{label}</dt>
      <dd className="font-display text-lib-ink mt-0.5 text-xl font-bold tabular-nums">{value}</dd>
    </div>
  );
}

function LessonRow({
  index,
  id,
  name,
  thumbnailUrl,
  fileId,
  progress,
}: {
  index: number;
  id: string;
  name: string;
  thumbnailUrl: string | null;
  fileId: string | null;
  progress: LessonProgress | undefined;
}) {
  const status = lessonStatus(progress);
  return (
    <li className="flex items-center gap-3 py-3">
      <span className="text-lib-ink/40 w-5 flex-none text-right text-xs font-extrabold tabular-nums">
        {index}
      </span>
      <LessonThumb
        thumbnailUrl={thumbnailUrl}
        fileId={fileId}
        className={cn("h-12 w-16 flex-none rounded-xl", status === "not-played" && "opacity-60")}
      />
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate text-sm font-semibold",
            status === "not-played" ? "text-lib-ink/55" : "text-lib-ink"
          )}
        >
          {name}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          <StatusChip status={status} />
          {progress ? (
            <span className="text-lib-ink/60 text-xs">
              {progress.plays} {progress.plays === 1 ? "play" : "plays"} ·{" "}
              {formatTotal(progress.totalSecs)} · {whenPlayed(progress.lastPlayedAt)}
            </span>
          ) : null}
        </div>
      </div>
      {progress ? <DoneRing pct={progress.bestPct} size={40} /> : null}
      <Link
        href={`${ROUTES.LIBRARY_LESSON}/${id}`}
        aria-label={`Play ${name}`}
        className={libButton("primary", "sm", "w-9 flex-none px-0")}
      >
        <Play aria-hidden className="h-4 w-4 fill-current" />
      </Link>
    </li>
  );
}

/**
 * "View details" on a game: every lesson of that game, in order, with what this
 * child has done in each (finished, started or not played yet).
 */
export function GameProgressDrawer({
  game,
  childName,
  rangeLabel,
  categoryLabel,
  onOpenChange,
}: {
  game: GameProgress | null;
  childName: string;
  rangeLabel: string;
  categoryLabel: string | null;
  onOpenChange: (open: boolean) => void;
}) {
  const detail = useGameTitleDetail(game?.titleId ?? null);
  const lessons = detail.data?.lessons ?? [];
  const rows = game ? mergeLessons(lessons, game.lessons) : [];
  // lessons played in history but missing from the game now (removed or hidden)
  const extra = game ? game.lessons.filter((p) => !lessons.some((l) => l.id === p.id)) : [];
  const lessonCount = detail.data ? lessons.length : null;
  const playedCount = game?.lessons.length ?? 0;
  const finishedCount = game?.lessons.filter((l) => lessonStatus(l) === "finished").length ?? 0;
  const gamePicture = detail.data?.thumbnailUrl || game?.thumbnailUrl || null;

  return (
    <Sheet open={Boolean(game)} onOpenChange={onOpenChange}>
      {/* portalled to <body>, so it carries the library fonts itself */}
      <SheetContent
        side="right"
        className={cn(
          libraryFonts,
          "border-lib-ink text-lib-ink w-full gap-0 overflow-y-auto border-l-2 bg-white p-0 sm:max-w-lg"
        )}
      >
        {game ? (
          <>
            <SheetHeader className="border-lib-ink/10 bg-lib-cream gap-0 border-b-2 p-5 pr-12">
              <div className="flex items-center gap-3.5">
                <TitleThumb
                  thumbnailUrl={detail.data?.thumbnailUrl ?? game.thumbnailUrl}
                  category={game.category ?? undefined}
                  className="border-lib-ink h-16 w-16 flex-none rounded-2xl border-2 text-2xl"
                  fallbackClassName="bg-white"
                />
                <div className="min-w-0">
                  <SheetTitle className="font-heading text-lib-ink truncate text-2xl">
                    {game.name}
                  </SheetTitle>
                  <SheetDescription className="text-lib-ink/60">
                    {[
                      categoryLabel ?? detail.data?.categoryLabel,
                      `${childName}'s progress`,
                      rangeLabel,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </SheetDescription>
                </div>
              </div>
            </SheetHeader>

            <div className="space-y-5 p-5">
              <div>
                <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <Stat
                    label="Lessons"
                    value={
                      game.titleId
                        ? `${playedCount}${lessonCount != null ? ` / ${lessonCount}` : ""}`
                        : "—"
                    }
                  />
                  <Stat
                    label="Finished"
                    value={game.titleId ? String(finishedCount) : "—"}
                    win={finishedCount > 0}
                  />
                  <Stat label="Plays" value={String(game.plays)} />
                  <Stat label="Time" value={formatTotal(game.totalSecs)} />
                </dl>
                {game.titleId && lessonCount ? (
                  <div className="mt-3 space-y-1.5">
                    <ProgressBar value={playedCount} max={lessonCount} />
                    <p className="text-lib-ink/60 text-xs">
                      Played {playedCount} of {lessonCount} lessons · last played{" "}
                      {whenPlayed(game.lastPlayedAt)}
                    </p>
                  </div>
                ) : (
                  <p className="text-lib-ink/60 mt-3 text-xs">
                    Last played {whenPlayed(game.lastPlayedAt)}
                  </p>
                )}
              </div>

              {game.titleId ? (
                <section aria-label="Lessons">
                  <h3 className={libEyebrow}>Lesson by lesson</h3>
                  {detail.isLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="text-lib-violet h-6 w-6 animate-spin" />
                    </div>
                  ) : null}
                  {detail.isError ? (
                    <p className="text-lib-ink py-3 text-sm font-semibold">
                      Could not load this game&apos;s lessons.
                    </p>
                  ) : null}
                  <ol className="divide-lib-ink/5 divide-y-2">
                    {rows.map(({ lesson, progress }, i) => (
                      <LessonRow
                        key={lesson.id}
                        index={i + 1}
                        id={lesson.id}
                        name={lesson.name}
                        // no picture of its own: its game's scene icon, else the game's picture
                        thumbnailUrl={lesson.thumbnailUrl || (lesson.fileId ? null : gamePicture)}
                        fileId={lesson.fileId}
                        progress={progress}
                      />
                    ))}
                    {!detail.isLoading
                      ? extra.map((p, i) => (
                          <LessonRow
                            key={p.id}
                            index={rows.length + i + 1}
                            id={p.id}
                            name={p.name}
                            thumbnailUrl={p.thumbnailUrl || gamePicture}
                            fileId={p.fileId}
                            progress={p}
                          />
                        ))
                      : null}
                  </ol>
                </section>
              ) : (
                <section
                  aria-label="Activity"
                  className="border-lib-ink/10 bg-lib-cream flex items-center gap-3 rounded-2xl border-2 p-3"
                >
                  <DoneRing pct={game.bestPct} size={44} />
                  <p className="text-lib-ink/70 flex-1 text-sm">
                    Best play so far. This activity has no lessons.
                  </p>
                  {game.contentId ? (
                    <Link
                      href={`${ROUTES.LIBRARY_GAME}/${game.contentId}`}
                      className={libButton("primary", "sm")}
                    >
                      <Play aria-hidden className="h-4 w-4 fill-current" />
                      Play
                    </Link>
                  ) : null}
                </section>
              )}

              {game.titleId ? (
                <Link
                  href={`${ROUTES.LIBRARY_TITLE}/${game.titleId}`}
                  className={libButton("secondary", "md", "w-full")}
                >
                  Open the game
                  <ArrowUpRight aria-hidden className="h-4 w-4" />
                </Link>
              ) : null}
              <p className="text-lib-ink/50 text-xs leading-relaxed">
                Done % is play time: 2 minutes in a lesson counts as finished.
              </p>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
