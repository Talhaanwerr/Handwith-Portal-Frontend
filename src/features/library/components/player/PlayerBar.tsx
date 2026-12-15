"use client";

import { Maximize2, Minimize2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SHORT_SCREEN, SM_UP, playerBarHeight, useMediaQuery } from "../../use-media-query";

export type PlayerMode = "full" | "min";

type Props = {
  gameName: string;
  /** 1-based place of this lesson in its game, when known */
  lessonNumber: number | null;
  lessonCount: number;
  mode: PlayerMode;
  onMode: (mode: PlayerMode) => void;
  /** ✕: ends the lesson (its board shows). Left out while the board is up, so
   *  the board stays until the parent leaves with its own Home button. */
  onLeave?: () => void;
};

/**
 * The bar across the top of a lesson: the game's name and "Lesson 1 of 9" on
 * the left; on the right the Minimize / Full screen pill (the current one is
 * lit) and ✕ to end the lesson. Minimized, the same bar sits on top of the
 * smaller game. On a phone the bar is thinner, says "1 of 9" and the pill
 * shows icons only.
 */
export function PlayerBar({ gameName, lessonNumber, lessonCount, mode, onMode, onLeave }: Props) {
  const short = useMediaQuery(SHORT_SCREEN);
  const smUp = useMediaQuery(SM_UP);
  const roomy = smUp && !short;
  return (
    <div
      className={cn(
        "bg-lib-ink flex shrink-0 items-center gap-3 border-b-2 border-white/10 text-white",
        roomy ? "px-5" : "px-3"
      )}
      style={{ height: playerBarHeight(short, smUp) }}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <p className={cn("font-heading truncate font-semibold", roomy ? "text-lg" : "text-base")}>
          {gameName}
        </p>
        {lessonNumber !== null && (
          <p className="bg-lib-neon text-lib-ink shrink-0 rounded-full px-2.5 py-0.5 text-xs font-extrabold">
            {roomy ? "Lesson " : ""}
            {lessonNumber} of {lessonCount}
          </p>
        )}
      </div>
      <div
        role="group"
        aria-label="Player size"
        className="flex shrink-0 rounded-full bg-white/10 p-1"
      >
        <PillButton
          active={mode === "min"}
          onClick={() => onMode("min")}
          label="Minimize"
          withLabel={roomy}
        >
          <Minimize2 className="h-4 w-4" aria-hidden />
        </PillButton>
        <PillButton
          active={mode === "full"}
          onClick={() => onMode("full")}
          label="Full screen"
          withLabel={roomy}
        >
          <Maximize2 className="h-4 w-4" aria-hidden />
        </PillButton>
      </div>
      <button
        type="button"
        onClick={onLeave}
        disabled={!onLeave}
        aria-label="End the lesson"
        title="End the lesson"
        className={cn(
          "hover:bg-lib-orange hover:text-lib-ink grid shrink-0 place-items-center rounded-full bg-white/10 transition",
          roomy ? "h-11 w-11" : "h-9 w-9",
          // keeps its place in the bar, so nothing shifts while the board is up
          !onLeave && "invisible"
        )}
      >
        <X className="h-5 w-5" aria-hidden />
      </button>
    </div>
  );
}

function PillButton({
  active,
  onClick,
  label,
  withLabel,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  withLabel: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      className={cn(
        "flex items-center gap-2 rounded-full text-sm font-semibold transition",
        withLabel ? "h-9 px-3.5" : "h-8 px-2.5",
        active ? "text-lib-ink bg-white" : "text-white/75 hover:text-white"
      )}
    >
      {children}
      {withLabel && <span>{label}</span>}
    </button>
  );
}
