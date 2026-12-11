"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { ErrorState } from "@/components/ui/error-state";
import { GameTitleForm } from "@/features/super-admin/library/GameTitleForm";
import { GameLessonsManager } from "@/features/super-admin/library/GameLessonsManager";
import { adminGameTitlesApi } from "@/lib/admin-game-titles-api";
import { CATEGORY_LABELS, AGE_LABELS } from "@/features/library/labels";

type Props = { params: Promise<{ id: string }> };

export default function EditGameTitlePage({ params }: Props) {
  const { id } = use(params);

  const titleQuery = useQuery({
    queryKey: ["admin-game-title", id],
    queryFn: () => adminGameTitlesApi.getTitle(id),
  });

  const title = titleQuery.data?.data;

  if (titleQuery.isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading...
      </div>
    );
  }

  if (titleQuery.isError || !title) {
    return <ErrorState title="Game title not found" onRetry={() => titleQuery.refetch()} />;
  }

  return (
    <div className="space-y-10">
      <div>
        <Link
          href="/super-admin/library/titles"
          className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to game titles
        </Link>
        <PageHeader
          title={title.name}
          description={`${CATEGORY_LABELS[title.category] ?? title.category} · ${AGE_LABELS[title.ageRange] ?? title.ageRange} · ${title.lessonCount} active lesson${title.lessonCount === 1 ? "" : "s"}`}
        />
      </div>

      {/* Title edit form */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Title details</h2>
        <GameTitleForm mode="edit" initial={title} />
      </section>

      {/* Lessons manager */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <GameLessonsManager titleId={id} />
      </section>
    </div>
  );
}
