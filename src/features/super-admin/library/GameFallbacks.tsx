"use client";

import { Component, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { PORTAL_ROUTE } from "@shared/constants/routes";

/** A message in the middle of the play area, with a way back to the games. */
function GameNotice({
  title,
  text,
  onRetry,
}: {
  title: string;
  text: string;
  onRetry?: () => void;
}) {
  const router = useRouter();
  return (
    <div
      role="alert"
      className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-white p-6 text-center"
    >
      <p className="text-2xl font-extrabold text-slate-800">{title}</p>
      <p className="max-w-md text-base text-slate-600">{text}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="min-h-12 rounded-full bg-emerald-500 px-6 text-lg font-bold text-white"
          >
            Try again
          </button>
        )}
        <button
          type="button"
          // read at click time: the page that opened the game sets it
          onClick={() => router.replace(PORTAL_ROUTE)}
          className="min-h-12 rounded-full bg-slate-100 px-6 text-lg font-bold text-slate-700"
        >
          Back to Games
        </button>
      </div>
    </div>
  );
}

/** Shown while a game's code is downloading. */
export function GameLoading() {
  return (
    <div
      role="status"
      aria-label="Loading the game"
      className="absolute inset-0 flex items-center justify-center bg-white"
    >
      <span className="h-14 w-14 animate-spin rounded-full border-[6px] border-emerald-200 border-t-emerald-500" />
    </div>
  );
}

/** An id with no game behind it. */
export function GameMissing() {
  return <GameNotice title="This game isn't here" text="It may have been moved or renamed." />;
}

/**
 * Catches a game that fails to load or crashes, so the child gets a way back
 * instead of the site's error page. "Try again" reloads the page: React.lazy
 * remembers a failed download, so only a fresh load can fetch it again.
 */
export class GameErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[GamePlayer] the game stopped:", error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <GameNotice
        title="Oops! The game stopped"
        text="Check the internet connection and try again."
        onRetry={() => window.location.reload()}
      />
    );
  }
}
