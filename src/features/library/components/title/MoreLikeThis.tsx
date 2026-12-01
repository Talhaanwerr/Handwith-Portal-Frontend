"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ROUTES } from "@/constants";
import {
  libraryApi,
  type GameTitleCard as GameTitleCardData,
  type GameTitleDetail,
} from "../../api";
import { AGE_LABELS, CATEGORY_ICONS, CATEGORY_LABELS, labelOrRaw } from "../../labels";
import { titleTagIds } from "../../title-content";
import { SafeImage } from "./SafeImage";

const SHOW = 4;

type Related = { game: GameTitleCardData; sharedTag: string | null };

/**
 * Rank every other game: most tags shared with this one first, then the same
 * learning category, the same age range, games that have lessons, and plays.
 * Each keeps the tag it shares (a skill area first) for its "Also …" chip.
 */
function pickRelated(title: GameTitleDetail, pool: GameTitleCardData[]): Related[] {
  const mine = titleTagIds(title);
  const seen = new Set<string>([title.id]);
  return pool
    .filter((g) => (seen.has(g.id) ? false : (seen.add(g.id), true)))
    .map((g) => {
      const shared = g.tags.filter((t) => mine.has(t.id));
      const skill = shared.find((t) => t.category === "SKILL_AREA");
      return {
        game: g,
        sharedTag: (skill ?? shared[0])?.label ?? null,
        shared: shared.length,
        sameCategory: g.category === title.category ? 1 : 0,
        sameAge: g.ageRange === title.ageRange ? 1 : 0,
        hasLessons: g.lessonCount > 0 ? 1 : 0,
      };
    })
    .sort(
      (a, b) =>
        b.shared - a.shared ||
        b.sameCategory - a.sameCategory ||
        b.sameAge - a.sameAge ||
        b.hasLessons - a.hasLessons ||
        b.game.playCount - a.game.playCount
    )
    .slice(0, SHOW)
    .map(({ game, sharedTag }) => ({ game, sharedTag }));
}

/**
 * After the lessons: more games like this one, picked by the tags they share
 * with it (then the same learning category and age). Four in a row on wide
 * screens and iPads, a sideways scroll on phones. Hidden only when the library
 * has no other game.
 */
export function MoreLikeThis({ title }: { title: GameTitleDetail }) {
  const related = useQuery({
    queryKey: ["library-game-titles-related", title.id],
    queryFn: async () => {
      // the whole shelf (the API's page limit), plus this category in case the shelf is bigger
      const [shelf, byCategory] = await Promise.all([
        libraryApi.browseGameTitles({ limit: 100 }),
        libraryApi.browseGameTitles({ category: title.category, limit: 24 }),
      ]);
      return pickRelated(title, [...(byCategory.data?.items ?? []), ...(shelf.data?.items ?? [])]);
    },
    staleTime: 5 * 60_000,
  });

  const games = related.data ?? [];
  if (games.length === 0) return null;

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-stone-900 sm:text-3xl">
            More games like {title.name}
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Picked by the tags they share with this game
          </p>
        </div>
        <Link
          href={ROUTES.LIBRARY_TITLE}
          className="text-sm font-semibold text-stone-900 underline underline-offset-2 hover:text-indigo-700"
        >
          See all
        </Link>
      </div>
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 md:grid-cols-4">
        {games.map(({ game, sharedTag }) => (
          <Link
            key={game.id}
            href={`${ROUTES.LIBRARY_TITLE}/${game.id}`}
            className="block w-52 shrink-0 snap-start rounded-2xl border border-stone-200 bg-white p-2 pb-3.5 transition hover:border-stone-300 hover:shadow-sm sm:w-auto"
          >
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-stone-100">
              <SafeImage
                src={game.thumbnailUrl}
                className="h-full w-full object-cover"
                fallback={
                  <span className="grid h-full w-full place-items-center text-4xl" aria-hidden>
                    {CATEGORY_ICONS[game.category] ?? "🎮"}
                  </span>
                }
              />
            </div>
            <p className="mt-2.5 truncate px-1 text-[15px] font-semibold text-stone-900">
              {game.name}
            </p>
            <p className="px-1 text-xs text-stone-500">
              {game.categoryLabel || labelOrRaw(CATEGORY_LABELS, game.category)} ·{" "}
              {AGE_LABELS[game.ageRange] ?? game.ageRange}
            </p>
            {sharedTag && (
              <span className="mt-2 ml-1 inline-block rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-700">
                Also {sharedTag}
              </span>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
