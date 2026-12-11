"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Clock, Flame, Loader2, Play, Sparkles, type LucideIcon } from "lucide-react";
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
import { libButton, libCard, libChip, libEyebrow, libLink } from "@/features/library/theme";

function hrefFor(lesson: GameLessonInHistory | null, content: LibraryContentItem | null): string {
  return lesson
    ? `${ROUTES.LIBRARY_LESSON}/${lesson.id}`
    : `${ROUTES.LIBRARY_GAME}/${content?.id ?? ""}`;
}

/** The week's three numbers as landing-style stickers, one bright each. */
const TILE_TONES = {
  violet: "bg-lib-violet text-white",
  neon: "bg-lib-neon text-lib-ink",
  orange: "bg-lib-orange text-lib-ink",
} as const;

function BigNumber({
  value,
  label,
  sub,
  icon: Icon,
  tone,
}: {
  value: string;
  label: string;
  sub: string;
  icon: LucideIcon;
  tone: keyof typeof TILE_TONES;
}) {
  return (
    <div
      className={cn(
        "border-lib-ink relative rounded-2xl border-2 px-3.5 py-3.5 shadow-[0_4px_0_#1b2547] sm:px-4",
        TILE_TONES[tone]
      )}
    >
      <Icon aria-hidden className="absolute top-3 right-3 h-4 w-4 opacity-70" />
      <p className="font-display text-3xl leading-none font-extrabold tabular-nums sm:text-[36px]">
        {value}
      </p>
      <p className="mt-2.5 text-sm font-bold">{label}</p>
      <p className="text-xs opacity-80">{sub}</p>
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
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="font-heading text-lib-ink text-xl font-semibold">{children}</h2>
      {href ? (
        <Link href={href} className={cn(libLink, "flex items-center text-sm")}>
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
        <Loader2 className="text-lib-violet h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!active) {
    return (
      <div className="border-lib-ink/20 rounded-3xl border-2 border-dashed bg-white px-6 py-12 text-center">
        <h1 className="font-heading text-lib-ink text-2xl font-semibold">Add your first child</h1>
        <p className="text-lib-ink/65 mt-1 text-sm">
          Then we can keep their plays, streaks and recommendations.
        </p>
        <Link href={ROUTES.LIBRARY_SETUP_CHILD} className={libButton("primary", "md", "mt-5")}>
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

  // recommended old content items when there are any, otherwise featured games
  const recommended = dash?.recommended ?? [];
  const featuredGames = (titles.data ?? [])
    .slice()
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.playCount - a.playCount)
    .slice(0, 4);

  return (
    <div className="space-y-8">
      <h1 className="sr-only">Dashboard</h1>

      {dashboardQuery.isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="text-lib-violet h-8 w-8 animate-spin" />
        </div>
      ) : null}
      {dashboardQuery.isError ? (
        <p className={cn(libCard, "text-lib-ink px-4 py-6 text-center text-sm font-semibold")}>
          Could not load the dashboard. Try again in a moment.
        </p>
      ) : null}

      {dash ? (
        <>
          {/* the week, and the lesson to continue */}
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <section
              aria-label={`${dash.child.name} this week`}
              className={cn(libCard, "p-4 pb-5 sm:p-5 sm:pb-6")}
            >
              <p className={cn(libEyebrow, "mb-3.5")}>{dash.child.name} this week</p>
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
                <BigNumber
                  value={String(dash.stats.totalPlays)}
                  label="Total plays"
                  sub="all time"
                  icon={Play}
                  tone="violet"
                />
                <BigNumber
                  value={formatTotal(dash.stats.timeThisWeekSecs)}
                  label="Time this week"
                  sub="last 7 days"
                  icon={Clock}
                  tone="neon"
                />
                <BigNumber
                  value={`${dash.stats.streakDays} ${dash.stats.streakDays === 1 ? "day" : "days"}`}
                  label="Streak"
                  sub="in a row"
                  icon={Flame}
                  tone="orange"
                />
              </div>
            </section>

            <section aria-label="Continue" className={cn(libCard, "flex gap-4 p-4 sm:p-5")}>
              {contLesson || contContent ? (
                <>
                  <LessonThumb
                    thumbnailUrl={contThumb}
                    fileId={contContent?.fileId ?? null}
                    className="border-lib-ink/10 aspect-[4/3] w-32 flex-none rounded-2xl border-2 sm:w-40"
                    fallbackClassName="bg-lib-ink/5 text-4xl"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className={cn(libChip, "bg-lib-neon text-lib-ink self-start")}>
                      {cont?.incomplete ? "Continue" : "Play again"}
                    </span>
                    <p className="font-heading text-lib-ink mt-2 truncate text-xl font-semibold">
                      {contLesson?.name ?? contContent?.title}
                    </p>
                    <p className="text-lib-ink/60 truncate text-sm">
                      {contLesson?.parentTitle.name ?? "Activity"}
                    </p>
                    <Link
                      href={hrefFor(contLesson, contContent)}
                      className={libButton("primary", "md", "mt-auto w-full")}
                    >
                      <Play aria-hidden className="h-4 w-4 fill-current" />
                      Play
                    </Link>
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col justify-center">
                  <span className={cn(libChip, "bg-lib-neon text-lib-ink self-start")}>
                    Continue
                  </span>
                  <p className="font-heading text-lib-ink mt-2 text-xl font-semibold">
                    Nothing to continue yet
                  </p>
                  <p className="text-lib-ink/60 text-sm">
                    Pick a game and {dash.child.name}&apos;s next lesson shows up here.
                  </p>
                  <Link
                    href={ROUTES.LIBRARY_BROWSE}
                    className={libButton("primary", "md", "mt-4 w-full")}
                  >
                    Browse games
                  </Link>
                </div>
              )}
            </section>
          </div>

          {/* recent plays as cards, recommendations as a list */}
          <div className="grid gap-6 lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)]">
            <section aria-label="Recently played">
              <SectionTitle href={ROUTES.LIBRARY_HISTORY} linkLabel="All history">
                Recently played
              </SectionTitle>
              {dash.recentlyPlayed.length === 0 ? (
                <p className="border-lib-ink/20 text-lib-ink/65 rounded-3xl border-2 border-dashed bg-white/60 px-4 py-8 text-center text-sm">
                  No plays yet for {dash.child.name}.
                </p>
              ) : (
                <ul className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                  {dash.recentlyPlayed.slice(0, 3).map((row) => {
                    const name = row.gameLesson?.name ?? row.content?.title ?? "—";
                    const pct = row.completionPct;
                    return (
                      <li key={row.id}>
                        <Link
                          href={hrefFor(row.gameLesson, row.content)}
                          className={cn(
                            libCard,
                            "group hover:border-lib-ink block overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-[0_6px_0_#1b2547]"
                          )}
                        >
                          <LessonThumb
                            thumbnailUrl={pictureOf(row.gameLesson, row.content)}
                            fileId={row.content?.fileId ?? null}
                            className="aspect-[16/10] w-full"
                            fallbackClassName="bg-lib-ink/5 text-5xl"
                          />
                          <div className="border-lib-ink/10 space-y-1.5 border-t-2 p-3">
                            <p className="font-display text-lib-ink group-hover:text-lib-violet truncate text-[15px] font-semibold">
                              {name}
                            </p>
                            <p className="text-lib-ink/60 truncate text-xs">
                              {whenPlayed(row.playedAt)}
                              {row.durationSecs != null
                                ? ` · ${formatClock(row.durationSecs)}`
                                : ""}
                            </p>
                            <div className="flex items-center gap-2">
                              <ProgressBar value={pct ?? 0} max={100} className="flex-1" />
                              <span className="text-lib-ink w-9 text-right text-[11px] font-extrabold tabular-nums">
                                {pct != null ? `${pct}%` : "—"}
                              </span>
                            </div>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section aria-label="Recommended">
              <SectionTitle href={ROUTES.LIBRARY_BROWSE} linkLabel="Browse">
                <span className="inline-flex items-center gap-2">
                  Recommended
                  {/* ink, not orange: this heading sits on the orange page */}
                  <Sparkles aria-hidden className="text-lib-ink h-4 w-4" />
                </span>
              </SectionTitle>
              <ul className={cn(libCard, "divide-lib-ink/5 divide-y-2 p-1.5")}>
                {recommended.length > 0
                  ? recommended.slice(0, 4).map((item) => (
                      <li key={item.id}>
                        <Link
                          href={`${ROUTES.LIBRARY_GAME}/${item.id}`}
                          className="group hover:bg-lib-cream flex items-center gap-3 rounded-2xl p-2"
                        >
                          <LessonThumb
                            thumbnailUrl={item.thumbnailUrl}
                            fileId={item.fileId}
                            className="h-11 w-15 flex-none rounded-xl"
                          />
                          <span className="text-lib-ink min-w-0 flex-1 truncate text-sm font-semibold">
                            {item.title}
                          </span>
                          <ChevronRight
                            aria-hidden
                            className="text-lib-ink/35 group-hover:text-lib-violet h-4 w-4"
                          />
                        </Link>
                      </li>
                    ))
                  : featuredGames.map((game) => (
                      <li key={game.id}>
                        <Link
                          href={`${ROUTES.LIBRARY_TITLE}/${game.id}`}
                          className="group hover:bg-lib-cream flex items-center gap-3 rounded-2xl p-2"
                        >
                          <TitleThumb
                            thumbnailUrl={game.thumbnailUrl}
                            category={game.category}
                            className="h-11 w-15 flex-none rounded-xl text-lg"
                            fallbackClassName="bg-lib-ink/5"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="text-lib-ink block truncate text-sm font-semibold">
                              {game.name}
                            </span>
                            <span className="text-lib-ink/60 block truncate text-xs">
                              {game.categoryLabel} · {game.lessonCount}{" "}
                              {game.lessonCount === 1 ? "lesson" : "lessons"}
                            </span>
                          </span>
                          <ChevronRight
                            aria-hidden
                            className="text-lib-ink/35 group-hover:text-lib-violet h-4 w-4"
                          />
                        </Link>
                      </li>
                    ))}
                {recommended.length === 0 && featuredGames.length === 0 ? (
                  <li className="text-lib-ink/60 px-3 py-6 text-center text-sm">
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
