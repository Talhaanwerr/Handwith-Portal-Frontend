"use client";

import { cn } from "@/lib/utils";
import { SHORT_SCREEN, SM_UP, playerBarHeight, useMediaQuery } from "../../use-media-query";

type Props = {
  minimized: boolean;
  /** Minimized: the page that stays in view, dimmed, around the smaller game. */
  behind?: React.ReactNode;
  /** The PlayerBar across the top. */
  bar: React.ReactNode;
  /** The game has been taken down (and gone quiet) behind its board. */
  quiet?: boolean;
  /** The game or video and, once the play has ended, its board over it. */
  children: React.ReactNode;
};

/**
 * The frame every Library play runs in, whichever page starts it: the whole
 * screen, or minimized to a smaller window over the dimmed page, with the
 * PlayerBar on top either way.
 */
export function PlayerFrame({ minimized, behind, bar, quiet = false, children }: Props) {
  const short = useMediaQuery(SHORT_SCREEN);
  const smUp = useMediaQuery(SM_UP);
  return (
    <>
      {minimized && behind ? (
        <div inert aria-hidden>
          {behind}
        </div>
      ) : null}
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
        {bar}
        <div className={cn("relative min-h-0 flex-1", quiet ? "bg-lib-canvas" : "bg-white")}>
          {children}
        </div>
      </div>
    </>
  );
}
