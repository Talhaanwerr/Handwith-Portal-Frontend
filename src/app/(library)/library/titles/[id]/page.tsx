"use client";

import Link from "next/link";
import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, Loader2, Lock } from "lucide-react";
import { ROUTES } from "@/constants";
import { libraryApi } from "@/features/library/api";
import {
  CATEGORY_LABELS,
  CATEGORY_ICONS,
  AGE_LABELS,
  DIFFICULTY_LABELS,
  labelOrRaw,
} from "@/features/library/labels";
import { LessonThumb } from "@/features/library/components/LessonThumb";
import { youtubeEmbedUrl } from "@/features/library/youtube";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ id: string }> };

export default function GameTitleDetailPage({ params }: Props) {
  const { id } = use(params);

  const titleQuery = useQuery({
    queryKey: ["library-game-title", id],
    queryFn: () => libraryApi.getGameTitle(id),
  });

  const title = titleQuery.data?.data;

  if (titleQuery.isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-2 text-stone-500">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading...
      </div>
    );
  }

  if (titleQuery.isError || !title) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-stone-500">Game not found.</p>
        <Link href={ROUTES.LIBRARY_TITLE} className="text-sm text-indigo-600 hover:underline">
          Back to games
        </Link>
      </div>
    );
  }

  const videoEmbed = title.youtubeUrl ? youtubeEmbedUrl(title.youtubeUrl) : null;

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* Back link */}
        <Link
          href={ROUTES.LIBRARY_TITLE}
          className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-stone-800"
        >
          <ChevronLeft className="h-4 w-4" />
          All games
        </Link>

        {/* Title hero */}
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
          {title.thumbnailUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={title.thumbnailUrl}
              alt={title.name}
              className="max-h-56 w-full object-cover"
            />
          )}
          <div className="space-y-3 p-6">
            <div className="flex items-center gap-2 text-sm text-stone-500">
              <span>{CATEGORY_ICONS[title.category] ?? "🎮"}</span>
              <span>{labelOrRaw(CATEGORY_LABELS, title.category)}</span>
              <span>·</span>
              <span>{AGE_LABELS[title.ageRange] ?? title.ageRange}</span>
              <span>·</span>
              <span>
                {title.lessonCount} lesson{title.lessonCount !== 1 ? "s" : ""}
              </span>
              {title.freeLessons > 0 && (
                <>
                  <span>·</span>
                  <span className="font-medium text-emerald-700">{title.freeLessons} free</span>
                </>
              )}
            </div>
            <h1 className="text-2xl font-bold text-stone-900">{title.name}</h1>
            {title.description && <p className="text-stone-600">{title.description}</p>}
            {/* Tags */}
            {title.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {title.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600"
                  >
                    {tag.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {videoEmbed ? (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-stone-900">Video</h2>
            <div className="aspect-video overflow-hidden rounded-2xl border border-stone-200 bg-black shadow-sm">
              <iframe
                src={videoEmbed}
                title={`${title.name} video`}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </section>
        ) : null}

        {/* Lessons list */}
        {title.lessons.length === 0 ? (
          <div className="py-12 text-center text-stone-400">
            <p>No lessons available yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-stone-900">Lessons</h2>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {title.lessons.map((lesson) => {
                const isPaid = lesson.tier === "PREMIUM";
                return (
                  <div
                    key={lesson.id}
                    className={cn(
                      "group relative flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition hover:shadow-sm",
                      isPaid && "opacity-90"
                    )}
                  >
                    {/* Thumbnail */}
                    <div className="relative aspect-[16/10] bg-stone-100">
                      <LessonThumb
                        thumbnailUrl={lesson.thumbnailUrl}
                        fileId={lesson.fileId}
                        className="h-full w-full"
                        fallbackClassName="bg-stone-100 text-stone-300 text-2xl"
                      />
                      {/* Tier badge */}
                      <span
                        className={cn(
                          "absolute top-2 right-2 rounded-md px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
                          isPaid ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                        )}
                      >
                        {isPaid ? "Premium" : "Free"}
                      </span>
                      {/* Lock icon on paid */}
                      {isPaid && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                          <Lock className="h-7 w-7 text-white/80 drop-shadow" />
                        </div>
                      )}
                    </div>

                    {/* Body */}
                    <div className="flex flex-1 flex-col gap-1 p-3">
                      <p className="text-sm font-medium text-stone-900">{lesson.name}</p>
                      {lesson.description && (
                        <p className="line-clamp-2 text-xs text-stone-500">{lesson.description}</p>
                      )}
                      <p className="mt-auto text-xs text-stone-400">
                        {labelOrRaw(DIFFICULTY_LABELS, lesson.difficulty)}
                      </p>

                      {/* Tags */}
                      {lesson.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {lesson.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag.id}
                              className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] text-stone-500"
                            >
                              {tag.label}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Play / upgrade CTA */}
                    <div className="px-3 pb-3">
                      <Link
                        href={`${ROUTES.LIBRARY_LESSON}/${lesson.id}`}
                        className={cn(
                          "block w-full rounded-lg py-2 text-center text-xs font-semibold transition-colors",
                          isPaid
                            ? "border border-amber-500 text-amber-700 hover:bg-amber-50"
                            : "bg-indigo-600 text-white hover:bg-indigo-700"
                        )}
                      >
                        {isPaid ? "Unlock lesson" : "Play lesson"}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
