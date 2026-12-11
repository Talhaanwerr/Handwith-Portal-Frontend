"use client";

import { useQuery } from "@tanstack/react-query";
import {
  libraryApi,
  type ChildHistoryPayload,
  type GameTitleCard,
  type GameTitleLesson,
  type HistoryRecord,
} from "@/features/library/api";
import { ensureLibraryAccessToken } from "@/features/library/ensure-access-token";

/**
 * Game-wise progress, built in the browser from the child's play history.
 * The backend has no per-game endpoint, so this reads every history page (100 a
 * page, the most it allows) and groups the plays by game, then by lesson.
 */

const HISTORY_PAGE = 100;
/** Stop after this many pages (2,000 plays) so a huge history cannot hang the page. */
const HISTORY_MAX_PAGES = 20;
/** The game list allows 50 a page. */
const TITLES_PAGE = 50;
const TITLES_MAX_PAGES = 8;

export type HistoryRange = "7d" | "30d" | "90d" | "all";

export const HISTORY_RANGES: { value: HistoryRange; label: string }[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 3 months" },
  { value: "all", label: "All time" },
];

/** YYYY-MM-DD (local) for the start of the range, or undefined for all time. */
export function rangeFrom(range: HistoryRange): string | undefined {
  if (range === "all") return undefined;
  const days = range === "7d" ? 6 : range === "30d" ? 29 : 89;
  const d = new Date();
  d.setDate(d.getDate() - days);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export type AllHistory = Omit<ChildHistoryPayload, "items" | "meta"> & {
  items: HistoryRecord[];
  total: number;
  /** True when the page cap stopped the read before the last page. */
  capped: boolean;
};

async function fetchAllHistory(childId: string, from: string | undefined): Promise<AllHistory> {
  await ensureLibraryAccessToken();
  const items: HistoryRecord[] = [];
  let first: ChildHistoryPayload | null = null;
  let page = 1;
  let capped = false;
  for (;;) {
    const res = await libraryApi.childHistory(childId, { page, limit: HISTORY_PAGE, from });
    const payload = res.data;
    if (!payload) break;
    first ??= payload;
    items.push(...payload.items);
    if (!payload.meta.hasNextPage) break;
    if (page >= HISTORY_MAX_PAGES) {
      capped = true;
      break;
    }
    page += 1;
  }
  return {
    items,
    total: first?.meta.total ?? items.length,
    tier: first?.tier ?? "FREE",
    historyWindowDays: first?.historyWindowDays ?? null,
    truncated: first?.truncated ?? false,
    upgradeHint: first?.upgradeHint ?? null,
    capped,
  };
}

export function useAllHistory(childId: string | null, range: HistoryRange) {
  const from = rangeFrom(range);
  return useQuery({
    queryKey: ["library", "history-all", childId, from ?? "all"],
    queryFn: () => fetchAllHistory(childId!, from),
    enabled: Boolean(childId),
    staleTime: 60_000,
  });
}

async function fetchAllTitles(): Promise<GameTitleCard[]> {
  const out: GameTitleCard[] = [];
  for (let page = 1; page <= TITLES_MAX_PAGES; page += 1) {
    const res = await libraryApi.browseGameTitles({ page, limit: TITLES_PAGE });
    const payload = res.data;
    if (!payload) break;
    out.push(...payload.items);
    if (!payload.meta.hasNextPage) break;
  }
  return out;
}

/** Every game in the library (for thumbnails, category and lesson counts). */
export function useAllGameTitles() {
  return useQuery({
    queryKey: ["library", "game-titles", "all"],
    queryFn: fetchAllTitles,
    staleTime: 5 * 60_000,
  });
}

/** One game with all its lessons, for the drawer. */
export function useGameTitleDetail(titleId: string | null) {
  return useQuery({
    queryKey: ["library", "game-title", titleId],
    queryFn: async () => (await libraryApi.getGameTitle(titleId!)).data,
    enabled: Boolean(titleId),
    staleTime: 5 * 60_000,
  });
}

// ─── Grouping ──────────────────────────────────────────────────────────────────

export type LessonProgress = {
  id: string;
  name: string;
  thumbnailUrl: string | null;
  fileId: string | null;
  plays: number;
  totalSecs: number;
  /** Highest completionPct over its plays (null when never recorded). */
  bestPct: number | null;
  lastPlayedAt: string;
};

export type GameProgress = {
  /** The game title id, or "content:<id>" for an old single content item. */
  key: string;
  titleId: string | null;
  contentId: string | null;
  name: string;
  category: string | null;
  thumbnailUrl: string | null;
  plays: number;
  totalSecs: number;
  lastPlayedAt: string;
  /** Lessons played at least once, newest first. */
  lessons: LessonProgress[];
  /** Best completion of the old content item (no lessons). */
  bestPct: number | null;
};

const later = (a: string, b: string) => (new Date(a).getTime() >= new Date(b).getTime() ? a : b);
const bestOf = (a: number | null, b: number | null) =>
  a == null ? b : b == null ? a : Math.max(a, b);

export function groupByGame(items: HistoryRecord[]): GameProgress[] {
  const games = new Map<string, GameProgress & { lessonMap: Map<string, LessonProgress> }>();

  for (const row of items) {
    const secs = row.durationSecs ?? 0;
    const lesson = row.gameLesson;
    const key = lesson ? lesson.parentTitle.id : row.content ? `content:${row.content.id}` : null;
    if (!key) continue;

    let game = games.get(key);
    if (!game) {
      game = {
        key,
        titleId: lesson ? lesson.parentTitle.id : null,
        contentId: lesson ? null : (row.content?.id ?? null),
        name: lesson ? lesson.parentTitle.name : (row.content?.title ?? "Activity"),
        category: lesson ? lesson.parentTitle.category : null,
        thumbnailUrl: lesson ? null : (row.content?.thumbnailUrl ?? null),
        plays: 0,
        totalSecs: 0,
        lastPlayedAt: row.playedAt,
        lessons: [],
        bestPct: null,
        lessonMap: new Map(),
      };
      games.set(key, game);
    }
    game.plays += 1;
    game.totalSecs += secs;
    game.lastPlayedAt = later(game.lastPlayedAt, row.playedAt);

    if (lesson) {
      const prev = game.lessonMap.get(lesson.id);
      if (prev) {
        prev.plays += 1;
        prev.totalSecs += secs;
        prev.bestPct = bestOf(prev.bestPct, row.completionPct);
        prev.lastPlayedAt = later(prev.lastPlayedAt, row.playedAt);
      } else {
        game.lessonMap.set(lesson.id, {
          id: lesson.id,
          name: lesson.name,
          thumbnailUrl: lesson.thumbnailUrl,
          fileId: null,
          plays: 1,
          totalSecs: secs,
          bestPct: row.completionPct,
          lastPlayedAt: row.playedAt,
        });
      }
    } else {
      game.bestPct = bestOf(game.bestPct, row.completionPct);
    }
  }

  return [...games.values()]
    .map(({ lessonMap, ...g }) => ({
      ...g,
      lessons: [...lessonMap.values()].sort(
        (a, b) => new Date(b.lastPlayedAt).getTime() - new Date(a.lastPlayedAt).getTime()
      ),
    }))
    .sort((a, b) => new Date(b.lastPlayedAt).getTime() - new Date(a.lastPlayedAt).getTime());
}

export type LessonStatus = "finished" | "started" | "not-played";

export function lessonStatus(p: LessonProgress | undefined): LessonStatus {
  if (!p) return "not-played";
  return (p.bestPct ?? 0) >= 100 ? "finished" : "started";
}

/** Every lesson of a game in its own order, with this child's progress on each. */
export function mergeLessons(
  lessons: GameTitleLesson[],
  played: LessonProgress[]
): { lesson: GameTitleLesson; progress: LessonProgress | undefined }[] {
  const byId = new Map(played.map((p) => [p.id, p]));
  return [...lessons]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((lesson) => ({ lesson, progress: byId.get(lesson.id) }));
}
