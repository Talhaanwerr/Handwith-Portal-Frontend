import type { ApiEnvelope, PaginatedPayload } from "@/types/api";
import { apiClient } from "@/lib/api-client";

export type LibraryContentItem = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  embedUrl: string | null;
  fileId: string | null;
  thumbnailUrl: string | null;
  tier: "FREE" | "PREMIUM";
  ageRange: string;
  difficulty: string;
  duration: string;
  playCount: number;
  isFeatured?: boolean;
  tags: { id: string; category: string; slug: string; label: string }[];
};

export type BrowseParams = {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  tier?: string;
  ageRange?: string;
  difficulty?: string;
  duration?: string;
  tagId?: string;
  featured?: boolean;
  minPlayCount?: number;
  sortBy?: string;
  sortOrder?: string;
};

export type ChildProfile = {
  id: string;
  name: string;
  dateOfBirth: string | null;
  primaryInterests: string[] | null;
  isActive: boolean;
  therapyChildId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateChildInput = {
  name: string;
  dateOfBirth?: string;
  primaryInterests?: string[];
};

export type LibrarySession = {
  id: string;
  childProfileId: string;
  contentItemId: string | null;
  gameLessonId: string | null;
  startedAt: string;
  endedAt: string | null;
  durationSecs: number | null;
  score: number | null;
  completionPct: number | null;
  sessionNumber: number;
};

// ─── Lesson detail (for play page) ────────────────────────────────────────────

export type GameLessonDetail = {
  lesson: GameTitleLesson;
  parentTitle: {
    id: string;
    name: string;
    category: string;
    categoryLabel: string;
    thumbnailUrl: string | null;
    ageRange: string;
  };
};

// ─── Unified search results ────────────────────────────────────────────────────

export type SearchTitleHit = {
  id: string;
  name: string;
  description: string | null;
  thumbnailUrl: string | null;
  category: string;
  ageRange: string;
  isFeatured: boolean;
  lessonCount: number;
  tags: { id: string; category: string; slug: string; label: string }[];
  type: "TITLE";
};

export type SearchLessonHit = {
  id: string;
  name: string;
  description: string | null;
  thumbnailUrl: string | null;
  fileId: string | null;
  tier: "FREE" | "PREMIUM";
  difficulty: string;
  playCount: number;
  tags: { id: string; category: string; slug: string; label: string }[];
  parentTitle: {
    id: string;
    name: string;
    category: string;
    thumbnailUrl: string | null;
    ageRange: string;
  };
  type: "LESSON";
};

export type UnifiedSearchResult = {
  q: string | null;
  titles: SearchTitleHit[];
  lessons: SearchLessonHit[];
};

export type SearchParams = {
  q?: string;
  category?: string;
  ageRange?: string;
  tagId?: string;
  freeOnly?: boolean;
  page?: number;
  limit?: number;
};

// ─── History with lesson info ──────────────────────────────────────────────────

export type GameLessonInHistory = {
  id: string;
  name: string;
  thumbnailUrl: string | null;
  tier: "FREE" | "PREMIUM";
  difficulty: string;
  playCount: number;
  tags: { id: string; category: string; slug: string; label: string }[];
  parentTitle: { id: string; name: string; category: string };
};

export type CompleteSessionInput = {
  score?: number | null;
  completionPct?: number | null;
  durationSecs?: number | null;
};

export type HistoryParams = {
  page?: number;
  limit?: number;
  from?: string;
  to?: string;
  type?: string;
  skillTagId?: string;
};

export type HistoryRecord = {
  id: string;
  playedAt: string;
  endedAt: string | null;
  durationSecs: number | null;
  score: number | null;
  completionPct: number | null;
  sessionNumber: number;
  content: LibraryContentItem | null;
  gameLesson: GameLessonInHistory | null;
};

export type ChildHistoryPayload = {
  items: HistoryRecord[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  tier: "FREE" | "PREMIUM";
  historyWindowDays: number | null;
  truncated: boolean;
  upgradeHint: string | null;
};

export type ChildDashboardPayload = {
  child: {
    id: string;
    name: string;
    primaryInterests: string[] | null;
    therapyChildId: string | null;
  };
  tier: "FREE" | "PREMIUM";
  stats: {
    totalPlays: number;
    timeThisWeekSecs: number;
    streakDays: number;
  };
  continuePlaying: {
    sessionId: string;
    incomplete: boolean;
    /** One of these two is set: an old content item, or a lesson of a game title. */
    content: LibraryContentItem | null;
    gameLesson: GameLessonInHistory | null;
  } | null;
  recentlyPlayed: {
    id: string;
    playedAt: string;
    durationSecs: number | null;
    score: number | null;
    completionPct: number | null;
    content: LibraryContentItem | null;
    gameLesson: GameLessonInHistory | null;
  }[];
  recommended: LibraryContentItem[];
};

export type ChildMonthlyReportPayload = {
  child: { id: string; name: string };
  month: string;
  monthLabel: string;
  tier: "FREE" | "PREMIUM";
  premiumRequired: boolean;
  upgradeHint: string | null;
  report: {
    totalSessions: number;
    totalTimeSecs: number;
    previousMonth: {
      totalSessions: number;
      totalTimeSecs: number;
      sessionsDelta: number;
      timeDeltaSecs: number;
    };
    skillBreakdown: { skill: string; seconds: number; percent: number }[];
    mostImprovedArea: string | null;
    topGames: {
      id: string;
      title: string;
      type: string;
      thumbnailUrl: string | null;
      plays: number;
    }[];
    encouragement: string;
  } | null;
};

// ─── Game Titles (TinyTap-style shelf) ────────────────────────────────────────

export type GameTitleLesson = {
  id: string;
  name: string;
  description: string | null;
  thumbnailUrl: string | null;
  embedUrl: string | null;
  fileId: string | null;
  tier: "FREE" | "PREMIUM";
  difficulty: string;
  sortOrder: number;
  playCount: number;
  tags: { id: string; category: string; slug: string; label: string }[];
};

export type GameTitleCard = {
  id: string;
  name: string;
  description: string | null;
  thumbnailUrl: string | null;
  youtubeUrl?: string | null;
  category: string;
  categoryLabel: string;
  ageRange: string;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  playCount: number;
  lessonCount: number;
  freeLessons: number;
  paidLessons: number;
  createdAt: string;
  tags: { id: string; category: string; slug: string; label: string }[];
};

export type GameTitleDetail = GameTitleCard & {
  lessons: GameTitleLesson[];
};

export type BrowseGameTitlesParams = {
  page?: number;
  limit?: number;
  category?: string;
  ageRange?: string;
  search?: string;
  tagId?: string;
  freeOnly?: boolean;
};

export const INTEREST_OPTIONS = [
  "Communication",
  "Motor Skills",
  "Social",
  "Sensory",
  "Attention",
  "General",
] as const;

export const libraryApi = {
  browse: (params?: BrowseParams) =>
    apiClient.get<ApiEnvelope<PaginatedPayload<LibraryContentItem>>>("/library/browse", {
      params,
    }),

  browseOne: (id: string) =>
    apiClient.get<ApiEnvelope<LibraryContentItem>>(`/library/browse/${id}`),

  tags: (category?: string) =>
    apiClient.get<
      ApiEnvelope<{
        tags: { id: string; category: string; slug: string; label: string }[];
        grouped: Record<string, { id: string; category: string; slug: string; label: string }[]>;
      }>
    >("/library/tags", { params: category ? { category } : undefined }),

  listChildren: () => apiClient.get<ApiEnvelope<ChildProfile[]>>("/library/children"),

  createChild: (body: CreateChildInput) =>
    apiClient.post<ApiEnvelope<ChildProfile>>("/library/children", body),

  updateChild: (id: string, body: Partial<CreateChildInput> & { isActive?: boolean }) =>
    apiClient.patch<ApiEnvelope<ChildProfile>>(`/library/children/${id}`, body),

  deleteChild: (id: string) =>
    apiClient.delete<ApiEnvelope<{ message: string }>>(`/library/children/${id}`),

  childHistory: (childId: string, params?: HistoryParams) =>
    apiClient.get<ApiEnvelope<ChildHistoryPayload>>(`/library/children/${childId}/history`, {
      params,
    }),

  childDashboard: (childId: string) =>
    apiClient.get<ApiEnvelope<ChildDashboardPayload>>(`/library/children/${childId}/dashboard`),

  childReport: (childId: string, month: string) =>
    apiClient.get<ApiEnvelope<ChildMonthlyReportPayload>>(`/library/children/${childId}/report`, {
      params: { month },
    }),

  startSession: (body: {
    childProfileId: string;
    contentItemId?: string;
    gameLessonId?: string;
    homeworkAssignmentId?: string;
  }) => apiClient.post<ApiEnvelope<LibrarySession>>("/library/sessions/start", body),

  completeSession: (sessionId: string, body: CompleteSessionInput) =>
    apiClient.post<ApiEnvelope<LibrarySession>>(`/library/sessions/${sessionId}/complete`, body),

  browseGameTitles: (params?: BrowseGameTitlesParams) =>
    apiClient.get<ApiEnvelope<PaginatedPayload<GameTitleCard>>>("/library/game-titles", {
      params,
    }),

  getGameTitle: (id: string) =>
    apiClient.get<ApiEnvelope<GameTitleDetail>>(`/library/game-titles/${id}`),

  getLesson: (id: string) =>
    apiClient.get<ApiEnvelope<GameLessonDetail>>(`/library/game-titles/lessons/${id}`),

  search: (params: SearchParams) =>
    apiClient.get<ApiEnvelope<UnifiedSearchResult>>("/library/search", { params }),
};
