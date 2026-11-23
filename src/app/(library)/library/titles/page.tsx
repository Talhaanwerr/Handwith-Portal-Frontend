"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SearchInput } from "@/components/ui/search-input";
import { Button } from "@/components/ui/button";
import { libraryApi } from "@/features/library/api";
import { GameTitleCard } from "@/features/library/components/GameTitleCard";
import {
  AGE_LABELS,
  CATEGORY_LABELS,
  CATEGORY_ICONS,
  LEARNING_CATEGORIES,
} from "@/features/library/labels";
import { cn } from "@/lib/utils";

const selectClass = "rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800";

export default function LibraryTitlesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [freeOnly, setFreeOnly] = useState(false);
  const [page, setPage] = useState(1);

  const titlesQuery = useQuery({
    queryKey: ["library-game-titles", page, search, category, ageRange, freeOnly],
    queryFn: () =>
      libraryApi.browseGameTitles({
        page,
        limit: 12,
        search: search.trim() || undefined,
        category: category || undefined,
        ageRange: ageRange || undefined,
        freeOnly: freeOnly || undefined,
      }),
    placeholderData: (prev) => prev,
  });

  const items = titlesQuery.data?.data?.items ?? [];
  const meta = titlesQuery.data?.data?.meta;

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        {/* Page header */}
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Learning Games</h1>
          <p className="mt-1 text-stone-500">
            Choose a game to explore its lessons and activities.
          </p>
        </div>

        {/* Category shelf buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setCategory("");
              setPage(1);
            }}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              !category
                ? "border-stone-900 bg-stone-900 text-white"
                : "border-stone-300 bg-white text-stone-700 hover:border-stone-500"
            )}
          >
            All
          </button>
          {LEARNING_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                category === cat
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-300 bg-white text-stone-700 hover:border-stone-500"
              )}
            >
              {CATEGORY_ICONS[cat]} {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        {/* Filters row */}
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search games..."
            className="min-w-48 flex-1"
          />
          <select
            value={ageRange}
            onChange={(e) => {
              setAgeRange(e.target.value);
              setPage(1);
            }}
            className={selectClass}
          >
            <option value="">All ages</option>
            {Object.entries(AGE_LABELS).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-stone-600">
            <input
              type="checkbox"
              checked={freeOnly}
              onChange={(e) => {
                setFreeOnly(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 rounded border-stone-300 text-emerald-600"
            />
            Free lessons only
          </label>
        </div>

        {/* Loading state */}
        {titlesQuery.isLoading && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-xl bg-stone-200" />
            ))}
          </div>
        )}

        {/* Error state */}
        {titlesQuery.isError && (
          <div className="py-16 text-center text-stone-500">
            <p>Failed to load games. Please try again.</p>
            <Button onClick={() => titlesQuery.refetch()} className="mt-4" variant="outline">
              Retry
            </Button>
          </div>
        )}

        {/* Results */}
        {!titlesQuery.isLoading && !titlesQuery.isError && (
          <>
            {items.length === 0 ? (
              <div className="py-16 text-center text-stone-500">
                <p className="text-lg">No games found</p>
                <p className="mt-1 text-sm">Try adjusting your filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {items.map((title) => (
                  <GameTitleCard key={title.id} title={title} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {meta && meta.totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={!meta.hasPrevPage}
                >
                  Previous
                </Button>
                <span className="text-sm text-stone-500">
                  Page {meta.page} of {meta.totalPages}
                </span>
                <Button
                  variant="outline"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={!meta.hasNextPage}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
