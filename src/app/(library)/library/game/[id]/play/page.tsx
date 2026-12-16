"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ROUTES } from "@/constants";
import { libraryApi } from "@/features/library/api";
import { ensureLibraryAccessToken } from "@/features/library/ensure-access-token";
import { resolvePlayable } from "@/features/library/playable";
import { GamePlayer } from "@/features/super-admin/library/GamePlayer";
import { PartyPopper } from "lucide-react";
import { libButton, libEyebrow, libMarker } from "@/features/library/theme";
import { leaveFinishedGame } from "@/features/library/play-history";
import { LoadingBlocks } from "@/features/library/components/LoadingBlocks";

type Summary = {
  durationSecs: number;
  score: number | null;
  completionPct: number | null;
  skillLabels: string[];
};

function formatDuration(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  if (m <= 0) return `${s}s`;
  return `${m}m ${s.toString().padStart(2, "0")}s`;
}

function LibraryPlayContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = params.id;
  const sessionId = searchParams.get("sessionId");

  const startedAt = useRef<number | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [isFinishing, setIsFinishing] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["library", "browse", id],
    queryFn: () => libraryApi.browseOne(id),
    enabled: Boolean(id),
  });

  const item = data?.data;
  const playable = useMemo(() => (item ? resolvePlayable(item) : null), [item]);

  useEffect(() => {
    startedAt.current = Date.now();
  }, [id]);

  async function finishPlay() {
    if (!item || isFinishing) return;
    setIsFinishing(true);

    const start = startedAt.current ?? Date.now();
    const durationSecs = Math.max(1, Math.round((Date.now() - start) / 1000));
    const completionPct = Math.min(100, Math.round((durationSecs / 120) * 100));
    const skillLabels = item.tags.filter((t) => t.category === "SKILL_AREA").map((t) => t.label);

    if (sessionId) {
      try {
        await ensureLibraryAccessToken();
        await libraryApi.completeSession(sessionId, {
          durationSecs,
          completionPct,
          score: null,
        });
      } catch {
        // Still show local summary if API fails.
      }
    }

    setSummary({
      durationSecs,
      score: null,
      completionPct,
      skillLabels,
    });
    setIsFinishing(false);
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

  if (summary) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-5 px-4 text-center">
        <span
          aria-hidden
          className="border-lib-ink bg-lib-neon text-lib-ink grid h-16 w-16 -rotate-6 place-items-center rounded-3xl border-2 shadow-[0_4px_0_#1b2547]"
        >
          <PartyPopper className="h-8 w-8" />
        </span>
        <p className={libEyebrow}>Session complete</p>
        <h1 className="font-heading text-lib-ink text-4xl font-semibold">
          <span className={libMarker}>Well done!</span>
        </h1>
        <p className="text-lib-ink/70">
          You practiced <span className="text-lib-ink font-bold">{item.title}</span>.
        </p>
        <dl className="border-lib-ink grid w-full grid-cols-2 gap-3 rounded-3xl border-2 bg-white p-5 text-left text-sm shadow-[0_5px_0_#1b2547]">
          <div>
            <dt className={libEyebrow}>Time</dt>
            <dd className="font-heading text-lib-ink mt-0.5 text-xl font-semibold">
              {formatDuration(summary.durationSecs)}
            </dd>
          </div>
          <div>
            <dt className={libEyebrow}>Completion</dt>
            <dd className="font-heading text-lib-ink mt-0.5 text-xl font-semibold">
              {summary.completionPct}%
            </dd>
          </div>
          <div className="col-span-2">
            <dt className={libEyebrow}>Skills</dt>
            <dd className="text-lib-ink mt-0.5 font-semibold">
              {summary.skillLabels.length > 0 ? summary.skillLabels.join(", ") : "General practice"}
            </dd>
          </div>
        </dl>
        <div className="flex w-full flex-col gap-3 sm:flex-row">
          <button
            type="button"
            className={libButton("primary", "lg", "flex-1")}
            onClick={() => leaveFinishedGame(router, `${ROUTES.LIBRARY_GAME}/${id}`)}
          >
            Back to details
          </button>
          <button
            type="button"
            className={libButton("secondary", "lg", "flex-1")}
            onClick={() => router.replace(ROUTES.LIBRARY_BROWSE)}
          >
            Browse more
          </button>
        </div>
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

  // Full-viewport shell so PlayLab games get a real height chain (h-full → 100dvh).
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white">
      <div className="bg-lib-ink flex shrink-0 items-center justify-between gap-3 px-4 py-2.5 text-white">
        <div className="min-w-0">
          <p className="font-heading truncate text-base font-semibold">{item.title}</p>
          <p className="text-xs text-white/60">Playing in library</p>
        </div>
        <button
          type="button"
          className={libButton(
            "secondary",
            "sm",
            "bg-lib-neon border-white shadow-none hover:bg-white"
          )}
          onClick={finishPlay}
          disabled={isFinishing}
        >
          {isFinishing ? "Saving…" : "I'm done"}
        </button>
      </div>

      <div className="relative min-h-0 flex-1">
        {playable.kind === "playlab" ? (
          <div className="absolute inset-0">
            <GamePlayer gameId={playable.gameId} exitTo={`/library/game/${id}`} libraryPage />
          </div>
        ) : (
          <iframe
            title={item.title}
            src={playable.url}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        )}
      </div>
    </div>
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
