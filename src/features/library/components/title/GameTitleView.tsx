"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { ROUTES } from "@/constants";
import { libraryApi } from "../../api";
import { CATEGORY_LABELS, labelOrRaw } from "../../labels";
import { orderedLessons, readTitleCopy, titleTagGroups } from "../../title-content";
import { useLessonLaunch } from "../../use-lesson-launch";
import { useLibrary } from "@/providers/library-provider";
import { TitleHero, type PremiumLink } from "./TitleHero";
import { TrailerAbout } from "./TrailerAbout";
import { TagStrip } from "./TagStrip";
import { LessonPath } from "./LessonPath";
import { MoreLikeThis } from "./MoreLikeThis";

export function useGameTitle(id: string | undefined) {
  return useQuery({
    queryKey: ["library-game-title", id],
    queryFn: () => libraryApi.getGameTitle(id!),
    enabled: Boolean(id),
  });
}

/**
 * A game's page: the course header on the banner, the trailer beside About,
 * the tags, every lesson on one path, then more games like this one.
 * The lesson player shows the same page dimmed behind a minimized game.
 */
export function GameTitleView({ id }: { id: string }) {
  const titleQuery = useGameTitle(id);
  const title = titleQuery.data?.data;
  const { launch, canPlay, startingId, childPicker } = useLessonLaunch();
  const { authMode } = useLibrary();
  // "See Premium": sign up when signed out; payments are not built yet for a
  // signed-in Free account; hidden for an account that already has Premium.
  const premium: PremiumLink = canPlay("PREMIUM")
    ? null
    : authMode === "anonymous"
      ? { href: ROUTES.LIBRARY_REGISTER }
      : { soon: true };

  const view = useMemo(() => {
    if (!title) return null;
    const copy = readTitleCopy(title.description);
    const skillLines = title.tags
      .filter((t) => t.category === "SKILL_AREA")
      .slice(0, 3)
      .map((t) => t.label);
    return {
      copy,
      // with no "-" lines in the description, the banner lists the skills practised
      lines: copy.lines.length > 0 ? copy.lines : skillLines,
      groups: titleTagGroups(title),
      lessons: orderedLessons(title.lessons),
    };
  }, [title]);

  if (titleQuery.isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-2 text-stone-500">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading...
      </div>
    );
  }

  if (titleQuery.isError || !title || !view) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-stone-500">Game not found.</p>
        <Link href={ROUTES.LIBRARY_TITLE} className="text-sm text-indigo-600 hover:underline">
          Back to games
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <nav className="flex items-center gap-2 text-sm text-stone-500">
        <Link href={ROUTES.LIBRARY_TITLE} className="hover:text-stone-800">
          Games
        </Link>
        <span>/</span>
        <span>{title.categoryLabel || labelOrRaw(CATEGORY_LABELS, title.category)}</span>
        <span>/</span>
        <span className="text-stone-700">{title.name}</span>
      </nav>

      <TitleHero
        title={title}
        lines={view.lines}
        lessonCount={view.lessons.length}
        premium={premium}
      />
      <TrailerAbout
        gameName={title.name}
        category={title.category}
        thumbnailUrl={title.thumbnailUrl}
        heading={view.copy.heading}
        about={view.copy.about}
        trailer={view.copy.trailer}
      />
      <TagStrip groups={view.groups} />

      {view.lessons.length === 0 ? (
        <p className="py-12 text-center text-stone-400">No lessons available yet.</p>
      ) : (
        <LessonPath
          lessons={view.lessons}
          launch={(lesson) => void launch(lesson)}
          canPlay={canPlay}
          startingId={startingId}
        />
      )}

      <MoreLikeThis title={title} />
      {childPicker}
    </div>
  );
}
