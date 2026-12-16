"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Lock,
} from "lucide-react";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";
import { LIBRARY_CHILD_REPORT_QUERY_KEY } from "@/constants/query-keys";
import { libraryApi, type ChildMonthlyReportPayload } from "@/features/library/api";
import { ensureLibraryAccessToken } from "@/features/library/ensure-access-token";
import { useActiveChild } from "@/features/library/active-child";
import { downloadMonthlyReportPdf } from "@/features/library/MonthlyReportPdf";
import { LessonThumb } from "@/features/library/components/LessonThumb";
import { formatTotal } from "@/features/library/profile/format";
import {
  libChip,
  libEyebrow,
  libGlanceCard,
  libSoftButton,
  libSoftCard,
  libSoftTitle,
} from "@/features/library/theme";
import { LoadingBlocks } from "@/features/library/components/LoadingBlocks";

/**
 * Style B report: ‹ month ›, the encouragement line, three headline numbers with
 * their change, skill areas as a ring with a legend, the top lessons as a podium,
 * and the PDF download (Premium only, same PDF as before).
 */

/** Categorical slots in fixed order (validated for colour-blind separation). */
const SKILL_COLORS = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17"] as const;

/** Notes, empty states and sections are white cards on the lilac wash (Dec 15). */
const card = libSoftCard;

function monthValue(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function shiftMonth(value: string, by: number): string {
  const [y, m] = value.split("-").map(Number);
  return monthValue(new Date(y, m - 1 + by, 1));
}

function monthName(value: string, withYear = true): string {
  const [y, m] = value.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString(
    undefined,
    withYear ? { month: "long", year: "numeric" } : { month: "long" }
  );
}

/** The backend titles a top lesson "Lesson (Game)". */
function splitTitle(title: string): { lesson: string; game: string | null } {
  const m = /^(.*) \(([^()]*)\)$/.exec(title);
  return m ? { lesson: m[1], game: m[2] } : { lesson: title, game: null };
}

function Delta({ value, text }: { value: number; text: string }) {
  if (value === 0)
    return <span className="text-lib-ink/75 text-xs font-semibold">Same as {text}</span>;
  const up = value > 0;
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-[700] whitespace-nowrap",
        up ? "bg-lib-neon text-lib-ink" : "text-lib-ink/80 bg-white/80"
      )}
    >
      <Icon aria-hidden className="h-3 w-3" />
      {text}
    </span>
  );
}

/** One of the three numbers on the lilac card, thin lines between them (as on the Dashboard). */
function Headline({
  label,
  value,
  extra,
}: {
  label: string;
  value: string;
  extra: React.ReactNode;
}) {
  return (
    <div className="border-lib-glance-line min-w-0 py-3 first:pt-0 last:pb-0 sm:px-5 sm:py-0 sm:first:pl-0 [&+&]:border-t sm:[&+&]:border-t-0 sm:[&+&]:border-l">
      <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
        <p className={libEyebrow}>{label}</p>
        {extra}
      </div>
      <p className="text-lib-ink mt-1.5 truncate text-[28px] leading-none font-[800] tracking-[-0.03em] [font-stretch:104%] tabular-nums sm:mt-2.5 sm:text-[38px]">
        {value}
      </p>
    </div>
  );
}

function SkillRing({ skills }: { skills: { skill: string; percent: number; seconds: number }[] }) {
  if (skills.length === 0) {
    return (
      <p className="text-lib-ink/75 py-10 text-center text-sm">No skill-tagged play this month.</p>
    );
  }
  // past six areas, the rest fold into "Other" so no colour is ever repeated
  const shown =
    skills.length > SKILL_COLORS.length
      ? [
          ...skills.slice(0, SKILL_COLORS.length - 1),
          skills.slice(SKILL_COLORS.length - 1).reduce(
            (o, s) => ({
              skill: "Other",
              percent: o.percent + s.percent,
              seconds: o.seconds + s.seconds,
            }),
            { skill: "Other", percent: 0, seconds: 0 }
          ),
        ]
      : skills;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-32 w-32 flex-none sm:h-40 sm:w-40">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={shown}
              dataKey="percent"
              nameKey="skill"
              innerRadius="62%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              stroke="var(--color-lib-track)"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {shown.map((s, i) => (
                <Cell key={s.skill} fill={SKILL_COLORS[i]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, _name, item) => [
                `${value}% · ${formatTotal((item?.payload as { seconds?: number } | undefined)?.seconds ?? 0)}`,
                (item?.payload as { skill?: string } | undefined)?.skill ?? "",
              ]}
              contentStyle={{
                borderRadius: 14,
                border: "none",
                boxShadow: "0 4px 16px rgba(60,40,140,0.14)",
                fontSize: 12,
                color: "#1b2547",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-lib-ink text-2xl leading-none font-[800]">{skills.length}</span>
          <span className="text-lib-ink/75 text-[11px]">
            skill {skills.length === 1 ? "area" : "areas"}
          </span>
        </div>
      </div>
      <ul className="w-full space-y-2">
        {shown.map((s, i) => (
          <li key={s.skill} className="flex items-center gap-2.5 text-sm">
            <span
              aria-hidden
              className="h-2.5 w-2.5 flex-none rounded-full"
              style={{ background: SKILL_COLORS[i] }}
            />
            <span className="text-lib-ink flex-1 truncate">{s.skill}</span>
            <span className="text-lib-ink/75 text-xs tabular-nums">{formatTotal(s.seconds)}</span>
            <span className="text-lib-ink w-10 text-right font-[700] tabular-nums">
              {s.percent}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type Top = NonNullable<ChildMonthlyReportPayload["report"]>["topGames"][number];

function Podium({ top }: { top: Top[] }) {
  if (top.length === 0)
    return (
      <p className="text-lib-ink/75 py-10 text-center text-sm">No lessons played this month.</p>
    );
  // 2nd, 1st, 3rd from left to right
  const order = [top[1], top[0], top[2]];
  const heights = ["h-10 sm:h-14", "h-14 sm:h-20", "h-8 sm:h-10"];
  // the podium steps in three lilacs, deepest for first
  const tones: Record<number, string> = {
    1: "bg-lib-fill text-lib-ink",
    2: "bg-lib-glance text-lib-ink",
    3: "bg-lib-wash text-lib-ink",
  };
  const ranks = [2, 1, 3];
  return (
    <ol className="grid grid-cols-3 items-end gap-2.5">
      {order.map((g, i) =>
        g ? (
          <li
            key={g.id}
            className="flex min-w-0 flex-col items-center text-center"
            aria-label={`Number ${ranks[i]}: ${g.title}`}
          >
            <LessonThumb
              thumbnailUrl={g.thumbnailUrl}
              className="aspect-[4/3] w-full max-w-28 rounded-xl"
            />
            <p className="text-lib-ink mt-1.5 line-clamp-2 text-[13px] font-[600]">
              {splitTitle(g.title).lesson}
            </p>
            <p className="text-lib-ink/75 truncate text-[11px]">
              {[splitTitle(g.title).game, `${g.plays} ${g.plays === 1 ? "play" : "plays"}`]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <div
              className={cn(
                "mt-2 grid w-full place-items-center rounded-t-xl text-lg font-[800] sm:text-xl",
                heights[i],
                tones[ranks[i]]
              )}
            >
              {ranks[i]}
            </div>
          </li>
        ) : (
          <li key={`empty-${i}`} aria-hidden />
        )
      )}
    </ol>
  );
}

export function MonthlyReportPanel() {
  const { active, isLoading: kidsLoading } = useActiveChild();
  const thisMonth = monthValue(new Date());
  const [month, setMonth] = useState(thisMonth);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const reportQuery = useQuery({
    queryKey: [LIBRARY_CHILD_REPORT_QUERY_KEY, active?.id ?? "", month],
    queryFn: async () => {
      await ensureLibraryAccessToken();
      return libraryApi.childReport(active!.id, month);
    },
    enabled: Boolean(active),
  });
  const payload = reportQuery.data?.data;
  const report = payload?.report ?? null;
  const prevName = monthName(shiftMonth(month, -1), false);

  async function onDownload() {
    if (!payload?.report) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      await downloadMonthlyReportPdf(payload);
    } catch (e) {
      setDownloadError((e as Error)?.message || "Could not make the PDF");
    } finally {
      setDownloading(false);
    }
  }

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
        <p className={libSoftTitle}>No child yet</p>
        <p className="text-lib-ink/75 mt-1 text-sm">Add a child to see their monthly report.</p>
        <Link href={ROUTES.LIBRARY_SETUP_CHILD} className={libSoftButton("primary", "md", "mt-5")}>
          Add a child
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* ‹ month › and the PDF */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMonth((m) => shiftMonth(m, -1))}
            aria-label="Previous month"
            className={libSoftButton("secondary", "sm", "hover:bg-lib-glance w-9 bg-white px-0")}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h2
            className="text-lib-ink min-w-36 text-center text-xl font-[700]! tracking-[-0.01em] sm:min-w-44 sm:text-2xl"
            aria-live="polite"
          >
            {payload?.monthLabel ?? monthName(month)}
          </h2>
          <button
            type="button"
            onClick={() => setMonth((m) => shiftMonth(m, 1))}
            disabled={month >= thisMonth}
            aria-label="Next month"
            className={libSoftButton("secondary", "sm", "hover:bg-lib-glance w-9 bg-white px-0")}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        {report && !payload?.premiumRequired ? (
          <button
            type="button"
            onClick={onDownload}
            disabled={downloading}
            className={libSoftButton("secondary", "sm", "hover:bg-lib-glance bg-white")}
          >
            {downloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Download PDF
          </button>
        ) : null}
      </div>

      {downloadError ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200">
          {downloadError}
        </p>
      ) : null}

      {reportQuery.isLoading ? (
        <div className="flex justify-center py-16">
          <LoadingBlocks />
        </div>
      ) : reportQuery.isError || !payload ? (
        <p className={cn(card, "text-lib-ink px-4 py-6 text-center text-sm font-semibold")}>
          Could not load this report. Try again in a moment.
        </p>
      ) : payload.premiumRequired ? (
        <div
          className={cn(
            libSoftCard,
            "flex flex-col items-center px-5 py-8 text-center sm:px-6 sm:py-12"
          )}
        >
          <span className="bg-lib-glance text-lib-ink grid h-14 w-14 place-items-center rounded-full">
            <Lock className="h-5 w-5" />
          </span>
          <p className={cn(libSoftTitle, "mt-4")}>Monthly reports are part of Premium</p>
          <p className="text-lib-ink/75 mt-1 max-w-md text-sm">
            {payload.upgradeHint ||
              "Premium shows each month's plays, skill areas and top lessons, with a PDF to keep."}
          </p>
          <Link
            href={ROUTES.LIBRARY_PROFILE_PLAN}
            className={libSoftButton("primary", "md", "mt-5")}
          >
            Compare plans
          </Link>
        </div>
      ) : !report ? (
        <p className={cn(card, "text-lib-ink/75 px-4 py-8 text-center text-sm")}>
          No report for this month.
        </p>
      ) : (
        <>
          <section
            aria-label="This month"
            className={cn(libSoftCard, "text-lib-ink px-4 py-4 sm:px-6 sm:py-5")}
          >
            <p className={libEyebrow}>{payload.child.name}&apos;s month</p>
            <p className="mt-1 text-base leading-snug font-[600] sm:text-[22px]">
              {report.encouragement}
            </p>
          </section>

          {/* "plays", the word the Dashboard and History use, each with its window */}
          <div className={cn(libGlanceCard, "grid p-4 sm:grid-cols-3 sm:p-6")}>
            <Headline
              label="Plays this month"
              value={String(report.totalSessions)}
              extra={
                <Delta
                  value={report.previousMonth.sessionsDelta}
                  text={
                    report.previousMonth.sessionsDelta === 0
                      ? prevName
                      : `${Math.abs(report.previousMonth.sessionsDelta)} vs ${prevName}`
                  }
                />
              }
            />
            <Headline
              label="Time this month"
              value={formatTotal(report.totalTimeSecs)}
              extra={
                <Delta
                  value={report.previousMonth.timeDeltaSecs}
                  text={
                    report.previousMonth.timeDeltaSecs === 0
                      ? prevName
                      : `${formatTotal(Math.abs(report.previousMonth.timeDeltaSecs))} vs ${prevName}`
                  }
                />
              }
            />
            <Headline
              label="Most improved"
              value={report.mostImprovedArea ?? "—"}
              extra={
                report.mostImprovedArea ? (
                  <span className={cn(libChip, "text-lib-ink bg-white normal-case")}>
                    biggest gain
                  </span>
                ) : null
              }
            />
          </div>

          <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
            <section aria-label="Skill areas" className={cn(libSoftCard, "p-4 sm:p-6")}>
              <h3 className={cn(libSoftTitle, "mb-3 sm:mb-4")}>Skill areas</h3>
              <SkillRing skills={report.skillBreakdown} />
            </section>
            <section aria-label="Top 3 lessons" className={cn(libSoftCard, "p-4 sm:p-6")}>
              <h3 className={cn(libSoftTitle, "mb-3 sm:mb-4")}>Top 3 lessons</h3>
              <Podium top={report.topGames.slice(0, 3)} />
            </section>
          </div>
        </>
      )}
    </div>
  );
}
