"use client";

import "@/features/landing/landing.css";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ROUTES } from "@/constants";
import { libraryApi, type GameTitleCard, type SearchLessonHit } from "@/features/library/api";
import { landingFonts } from "@/features/landing/fonts";
import { GameArt, useLenis } from "@/features/landing/parts";
import { SiteHeader } from "@/features/landing/SiteHeader";
import { SiteFooter } from "@/features/landing/SiteFooter";
import { useMotionOK } from "@/features/landing/motion";
import { useMediaQuery } from "@/features/library/use-media-query";
import {
  AGES,
  CATEGORIES,
  SKILL_TO_CATEGORY,
  SORTS,
  ageLabel,
  categoryOf,
  type SortKey,
} from "@/features/landing/browse/catalog";

/**
 * THE GAMES PAGE — the library as a shelf of course books (TinyTap's course style).
 *
 * Parents come with one of two questions: "what is there?" or "what fits my
 * child?". So the page opens with a featured course and the shelf, and turns
 * into a filtered grid the moment they pick a skill, an age, free only, or type
 * a search. Filters live in the URL (?category=&age=&free=&q=&sort=) so a
 * filtered view can be shared or opened from the landing page. The whole
 * catalogue is fetched once, so filtering is instant.
 *
 * Look (Dec 15): a white page, ink text, neon, lilac and light blue on chips and
 * covers, violet only for the main action.
 */
export function BrowsePage() {
  useLenis();
  return (
    <>
      <SiteHeader />
      <div className={`lp ${landingFonts} text-lib-ink min-h-screen !bg-white font-sans`}>
        <BrowseBody />
      </div>
      <SiteFooter />
    </>
  );
}

/** Below this many games, one grid reads better than a shelf per skill. */
const SHELF_MIN = 8;

function BrowseBody() {
  const ok = useMotionOK();
  const router = useRouter();
  const params = useSearchParams();
  const skill = params.get("skill");
  const category = params.get("category") ?? (skill ? (SKILL_TO_CATEGORY[skill] ?? "") : "");
  const age = params.get("age") ?? "";
  const freeOnly = params.get("free") === "1";
  const sort = (params.get("sort") as SortKey) || "popular";
  const [q, setQ] = useState(params.get("q") ?? "");
  /** Phones: age and free-only sit behind the Filters button. */
  const [moreOpen, setMoreOpen] = useState(false);
  const wide = useMediaQuery("(min-width: 768px)");
  const extraCount = (age ? 1 : 0) + (freeOnly ? 1 : 0);

  /** Write one filter into the URL (without scrolling the page). */
  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    next.delete("skill");
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${ROUTES.LIBRARY_BROWSE}${next.toString() ? `?${next}` : ""}`, {
      scroll: false,
    });
  };
  const clearAll = () => {
    setQ("");
    router.replace(ROUTES.LIBRARY_BROWSE, { scroll: false });
  };

  const titlesQuery = useQuery({
    queryKey: ["library", "browse", "game-titles"],
    queryFn: () => libraryApi.browseGameTitles({ page: 1, limit: 100 }),
    staleTime: 5 * 60 * 1000,
  });
  // a game with no lessons yet has nothing to open, so it stays off the shelf
  const all = useMemo(
    () => (titlesQuery.data?.data?.items ?? []).filter((t) => t.lessonCount > 0),
    [titlesQuery.data]
  );

  const term = q.trim().toLowerCase();
  const lessonsQuery = useQuery({
    queryKey: ["library", "search", term],
    queryFn: () => libraryApi.search({ q: term, limit: 8 }),
    enabled: term.length > 1,
    placeholderData: (prev) => prev,
  });
  const lessonHits = term.length > 1 ? (lessonsQuery.data?.data?.lessons ?? []) : [];

  const sortList = (list: GameTitleCard[]) =>
    [...list].sort((a, b) =>
      sort === "az"
        ? a.name.localeCompare(b.name)
        : sort === "new"
          ? +new Date(b.createdAt) - +new Date(a.createdAt)
          : b.playCount - a.playCount || b.lessonCount - a.lessonCount
    );

  // every filter except the skill: the skill circles count from this, so
  // "Thinking · 1 course" never opens an empty list
  const otherFiltersMatch = useMemo(
    () =>
      all.filter(
        (t) =>
          (!age || t.ageRange === age) &&
          (!freeOnly || t.freeLessons > 0) &&
          (!term ||
            t.name.toLowerCase().includes(term) ||
            (t.description ?? "").toLowerCase().includes(term) ||
            t.tags.some((g) => g.label.toLowerCase().includes(term)))
      ),
    [all, age, freeOnly, term]
  );

  const filtered = useMemo(
    () => sortList(otherFiltersMatch.filter((t) => !category || t.category === category)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [otherFiltersMatch, category, sort]
  );

  const filtering = !!(category || age || freeOnly || term);
  const lessonTotal = all.reduce((n, t) => n + t.lessonCount, 0);
  const featured =
    all.find((t) => t.isFeatured) ?? [...all].sort((a, b) => b.playCount - a.playCount)[0];

  return (
    <main>
      {/* ── The top band: a lilac scene with the three friends and a fan of game books ── */}
      <section className="bg-lib-lilac relative overflow-hidden px-4 pt-[128px] sm:px-6 md:pt-[148px]">
        {/* soft colour behind the scene */}
        <span
          aria-hidden
          className="bg-lib-sky pointer-events-none absolute top-28 -left-32 h-80 w-80 rounded-full opacity-80 blur-3xl"
        />
        <span
          aria-hidden
          className="bg-lib-sky-deep pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full opacity-90 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-6xl items-end gap-2 md:grid-cols-[1.05fr_1fr] md:gap-8">
          <div className="pt-7 md:pt-12 md:pb-20">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-bold shadow-[0_2px_8px_-4px_rgba(27,37,71,0.3)] md:text-[13px]">
              <span aria-hidden className="bg-lib-neon h-2 w-2 rounded-full" />
              The library
              {all.length
                ? ` · ${all.length} ${all.length === 1 ? "course" : "courses"} · ${lessonTotal} ${lessonTotal === 1 ? "lesson" : "lessons"}`
                : ""}
            </p>
            <h1 className="font-heading mt-4 text-[clamp(2.1rem,5vw,3.9rem)] leading-[1.04] font-semibold">
              Find the right game for{" "}
              <span className="bg-[linear-gradient(transparent_62%,var(--color-lib-neon)_62%,var(--color-lib-neon)_92%,transparent_92%)] [box-decoration-break:clone] px-1 whitespace-nowrap">
                your child
              </span>
            </h1>
            <p className="text-lib-ink/75 mt-3 max-w-md text-base md:mt-4 md:text-lg">
              Short game courses by skill and age, made with therapists. Introductory lessons free
              in every course.
            </p>

            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                set("q", q.trim() || null);
              }}
              className="mt-5 flex h-14 items-center rounded-full bg-white p-1.5 pl-5 shadow-[0_12px_30px_-14px_rgba(27,37,71,0.45)] focus-within:ring-4 focus-within:ring-[color:var(--color-lib-violet)]/15 md:mt-7 md:h-16 md:p-2 md:pl-6"
            >
              <Search aria-hidden className="text-lib-ink/60 h-5 w-5 shrink-0" />
              <label className="min-w-0 flex-1">
                <span className="sr-only">Search games and lessons</span>
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onBlur={() => set("q", q.trim() || null)}
                  placeholder={wide ? "Try “rhyme”, “counting” or “animals”" : "Search games"}
                  className="text-lib-ink placeholder:text-lib-ink/50 h-full w-full bg-transparent px-3 text-base font-medium outline-none md:text-[17px]"
                />
              </label>
              <button
                type="submit"
                className="bg-lib-violet hover:bg-lib-violet-deep font-heading text-lib-ink h-full shrink-0 rounded-full px-5 text-[15px] font-semibold transition-colors md:px-7 md:text-base"
              >
                Search
              </button>
            </form>
          </div>

          <HeroScene />
        </div>
        {/* a soft wave into the white page; the kids stand on it */}
        <svg
          aria-hidden
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          className="absolute inset-x-0 -bottom-px z-20 block h-6 w-full md:h-12"
        >
          <path d="M0 48V26C240 2 480 2 720 14s480 34 720 10v24Z" fill="#fff" />
        </svg>
      </section>

      {/* ── Skills, age, free only and sort ───────────────────────────── */}
      <section className="px-4 pt-6 sm:px-6 md:pt-8">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-xl font-semibold md:text-2xl">Browse by skill</h2>
          <div className="-mx-4 mt-3 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pt-1 pb-2 sm:-mx-6 sm:px-6 md:mx-0 md:mt-4 md:gap-4 md:overflow-visible md:px-0">
            <SkillBubble
              active={!category}
              onClick={() => set("category", null)}
              label="All skills"
              count={otherFiltersMatch.length}
              tint="var(--color-lib-lilac)"
            />
            {CATEGORIES.map((c) => (
              <SkillBubble
                key={c.id}
                active={category === c.id}
                onClick={() => set("category", category === c.id ? null : c.id)}
                label={c.label}
                icon={c.icon}
                count={otherFiltersMatch.filter((t) => t.category === c.id).length}
                tint={c.tint}
              />
            ))}
          </div>

          <div className="border-lib-ink/8 mt-4 flex items-center justify-between gap-3 border-t pt-4 md:mt-5">
            {/* phones: age and free only fold away behind Filters */}
            <button
              type="button"
              aria-expanded={moreOpen}
              aria-controls="browse-more-filters"
              onClick={() => setMoreOpen((o) => !o)}
              className="border-lib-ink/12 flex h-9 shrink-0 items-center gap-1.5 rounded-full border bg-white px-3.5 text-[13px] font-bold md:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden />
              Filters
              {extraCount > 0 && (
                <span className="bg-lib-lilac-deep grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px]">
                  {extraCount}
                </span>
              )}
            </button>
            <div id="browse-more-filters" className="hidden items-center gap-4 md:flex">
              <AgePills age={age} onAge={(a) => set("age", a || null)} />
              <FreeSwitch on={freeOnly} onToggle={() => set("free", freeOnly ? null : "1")} />
            </div>
            <SortControl sort={sort} onSort={(s) => set("sort", s === "popular" ? null : s)} />
          </div>
          {moreOpen && (
            <div className="mt-3 flex flex-col gap-3 md:hidden">
              <AgePills age={age} onAge={(a) => set("age", a || null)} />
              <FreeSwitch
                on={freeOnly}
                onToggle={() => set("free", freeOnly ? null : "1")}
                className="self-start"
              />
            </div>
          )}
        </div>
      </section>

      {/* ── Courses ─────────────────────────────────────────────────── */}
      <section className="px-4 pt-6 pb-20 sm:px-6 md:pt-10 md:pb-28">
        <div className="mx-auto max-w-6xl">
          {titlesQuery.isLoading ? (
            <SkeletonGrid />
          ) : titlesQuery.isError ? (
            <Empty
              title="We couldn’t load the games."
              text="Check your connection and try again."
              onReset={() => titlesQuery.refetch()}
              cta="Try again"
            />
          ) : filtering ? (
            <>
              <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
                <p className="font-heading mr-1 text-xl font-semibold md:mr-2 md:text-2xl">
                  {filtered.length} {filtered.length === 1 ? "course" : "courses"}
                </p>
                {category && (
                  <Pill label={categoryOf(category).label} onRemove={() => set("category", null)} />
                )}
                {age && <Pill label={ageLabel(age)} onRemove={() => set("age", null)} />}
                {freeOnly && <Pill label="Free only" onRemove={() => set("free", null)} />}
                {term && (
                  <Pill
                    label={`“${q.trim()}”`}
                    onRemove={() => {
                      setQ("");
                      set("q", null);
                    }}
                  />
                )}
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-lib-orange-ink ml-1 text-xs font-bold underline-offset-4 hover:underline md:text-sm"
                >
                  Clear all
                </button>
              </div>

              {filtered.length ? (
                <motion.ul layout className={`mt-6 md:mt-8 ${GRID}`}>
                  <AnimatePresence mode="popLayout">
                    {filtered.map((t, i) => (
                      <motion.li
                        key={t.id}
                        layout
                        initial={ok ? { opacity: 0, y: 16 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.25, delay: Math.min(i, 10) * 0.03 }}
                      >
                        <CourseCard title={t} />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </motion.ul>
              ) : (
                <Empty
                  title="No courses match yet."
                  text="Try another skill or age, or clear the filters."
                  onReset={clearAll}
                  cta="Clear filters"
                />
              )}

              {lessonHits.length > 0 && <LessonHits hits={lessonHits} />}
            </>
          ) : all.length ? (
            <div className="space-y-12 md:space-y-16">
              {featured && <FeaturedCourse title={featured} />}
              {all.length >= SHELF_MIN ? (
                <Shelves all={sortList(all)} onSeeAll={(id) => set("category", id)} />
              ) : (
                <section>
                  <SectionHead title="All courses" count={all.length} />
                  <ul className={`mt-5 md:mt-6 ${GRID}`}>
                    {sortList(all).map((t) => (
                      <li key={t.id}>
                        <CourseCard title={t} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          ) : (
            <Empty
              title="New courses are on their way."
              text="The library is being filled. Check back soon."
            />
          )}
        </div>
      </section>
    </main>
  );
}

const GRID =
  "grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:gap-x-6 md:gap-y-9 lg:grid-cols-4 xl:grid-cols-5";

/* ─── The featured course: a big book with its story beside it ────────── */

function FeaturedCourse({ title }: { title: GameTitleCard }) {
  const cat = categoryOf(title.category);
  const href = `${ROUTES.LIBRARY_TITLE}/${title.id}`;
  return (
    <section
      aria-label="Featured course"
      className="bg-lib-sky relative overflow-hidden rounded-[28px] px-5 py-6 sm:px-8 md:rounded-[36px] md:px-12 md:py-10"
    >
      {/* two soft rings, for a little depth behind the book */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full border-[28px] border-white/35"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-white/25"
      />
      <div className="relative grid items-center gap-6 sm:grid-cols-[minmax(0,180px)_1fr] md:grid-cols-[240px_1fr] md:gap-12">
        <Link href={href} className="group mx-auto block w-40 sm:w-full" tabIndex={-1} aria-hidden>
          <BookCover title={title} />
        </Link>
        <div className="min-w-0 text-center sm:text-left">
          <p className="text-lib-ink/70 text-[11px] font-bold tracking-[0.16em] uppercase">
            Featured course · {cat.label}
          </p>
          <h2 className="font-heading mt-2 text-[clamp(1.6rem,3.4vw,2.6rem)] leading-[1.08] font-semibold">
            {title.name}
          </h2>
          {title.description && (
            <p className="text-lib-ink/70 mx-auto mt-2 line-clamp-3 max-w-xl text-[15px] sm:mx-0 md:text-base">
              {title.description}
            </p>
          )}
          <div className="mt-4 flex flex-wrap justify-center gap-1.5 sm:justify-start">
            <Fact>{title.lessonCount} lessons</Fact>
            <Fact>{ageLabel(title.ageRange)}</Fact>
            {title.freeLessons > 0 && (
              <Fact tone="free">
                {title.paidLessons === 0 ? "All free" : "Introductory lessons free"}
              </Fact>
            )}
          </div>
          <Link
            href={href}
            className="bg-lib-violet font-heading hover:bg-lib-violet-deep focus-visible:outline-lib-violet text-lib-ink mt-5 inline-flex h-12 items-center gap-2 rounded-full px-6 text-base font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2"
          >
            Open the course
            <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ─── Shelves: one row per skill (once the library is big enough) ─────── */

function Shelves({
  all,
  onSeeAll,
}: {
  all: GameTitleCard[];
  onSeeAll: (category: string) => void;
}) {
  return (
    <div className="space-y-12 md:space-y-14">
      {CATEGORIES.map((c) => {
        const games = all.filter((t) => t.category === c.id);
        if (!games.length) return null;
        return (
          <Shelf
            key={c.id}
            title={c.label}
            icon={c.icon}
            tint={c.tint}
            games={games}
            onSeeAll={() => onSeeAll(c.id)}
          />
        );
      })}
    </div>
  );
}

function Shelf({
  title,
  games,
  icon,
  tint,
  onSeeAll,
}: {
  title: string;
  games: GameTitleCard[];
  icon?: string;
  tint?: string;
  onSeeAll?: () => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) =>
    row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section>
      <SectionHead
        title={title}
        icon={icon}
        tint={tint}
        count={games.length}
        action={
          <div className="flex items-center gap-2">
            {onSeeAll && games.length > 1 && (
              <button
                type="button"
                onClick={onSeeAll}
                className="text-lib-orange-ink mr-1 text-sm font-bold whitespace-nowrap underline-offset-4 hover:underline"
              >
                See all
              </button>
            )}
            {games.length > 4 && (
              <>
                <RowArrow dir={-1} onClick={() => scroll(-1)} />
                <RowArrow dir={1} onClick={() => scroll(1)} />
              </>
            )}
          </div>
        }
      />
      <div
        ref={row}
        className="-mx-4 mt-4 flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto px-4 pt-2 pb-3 sm:-mx-6 sm:px-6 md:mt-5 md:gap-6"
      >
        {games.map((t) => (
          <div key={t.id} className="w-[clamp(140px,17vw,196px)] shrink-0 snap-start">
            <CourseCard title={t} />
          </div>
        ))}
      </div>
    </section>
  );
}

function SectionHead({
  title,
  icon,
  tint = "var(--color-lib-lilac)",
  count,
  action,
}: {
  title: string;
  icon?: string;
  tint?: string;
  count?: number;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 className="font-heading flex items-center gap-2.5 text-xl font-semibold md:text-2xl">
        {icon && (
          <span
            className="grid h-9 w-9 place-items-center rounded-xl md:h-10 md:w-10"
            style={{ background: tint }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/landing/icons/${icon}.png`} alt="" className="h-5 w-5 md:h-6 md:w-6" />
          </span>
        )}
        {title}
        {count != null && (
          <span className="text-lib-ink/65 text-sm font-semibold md:text-base">{count}</span>
        )}
      </h2>
      {action}
    </div>
  );
}

function RowArrow({ dir, onClick }: { dir: number; onClick: () => void }) {
  const Icon = dir < 0 ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir < 0 ? "Scroll left" : "Scroll right"}
      className="border-lib-ink/12 text-lib-ink hover:bg-lib-cream hidden h-9 w-9 place-items-center rounded-full border bg-white transition-colors sm:grid"
    >
      <Icon aria-hidden className="h-4 w-4" />
    </button>
  );
}

/* ─── One course, as a book ─────────────────────────────────────────── */

function CourseCard({ title }: { title: GameTitleCard }) {
  const cat = categoryOf(title.category);
  return (
    <Link
      href={`${ROUTES.LIBRARY_TITLE}/${title.id}`}
      className="group focus-visible:outline-lib-violet block rounded-2xl focus-visible:outline-3 focus-visible:outline-offset-4"
      aria-label={`${title.name}, ${title.lessonCount} lessons, ${ageLabel(title.ageRange)}`}
    >
      <BookCover title={title} />
      <div className="mt-3 px-0.5">
        <p className="font-heading group-hover:text-lib-orange-ink line-clamp-2 text-[15px] leading-snug font-semibold transition-colors md:text-base">
          {title.name}
        </p>
        <CoursePills title={title} cat={cat} />
      </div>
    </Link>
  );
}

/** Each age band has its own light tint, so the age pill never matches the skill pill. */
const AGE_TINT: Record<string, string> = {
  AGE_2_4: "var(--color-lib-lilac)",
  AGE_5_7: "var(--color-lib-sky)",
  AGE_8_10: "var(--color-lib-neon-soft)",
};

/** Under a book: the skill on its deep colour with its little icon, then the age on a light tint. */
function CoursePills({ title, cat }: { title: GameTitleCard; cat: ReturnType<typeof categoryOf> }) {
  const pill =
    "text-lib-ink inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[11px] leading-none font-bold whitespace-nowrap md:text-xs";
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      <span className={pill} style={{ background: cat.deep }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/landing/icons/${cat.icon}.png`} alt="" className="-ml-1 h-4 w-4" />
        {cat.label}
      </span>
      <span
        className={`${pill} ring-lib-ink/10 ring-1 ring-inset`}
        style={{ background: AGE_TINT[title.ageRange] ?? "#ffffff" }}
      >
        {ageLabel(title.ageRange)}
      </span>
    </div>
  );
}

/**
 * The cover as a closed hardback, drawn in layers (TinyTap shows its courses as books):
 * - a shadow on the "table" under it;
 * - the back board in the skill's deep colour, peeking out at the right and bottom;
 * - the page block, with fine page edges along the right and the bottom;
 * - the front board: the game's own picture (or the skill's icon on its tint), a spine
 *   with a hinge groove on the left, a soft gloss, and a thin inner edge;
 * - a ribbon bookmark in neon when the course has free lessons.
 * On hover the book lifts and turns a little on its spine, and a shine runs across it.
 */
function BookCover({ title }: { title: GameTitleCard }) {
  const cat = categoryOf(title.category);
  const [imgOk, setImgOk] = useState(true);
  const showImg =
    !!title.thumbnailUrl && imgOk && /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(title.thumbnailUrl);
  const freeLabel =
    title.freeLessons > 0
      ? title.paidLessons === 0
        ? "All lessons free"
        : "Introductory lessons free"
      : null;
  return (
    <div className="relative pr-[11px] pb-[15px] [perspective:1100px]">
      {/* the shadow on the table: it spreads and softens as the book lifts */}
      <span
        aria-hidden
        className="absolute right-[4%] bottom-0 left-[8%] h-4 rounded-[50%] bg-[rgb(27_37_71/0.34)] blur-[9px] transition-all duration-500 group-hover:right-0 group-hover:left-[12%] group-hover:opacity-60"
      />
      <div className="relative origin-left transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:[transform:translateY(-6px)_rotateY(-12deg)]">
        {/* back board */}
        <span
          aria-hidden
          className="absolute top-[5px] right-[-11px] bottom-[-13px] left-[3px] rounded-[6px_14px_14px_6px] shadow-[inset_0_0_0_1px_rgb(27_37_71/0.1),inset_-2px_-2px_0_rgb(27_37_71/0.08)]"
          style={{ background: cat.deep }}
        />
        {/* page block: page edges down the right side, then along the bottom */}
        <span
          aria-hidden
          className="absolute top-[7px] right-[-7px] bottom-[-8px] left-[6px] rounded-[4px_11px_11px_4px] bg-[repeating-linear-gradient(90deg,#ffffff_0_1.5px,#e3dfee_1.5px_2.5px)] shadow-[inset_0_0_0_1px_rgb(27_37_71/0.08)]"
        />
        <span
          aria-hidden
          className="absolute right-[-7px] bottom-[-8px] left-[6px] h-[10px] rounded-[0_0_11px_4px] bg-[repeating-linear-gradient(180deg,#ffffff_0_1.5px,#e3dfee_1.5px_2.5px)] shadow-[inset_0_-1px_0_rgb(27_37_71/0.1)]"
        />
        {/* front board */}
        <div
          className="relative aspect-[4/5] overflow-hidden rounded-[6px_14px_14px_6px] shadow-[0_14px_26px_-16px_rgb(27_37_71/0.6)]"
          style={{ background: cat.tint }}
        >
          {showImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={title.thumbnailUrl ?? ""}
              alt=""
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              onError={() => setImgOk(false)}
            />
          ) : (
            <span className="grid h-full w-full place-items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/landing/icons/${cat.icon}.png`}
                alt=""
                className="h-[42%] w-[42%] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
              />
            </span>
          )}
          {/* spine: shade, then the hinge groove with its highlight */}
          <span
            aria-hidden
            className="absolute inset-y-0 left-0 w-[8%] bg-gradient-to-r from-black/35 via-black/15 to-black/5"
          />
          <span
            aria-hidden
            className="absolute inset-y-0 left-[8%] w-[4px] bg-gradient-to-r from-black/25 via-white/55 to-transparent"
          />
          {/* gloss, and the shine that runs across on hover */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(118deg,rgb(255_255_255/0.3)_0%,rgb(255_255_255/0)_34%,rgb(255_255_255/0)_72%,rgb(255_255_255/0.12)_100%)]"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 -left-2/3 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 transition-[left,opacity] duration-700 ease-out group-hover:left-[130%] group-hover:opacity-100"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgb(27_37_71/0.12),inset_0_1px_0_rgb(255_255_255/0.5)]"
          />
          <span className="text-lib-ink absolute right-2 bottom-2 rounded-full bg-white/95 px-2 py-0.5 text-[10.5px] font-bold shadow-sm md:text-[11px]">
            {title.lessonCount} {title.lessonCount === 1 ? "lesson" : "lessons"}
          </span>
        </div>
        {/* ribbon bookmark: tucked over the top edge, a notch at its tail */}
        {freeLabel && (
          <span
            className="absolute -top-[6px] right-[13%] z-10 [filter:drop-shadow(0_3px_3px_rgb(27_37_71/0.3))]"
            aria-label={freeLabel}
          >
            <span className="bg-lib-neon text-lib-ink relative flex h-[50px] w-[42px] justify-center pt-[13px] text-[10.5px] leading-none font-extrabold [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]">
              <span aria-hidden className="absolute inset-x-0 top-0 h-[6px] bg-black/15" />
              {/* the ribbon is too small for the words: it says Free, its label says the rest */}
              Free
            </span>
          </span>
        )}
      </div>
    </div>
  );
}

/* ─── Lessons that match a search ──────────────────────────────────────── */

function LessonHits({ hits }: { hits: SearchLessonHit[] }) {
  return (
    <div className="mt-14">
      <SectionHead title="Lessons" count={hits.length} />
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {hits.map((l) => {
          const cat = categoryOf(l.parentTitle.category);
          return (
            <li key={l.id}>
              <Link
                href={`${ROUTES.LIBRARY_LESSON}/${l.id}`}
                className="border-lib-ink/10 flex items-center gap-4 rounded-2xl border bg-white p-3 transition-shadow hover:shadow-[0_10px_24px_-16px_rgba(27,37,71,0.4)]"
              >
                <span
                  className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl"
                  style={{ background: cat.tint }}
                >
                  {l.fileId ? <GameArt id={l.fileId} /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-heading block truncate text-base font-semibold">
                    {l.name}
                  </span>
                  <span className="text-lib-ink/70 block truncate text-sm font-medium">
                    {l.parentTitle.name}
                  </span>
                </span>
                <Fact tone={l.tier === "FREE" ? "free" : "premium"}>
                  {l.tier === "FREE" ? "Free" : "Premium"}
                </Fact>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ─── Small pieces ─────────────────────────────────────────────────────── */

function Fact({ children, tone }: { children: React.ReactNode; tone?: "free" | "premium" }) {
  const bg =
    tone === "free" ? "bg-lib-neon" : tone === "premium" ? "bg-lib-sky-deep" : "bg-white/80";
  return (
    <span className={`text-lib-ink rounded-full px-3 py-1 text-xs font-bold ${bg}`}>
      {children}
    </span>
  );
}

/** A skill as a round picture bubble, TinyTap-style; the one you are on gets an ink ring. */
function SkillBubble({
  active,
  onClick,
  label,
  icon,
  count,
  tint,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon?: string;
  count: number;
  tint: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="group flex w-[86px] shrink-0 flex-col items-center gap-2 rounded-2xl p-1 text-center md:w-[132px]"
    >
      <span
        className={`grid h-16 w-16 place-items-center rounded-full transition-transform duration-200 group-hover:-translate-y-0.5 md:h-[88px] md:w-[88px] ${
          active ? "ring-lib-ink ring-[3px] ring-offset-[3px] ring-offset-white" : ""
        }`}
        style={{ background: tint }}
      >
        {icon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/landing/icons/${icon}.png`} alt="" className="h-8 w-8 md:h-11 md:w-11" />
        ) : (
          <LayoutGrid aria-hidden className="h-7 w-7 md:h-9 md:w-9" />
        )}
      </span>
      <span className="text-[13px] leading-tight font-bold md:text-sm">{label}</span>
      <span className="text-lib-ink/65 -mt-1.5 text-[11px] font-semibold md:text-xs">
        {count} {count === 1 ? "course" : "courses"}
      </span>
    </button>
  );
}

function AgePills({ age, onAge }: { age: string; onAge: (id: string) => void }) {
  return (
    <div className="flex [scrollbar-width:none] items-center gap-1.5 overflow-x-auto">
      <span className="text-lib-ink/70 mr-1 shrink-0 text-xs font-bold">Age</span>
      {[{ id: "", label: "Any age" }, ...AGES].map((a) => (
        <button
          key={a.id || "all"}
          type="button"
          aria-pressed={age === a.id}
          onClick={() => onAge(a.id)}
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors md:text-[13px] ${
            age === a.id
              ? "bg-lib-ink text-white"
              : "bg-lib-cream text-lib-ink/75 hover:bg-lib-lilac hover:text-lib-ink"
          }`}
        >
          {a.label}
        </button>
      ))}
    </div>
  );
}

/** Game posters for the fan of books in the top band (pictures keep their own colours). */
const HERO_BOOKS = [
  { src: "/landing/posters/rhyme-rocket.jpg", turn: -11, x: "-58%", lift: "6%" },
  { src: "/landing/posters/number-train.jpg", turn: 10, x: "58%", lift: "6%" },
  { src: "/landing/posters/brick-lab.jpg", turn: -2, x: "0%", lift: "14%" },
];

/** Yaya and Mini on one side of a fan of three game books, Mushi on the other. */
function HeroScene() {
  return (
    <div
      aria-hidden
      className="relative mx-auto h-[230px] w-full max-w-[420px] md:h-[400px] md:max-w-none"
    >
      {HERO_BOOKS.map((b) => (
        <div
          key={b.src}
          className="absolute left-1/2 w-[33%] max-w-[210px]"
          style={{
            bottom: b.lift,
            transform: `translateX(-50%) translateX(${b.x}) rotate(${b.turn}deg)`,
          }}
        >
          <div className="relative pr-1.5 pb-1.5">
            <span className="border-lib-ink/10 absolute top-1.5 right-0 bottom-0 left-1.5 rounded-[14px] border bg-white" />
            <span className="border-lib-ink/10 absolute top-[3px] right-[3px] bottom-[3px] left-[3px] rounded-[14px] border bg-white" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={b.src}
              alt=""
              className="border-lib-ink/10 relative aspect-[4/5] w-full rounded-[14px] rounded-l-[8px] border object-cover shadow-[0_18px_30px_-16px_rgba(27,37,71,0.55)]"
            />
          </div>
        </div>
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/landing/characters/yaya.png"
        alt=""
        className="absolute bottom-0 left-[-4%] z-10 h-[76%] w-auto"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/landing/characters/mini.png"
        alt=""
        className="absolute bottom-0 left-[16%] z-10 h-[60%] w-auto"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/landing/characters/mushi.png"
        alt=""
        className="absolute right-[-3%] bottom-0 z-10 h-[76%] w-auto md:right-[-4%]"
      />
    </div>
  );
}

function SortControl({ sort, onSort }: { sort: SortKey; onSort: (s: SortKey) => void }) {
  return (
    <div
      className="bg-lib-cream flex self-start rounded-full p-1 md:self-auto"
      role="group"
      aria-label="Sort"
    >
      {SORTS.map((s) => (
        <button
          key={s.id}
          type="button"
          aria-pressed={sort === s.id}
          onClick={() => onSort(s.id)}
          className={`rounded-full px-3 py-1 text-xs font-bold transition-colors md:text-[13px] ${
            sort === s.id
              ? "text-lib-ink bg-white shadow-[0_1px_3px_rgba(27,37,71,0.15)]"
              : "text-lib-ink/70 hover:text-lib-ink"
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}

/** "Free only" as a switch: in the filter row from md, in the Filters panel on phones. */
function FreeSwitch({
  on,
  onToggle,
  className = "",
}: {
  on: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      className={`${className} flex h-9 shrink-0 items-center gap-2 rounded-full px-1 text-[13px] font-bold`}
    >
      <span
        className={`relative h-6 w-10 rounded-full transition-colors ${on ? "bg-lib-neon" : "bg-lib-ink/12"}`}
      >
        <motion.span
          className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgba(27,37,71,0.35)]"
          animate={{ left: on ? 18 : 2 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </span>
      Free only
    </button>
  );
}

function Pill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="bg-lib-lilac text-lib-ink hover:bg-lib-lilac-deep flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-colors md:text-sm"
      aria-label={`Remove ${label}`}
    >
      {label} <X aria-hidden className="h-3.5 w-3.5" />
    </button>
  );
}

function Empty({
  title,
  text,
  onReset,
  cta,
}: {
  title: string;
  text: string;
  onReset?: () => void;
  cta?: string;
}) {
  return (
    <div className="mx-auto mt-10 flex max-w-md flex-col items-center text-center">
      {/* Mini, thinking where it could be. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/landing/empty-search.webp"
        alt=""
        width={400}
        height={400}
        loading="lazy"
        className="h-40 w-40 object-contain md:h-52 md:w-52"
      />
      <h3 className="font-heading mt-3 text-2xl font-semibold">{title}</h3>
      <p className="text-lib-ink/65 mt-1.5 text-base">{text}</p>
      {onReset && cta && (
        <button
          type="button"
          onClick={onReset}
          className="bg-lib-violet font-heading hover:bg-lib-violet-deep text-lib-ink mt-5 inline-flex h-11 items-center rounded-full px-5 font-semibold"
        >
          {cta}
        </button>
      )}
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className={GRID} aria-label="Loading courses">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i}>
          <div className="bg-lib-cream aspect-[4/5] animate-pulse rounded-[18px]" />
          <div className="bg-lib-cream mt-3 h-4 w-3/4 animate-pulse rounded" />
        </div>
      ))}
    </div>
  );
}
