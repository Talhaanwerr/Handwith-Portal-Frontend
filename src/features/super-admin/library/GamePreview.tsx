"use client";

import { useEffect, useRef, useState } from "react";
import { useLeaveGame } from "@shared/lesson/GameLesson";
import { LessonBoard } from "@/features/library/components/player/LessonBoard";
import { GamePlayer } from "./GamePlayer";

/**
 * A game opened from the admin Library (/play/…): the game, and over its end
 * the same report a parent sees. Nothing is saved.
 */
export function GamePreview({
  gameId,
  title,
  exitTo,
}: {
  gameId: string;
  title: string;
  /** Where Home goes (GamePlayer's `exitTo`). */
  exitTo?: string;
}) {
  const leave = useLeaveGame();
  const startedAt = useRef(0);
  /** Bumped by Replay, to start the game again. */
  const [run, setRun] = useState(0);
  const [end, setEnd] = useState<{ stars: number; durationSecs: number } | null>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, [run]);

  // the preview keeps a browser Back step per screen: Back from the report
  // steps into the game again, so the report comes down
  useEffect(() => {
    const takeDown = () => setEnd(null);
    window.addEventListener("popstate", takeDown);
    return () => window.removeEventListener("popstate", takeDown);
  }, []);

  return (
    <div className="relative h-full w-full">
      <GamePlayer
        key={run}
        gameId={gameId}
        onFinish={(stars) =>
          setEnd({
            stars,
            durationSecs: Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)),
          })
        }
        exitTo={exitTo}
        // a replay starts again, whatever screen the address was left on
        libraryPage={run > 0}
      />
      {end && (
        <LessonBoard
          lessonNumber={null}
          lessonCount={0}
          lessonName={title}
          stars={end.stars}
          score={null}
          completionPct={100}
          durationSecs={end.durationSecs}
          onHome={leave}
          onReplay={() => {
            setEnd(null);
            setRun((r) => r + 1);
          }}
        />
      )}
    </div>
  );
}
