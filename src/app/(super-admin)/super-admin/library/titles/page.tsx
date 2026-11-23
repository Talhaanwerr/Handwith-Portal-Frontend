"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, RotateCcw, ChartColumn } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { SearchInput } from "@/components/ui/search-input";
import { StatusBadge } from "@/components/ui/status-badge";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { getSafeErrorMessage } from "@/lib/safe-error";
import { adminGameTitlesApi } from "@/lib/admin-game-titles-api";
import { AGE_LABELS, CATEGORY_LABELS, CATEGORY_ICONS } from "@/features/library/labels";
import { cn } from "@/lib/utils";

export default function GameTitlesPage() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const [page, setPage] = useState(1);

  const titlesQuery = useQuery({
    queryKey: ["admin-game-titles", page, search, category, ageRange, includeInactive],
    queryFn: () =>
      adminGameTitlesApi.listTitles({
        page,
        limit: 20,
        search: search || undefined,
        category: category || undefined,
        ageRange: ageRange || undefined,
        isActive: includeInactive ? undefined : true,
      }),
    placeholderData: (prev) => prev,
  });

  const items = titlesQuery.data?.data?.items ?? [];
  const meta = titlesQuery.data?.data?.meta;

  const deactivate = useApiMutation((id: string) => adminGameTitlesApi.deactivateTitle(id), {
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-game-titles"] });
      toast({ title: "Title deactivated", variant: "success" });
    },
    onError: (err) =>
      toast({ title: "Failed", description: getSafeErrorMessage(err), variant: "error" }),
  });

  const reactivate = useApiMutation((id: string) => adminGameTitlesApi.reactivateTitle(id), {
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-game-titles"] });
      toast({ title: "Title reactivated", variant: "success" });
    },
    onError: (err) =>
      toast({ title: "Failed", description: getSafeErrorMessage(err), variant: "error" }),
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Game Titles"
        description="Manage the main game shelf. Each title contains lessons parents can play."
        action={
          <div className="flex gap-2">
            <Link href="/super-admin/library">
              <Button variant="outline">Content items</Button>
            </Link>
            <Link href="/super-admin/library/titles/new">
              <Button>
                <Plus className="h-4 w-4" />
                New game title
              </Button>
            </Link>
          </div>
        }
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search titles..."
          className="flex-1"
        />
        <Select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="w-48"
        >
          <option value="">All categories</option>
          {Object.entries(CATEGORY_LABELS).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </Select>
        <Select
          value={ageRange}
          onChange={(e) => {
            setAgeRange(e.target.value);
            setPage(1);
          }}
          className="w-36"
        >
          <option value="">All ages</option>
          {Object.entries(AGE_LABELS).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </Select>
        <label className="flex cursor-pointer items-center gap-2 text-sm whitespace-nowrap text-slate-600">
          <input
            type="checkbox"
            checked={includeInactive}
            onChange={(e) => setIncludeInactive(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600"
          />
          Show inactive
        </label>
      </div>

      {/* Loading */}
      {titlesQuery.isLoading && <LoadingSkeleton rows={6} />}
      {titlesQuery.isError && (
        <ErrorState title="Failed to load game titles" onRetry={() => titlesQuery.refetch()} />
      )}

      {/* Table */}
      {!titlesQuery.isLoading && !titlesQuery.isError && (
        <>
          {items.length === 0 ? (
            <EmptyState
              icon={ChartColumn}
              title="No game titles yet"
              description="Create your first game title to get started."
              action={
                <Link href="/super-admin/library/titles/new">
                  <Button>
                    <Plus className="h-4 w-4" />
                    New game title
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-slate-600">Title</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-600">Category</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-600">Age</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-600">Lessons</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-600">Status</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((title) => (
                    <tr
                      key={title.id}
                      className={cn(
                        "transition-colors hover:bg-slate-50",
                        !title.isActive && "opacity-60"
                      )}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {title.thumbnailUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={title.thumbnailUrl}
                              alt=""
                              className="h-10 w-14 shrink-0 rounded object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded bg-slate-200 text-xl">
                              {CATEGORY_ICONS[title.category] ?? "🎮"}
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-slate-900">{title.name}</p>
                            {title.isFeatured && (
                              <span className="text-xs font-medium text-amber-600">Featured</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{title.categoryLabel}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {AGE_LABELS[title.ageRange] ?? title.ageRange}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-800">{title.lessonCount}</span>
                        <span className="ml-1 text-xs text-slate-400">
                          ({title.freeLessons} free / {title.paidLessons} paid)
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={title.isActive ? "active" : "inactive"} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/super-admin/library/titles/${title.id}`}>
                            <button
                              className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
                              title="Edit"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          </Link>
                          {title.isActive ? (
                            <button
                              className="rounded p-1.5 text-red-500 hover:bg-red-50"
                              onClick={() => deactivate.mutate(title.id)}
                              title="Deactivate"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <button
                              className="rounded p-1.5 text-green-600 hover:bg-green-50"
                              onClick={() => reactivate.mutate(title.id)}
                              title="Reactivate"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              {meta && meta.totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
                  <p className="text-sm text-slate-500">
                    {meta.total} titles · page {meta.page} of {meta.totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={!meta.hasPrevPage}
                    >
                      Prev
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPage((p) => p + 1)}
                      disabled={!meta.hasNextPage}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
