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
import { libButton, libCard, libChip, libEyebrow } from "@/features/library/theme";

/**
 * Style B report: ‹ month ›, the encouragement line, three headline numbers with
 * their change, skill areas as a ring with a legend, the top lessons as a podium,
 * and the PDF download (Premium only, same PDF as before).
 */

/** Categorical slots in fixed order (validated for colour-blind separation). */
const SKILL_COLORS = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17"] as const;

const card = libCard;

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
    return <span className="text-lib-ink/50 text-xs font-semibold">Same as {text}</span>;
  const up = value > 0;
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-extrabold whitespace-nowrap",
        up ? "bg-lib-neon text-lib-ink" : "bg-lib-ink/5 text-lib-ink/70"
      )}
    >
      <Icon aria-hidden className="h-3 w-3" />
      {text}
    </span>
  );
}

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
    <div className={cn(card, "px-4 py-4")}>
      <div className="flex items-start justify-between gap-2">
        <p className={libEyebrow}>{label}</p>
        {extra}
      </div>
      <p className="font-display text-lib-ink mt-1.5 truncate text-3xl font-extrabold tabular-nums">
        {value}
      </p>
    </div>
  );
}

function SkillRing({ skills }: { skills: { skill: string; percent: number; seconds: number }[] }) {
  if (skills.length === 0) {
    return (
      <p className="text-lib-ink/60 py-10 text-center text-sm">No skill-tagged play this month.</p>
    );
  }
  // past six areas, the rest fold into "Other" so no colour is ever repeated
  const shown =
    skills.length > SKILL_COLORS.length
      ? [
          ...skills.slice(0, SKILL_COLORS.length - 1),
          skills
            .slice(SKILL_COLORS.length - 1)
            .reduce(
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
      <div className="relative h-40 w-40 flex-none">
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
              stroke="#ffffff"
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
                border: "2px solid #1b2547",
                fontSize: 12,
                color: "#1b2547",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="font-display text-lib-ink text-2xl leading-none font-extrabold">
            {skills.length}
          </span>
          <span className="text-lib-ink/60 text-[11px]">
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
            <span className="text-lib-ink/60 text-xs tabular-nums">{formatTotal(s.seconds)}</span>
            <span className="text-lib-ink w-10 text-right font-bold tabular-nums">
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
      <p className="text-lib-ink/60 py-10 text-center text-sm">No lessons played this month.</p>
    );
  // 2nd, 1st, 3rd from left to right
  const order = [top[1], top[0], top[2]];
  const heights = ["h-14", "h-20", "h-10"];
  // the podium steps wear the three brights: violet for first, orange second, neon third
  const tones: Record<number, string> = {
    1: "bg-lib-violet text-white",
    2: "bg-lib-orange text-lib-ink",
    3: "bg-lib-neon text-lib-ink",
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
            <p className="text-lib-ink mt-1.5 line-clamp-2 text-xs font-bold">
              {splitTitle(g.title).lesson}
            </p>
            <p className="text-lib-ink/60 truncate text-[11px]">
              {[splitTitle(g.title).game, `${g.plays} ${g.plays === 1 ? "play" : "plays"}`]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <div
              className={cn(
                "border-lib-ink font-display mt-2 grid w-full place-items-center rounded-t-xl border-2 border-b-0 text-xl font-extrabold",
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
        <Loader2 className="text-lib-violet h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!active) {
    return (
      <div className="border-lib-ink/20 rounded-3xl border-2 border-dashed bg-white px-6 py-12 text-center">
        <p className="font-heading text-lib-ink text-xl font-semibold">No child yet</p>
        <p className="text-lib-ink/65 mt-1 text-sm">Add a child to see their monthly report.</p>
        <Link href={ROUTES.LIBRARY_SETUP_CHILD} className={libButton("primary", "md", "mt-5")}>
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
            className={libButton("secondary", "sm", "w-9 px-0")}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h2
            className="font-heading text-lib-ink min-w-44 text-center text-2xl font-semibold"
            aria-live="polite"
          >
            {payload?.monthLabel ?? monthName(month)}
          </h2>
          <button
            type="button"
            onClick={() => setMonth((m) => shiftMonth(m, 1))}
            disabled={month >= thisMonth}
            aria-label="Next month"
            className={libButton("secondary", "sm", "w-9 px-0")}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        {report && !payload?.premiumRequired ? (
          <button
            type="button"
            onClick={onDownload}
            disabled={downloading}
            className={libButton("secondary", "sm")}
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
          <Loader2 className="text-lib-violet h-8 w-8 animate-spin" />
        </div>
      ) : reportQuery.isError || !payload ? (
        <p className={cn(card, "text-lib-ink px-4 py-6 text-center text-sm font-semibold")}>
          Could not load this report. Try again in a moment.
        </p>
      ) : payload.premiumRequired ? (
        <div className={cn(card, "flex flex-col items-center px-6 py-12 text-center")}>
          <span className="border-lib-ink bg-lib-orange text-lib-ink grid h-14 w-14 place-items-center rounded-full border-2 shadow-[0_3px_0_#1b2547]">
            <Lock className="h-5 w-5" />
          </span>
          <p className="font-heading text-lib-ink mt-4 text-xl font-semibold">
            Monthly reports are part of Premium
          </p>
          <p className="text-lib-ink/65 mt-1 max-w-md text-sm">
            {payload.upgradeHint ||
              "Premium shows each month's sessions, skill areas and top lessons, with a PDF to keep."}
          </p>
          <Link href={ROUTES.LIBRARY_PROFILE_PLAN} className={libButton("primary", "md", "mt-5")}>
            Compare plans
          </Link>
        </div>
      ) : !report ? (
        <p className={cn(card, "text-lib-ink/60 px-4 py-8 text-center text-sm")}>
          No report for this month.
        </p>
      ) : (
        <>
          {/* neon, the "win" colour: an orange panel would vanish into the orange page */}
          <section
            aria-label="This month"
            className="border-lib-ink bg-lib-neon text-lib-ink rounded-3xl border-2 px-5 py-4 shadow-[0_4px_0_#1b2547] sm:px-6 sm:py-5"
          >
            <p className={cn(libEyebrow, "text-lib-ink/75")}>{payload.child.name}&apos;s month</p>
            <p className="font-heading mt-1 text-xl leading-snug font-semibold sm:text-2xl">
              {report.encouragement}
            </p>
          </section>

          <div className="grid gap-3 sm:grid-cols-3">
            <Headline
              label="Sessions"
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
              label="Total time"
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
                  <span className={cn(libChip, "bg-lib-violet-soft text-lib-violet normal-case")}>
                    biggest gain
                  </span>
                ) : null
              }
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <section aria-label="Skill areas" className={cn(card, "p-5")}>
              <h3 className="font-heading text-lib-ink mb-4 text-lg font-semibold">Skill areas</h3>
              <SkillRing skills={report.skillBreakdown} />
            </section>
            <section aria-label="Top 3 lessons" className={cn(card, "p-5")}>
              <h3 className="font-heading text-lib-ink mb-4 text-lg font-semibold">
                Top 3 lessons
              </h3>
              <Podium top={report.topGames.slice(0, 3)} />
            </section>
          </div>
        </>
      )}
    </div>
  );
}
