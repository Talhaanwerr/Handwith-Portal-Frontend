"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Play } from "lucide-react";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";
import {
  libraryApi,
  type GameLessonInHistory,
  type LibraryContentItem,
} from "@/features/library/api";
import { useActiveChild } from "@/features/library/active-child";
import { ensureLibraryAccessToken } from "@/features/library/ensure-access-token";
import { LessonThumb } from "@/features/library/components/LessonThumb";
import { TitleThumb } from "@/features/library/components/TitleThumb";
import { ProgressBar } from "@/features/library/profile/DoneRing";
import { formatClock, formatTotal, whenPlayed } from "@/features/library/profile/format";
import { useAllGameTitles } from "@/features/library/profile/history-data";
import {
  libGlanceCard,
  libLink,
  libSoftButton,
  libSoftCard,
  libSoftTint,
  libSoftTitle,
} from "@/features/library/theme";
import { LoadingBlocks } from "@/features/library/components/LoadingBlocks";

function hrefFor(lesson: GameLessonInHistory | null, content: LibraryContentItem | null): string {
  return lesson
    ? `${ROUTES.LIBRARY_LESSON}/${lesson.id}`
    : `${ROUTES.LIBRARY_GAME}/${content?.id ?? ""}`;
}

/** One key per lesson (or old single activity), so a lesson played twice counts once. */
function playKey(lesson: { id: string } | null, content: { id: string } | null): string | null {
  return lesson ? `lesson:${lesson.id}` : content ? `content:${content.id}` : null;
}

function sameName(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

const EYEBROW = "text-[11.5px] font-[650] tracking-[0.12em] text-lib-ink/70 uppercase";

/** One of the three numbers on the lilac card; thin lines between them, no tiles. */
function Stat({ value, label, sub }: { value: string; label: string; sub: string }) {
  return (
    <div className="border-lib-glance-line min-w-0 px-2.5 first:pl-0 sm:px-5 [&+&]:border-l">
      <p className="text-[26px] leading-none font-[800] tracking-[-0.03em] [font-stretch:104%] tabular-nums sm:text-[42px]">
        {value}
      </p>
      <p className="mt-2 text-[13px] leading-tight font-[600] sm:text-[15px]">{label}</p>
      <p className="text-lib-ink/70 text-[11.5px] font-[400] sm:text-[12.5px]">{sub}</p>
    </div>
  );
}

function SectionTitle({
  children,
  href,
  linkLabel,
}: {
  children: React.ReactNode;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-1 flex items-baseline justify-between gap-3">
      <h2 className={libSoftTitle}>{children}</h2>
      {href ? (
        <Link href={href} className={cn(libLink, "flex items-center text-sm font-[700]")}>
          {linkLabel}
          <ChevronRight aria-hidden className="h-4 w-4" />
        </Link>
      ) : null}
    </div>
  );
}

export default function LibraryDashboardPage() {
  const { active, isLoading: kidsLoading } = useActiveChild();
  const titles = useAllGameTitles();

  const dashboardQuery = useQuery({
    queryKey: ["library", "dashboard", active?.id ?? null],
    queryFn: async () => {
      await ensureLibraryAccessToken();
      return libraryApi.childDashboard(active!.id);
    },
    enabled: Boolean(active),
  });
  const dash = dashboardQuery.data?.data;

  if (kidsLoading) {
    return (
      <div className="flex justify-center py-16">
        <LoadingBlocks />
      </div>
    );
  }

  if (!active) {
    return (
      <div className={cn(libSoftCard, "px-6 py-12 text-center")}>
        <h1 className={libSoftTitle}>Add your first child</h1>
        <p className="text-lib-ink/75 mt-1 text-sm">
          Then we can keep their plays, streaks and recommendations.
        </p>
        <Link href={ROUTES.LIBRARY_SETUP_CHILD} className={libSoftButton("primary", "md", "mt-5")}>
          Add a child
        </Link>
      </div>
    );
  }

  // a lesson without its own picture shows its game's picture
  const pictureOf = (
    lesson: GameLessonInHistory | null,
    content: LibraryContentItem | null
  ): string | null =>
    lesson
      ? lesson.thumbnailUrl ||
        titles.data?.find((t) => t.id === lesson.parentTitle.id)?.thumbnailUrl ||
        null
      : content?.thumbnailUrl || null;

  const cont = dash?.continuePlaying;
  const contLesson = cont?.gameLesson ?? null;
  const contContent = cont?.content ?? null;
  const contThumb = pictureOf(contLesson, contContent);
  // how far the Continue lesson got: its own row in recent plays, when there is one
  const contKey = playKey(contLesson, contContent);
  const contPct =
    (dash?.recentlyPlayed ?? []).find((r) => playKey(r.gameLesson, r.content) === contKey)
      ?.completionPct ?? null;

  // Recently played: each lesson once (its newest play), without the one in Continue
  const seen = new Set(contKey ? [contKey] : []);
  const recent = (dash?.recentlyPlayed ?? []).filter((row) => {
    const key = playKey(row.gameLesson, row.content) ?? row.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // games the child already plays are in Continue and Recently played, not Recommended
  const startedRows = [
    { lesson: contLesson, content: contContent },
    ...(dash?.recentlyPlayed ?? []).map((r) => ({ lesson: r.gameLesson, content: r.content })),
  ];
  const startedTitleIds = new Set(
    startedRows.flatMap((r) => (r.lesson ? [r.lesson.parentTitle.id] : []))
  );
  const startedNames = startedRows.flatMap((r) =>
    [r.lesson?.parentTitle.name, r.content?.title].filter((n): n is string => Boolean(n))
  );
  const startedContentIds = new Set(startedRows.flatMap((r) => (r.content ? [r.content.id] : [])));
  // recommended old content items when there are any, otherwise featured games
  const recommended = (dash?.recommended ?? []).filter(
    (item) => !startedContentIds.has(item.id) && !startedNames.some((n) => sameName(n, item.title))
  );
  const featuredGames = (titles.data ?? [])
    // a game with nothing to play yet is no suggestion
    .filter((g) => !startedTitleIds.has(g.id) && g.lessonCount > 0)
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.playCount - a.playCount)
    .slice(0, 4);

  return (
    <div className="text-lib-ink space-y-4 sm:space-y-5">
      <h1 className="sr-only">Dashboard</h1>

      {dashboardQuery.isLoading ? (
        <div className="flex justify-center py-16">
          <LoadingBlocks />
        </div>
      ) : null}
      {dashboardQuery.isError ? (
        <p className={cn(libSoftCard, "px-4 py-6 text-center text-sm font-[600]")}>
          Could not load the dashboard. Try again in a moment.
        </p>
      ) : null}

      {dash ? (
        <>
          {/* the week, and the lesson to continue */}
          <div className="grid gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            {/* each number says its own window: all time, last 7 days, days in a row */}
            <section
              aria-label={`${dash.child.name} at a glance`}
              className={cn(libGlanceCard, "p-4 sm:p-6")}
            >
              <p className={EYEBROW}>{dash.child.name} at a glance</p>
              <div className="mt-3.5 grid grid-cols-3 sm:mt-[18px]">
                <Stat value={String(dash.stats.totalPlays)} label="Total plays" sub="all time" />
                <Stat
                  value={formatTotal(dash.stats.timeThisWeekSecs)}
                  label="Time this week"
                  sub="last 7 days"
                />
                <Stat
                  value={`${dash.stats.streakDays} ${dash.stats.streakDays === 1 ? "day" : "days"}`}
                  label="Streak"
                  sub="in a row"
                />
              </div>
            </section>

            <section
              aria-label="Continue"
              className={cn(libSoftCard, "flex items-center gap-4 p-4 sm:gap-[18px] sm:p-6")}
            >
              {contLesson || contContent ? (
                <>
                  <LessonThumb
                    thumbnailUrl={contThumb}
                    fileId={contContent?.fileId ?? null}
                    className="aspect-[4/3] w-28 flex-none rounded-[14px] sm:w-[150px]"
                    fallbackClassName="bg-lib-wash text-4xl"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className={EYEBROW}>{cont?.incomplete ? "Continue" : "Play again"}</p>
                    <p className="mt-1 truncate text-[20px] leading-tight font-[700] tracking-[-0.01em] sm:text-[23px]">
                      {contLesson?.name ?? contContent?.title}
                    </p>
                    <p className="text-lib-ink/70 truncate text-sm font-[400]">
                      {contLesson?.parentTitle.name ?? "Activity"}
                    </p>
                    {contPct != null ? (
                      <div className="mt-2.5 flex items-center gap-2.5">
                        <ProgressBar value={contPct} max={100} className="flex-1" />
                        <span className="text-[12.5px] font-[650] tabular-nums">{contPct}%</span>
                      </div>
                    ) : null}
                    <Link
                      href={hrefFor(contLesson, contContent)}
                      className={libSoftButton("primary", "md", "mt-3 self-start")}
                    >
                      <Play aria-hidden className="h-4 w-4 fill-current" />
                      Play
                    </Link>
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col">
                  <p className={EYEBROW}>Continue</p>
                  <p className="mt-1 text-[20px] font-[700] sm:text-[23px]">
                    Nothing to continue yet
                  </p>
                  <p className="text-lib-ink/70 text-sm">
                    Pick a game and {dash.child.name}&apos;s next lesson shows up here.
                  </p>
                  <Link
                    href={ROUTES.LIBRARY_BROWSE}
                    className={libSoftButton("primary", "md", "mt-4 self-start")}
                  >
                    Browse games
                  </Link>
                </div>
              )}
            </section>
          </div>

          {/* recent plays as rows, recommendations as a list */}
          <div className="grid gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <section aria-label="Recently played" className={cn(libSoftCard, "p-4 sm:p-6")}>
              <SectionTitle href={ROUTES.LIBRARY_HISTORY} linkLabel="All history">
                Recently played
              </SectionTitle>
              {recent.length === 0 ? (
                <p
                  className={cn(libSoftTint, "text-lib-ink/70 mt-2 px-4 py-6 text-center text-sm")}
                >
                  {dash.recentlyPlayed.length === 0
                    ? `No plays yet for ${dash.child.name}.`
                    : `${dash.child.name} has only played the lesson in Continue so far.`}
                </p>
              ) : (
                <ul className="divide-lib-track divide-y">
                  {recent.slice(0, 4).map((row) => {
                    const name = row.gameLesson?.name ?? row.content?.title ?? "—";
                    const game = row.gameLesson?.parentTitle.name ?? null;
                    const pct = row.completionPct;
                    return (
                      <li key={row.id}>
                        <Link
                          href={hrefFor(row.gameLesson, row.content)}
                          className="group grid grid-cols-[64px_minmax(0,1fr)_72px] items-center gap-3 py-3.5 sm:grid-cols-[84px_minmax(0,1fr)_120px] sm:gap-4"
                        >
                          <LessonThumb
                            thumbnailUrl={pictureOf(row.gameLesson, row.content)}
                            fileId={row.content?.fileId ?? null}
                            className="aspect-[7/5] w-full rounded-[10px]"
                            fallbackClassName="bg-lib-wash text-2xl"
                          />
                          <div className="min-w-0">
                            <p className="group-hover:text-lib-orange-ink truncate text-[16px] font-[600] sm:text-[17.5px]">
                              {name}
                            </p>
                            <p className="text-lib-ink/70 truncate text-[12.5px] font-[400] sm:text-[13px]">
                              {[
                                game,
                                whenPlayed(row.playedAt),
                                row.durationSecs != null ? formatClock(row.durationSecs) : null,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          </div>
                          <div>
                            <p className="text-right text-sm font-[700] tabular-nums">
                              {pct != null ? `${pct}%` : "—"}
                            </p>
                            <ProgressBar value={pct ?? 0} max={100} className="mt-1.5" />
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section aria-label="Recommended" className={cn(libSoftCard, "p-4 sm:p-6")}>
              <SectionTitle href={ROUTES.LIBRARY_BROWSE} linkLabel="Browse">
                Recommended
              </SectionTitle>
              <ul className="divide-lib-track mt-1 divide-y">
                {recommended.length > 0
                  ? recommended.slice(0, 4).map((item) => (
                      <li key={item.id}>
                        <Link
                          href={`${ROUTES.LIBRARY_GAME}/${item.id}`}
                          className="group flex items-center gap-3 py-2.5"
                        >
                          <LessonThumb
                            thumbnailUrl={item.thumbnailUrl}
                            fileId={item.fileId}
                            className="h-11 w-15 flex-none rounded-[10px]"
                          />
                          <span className="group-hover:text-lib-orange-ink min-w-0 flex-1 truncate text-[15px] font-[600]">
                            {item.title}
                          </span>
                          <ChevronRight
                            aria-hidden
                            className="text-lib-ink/50 group-hover:text-lib-orange-ink h-4 w-4"
                          />
                        </Link>
                      </li>
                    ))
                  : featuredGames.map((game) => (
                      <li key={game.id}>
                        <Link
                          href={`${ROUTES.LIBRARY_TITLE}/${game.id}`}
                          className="group flex items-center gap-3 py-2.5"
                        >
                          <TitleThumb
                            thumbnailUrl={game.thumbnailUrl}
                            category={game.category}
                            className="h-11 w-15 flex-none rounded-[10px] text-lg"
                            fallbackClassName="bg-lib-wash"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="group-hover:text-lib-orange-ink block truncate text-[15px] font-[600]">
                              {game.name}
                            </span>
                            <span className="text-lib-ink/70 block truncate text-xs font-[400]">
                              {game.categoryLabel} · {game.lessonCount}{" "}
                              {game.lessonCount === 1 ? "lesson" : "lessons"}
                            </span>
                          </span>
                          <ChevronRight
                            aria-hidden
                            className="text-lib-ink/50 group-hover:text-lib-orange-ink h-4 w-4"
                          />
                        </Link>
                      </li>
                    ))}
                {recommended.length === 0 && featuredGames.length === 0 ? (
                  <li className="text-lib-ink/70 py-6 text-center text-sm">
                    Nothing to suggest yet.
                  </li>
                ) : null}
              </ul>
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}
