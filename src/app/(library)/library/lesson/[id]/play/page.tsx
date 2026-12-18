"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { ROUTES } from "@/constants";
import { libraryApi } from "@/features/library/api";
import { ensureLibraryAccessToken } from "@/features/library/ensure-access-token";
import { resolvePlayableFromLesson } from "@/features/library/playable";
import { orderedLessons } from "@/features/library/title-content";
import { useLessonLaunch } from "@/features/library/use-lesson-launch";
import {
  SHORT_SCREEN,
  SM_UP,
  playerBarHeight,
  useMediaQuery,
} from "@/features/library/use-media-query";
import { GameTitleView, useGameTitle } from "@/features/library/components/title/GameTitleView";
import { PlayerBar, type PlayerMode } from "@/features/library/components/player/PlayerBar";
import { LessonBoard } from "@/features/library/components/player/LessonBoard";
import { GamePlayer } from "@/features/super-admin/library/GamePlayer";
import { libButton } from "@/features/library/theme";
import { ensureEntryBehind, leaveFinishedGame } from "@/features/library/play-history";
import { cn } from "@/lib/utils";
import { LoadingBlocks } from "@/features/library/components/LoadingBlocks";

type Summary = {
  durationSecs: number;
  score: number | null;
  completionPct: number | null;
  /** Ended with the bar's ✕: the game is taken down (and goes quiet) behind the board. */
  closed: boolean;
};

/** The game's own "Back" comes back to this page with ?ended=1 — that shows the board. */
const ENDED = "ended";
/**
 * A play that has ended keeps ?done=1 in its address. Coming back to that
 * address (browser Forward, a reload) must not start the finished game again:
 * it goes to the game's page instead.
 */
const DONE = "done";

function LessonPlayContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const id = params.id;
  const sessionId = searchParams.get("sessionId");
  const childId = searchParams.get("childId");
  const endedByGame = searchParams.get(ENDED) === "1";
  // read once: ?done=1 added while this page is open is this play's own end
  const [arrivedDone] = useState(() => searchParams.get(DONE) === "1");

  const startedAt = useRef<number | null>(null);
  const completedSession = useRef<string | null>(null);
  const [mode, setMode] = useState<PlayerMode>("full");
  /** Bumped by Replay when the play is not tracked, to restart the game. */
  const [run, setRun] = useState(0);
  /** One play of the lesson: a new lesson, session (Replay / Next) or restart is a new play. */
  const playKey = `${id}:${sessionId ?? ""}:${run}`;
  const [ended, setEnded] = useState<(Summary & { playKey: string }) | null>(null);
  const summary = ended?.playKey === playKey ? ended : null;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["library-lesson", id],
    queryFn: () => libraryApi.getLesson(id),
    enabled: Boolean(id),
  });
  const lesson = data?.data?.lesson;
  const parentTitle = data?.data?.parentTitle;
  const playable = useMemo(() => (lesson ? resolvePlayableFromLesson(lesson) : null), [lesson]);

  // the game's lessons in order: for "Lesson 2 of 9" and the Next button
  const titleQuery = useGameTitle(parentTitle?.id);
  const lessons = useMemo(
    () => orderedLessons(titleQuery.data?.data?.lessons ?? []),
    [titleQuery.data]
  );
  const index = lessons.findIndex((l) => l.id === id);
  const next = index >= 0 ? lessons[index + 1] : undefined;

  const { launch, canPlay, startingId, childPicker } = useLessonLaunch();
  const short = useMediaQuery(SHORT_SCREEN);
  const smUp = useMediaQuery(SM_UP);
  const gameHref = parentTitle
    ? `${ROUTES.LIBRARY_TITLE}/${parentTitle.id}`
    : ROUTES.LIBRARY_BROWSE;

  // each play times itself from when it starts
  useEffect(() => {
    startedAt.current = Date.now();
  }, [playKey]);

  // this history entry is now a finished play (see DONE). A plain history
  // update (Next.js syncs it), not router.replace: that one waits for the
  // server, and a Back pressed meanwhile would get the address written onto
  // the page the parent went back to.
  const markDone = useCallback(() => {
    const qs = new URLSearchParams(window.location.search);
    qs.delete(ENDED);
    qs.set(DONE, "1");
    window.history.replaceState(null, "", `${pathname}?${qs.toString()}`);
  }, [pathname]);

  const finishPlay = useCallback(
    async (closed = false) => {
      if (!lesson) return;
      const start = startedAt.current ?? Date.now();
      const durationSecs = Math.max(1, Math.round((Date.now() - start) / 1000));
      const completionPct = Math.min(100, Math.round((durationSecs / 120) * 100));
      setEnded({ playKey, durationSecs, score: null, completionPct, closed });
      markDone();

      // only a library session is completed here (never a homework one), and only once
      if (sessionId && completedSession.current !== sessionId) {
        completedSession.current = sessionId;
        try {
          await ensureLibraryAccessToken();
          await libraryApi.completeSession(sessionId, { durationSecs, completionPct, score: null });
        } catch {
          // the board still shows; the play just is not saved
        }
      }
    },
    [lesson, sessionId, playKey, markDone]
  );

  // the game's own Back button lands here with ?ended=1
  const exitTo = useMemo(() => {
    const qs = new URLSearchParams(searchParams.toString());
    qs.set(ENDED, "1");
    return `${pathname}?${qs.toString()}`;
  }, [pathname, searchParams]);

  useEffect(() => {
    if (!endedByGame || !lesson || arrivedDone) return;
    if (!summary) void finishPlay();
    else markDone();
  }, [endedByGame, lesson, summary, finishPlay, markDone, arrivedDone]);

  // back on a finished play (Forward, a reload): go to the game's page instead
  // (stepping back to it when it is right behind, so no second copy is left)
  const bounced = useRef(false);
  useEffect(() => {
    if (!arrivedDone || isLoading || bounced.current) return;
    bounced.current = true; // once: a second router.back() would go one page too far
    leaveFinishedGame(router, gameHref);
  }, [arrivedDone, isLoading, gameHref, router]);

  // opened as the tab's first page here: put the game's page behind it, so
  // Back goes there instead of out of the site
  useEffect(() => {
    if (arrivedDone || !parentTitle) return;
    ensureEntryBehind(gameHref);
  }, [arrivedDone, parentTitle, gameHref]);

  // the board packs itself into two columns when the player is short or narrow
  const stageRef = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setCompact(el.clientHeight < 500 && el.clientWidth >= 520);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [lesson, playable]);

  function replay() {
    if (!lesson) return;
    if (childId) {
      void launch(lesson, { childId, replace: true });
      return;
    }
    // a new play in the same history entry: it is no longer a finished one
    const qs = new URLSearchParams(window.location.search);
    qs.delete(DONE);
    window.history.replaceState(
      null,
      "",
      qs.toString() ? `${pathname}?${qs.toString()}` : pathname
    );
    setRun((r) => r + 1);
  }

  if (isLoading || arrivedDone) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingBlocks />
      </div>
    );
  }

  if (isError || !lesson || !playable) {
    return (
      <div className="border-lib-lilac-deep bg-lib-lilac space-y-4 rounded-3xl border-2 border-dashed py-16 text-center">
        <meta name="robots" content="noindex" />
        <h1 className="font-heading text-lib-ink text-xl font-semibold">
          Could not load this lesson.
        </h1>
        <Link href={ROUTES.LIBRARY_BROWSE} className={libButton("secondary", "sm")}>
          Back to games
        </Link>
      </div>
    );
  }

  if (playable.kind === "unavailable") {
    return (
      <div className="mx-auto max-w-lg space-y-4 px-4 py-12 text-center">
        <h1 className="font-heading text-lib-ink text-2xl font-semibold">{lesson.name}</h1>
        <p className="text-lib-ink/70 text-sm">{playable.reason}</p>
        <Link href={`${ROUTES.LIBRARY_LESSON}/${id}`} className={libButton("secondary", "md")}>
          Back
        </Link>
      </div>
    );
  }

  const minimized = mode === "min";

  return (
    <>
      {/* minimized: the game page stays in view, dimmed, around the smaller game */}
      {minimized && parentTitle && (
        <div inert aria-hidden>
          <GameTitleView id={parentTitle.id} />
        </div>
      )}
      {/* above the site header (a fixed z-50 layer), so the whole page dims, header included */}
      {minimized && <div className="bg-lib-ink/60 fixed inset-0 z-[60]" aria-hidden />}

      <div
        className={cn(
          "bg-lib-ink fixed top-1/2 left-1/2 z-[70] flex -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden transition-[width,height,border-radius] duration-300",
          minimized
            ? "border-lib-ink w-[70vw] rounded-[28px] border-4 shadow-[0_10px_0_rgba(0,0,0,0.35)]"
            : "h-dvh w-screen rounded-none"
        )}
        // minimized: the game itself is 70% of the screen, with the same bar on top of it
        style={
          minimized ? { height: `calc(70dvh + ${playerBarHeight(short, smUp)}px)` } : undefined
        }
      >
        <PlayerBar
          gameName={parentTitle?.name ?? lesson.name}
          lessonNumber={index >= 0 ? index + 1 : null}
          lessonCount={lessons.length}
          tier={lesson.tier}
          mode={mode}
          onMode={setMode}
          // ✕ ends the lesson: the play is saved and its board shows (Home,
          // Replay, Next). It hides while the board is up, so the board stays
          // until the parent leaves with Home: a second tap can never skip it.
          onLeave={summary ? undefined : () => void finishPlay(true)}
        />

        <div
          ref={stageRef}
          className={cn("relative min-h-0 flex-1", summary?.closed ? "bg-lib-canvas" : "bg-white")}
        >
          {summary?.closed ? null : playable.kind === "playlab" ? (
            <div className="absolute inset-0">
              <GamePlayer
                key={`${sessionId ?? ""}:${run}`}
                gameId={playable.gameId}
                exitTo={exitTo}
                libraryPage
              />
            </div>
          ) : (
            <iframe
              key={`${sessionId ?? ""}:${run}`}
              title={lesson.name}
              src={playable.url}
              className="h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}

          {summary && (
            <LessonBoard
              lessonNumber={index >= 0 ? index + 1 : null}
              lessonCount={lessons.length}
              lessonName={lesson.name}
              score={summary.score}
              completionPct={summary.completionPct}
              durationSecs={summary.durationSecs}
              // the finished play is left, not stacked under the next page
              onHome={() => leaveFinishedGame(router, gameHref)}
              onReplay={replay}
              onNext={next ? () => void launch(next, { childId, replace: true }) : undefined}
              nextLocked={next ? !canPlay(next.tier) : false}
              busy={startingId !== null}
              compact={compact}
            />
          )}
        </div>
      </div>
      {/* the child picker (z-50 inside) still opens over the player */}
      <div className="relative z-[80]">{childPicker}</div>
    </>
  );
}

export default function LessonPlayPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <LoadingBlocks />
        </div>
      }
    >
      <LessonPlayContent />
    </Suspense>
  );
}
