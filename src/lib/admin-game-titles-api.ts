import { apiClient } from "@/lib/api-client";
import type { ApiEnvelope, PaginatedPayload } from "@/types/api";

// ─── Types ─────────────────────────────────────────────────────────────────────

export type ContentTag = {
  id: string;
  category: string;
  slug: string;
  label: string;
  sortOrder: number;
};

export type AdminGameLesson = {
  id: string;
  gameTitleId: string;
  name: string;
  description: string | null;
  thumbnailUrl: string | null;
  embedUrl: string | null;
  fileId: string | null;
  tier: "FREE" | "PREMIUM";
  difficulty: string;
  sortOrder: number;
  isActive: boolean;
  playCount: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  tags: ContentTag[];
};

export type AdminGameTitle = {
  id: string;
  name: string;
  description: string | null;
  thumbnailUrl: string | null;
  youtubeUrl: string | null;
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
  updatedAt: string;
  tags: ContentTag[];
  lessons?: AdminGameLesson[];
};

export type CreateGameTitlePayload = {
  name: string;
  description?: string;
  thumbnailUrl?: string;
  youtubeUrl?: string;
  category: string;
  ageRange: string;
  isFeatured?: boolean;
  isActive?: boolean;
  sortOrder?: number;
  tagIds?: string[];
};

export type CreateGameLessonPayload = {
  name: string;
  description?: string;
  thumbnailUrl?: string;
  embedUrl?: string;
  fileId?: string;
  tier?: "FREE" | "PREMIUM";
  difficulty?: string;
  sortOrder?: number;
  isActive?: boolean;
  tagIds?: string[];
};

export type ReorderLessonsPayload = {
  lessons: { id: string; sortOrder: number }[];
};

// ─── API client ────────────────────────────────────────────────────────────────

export const adminGameTitlesApi = {
  // ── Titles ─────────────────────────────────────────────────────────────────

  listTitles: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    ageRange?: string;
    isActive?: boolean;
    isFeatured?: boolean;
  }) => apiClient.get<ApiEnvelope<PaginatedPayload<AdminGameTitle>>>("/game-titles", { params }),

  getTitle: (id: string) => apiClient.get<ApiEnvelope<AdminGameTitle>>(`/game-titles/${id}`),

  createTitle: (payload: CreateGameTitlePayload) =>
    apiClient.post<ApiEnvelope<AdminGameTitle>>("/game-titles", payload),

  updateTitle: (id: string, payload: Partial<CreateGameTitlePayload>) =>
    apiClient.patch<ApiEnvelope<AdminGameTitle>>(`/game-titles/${id}`, payload),

  /** Soft hide — restorable */
  deactivateTitle: (id: string) =>
    apiClient.delete<ApiEnvelope<{ id: string; deactivated: boolean }>>(`/game-titles/${id}`),

  reactivateTitle: (id: string) =>
    apiClient.patch<ApiEnvelope<{ id: string; reactivated: boolean }>>(
      `/game-titles/${id}/reactivate`
    ),

  hardDeleteTitle: (id: string) =>
    apiClient.delete<ApiEnvelope<{ id: string; deleted: boolean }>>(`/game-titles/${id}/hard`),

  // ── Lessons ────────────────────────────────────────────────────────────────

  listLessons: (titleId: string) =>
    apiClient.get<ApiEnvelope<AdminGameLesson[]>>(`/game-titles/${titleId}/lessons`),

  getLesson: (titleId: string, id: string) =>
    apiClient.get<ApiEnvelope<AdminGameLesson>>(`/game-titles/${titleId}/lessons/${id}`),

  createLesson: (titleId: string, payload: CreateGameLessonPayload) =>
    apiClient.post<ApiEnvelope<AdminGameLesson>>(`/game-titles/${titleId}/lessons`, payload),

  updateLesson: (titleId: string, id: string, payload: Partial<CreateGameLessonPayload>) =>
    apiClient.patch<ApiEnvelope<AdminGameLesson>>(`/game-titles/${titleId}/lessons/${id}`, payload),

  /** Soft hide — restorable */
  deactivateLesson: (titleId: string, id: string) =>
    apiClient.delete<ApiEnvelope<{ id: string; deactivated: boolean }>>(
      `/game-titles/${titleId}/lessons/${id}`
    ),

  reactivateLesson: (titleId: string, id: string) =>
    apiClient.patch<ApiEnvelope<{ id: string; reactivated: boolean }>>(
      `/game-titles/${titleId}/lessons/${id}/reactivate`
    ),

  hardDeleteLesson: (titleId: string, id: string) =>
    apiClient.delete<ApiEnvelope<{ id: string; deleted: boolean }>>(
      `/game-titles/${titleId}/lessons/${id}/hard`
    ),

  reorderLessons: (titleId: string, payload: ReorderLessonsPayload) =>
    apiClient.patch<ApiEnvelope<{ reordered: number }>>(
      `/game-titles/${titleId}/lessons/reorder`,
      payload
    ),

  bulkSetTier: (titleId: string, tier: "FREE" | "PREMIUM") =>
    apiClient.patch<ApiEnvelope<{ updated: number; tier: string }>>(
      `/game-titles/${titleId}/lessons/bulk-tier`,
      { tier }
    ),

  /** Upload a public lesson/title image (Super Admin). Returns same-origin URL. */
  uploadMedia: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return apiClient.post<ApiEnvelope<{ id: string; url: string; mimeType: string; size: number }>>(
      "/library/media",
      form
    );
  },
};
