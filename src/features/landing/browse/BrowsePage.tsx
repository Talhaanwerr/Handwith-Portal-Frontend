"use client";

import "@/features/landing/landing.css";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ROUTES } from "@/constants";
import { libraryApi, type GameTitleCard, type SearchLessonHit } from "@/features/library/api";
import { landingFonts } from "@/features/landing/fonts";
import { C } from "@/features/landing/palette";
import { GameArt, useLenis } from "@/features/landing/parts";
import { SiteHeader } from "@/features/landing/SiteHeader";
import { useMotionOK } from "@/features/landing/motion";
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
 * THE GAMES PAGE — the library, browsable the landing page's way.
 *
 * Parents come with one of two questions: "what is there?" or "what fits my
 * child?". So the page opens as SHELVES (featured, then one row per skill)
 * and turns into a filtered GRID the moment they pick a skill, an age, free
 * only, or type a search. Filters live in the URL (?category=&age=&free=&q=)
 * so a filtered view can be shared or opened from the landing page. The whole
 * catalogue is fetched once, so filtering is instant.
 */
export function BrowsePage() {
  useLenis();
  return (
    <>
      <SiteHeader />
      {/* same canvas as every other library page: orange, ink text, white cards */}
      <div className={`lp ${landingFonts} min-h-screen !bg-[var(--color-lib-canvas)]`}>
        <BrowseBody />
      </div>
    </>
  );
}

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
  // a game with no lessons yet has nothing to open, so it stays off the shelves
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

  const filtered = useMemo(() => {
    let list = all.filter(
      (t) =>
        (!category || t.category === category) &&
        (!age || t.ageRange === age) &&
        (!freeOnly || t.freeLessons > 0) &&
        (!term ||
          t.name.toLowerCase().includes(term) ||
          (t.description ?? "").toLowerCase().includes(term) ||
          t.tags.some((g) => g.label.toLowerCase().includes(term)))
    );
    list = [...list].sort((a, b) =>
      sort === "az"
        ? a.name.localeCompare(b.name)
        : sort === "new"
          ? +new Date(b.createdAt) - +new Date(a.createdAt)
          : b.playCount - a.playCount || b.lessonCount - a.lessonCount
    );
    return list;
  }, [all, category, age, freeOnly, term, sort]);

  const filtering = !!(category || age || freeOnly || term);
  const lessonTotal = all.reduce((n, t) => n + t.lessonCount, 0);

  return (
    <main>
      {/* ── The top band: search and the filters ─────────────────────── */}
      <section className="relative px-5 pt-[clamp(120px,15vh,160px)] pb-6">
        <div className="mx-auto max-w-6xl">
          <motion.p
            initial={ok ? { opacity: 0, y: 10 } : false}
            animate={{ opacity: 1, y: 0 }}
            className="lp-eyebrow"
          >
            The library
            {all.length
              ? ` · ${all.length} ${all.length === 1 ? "game" : "games"} · ${lessonTotal} ${lessonTotal === 1 ? "lesson" : "lessons"}`
              : ""}
          </motion.p>
          <motion.h1
            initial={ok ? { opacity: 0, y: 24 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="lp-display mt-3 text-[clamp(2.8rem,7vw,6rem)]"
          >
            Find the{" "}
            <span className="bg-[linear-gradient(transparent_58%,#c6ff1a_58%,#c6ff1a_94%,transparent_94%)] [box-decoration-break:clone] px-1">
              right game.
            </span>
          </motion.h1>

          <div className="mt-7 flex flex-col gap-3 md:flex-row md:items-center">
            <label className="relative flex-1">
              <span className="sr-only">Search games and lessons</span>
              <span
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-xl"
              >
                🔍
              </span>
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onBlur={() => set("q", q.trim() || null)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") set("q", q.trim() || null);
                }}
                placeholder="Try “rhyme”, “counting” or “animals”"
                className="h-16 w-full rounded-full border-[3px] border-[var(--lp-ink)] bg-white pr-5 pl-14 text-lg font-semibold shadow-[0_6px_0_var(--lp-ink)] outline-none placeholder:text-[var(--lp-ink)]/45 focus:shadow-[0_3px_0_var(--lp-ink)]"
              />
            </label>
            <button
              type="button"
              role="switch"
              aria-checked={freeOnly}
              onClick={() => set("free", freeOnly ? null : "1")}
              className="flex h-16 shrink-0 items-center gap-3 rounded-full border-[3px] border-[var(--lp-ink)] bg-white px-5 font-extrabold shadow-[0_6px_0_var(--lp-ink)]"
            >
              <span
                className="relative h-7 w-12 rounded-full transition-colors"
                style={{ background: freeOnly ? C.neon : "#E4E6EE" }}
              >
                <motion.span
                  className="absolute top-1 h-5 w-5 rounded-full bg-[var(--lp-ink)]"
                  animate={{ left: freeOnly ? 26 : 4 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              </span>
              Free only
            </button>
          </div>

          {/* skills */}
          <div className="mt-6 flex [scrollbar-width:none] gap-3 overflow-x-auto pb-2">
            <Chip active={!category} onClick={() => set("category", null)} label="All skills" />
            {CATEGORIES.map((c) => (
              <Chip
                key={c.id}
                active={category === c.id}
                onClick={() => set("category", category === c.id ? null : c.id)}
                label={c.label}
                icon={c.icon}
                color={c.color}
                fg={c.fg}
              />
            ))}
          </div>
          {/* ages */}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-extrabold opacity-70">Age</span>
            {[{ id: "", label: "All" }, ...AGES].map((a) => (
              <button
                key={a.id || "all"}
                type="button"
                aria-pressed={age === a.id}
                onClick={() => set("age", a.id || null)}
                className="rounded-full px-4 py-1.5 text-sm font-extrabold transition-colors"
                style={
                  age === a.id ? { background: C.ink, color: C.white } : { background: C.white }
                }
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
        {/* slanted edge into the results */}
      </section>

      {/* ── Results ─────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-5 pt-6 pb-28">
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
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="lp-display mr-2 text-[clamp(1.5rem,2.4vw,2.1rem)]">
                  {filtered.length} {filtered.length === 1 ? "game" : "games"}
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
                  className="ml-1 text-sm font-extrabold underline underline-offset-4"
                >
                  Clear all
                </button>
              </div>
              <div
                className="flex rounded-full border-[3px] border-[var(--lp-ink)] bg-white p-1"
                role="group"
                aria-label="Sort"
              >
                {SORTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={sort === s.id}
                    onClick={() => set("sort", s.id === "popular" ? null : s.id)}
                    className="relative rounded-full px-4 py-1.5 text-sm font-extrabold"
                  >
                    {sort === s.id && (
                      <motion.span
                        layoutId="sort-pill"
                        className="absolute inset-0 rounded-full bg-[var(--color-lib-violet)]"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="relative" style={{ color: sort === s.id ? C.white : C.ink }}>
                      {s.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {filtered.length ? (
              <motion.ul
                layout
                className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
              >
                <AnimatePresence mode="popLayout">
                  {filtered.map((t, i) => (
                    <motion.li
                      key={t.id}
                      layout
                      initial={ok ? { opacity: 0, y: 30, scale: 0.94 } : false}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 24,
                        delay: Math.min(i, 10) * 0.03,
                      }}
                    >
                      <TitleCover title={t} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            ) : (
              <Empty
                title="No games match yet."
                text="Try another skill or age, or clear the filters."
                onReset={clearAll}
                cta="Clear filters"
              />
            )}

            {lessonHits.length > 0 && <LessonHits hits={lessonHits} />}
          </>
        ) : all.length ? (
          <Shelves all={all} onSeeAll={(id) => set("category", id)} />
        ) : (
          <Empty
            title="New games are on their way."
            text="The library is being filled. Check back soon."
          />
        )}
      </section>

      <footer className="bg-[var(--lp-ink)] px-5 py-10 text-sm font-extrabold text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-6">
          <Link href={ROUTES.LIBRARY}>← Back to home</Link>
          <p className="opacity-60">Learning games for every kind of mind.</p>
        </div>
      </footer>
    </main>
  );
}

/* ─── Shelves: featured, then one row per skill ────────────────────────── */

function Shelves({
  all,
  onSeeAll,
}: {
  all: GameTitleCard[];
  onSeeAll: (category: string) => void;
}) {
  const featured = all.filter((t) => t.isFeatured);
  const popular = [...all].sort((a, b) => b.playCount - a.playCount).slice(0, 10);
  return (
    <div className="space-y-14">
      <Shelf
        title={featured.length ? "Featured" : "Most played"}
        games={featured.length ? featured : popular}
      />
      {CATEGORIES.map((c) => {
        const games = all.filter((t) => t.category === c.id);
        if (!games.length) return null;
        return (
          <Shelf
            key={c.id}
            title={c.label}
            icon={c.icon}
            color={c.color}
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
  onSeeAll,
}: {
  title: string;
  games: GameTitleCard[];
  icon?: string;
  color?: string;
  onSeeAll?: () => void;
}) {
  const ok = useMotionOK();
  const row = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) =>
    row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <motion.section
      initial={ok ? { opacity: 0, y: 40 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ type: "spring", stiffness: 160, damping: 22 }}
    >
      <div className="flex items-end justify-between gap-4">
        <h2 className="lp-display flex items-center gap-3 text-[clamp(1.6rem,2.8vw,2.4rem)]">
          {icon && (
            <span
              className="grid h-11 w-11 place-items-center rounded-xl"
              style={{ background: C.white }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/landing/icons/${icon}.png`} alt="" className="h-8 w-8" />
            </span>
          )}
          <span className="bg-[linear-gradient(transparent_58%,#c6ff1a_58%,#c6ff1a_94%,transparent_94%)] [box-decoration-break:clone] px-1">
            {title}
          </span>
        </h2>
        <div className="flex items-center gap-2">
          {onSeeAll && games.length > 1 && (
            <button
              type="button"
              onClick={onSeeAll}
              className="mr-2 text-sm font-extrabold underline underline-offset-4"
            >
              See all {games.length}
            </button>
          )}
          {games.length > 4 && (
            <>
              <RowArrow dir={-1} onClick={() => scroll(-1)} />
              <RowArrow dir={1} onClick={() => scroll(1)} />
            </>
          )}
        </div>
      </div>
      <div
        ref={row}
        className="-mx-5 mt-5 flex snap-x snap-mandatory [scrollbar-width:none] gap-5 overflow-x-auto px-5 pt-3 pb-6"
      >
        {games.map((t) => (
          <div key={t.id} className="w-[clamp(150px,18vw,210px)] shrink-0 snap-start">
            <TitleCover title={t} />
          </div>
        ))}
      </div>
    </motion.section>
  );
}

function RowArrow({ dir, onClick }: { dir: number; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir < 0 ? "Scroll left" : "Scroll right"}
      className="hidden h-11 w-11 place-items-center rounded-full border-[3px] border-[var(--lp-ink)] bg-white text-lg font-black shadow-[0_4px_0_var(--lp-ink)] active:translate-y-1 active:shadow-none sm:grid"
    >
      {dir < 0 ? "←" : "→"}
    </button>
  );
}

/* ─── One game title, as a cover ───────────────────────────────────────── */

function TitleCover({ title }: { title: GameTitleCard }) {
  const cat = categoryOf(title.category);
  const [imgOk, setImgOk] = useState(true);
  const showImg =
    !!title.thumbnailUrl && imgOk && /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(title.thumbnailUrl);
  const free = title.freeLessons > 0 && title.paidLessons === 0;
  return (
    <Link
      href={`${ROUTES.LIBRARY_TITLE}/${title.id}`}
      className="group block"
      aria-label={`${title.name}, ${title.lessonCount} lessons`}
    >
      <div className="lp-cover-wrap">
        <div className="lp-cover" style={{ background: C.white }}>
          <div className="lp-cover-art grid place-items-center">
            {showImg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={title.thumbnailUrl ?? ""}
                alt=""
                className="h-full w-full object-cover"
                onError={() => setImgOk(false)}
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/landing/icons/${cat.icon}.png`}
                alt=""
                className="h-[46%] w-[46%] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
              />
            )}
          </div>
          <div className="lp-cover-band" style={{ background: cat.color, color: cat.fg }}>
            <span className="lp-display">{title.name}</span>
          </div>
          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
            <Badge>{title.lessonCount} lessons</Badge>
            {free ? (
              <Badge tone="free">Free</Badge>
            ) : title.freeLessons > 0 ? (
              <Badge tone="free">{title.freeLessons} free</Badge>
            ) : null}
          </div>
        </div>
      </div>
      <p className="mt-2.5 text-sm font-semibold opacity-70">{ageLabel(title.ageRange)}</p>
    </Link>
  );
}

function Badge({ children, tone }: { children: React.ReactNode; tone?: "free" }) {
  return (
    <span
      className="rounded-full px-2.5 py-1 text-[11px] font-extrabold"
      style={
        tone === "free"
          ? { background: C.neon, color: C.ink }
          : { background: C.white, color: C.ink }
      }
    >
      {children}
    </span>
  );
}

/* ─── Lessons that match a search ──────────────────────────────────────── */

function LessonHits({ hits }: { hits: SearchLessonHit[] }) {
  return (
    <div className="mt-14">
      <h2 className="lp-display text-[clamp(1.5rem,2.4vw,2.1rem)]">Lessons</h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {hits.map((l) => (
          <li key={l.id}>
            <Link
              href={`${ROUTES.LIBRARY_LESSON}/${l.id}`}
              className="flex items-center gap-4 rounded-2xl border-[3px] border-[var(--lp-ink)] bg-white p-3 shadow-[0_5px_0_var(--lp-ink)] transition-transform hover:-translate-y-1"
            >
              <span
                className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl"
                style={{ background: `${categoryOf(l.parentTitle.category).color}22` }}
              >
                {l.fileId ? <GameArt id={l.fileId} /> : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-lg font-extrabold">{l.name}</span>
                <span className="block truncate text-sm font-semibold opacity-70">
                  {l.parentTitle.name}
                </span>
              </span>
              <Badge tone={l.tier === "FREE" ? "free" : undefined}>
                {l.tier === "FREE" ? "Free" : "Premium"}
              </Badge>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ─── Small pieces ─────────────────────────────────────────────────────── */

function Chip({
  active,
  onClick,
  label,
  icon,
  color = C.ink,
  fg = C.white,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon?: string;
  color?: string;
  fg?: string;
}) {
  return (
    <motion.button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      whileTap={{ scale: 0.94 }}
      className="flex shrink-0 items-center gap-2.5 rounded-2xl border-[3px] border-[var(--lp-ink)] px-4 py-2.5 font-extrabold transition-colors"
      style={
        active
          ? { background: color, color: fg, boxShadow: `0 5px 0 ${C.ink}` }
          : { background: C.white, color: C.ink, boxShadow: `0 5px 0 ${C.ink}` }
      }
    >
      {icon && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/landing/icons/${icon}.png`} alt="" className="h-7 w-7" />
      )}
      {label}
    </motion.button>
  );
}

function Pill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="flex items-center gap-2 rounded-full bg-[var(--color-lib-violet)] px-3.5 py-1.5 text-sm font-extrabold text-white"
      aria-label={`Remove ${label}`}
    >
      {label} <span aria-hidden>×</span>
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
    <div className="mx-auto mt-14 flex max-w-md flex-col items-center text-center">
      <span
        className="lp-float grid h-24 w-24 place-items-center rounded-[1.6rem] bg-white text-5xl"
        aria-hidden
      >
        🔎
      </span>
      <h3 className="lp-display mt-6 text-3xl">{title}</h3>
      <p className="mt-2 text-lg font-semibold opacity-75">{text}</p>
      {onReset && cta && (
        <button type="button" onClick={onReset} className="lp-btn lp-btn--ink mt-6">
          {cta}
        </button>
      )}
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div
      className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5"
      aria-label="Loading games"
    >
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="aspect-[3/4] animate-pulse rounded-[1.4rem] bg-white/40" />
      ))}
    </div>
  );
}
