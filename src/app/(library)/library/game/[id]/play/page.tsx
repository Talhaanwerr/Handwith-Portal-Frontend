"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ROUTES } from "@/constants";
import { libraryApi } from "@/features/library/api";
import { ensureLibraryAccessToken } from "@/features/library/ensure-access-token";
import { resolvePlayable } from "@/features/library/playable";
import { PlayerBar, type PlayerMode } from "@/features/library/components/player/PlayerBar";
import { PlayerFrame } from "@/features/library/components/player/PlayerFrame";
import { LessonBoard } from "@/features/library/components/player/LessonBoard";
import { GamePlayer } from "@/features/super-admin/library/GamePlayer";
import { libButton } from "@/features/library/theme";
import { leaveFinishedGame } from "@/features/library/play-history";
import { LoadingBlocks } from "@/features/library/components/LoadingBlocks";

type Summary = {
  durationSecs: number;
  completionPct: number;
  /** Given by the game when its last round is done; missing when it was left early. */
  stars?: number;
};

function LibraryPlayContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = params.id;
  const childId = searchParams.get("childId");

  const startedAt = useRef<number | null>(null);
  const savedSession = useRef<string | null>(null);
  const [mode, setMode] = useState<PlayerMode>("full");
  /** The play being tracked: the one this page opened with, then one per Replay. */
  const [sessionId, setSessionId] = useState(() => searchParams.get("sessionId"));
  /** Bumped by Replay, to start the game again. */
  const [run, setRun] = useState(0);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [isRestarting, setIsRestarting] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["library", "browse", id],
    queryFn: () => libraryApi.browseOne(id),
    enabled: Boolean(id),
  });

  const item = data?.data;
  const playable = useMemo(() => (item ? resolvePlayable(item) : null), [item]);

  useEffect(() => {
    startedAt.current = Date.now();
  }, [id, run]);

  /** Ends the play and shows its board: the game's own last round (`stars`), or the bar's ✕. */
  async function finishPlay(stars?: number) {
    if (summary) return;
    const start = startedAt.current ?? Date.now();
    const durationSecs = Math.max(1, Math.round((Date.now() - start) / 1000));
    // the game played to its end is all done; one left early counts by the
    // time spent in it
    const completionPct =
      stars != null ? 100 : Math.min(100, Math.round((durationSecs / 120) * 100));
    setSummary({ durationSecs, completionPct, stars });

    if (!sessionId || savedSession.current === sessionId) return;
    savedSession.current = sessionId;
    try {
      await ensureLibraryAccessToken();
      await libraryApi.completeSession(sessionId, { durationSecs, completionPct, score: null });
    } catch {
      // the board still shows; the play just is not saved
    }
  }

  /** Starts the game again, as a new tracked play when this one was tracked. */
  async function replay() {
    setIsRestarting(true);
    let next: string | null = null;
    if (childId) {
      try {
        await ensureLibraryAccessToken();
        const res = await libraryApi.startSession({ childProfileId: childId, contentItemId: id });
        next = res.data?.id ?? null;
      } catch {
        // the game still starts; this play just is not tracked
      }
    }
    setSessionId(next);
    setSummary(null);
    setRun((r) => r + 1);
    setIsRestarting(false);
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingBlocks />
      </div>
    );
  }

  if (isError || !item || !playable) {
    return (
      <div className="border-lib-ink/20 space-y-4 rounded-3xl border-2 border-dashed bg-white/60 py-16 text-center">
        <p className="font-heading text-lib-ink text-xl font-semibold">
          Could not load this activity.
        </p>
        <Link href={ROUTES.LIBRARY_BROWSE} className={libButton("secondary", "sm")}>
          Back to browse
        </Link>
      </div>
    );
  }

  if (playable.kind === "unavailable") {
    return (
      <div className="mx-auto max-w-lg space-y-4 px-4 py-12 text-center">
        <h1 className="font-heading text-lib-ink text-2xl font-semibold">{item.title}</h1>
        <p className="text-lib-ink/70 text-sm">{playable.reason}</p>
        <Link href={`${ROUTES.LIBRARY_GAME}/${id}`} className={libButton("secondary", "md")}>
          Back
        </Link>
      </div>
    );
  }

  // left early: the game is taken down (and goes quiet) behind the board
  const leftEarly = summary !== null && summary.stars == null;

  // the same frame as a lesson: Minimize, Full screen and ✕ on the bar, the board at the end
  return (
    <PlayerFrame
      minimized={mode === "min"}
      quiet={leftEarly}
      bar={
        <PlayerBar
          gameName={item.title}
          lessonNumber={null}
          lessonCount={0}
          mode={mode}
          onMode={setMode}
          // ✕ ends the play: it is saved and its board shows. It hides while the board is up.
          onLeave={summary ? undefined : () => void finishPlay()}
        />
      }
    >
      {leftEarly ? null : playable.kind === "playlab" ? (
        <div className="absolute inset-0">
          <GamePlayer
            key={run}
            gameId={playable.gameId}
            onFinish={(stars) => void finishPlay(stars)}
            exitTo={`${ROUTES.LIBRARY_GAME}/${id}`}
            libraryPage
          />
        </div>
      ) : (
        <iframe
          key={run}
          title={item.title}
          src={playable.url}
          className="h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      )}

      {summary && (
        <LessonBoard
          lessonNumber={null}
          lessonCount={0}
          lessonName={item.title}
          stars={summary.stars}
          score={null}
          completionPct={summary.completionPct}
          durationSecs={summary.durationSecs}
          onHome={() => leaveFinishedGame(router, `${ROUTES.LIBRARY_GAME}/${id}`)}
          onReplay={() => void replay()}
          busy={isRestarting}
        />
      )}
    </PlayerFrame>
  );
}

export default function LibraryPlayPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <LoadingBlocks />
        </div>
      }
    >
      <LibraryPlayContent />
    </Suspense>
  );
}
