"use client";

import Link from "next/link";
import { ArrowUpRight, CircleCheck, CircleDashed, Play } from "lucide-react";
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
import { landingFonts } from "@/features/landing/fonts";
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
import { libEyebrow, libSoftButton } from "@/features/library/theme";
import { LoadingBlocks } from "@/features/library/components/LoadingBlocks";

const STATUS: Record<LessonStatus, { label: string; className: string }> = {
  finished: { label: "Finished", className: "bg-lib-neon-soft text-lib-ink" },
  started: { label: "Started", className: "bg-lib-glance text-lib-ink" },
  "not-played": {
    label: "Not played yet",
    className: "bg-lib-wash text-lib-ink/70",
  },
};

function StatusChip({ status }: { status: LessonStatus }) {
  const s = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-[700]",
        s.className
      )}
    >
      {status === "finished" ? <CircleCheck aria-hidden className="h-3 w-3" /> : null}
      {status === "not-played" ? <CircleDashed aria-hidden className="h-3 w-3" /> : null}
      {s.label}
    </span>
  );
}

/** One number on a lilac tile; the "win" number (finished lessons) sits on soft neon. */
function Stat({ label, value, win }: { label: string; value: string; win?: boolean }) {
  return (
    <div className={cn("rounded-2xl px-3 py-2.5", win ? "bg-lib-neon-soft" : "bg-lib-glance")}>
      <dt className={cn(libEyebrow, win && "text-lib-ink/70")}>{label}</dt>
      <dd className="text-lib-ink mt-0.5 text-xl font-[800] tracking-[-0.02em] tabular-nums">
        {value}
      </dd>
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
      <span className="text-lib-ink/70 w-5 flex-none text-right text-xs font-extrabold tabular-nums">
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
            status === "not-played" ? "text-lib-ink/70" : "text-lib-ink"
          )}
        >
          {name}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          <StatusChip status={status} />
          {progress ? (
            <span className="text-lib-ink/70 text-xs">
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
        className={libSoftButton("primary", "sm", "w-9 flex-none px-0")}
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
          landingFonts,
          "lib-landing text-lib-ink w-full gap-0 overflow-y-auto border-l-0 bg-white p-0 [font-stretch:108%] sm:max-w-lg"
        )}
      >
        {game ? (
          <>
            <SheetHeader className="bg-lib-wash gap-0 p-5 pr-12">
              <div className="flex items-center gap-3.5">
                <TitleThumb
                  thumbnailUrl={detail.data?.thumbnailUrl ?? game.thumbnailUrl}
                  category={game.category ?? undefined}
                  className="h-16 w-16 flex-none rounded-2xl text-2xl"
                  fallbackClassName="bg-white"
                />
                <div className="min-w-0">
                  <SheetTitle className="text-lib-ink truncate text-2xl font-[800] tracking-[-0.02em]">
                    {game.name}
                  </SheetTitle>
                  <SheetDescription className="text-lib-ink/75">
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
                    <p className="text-lib-ink/70 text-xs">
                      Played {playedCount} of {lessonCount} lessons · last played{" "}
                      {whenPlayed(game.lastPlayedAt)}
                    </p>
                  </div>
                ) : (
                  <p className="text-lib-ink/70 mt-3 text-xs">
                    Last played {whenPlayed(game.lastPlayedAt)}
                  </p>
                )}
              </div>

              {game.titleId ? (
                <section aria-label="Lessons">
                  <h3 className={libEyebrow}>Lesson by lesson</h3>
                  {detail.isLoading ? (
                    <div className="flex justify-center py-8">
                      <LoadingBlocks small />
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
                  className="bg-lib-wash flex items-center gap-3 rounded-2xl p-3"
                >
                  <DoneRing pct={game.bestPct} size={44} />
                  <p className="text-lib-ink/70 flex-1 text-sm">
                    Best play so far. This activity has no lessons.
                  </p>
                  {game.contentId ? (
                    <Link
                      href={`${ROUTES.LIBRARY_GAME}/${game.contentId}`}
                      className={libSoftButton("primary", "sm")}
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
                  className={libSoftButton("secondary", "md", "w-full")}
                >
                  Open the game
                  <ArrowUpRight aria-hidden className="h-4 w-4" />
                </Link>
              ) : null}
              <p className="text-lib-ink/70 text-xs leading-relaxed">
                Done % is play time: 2 minutes in a lesson counts as finished.
              </p>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
