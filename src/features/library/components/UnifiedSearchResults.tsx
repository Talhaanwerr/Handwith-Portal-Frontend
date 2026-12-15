import Link from "next/link";
import { ROUTES } from "@/constants";
import type { SearchTitleHit, SearchLessonHit } from "@/features/library/api";
import { CATEGORY_LABELS, CATEGORY_ICONS, AGE_LABELS } from "@/features/library/labels";
import { LessonThumb } from "@/features/library/components/LessonThumb";
import { TitleThumb } from "@/features/library/components/TitleThumb";
import { cn } from "@/lib/utils";
import { libChip, libEyebrow, libPlanChip } from "@/features/library/theme";

type Props = {
  titles: SearchTitleHit[];
  lessons: SearchLessonHit[];
  q: string;
};

export function UnifiedSearchResults({ titles, lessons, q }: Props) {
  const hasResults = titles.length > 0 || lessons.length > 0;

  if (!hasResults) {
    return (
      <div className="border-lib-ink/20 text-lib-ink/65 rounded-3xl border-2 border-dashed bg-white/60 p-8 text-center">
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
          <h3 className={libEyebrow}>Game Titles ({titles.length})</h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {titles.map((t) => (
              <li key={t.id}>
                <Link
                  href={`${ROUTES.LIBRARY_TITLE}/${t.id}`}
                  className="border-lib-ink/10 hover:border-lib-ink flex gap-3 rounded-2xl border-2 bg-white p-3 transition hover:-translate-y-0.5 hover:shadow-[0_4px_0_#1b2547]"
                >
                  <TitleThumb
                    thumbnailUrl={t.thumbnailUrl}
                    category={t.category}
                    className="h-14 w-20 shrink-0 rounded-lg text-2xl"
                    fallbackClassName="bg-lib-ink/5"
                  />
                  <div className="min-w-0">
                    <p className="font-display text-lib-ink truncate font-semibold">{t.name}</p>
                    <p className="text-lib-ink/60 text-xs">
                      {CATEGORY_LABELS[t.category] ?? t.category}
                      {" · "}
                      {AGE_LABELS[t.ageRange] ?? t.ageRange}
                    </p>
                    <p className="text-lib-ink/50 text-xs">{t.lessonCount} lessons</p>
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
          <h3 className={libEyebrow}>Lessons ({lessons.length})</h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {lessons.map((l) => (
              <li key={l.id}>
                <Link
                  href={`${ROUTES.LIBRARY_LESSON}/${l.id}`}
                  className="border-lib-ink/10 hover:border-lib-ink flex gap-3 rounded-2xl border-2 bg-white p-3 transition hover:-translate-y-0.5 hover:shadow-[0_4px_0_#1b2547]"
                >
                  <LessonThumb
                    thumbnailUrl={l.thumbnailUrl}
                    fileId={l.fileId}
                    className="h-14 w-20 shrink-0 rounded-lg"
                    fallbackClassName="bg-lib-ink/5 text-lib-ink/40"
                  />
                  <div className="min-w-0">
                    <p className="font-display text-lib-ink truncate font-semibold">{l.name}</p>
                    <p className="text-lib-ink/50 truncate text-xs">
                      {CATEGORY_ICONS[l.parentTitle.category]} {l.parentTitle.name}
                    </p>
                    <span
                      className={cn(
                        libChip,
                        "mt-1",
                        libPlanChip[l.tier === "PREMIUM" ? "PREMIUM" : "FREE"]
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
