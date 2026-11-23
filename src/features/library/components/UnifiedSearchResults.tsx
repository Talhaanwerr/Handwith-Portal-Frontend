import Link from "next/link";
import { ROUTES } from "@/constants";
import type { SearchTitleHit, SearchLessonHit } from "@/features/library/api";
import { CATEGORY_LABELS, CATEGORY_ICONS, AGE_LABELS } from "@/features/library/labels";
import { cn } from "@/lib/utils";

type Props = {
  titles: SearchTitleHit[];
  lessons: SearchLessonHit[];
  q: string;
};

export function UnifiedSearchResults({ titles, lessons, q }: Props) {
  const hasResults = titles.length > 0 || lessons.length > 0;

  if (!hasResults) {
    return (
      <div className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-stone-500">
        <p>
          No results found for <strong>&ldquo;{q}&rdquo;</strong>
        </p>
        <p className="mt-1 text-sm">Try a different word, or browse by category below.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title hits */}
      {titles.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold tracking-wide text-stone-500 uppercase">
            Game Titles ({titles.length})
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {titles.map((t) => (
              <li key={t.id}>
                <Link
                  href={`${ROUTES.LIBRARY_TITLE}/${t.id}`}
                  className="flex gap-3 rounded-xl border border-stone-200 bg-white p-3 transition-colors hover:border-stone-400"
                >
                  {t.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={t.thumbnailUrl}
                      alt=""
                      className="h-14 w-20 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-2xl">
                      {CATEGORY_ICONS[t.category] ?? "🎮"}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-medium text-stone-900">{t.name}</p>
                    <p className="text-xs text-stone-500">
                      {CATEGORY_LABELS[t.category] ?? t.category}
                      {" · "}
                      {AGE_LABELS[t.ageRange] ?? t.ageRange}
                    </p>
                    <p className="text-xs text-stone-400">{t.lessonCount} lessons</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Lesson hits */}
      {lessons.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold tracking-wide text-stone-500 uppercase">
            Lessons ({lessons.length})
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {lessons.map((l) => (
              <li key={l.id}>
                <Link
                  href={`${ROUTES.LIBRARY_LESSON}/${l.id}`}
                  className="flex gap-3 rounded-xl border border-stone-200 bg-white p-3 transition-colors hover:border-stone-400"
                >
                  {l.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={l.thumbnailUrl}
                      alt=""
                      className="h-14 w-20 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-xs text-stone-400">
                      Lesson
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-medium text-stone-900">{l.name}</p>
                    <p className="truncate text-xs text-stone-400">
                      {CATEGORY_ICONS[l.parentTitle.category]} {l.parentTitle.name}
                    </p>
                    <span
                      className={cn(
                        "mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase",
                        l.tier === "PREMIUM"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-emerald-100 text-emerald-700"
                      )}
                    >
                      {l.tier}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
