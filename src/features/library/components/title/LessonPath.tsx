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
import { LessonThumb } from "../LessonThumb";
import { libButton, libChip, libPlanChip } from "../../theme";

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
 * Every lesson as a stop on one winding path (the Lesson Map). It snakes three
 * stops a row on every screen; phones get smaller stops so the map stays short.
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
  const disc = wide ? 104 : width < 320 ? 56 : 64;
  // three stops share a phone's width; the name wraps under its disc
  const stopWidth = wide ? 170 : Math.floor(width / 3) - 4;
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
          <h2 className="font-heading text-lib-ink text-2xl font-semibold sm:text-3xl">Lessons</h2>
          <p className="text-lib-ink/70 mt-1 text-sm">
            {lessons.length} stop{lessons.length === 1 ? "" : "s"} on one path · play them in order
          </p>
        </div>
        <div className="text-lib-ink/70 flex gap-4 text-xs font-bold">
          <span className="flex items-center gap-1.5">
            <i className="border-lib-ink bg-lib-neon h-3.5 w-3.5 rounded-full border-2" /> Free
          </span>
          <span className="flex items-center gap-1.5">
            <i className="border-lib-ink bg-lib-orange h-3.5 w-3.5 rounded-full border-2" /> Premium
          </span>
        </div>
      </div>

      <div ref={wrapRef} className="relative" style={{ height: width ? height : 320 }}>
        {/* the map's ground: white, with a faint dot grid */}
        <div className="border-lib-ink absolute inset-0 rounded-[28px] border-2 bg-[radial-gradient(rgba(27,37,71,0.1)_1.5px,transparent_1.5px),linear-gradient(135deg,var(--color-lib-lilac),var(--color-lib-sky))] [background-size:22px_22px,100%_100%] shadow-[0_5px_0_#1b2547]" />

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
                className="stroke-lib-violet/45"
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
                          "border-lib-ink bg-lib-ink/5 absolute inset-0 overflow-hidden rounded-full shadow-[0_5px_0_#1b2547] transition",
                          wide ? "border-4" : "border-[3px]",
                          isStart && (wide ? "ring-lib-neon ring-8" : "ring-lib-neon ring-4"),
                          active && "-translate-y-1 shadow-[0_8px_0_#1b2547]",
                          active && !isStart && "ring-lib-violet ring-4"
                        )}
                      >
                        {/* picture → the PlayLab game's own icon → its glyph */}
                        <LessonThumb
                          thumbnailUrl={lesson.thumbnailUrl}
                          fileId={lesson.fileId}
                          className={cn("h-full w-full", locked && "grayscale-[0.5]")}
                          fallbackClassName={wide ? "text-3xl" : "text-xl"}
                        />
                        {(locked || startingId === lesson.id) && (
                          <span className="absolute inset-0 grid place-items-center bg-white/25">
                            <span
                              className={cn(
                                "bg-lib-ink/80 grid place-items-center rounded-full text-white",
                                wide ? "h-10 w-10" : "h-7 w-7"
                              )}
                            >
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
                          "border-lib-ink text-lib-ink absolute -top-1 -right-1 grid place-items-center rounded-full border-2 font-extrabold",
                          wide ? "h-8 w-8 text-xs" : "h-6 w-6 text-[10px]",
                          isStart ? "bg-lib-neon" : "bg-white"
                        )}
                      >
                        {i + 1}
                      </span>
                    </button>
                    <p
                      className={cn(
                        "text-lib-ink leading-tight font-bold",
                        wide ? "mt-2.5 text-[15px]" : "mt-1.5 text-[12px]"
                      )}
                    >
                      {lesson.name}
                    </p>
                    <p className={cn("flex items-center justify-center", wide ? "mt-1" : "mt-0.5")}>
                      {lesson.tier === "PREMIUM" ? (
                        <span className={cn(libChip, libPlanChip.PREMIUM, "py-px text-[10px]")}>
                          <Lock className="h-2.5 w-2.5" aria-hidden /> Premium
                        </span>
                      ) : (
                        <span className={cn(libChip, libPlanChip.FREE, "py-px text-[10px]")}>
                          Free{isStart && wide ? " · start here" : ""}
                        </span>
                      )}
                    </p>
                  </li>
                );
              })}
            </ol>

            {start && startIndex >= 0 && (
              // desktop: to the right of lesson 1; iPad and phone (three across, narrow): above it
              <StartBubble
                style={
                  !wide
                    ? {
                        left: Math.min(Math.max(6, start.x - 30), width - 186),
                        top: start.y - disc / 2 - 58,
                      }
                    : width >= 900
                      ? { left: start.x + disc / 2 + 18, top: start.y - disc / 2 - 30 }
                      : { left: start.x - 34, top: start.y - disc / 2 - 70 }
                }
                pointer={width < 900 ? "down" : "left"}
                pointerLeft={
                  !wide ? start.x - Math.min(Math.max(6, start.x - 30), width - 186) - 8 : undefined
                }
                compact={!wide}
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

  const cols = 3;
  const xs = [width / 6, width / 2, (width * 5) / 6];
  // the top leaves room for the "Start here" bubble over lesson 1
  const top = wide ? 150 : 104;
  const rowH = wide ? 236 : 142;
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const col = row % 2 === 0 ? i % cols : cols - 1 - (i % cols);
    points.push({ x: xs[col]!, y: top + row * rowH });
  }
  const rows = Math.ceil(count / cols);
  const height = top + (rows - 1) * rowH + (wide ? 140 : 96);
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

function StartBubble({
  style,
  pointer,
  pointerLeft,
  compact,
  onPlay,
  busy,
}: {
  style: CSSProperties;
  pointer: "down" | "left";
  /** Where the down pointer sits (px from the bubble's left), when it is not the default. */
  pointerLeft?: number;
  /** Phones: a smaller bubble. */
  compact?: boolean;
  onPlay: () => void;
  busy: boolean;
}) {
  return (
    <div
      className={cn(
        "bg-lib-ink absolute z-[4] flex items-center rounded-2xl text-white shadow-[0_4px_0_rgba(27,37,71,0.35)]",
        compact ? "gap-2 py-1.5 pr-1.5 pl-3" : "gap-3 py-2 pr-2 pl-4"
      )}
      style={style}
    >
      <span
        className={cn(
          "bg-lib-ink absolute h-4 w-4 rotate-45 rounded-sm",
          pointer === "down" ? "-bottom-1.5 left-7" : "top-1/2 -left-1.5 -mt-2"
        )}
        style={pointer === "down" && pointerLeft !== undefined ? { left: pointerLeft } : undefined}
        aria-hidden
      />
      <span className="relative">
        <span
          className={cn(
            "text-lib-neon block font-extrabold tracking-widest uppercase",
            compact ? "text-[9px]" : "text-[10px]"
          )}
        >
          Free lesson
        </span>
        <span
          className={cn(
            "font-heading block font-semibold",
            compact ? "text-[13px]" : "text-[15px]"
          )}
        >
          Start here
        </span>
      </span>
      <button
        type="button"
        onClick={onPlay}
        disabled={busy}
        className="bg-lib-neon font-heading text-lib-ink relative inline-flex items-center gap-1.5 rounded-full border-2 border-white px-3.5 py-1 text-[13px] font-semibold transition hover:bg-white disabled:opacity-60"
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
      <LessonTierLine index={index} premium={premium} locked={locked} />
      <p className="font-heading text-lib-ink mt-1.5 text-lg leading-tight font-semibold">
        {lesson.name}
      </p>
      <p className={cn("text-lib-ink/80 mt-1.5 text-sm leading-relaxed", clamp && "line-clamp-4")}>
        {lesson.description?.trim() || "No description for this lesson yet."}
      </p>
    </>
  );
}

/** "LESSON 3" and its plan chip (with a lock when this account cannot play it). */
function LessonTierLine({
  index,
  premium,
  locked,
}: {
  index: number;
  premium: boolean;
  locked: boolean;
}) {
  return (
    <p className="flex items-center gap-2">
      <span className="text-lib-ink/75 text-[11px] font-extrabold tracking-[0.16em] uppercase">
        Lesson {index + 1}
      </span>
      <span
        className={cn(
          libChip,
          premium ? libPlanChip.PREMIUM : libPlanChip.FREE,
          "py-px text-[10px]"
        )}
      >
        {locked && <Lock className="h-2.5 w-2.5" aria-hidden />}
        {premium ? "Premium" : "Free"}
      </span>
    </p>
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
      // a locked lesson asks for Premium in the Premium colour
      className={libButton(
        "primary",
        "md",
        cn("w-full", locked && "bg-lib-orange text-lib-ink hover:bg-lib-orange/85", className)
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

/** A lesson's card fill: pale neon for a Free lesson, light blue for a Premium one (the plan colours). */
const tierFill = (lesson: GameTitleLesson) =>
  lesson.tier === "PREMIUM" ? "bg-lib-sky" : "bg-lib-neon-soft";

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
      className={cn(
        "border-lib-ink pointer-events-none absolute z-[6] rounded-2xl border-2 p-4 shadow-[0_5px_0_#1b2547]",
        tierFill(lesson)
      )}
      style={{ left: Math.max(8, left), top: Math.max(8, point.y - 70), width: cardW }}
    >
      <span
        className={cn(
          "border-lib-ink absolute top-[62px] h-3.5 w-3.5 rotate-45",
          tierFill(lesson),
          onRight ? "-left-[9px] border-b-2 border-l-2" : "-right-[9px] border-t-2 border-r-2"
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
      className={cn(
        "border-lib-ink absolute z-[8] rounded-3xl border-2 p-5 shadow-[0_6px_0_#1b2547]",
        tierFill(lesson)
      )}
      style={{ left, top, width: popW }}
    >
      <span
        className={cn(
          "border-lib-ink absolute -top-[9px] h-3.5 w-3.5 rotate-45 border-t-2 border-l-2",
          tierFill(lesson)
        )}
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
        className="bg-lib-ink/50 absolute inset-0"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={lesson.name}
        className={cn(
          "border-lib-ink text-lib-ink absolute inset-x-0 bottom-0 rounded-t-[28px] border-t-2 px-5 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))]",
          tierFill(lesson)
        )}
        onTouchStart={(e) => (dragFrom.current = e.touches[0]?.clientY ?? null)}
        onTouchEnd={(e) => {
          const from = dragFrom.current;
          const to = e.changedTouches[0]?.clientY;
          dragFrom.current = null;
          if (from != null && to != null && to - from > 60) onClose();
        }}
      >
        <span className="bg-lib-ink/20 mx-auto mb-4 block h-1.5 w-10 rounded-full" aria-hidden />
        <div className="flex items-center gap-3">
          <span className="border-lib-ink bg-lib-ink/5 h-14 w-[5.5rem] shrink-0 overflow-hidden rounded-xl border-2">
            <LessonThumb
              thumbnailUrl={lesson.thumbnailUrl}
              fileId={lesson.fileId}
              className="h-full w-full"
              fallbackClassName="text-2xl"
            />
          </span>
          <div className="min-w-0">
            <LessonTierLine index={index} premium={lesson.tier === "PREMIUM"} locked={locked} />
            <p className="font-heading text-lib-ink mt-0.5 truncate text-lg font-semibold">
              {lesson.name}
            </p>
          </div>
        </div>
        <p className="text-lib-ink/80 mt-3 text-[15px] leading-relaxed">
          {lesson.description?.trim() || "No description for this lesson yet."}
        </p>
        <PlayButton locked={locked} busy={busy} onPlay={onPlay} className="mt-4 h-12 text-base" />
        <div className="text-lib-ink/75 mt-4 flex justify-between text-sm font-bold">
          {index > 0 ? (
            <button
              type="button"
              onClick={() => onMove(index - 1)}
              className="hover:text-lib-orange-ink flex items-center gap-0.5"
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
              className="hover:text-lib-orange-ink flex items-center gap-0.5"
            >
              Lesson {index + 2} <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
