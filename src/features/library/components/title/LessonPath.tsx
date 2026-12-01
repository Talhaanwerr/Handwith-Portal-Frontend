"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { ChevronLeft, ChevronRight, Loader2, Lock, Play } from "lucide-react";
import type { GameTitleLesson } from "../../api";
import { useMediaQuery } from "../../use-media-query";
import { cn } from "@/lib/utils";
import { SafeImage } from "./SafeImage";

type Props = {
  /** Lessons in play order. */
  lessons: GameTitleLesson[];
  launch: (lesson: GameTitleLesson) => void;
  canPlay: (tier: GameTitleLesson["tier"]) => boolean;
  startingId: string | null;
};

type Point = { x: number; y: number };

/** A mouse or trackpad; touch screens have no hover. */
const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

/**
 * Every lesson as a stop on one winding path (the Lesson Map). Wide screens
 * snake three stops a row; phones wind down the screen two across.
 *
 * A lesson's short description: with a mouse, hovering a stop shows it in a
 * card and a click plays the lesson. Touch screens have no hover, so a tap
 * shows it first — in a popover under the stop on a tablet, in a sheet from
 * the bottom on a phone — with the Play button.
 */
export function LessonPath({ lessons, launch, canPlay, startingId }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const canHover = useMediaQuery(HOVER_QUERY);
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const wide = width >= 640;
  const disc = wide ? 104 : 84;
  const stopWidth = wide ? 170 : 140;
  const { points, height, pathD } = layoutPath(lessons.length, width, wide);

  // where a child should begin: the first lesson this account can play
  const startIndex = lessons.findIndex((l) => canPlay(l.tier));
  const start = startIndex >= 0 ? points[startIndex] : undefined;

  const closePeek = useCallback(() => setSelected(null), []);

  useEffect(() => {
    if (selected === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closePeek();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, closePeek]);

  // a tablet popover closes on any tap outside it
  useEffect(() => {
    if (selected === null || !wide) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-lesson-peek],[data-lesson-stop]")) return;
      closePeek();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [selected, wide, closePeek]);

  function press(index: number) {
    const lesson = lessons[index]!;
    if (canHover) launch(lesson);
    else setSelected(index === selected ? null : index);
  }

  const cardIndex = canHover ? hovered : null;

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-stone-900 sm:text-3xl">Lessons</h2>
          <p className="mt-1 text-sm text-stone-500">
            {lessons.length} stop{lessons.length === 1 ? "" : "s"} on one path · play them in order
          </p>
        </div>
        <div className="flex gap-4 text-xs font-medium text-stone-500">
          <span className="flex items-center gap-1.5">
            <i className="h-3 w-3 rounded-full bg-emerald-500" /> Free
          </span>
          <span className="flex items-center gap-1.5">
            <i className="h-3 w-3 rounded-full bg-amber-400" /> Premium
          </span>
        </div>
      </div>

      <div ref={wrapRef} className="relative" style={{ height: width ? height : 320 }}>
        {/* the map's ground */}
        <div className="absolute inset-0 overflow-hidden rounded-3xl border border-stone-200 bg-white">
          <span className="absolute -top-24 -left-20 h-72 w-72 rounded-full bg-emerald-50" />
          <span className="absolute top-1/4 -right-16 h-64 w-64 rounded-full bg-amber-50" />
          <span className="absolute bottom-10 left-1/4 h-56 w-56 rounded-full bg-indigo-50/70" />
          <span className="absolute right-10 -bottom-20 h-48 w-48 rounded-full bg-stone-100" />
        </div>

        {width > 0 && (
          <>
            <svg
              className="pointer-events-none absolute inset-0"
              width={width}
              height={height}
              aria-hidden
            >
              <path
                d={pathD}
                fill="none"
                className="stroke-stone-300"
                strokeWidth={wide ? 9 : 7}
                strokeLinecap="round"
                strokeDasharray={wide ? "1 19" : "1 15"}
              />
            </svg>

            <ol className="absolute inset-0">
              {lessons.map((lesson, i) => {
                const p = points[i]!;
                const locked = !canPlay(lesson.tier);
                const isStart = i === startIndex;
                const active = i === cardIndex || i === selected;
                return (
                  <li
                    key={lesson.id}
                    className="absolute z-[2] text-center"
                    style={{ left: p.x - stopWidth / 2, top: p.y - disc / 2, width: stopWidth }}
                  >
                    <button
                      type="button"
                      data-lesson-stop
                      onClick={() => press(i)}
                      onMouseEnter={() => setHovered(i)}
                      onMouseLeave={() => setHovered((h) => (h === i ? null : h))}
                      onFocus={() => setHovered(i)}
                      onBlur={() => setHovered((h) => (h === i ? null : h))}
                      aria-label={`Lesson ${i + 1}: ${lesson.name}${locked ? " (Premium)" : ""}`}
                      className="relative mx-auto block rounded-full focus-visible:outline-none"
                      style={{ width: disc, height: disc }}
                    >
                      <span
                        className={cn(
                          "absolute inset-0 overflow-hidden rounded-full border-[5px] border-white bg-stone-100 shadow-[0_12px_24px_-10px_rgba(41,37,36,0.45)] transition",
                          isStart && "border-emerald-400 ring-8 ring-emerald-200/60",
                          active && !isStart && "ring-4 ring-stone-900",
                          active && isStart && "ring-emerald-300"
                        )}
                      >
                        <SafeImage
                          src={lesson.thumbnailUrl}
                          className={cn("h-full w-full object-cover", locked && "grayscale-[0.5]")}
                          fallback={
                            <span className="grid h-full w-full place-items-center font-serif text-3xl text-stone-400">
                              {i + 1}
                            </span>
                          }
                        />
                        {(locked || startingId === lesson.id) && (
                          <span className="absolute inset-0 grid place-items-center bg-white/25">
                            <span className="grid h-10 w-10 place-items-center rounded-full bg-stone-900/75 text-white">
                              {startingId === lesson.id ? (
                                <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                              ) : (
                                <Lock className="h-4 w-4" aria-hidden />
                              )}
                            </span>
                          </span>
                        )}
                      </span>
                      <span
                        className={cn(
                          "absolute -top-1 -right-1 grid h-8 w-8 place-items-center rounded-full border-[3px] border-white text-xs font-bold",
                          isStart ? "bg-emerald-500 text-white" : "bg-white text-stone-500 shadow"
                        )}
                      >
                        {i + 1}
                      </span>
                    </button>
                    <p className="mt-2 text-sm leading-tight font-semibold text-stone-800">
                      {lesson.name}
                    </p>
                    <p className="mt-0.5 flex items-center justify-center gap-1 text-xs">
                      {lesson.tier === "PREMIUM" ? (
                        <span className="flex items-center gap-1 text-amber-700">
                          <Lock className="h-3 w-3" aria-hidden /> Premium
                        </span>
                      ) : (
                        <span className="font-semibold text-emerald-700">
                          Free{isStart ? " · start here" : ""}
                        </span>
                      )}
                    </p>
                  </li>
                );
              })}
            </ol>

            {start && startIndex >= 0 && (
              // desktop and phone: to the right of lesson 1; iPad (three across, narrow): above it
              <StartBubble
                style={
                  !wide
                    ? { left: start.x + disc / 2 + 12, top: start.y - 26 }
                    : width >= 900
                      ? { left: start.x + disc / 2 + 18, top: start.y - disc / 2 - 30 }
                      : { left: start.x - 34, top: start.y - disc / 2 - 70 }
                }
                pointer={wide && width < 900 ? "down" : "left"}
                onPlay={() => launch(lessons[startIndex]!)}
                busy={startingId === lessons[startIndex]!.id}
              />
            )}

            {cardIndex !== null && (
              <HoverCard
                lesson={lessons[cardIndex]!}
                index={cardIndex}
                point={points[cardIndex]!}
                disc={disc}
                width={width}
                locked={!canPlay(lessons[cardIndex]!.tier)}
              />
            )}

            {selected !== null && wide && (
              <Popover
                lesson={lessons[selected]!}
                index={selected}
                point={points[selected]!}
                disc={disc}
                width={width}
                locked={!canPlay(lessons[selected]!.tier)}
                busy={startingId === lessons[selected]!.id}
                onPlay={() => launch(lessons[selected]!)}
              />
            )}
          </>
        )}
      </div>

      {selected !== null && !wide && (
        <Sheet
          lessons={lessons}
          index={selected}
          locked={!canPlay(lessons[selected]!.tier)}
          busy={startingId === lessons[selected]!.id}
          onPlay={() => launch(lessons[selected]!)}
          onMove={setSelected}
          onClose={closePeek}
        />
      )}
    </section>
  );
}

/** Stop positions and the dotted path between them, for a container `width` wide. */
function layoutPath(count: number, width: number, wide: boolean) {
  const points: Point[] = [];
  if (width <= 0 || count === 0) return { points, height: 320, pathD: "" };

  if (wide) {
    const cols = 3;
    const xs = [width / 6, width / 2, (width * 5) / 6];
    const top = 150;
    const rowH = 236;
    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / cols);
      const col = row % 2 === 0 ? i % cols : cols - 1 - (i % cols);
      points.push({ x: xs[col]!, y: top + row * rowH });
    }
    const rows = Math.ceil(count / cols);
    const height = top + (rows - 1) * rowH + 140;
    let d = `M${points[0]!.x} ${points[0]!.y}`;
    for (let i = 1; i < count; i++) {
      const p = points[i - 1]!;
      const q = points[i]!;
      if (p.y === q.y) d += ` L${q.x} ${q.y}`;
      else {
        // turn at the end of a row, bulging out towards the edge
        const bulge = (p.x > width / 2 ? 1 : -1) * Math.min(130, width * 0.13);
        d += ` C${p.x + bulge} ${p.y}, ${q.x + bulge} ${q.y}, ${q.x} ${q.y}`;
      }
    }
    return { points, height, pathD: d };
  }

  const xs = [width * 0.28, width * 0.72];
  const top = 104;
  const step = 128;
  for (let i = 0; i < count; i++) points.push({ x: xs[i % 2]!, y: top + i * step });
  const height = top + (count - 1) * step + 118;
  let d = `M${points[0]!.x} ${points[0]!.y}`;
  for (let i = 1; i < count; i++) {
    const p = points[i - 1]!;
    const q = points[i]!;
    d += ` C${p.x} ${p.y + 66}, ${q.x} ${q.y - 66}, ${q.x} ${q.y}`;
  }
  return { points, height, pathD: d };
}

function StartBubble({
  style,
  pointer,
  onPlay,
  busy,
}: {
  style: CSSProperties;
  pointer: "down" | "left";
  onPlay: () => void;
  busy: boolean;
}) {
  return (
    <div
      className="absolute z-[4] flex items-center gap-3 rounded-2xl bg-stone-900 py-2 pr-2 pl-4 text-white shadow-xl"
      style={style}
    >
      <span
        className={cn(
          "absolute h-4 w-4 rotate-45 rounded-sm bg-stone-900",
          pointer === "down" ? "-bottom-1.5 left-7" : "top-1/2 -left-1.5 -mt-2"
        )}
        aria-hidden
      />
      <span className="relative">
        <span className="block text-[10px] font-semibold tracking-widest text-white/60 uppercase">
          Free lesson
        </span>
        <span className="block text-sm font-semibold">Start here</span>
      </span>
      <button
        type="button"
        onClick={onPlay}
        disabled={busy}
        className="relative inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-60"
      >
        {busy ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
        ) : (
          <Play className="h-3 w-3 fill-current" aria-hidden />
        )}
        Play
      </button>
    </div>
  );
}

function PeekText({
  lesson,
  index,
  locked,
  clamp,
}: {
  lesson: GameTitleLesson;
  index: number;
  locked: boolean;
  clamp?: boolean;
}) {
  const premium = lesson.tier === "PREMIUM";
  return (
    <>
      <p
        className={cn(
          "flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase",
          premium ? "text-amber-700" : "text-emerald-700"
        )}
      >
        {locked && <Lock className="h-3 w-3" aria-hidden />}
        Lesson {index + 1} · {premium ? "Premium" : "Free"}
      </p>
      <p className="mt-1 font-semibold text-stone-900">{lesson.name}</p>
      <p className={cn("mt-1.5 text-sm leading-relaxed text-stone-600", clamp && "line-clamp-4")}>
        {lesson.description?.trim() || "No description for this lesson yet."}
      </p>
    </>
  );
}

function PlayButton({
  locked,
  busy,
  onPlay,
  className,
}: {
  locked: boolean;
  busy: boolean;
  onPlay: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onPlay}
      disabled={busy}
      className={cn(
        "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60",
        className
      )}
    >
      {busy ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      ) : locked ? null : (
        <Play className="h-4 w-4 fill-current" aria-hidden />
      )}
      {locked ? "See Premium" : "Play"}
    </button>
  );
}

/** Mouse: the description beside the hovered stop. A click on the stop plays it. */
function HoverCard({
  lesson,
  index,
  point,
  disc,
  width,
  locked,
}: {
  lesson: GameTitleLesson;
  index: number;
  point: Point;
  disc: number;
  width: number;
  locked: boolean;
}) {
  const cardW = 260;
  const onRight = point.x + disc / 2 + 16 + cardW <= width - 8;
  const left = onRight ? point.x + disc / 2 + 16 : point.x - disc / 2 - 16 - cardW;
  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute z-[6] rounded-2xl border border-stone-200 bg-white p-4 shadow-xl"
      style={{ left: Math.max(8, left), top: Math.max(8, point.y - 70), width: cardW }}
    >
      <span
        className={cn(
          "absolute top-[62px] h-3.5 w-3.5 rotate-45 border-stone-200 bg-white",
          onRight ? "-left-[7px] border-b border-l" : "-right-[7px] border-t border-r"
        )}
        aria-hidden
      />
      <PeekText lesson={lesson} index={index} locked={locked} clamp />
    </div>
  );
}

/** Tablet: a tap shows the description in a popover under the stop. */
function Popover({
  lesson,
  index,
  point,
  disc,
  width,
  locked,
  busy,
  onPlay,
}: {
  lesson: GameTitleLesson;
  index: number;
  point: Point;
  disc: number;
  width: number;
  locked: boolean;
  busy: boolean;
  onPlay: () => void;
}) {
  const popW = 320;
  const left = Math.min(Math.max(8, point.x - popW / 2), width - popW - 8);
  const top = point.y + disc / 2 + 60;
  return (
    <div
      data-lesson-peek
      role="dialog"
      aria-label={lesson.name}
      className="absolute z-[8] rounded-2xl border border-stone-200 bg-white p-5 shadow-2xl"
      style={{ left, top, width: popW }}
    >
      <span
        className="absolute -top-[7px] h-3.5 w-3.5 rotate-45 border-t border-l border-stone-200 bg-white"
        style={{ left: point.x - left - 7 }}
        aria-hidden
      />
      <PeekText lesson={lesson} index={index} locked={locked} />
      <PlayButton locked={locked} busy={busy} onPlay={onPlay} className="mt-4" />
    </div>
  );
}

/** Phone: a tap opens a sheet from the bottom, with the button under the thumb. */
function Sheet({
  lessons,
  index,
  locked,
  busy,
  onPlay,
  onMove,
  onClose,
}: {
  lessons: GameTitleLesson[];
  index: number;
  locked: boolean;
  busy: boolean;
  onPlay: () => void;
  onMove: (index: number) => void;
  onClose: () => void;
}) {
  const lesson = lessons[index]!;
  const dragFrom = useRef<number | null>(null);
  return (
    <div className="fixed inset-0 z-50" data-lesson-peek>
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 bg-stone-900/40"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={lesson.name}
        className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-white px-5 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
        onTouchStart={(e) => (dragFrom.current = e.touches[0]?.clientY ?? null)}
        onTouchEnd={(e) => {
          const from = dragFrom.current;
          const to = e.changedTouches[0]?.clientY;
          dragFrom.current = null;
          if (from != null && to != null && to - from > 60) onClose();
        }}
      >
        <span className="mx-auto mb-4 block h-1.5 w-10 rounded-full bg-stone-300" aria-hidden />
        <div className="flex items-center gap-3">
          <span className="h-14 w-[5.5rem] shrink-0 overflow-hidden rounded-xl bg-stone-100">
            <SafeImage src={lesson.thumbnailUrl} className="h-full w-full object-cover" />
          </span>
          <div className="min-w-0">
            <p
              className={cn(
                "flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase",
                lesson.tier === "PREMIUM" ? "text-amber-700" : "text-emerald-700"
              )}
            >
              {locked && <Lock className="h-3 w-3" aria-hidden />}
              Lesson {index + 1} · {lesson.tier === "PREMIUM" ? "Premium" : "Free"}
            </p>
            <p className="truncate text-lg font-semibold text-stone-900">{lesson.name}</p>
          </div>
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-stone-600">
          {lesson.description?.trim() || "No description for this lesson yet."}
        </p>
        <PlayButton locked={locked} busy={busy} onPlay={onPlay} className="mt-4 py-3.5 text-base" />
        <div className="mt-3 flex justify-between text-sm font-semibold text-stone-500">
          {index > 0 ? (
            <button
              type="button"
              onClick={() => onMove(index - 1)}
              className="flex items-center gap-0.5"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden /> Lesson {index}
            </button>
          ) : (
            <span />
          )}
          {index < lessons.length - 1 && (
            <button
              type="button"
              onClick={() => onMove(index + 1)}
              className="flex items-center gap-0.5"
            >
              Lesson {index + 2} <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
