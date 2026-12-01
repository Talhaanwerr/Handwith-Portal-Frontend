"use client";

import { useState } from "react";
import { GAMES } from "@/constants/games";
import { GAME_SCENE_ICONS } from "@shared/components/icons/GameSceneIcons";
import { cn } from "@/lib/utils";

type Props = {
  thumbnailUrl?: string | null;
  /** PlayLab game id (lesson.fileId) — used when no thumbnail */
  fileId?: string | null;
  alt?: string;
  className?: string;
  fallbackClassName?: string;
};

/**
 * Lesson thumbnail: image URL → PlayLab scene icon → game glyph → generic.
 */
export function LessonThumb({
  thumbnailUrl,
  fileId,
  alt = "",
  className,
  fallbackClassName,
}: Props) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImg = Boolean(thumbnailUrl) && !imgFailed;

  const gameId = fileId?.trim() || "";
  const SceneIcon = gameId && GAME_SCENE_ICONS[gameId] ? GAME_SCENE_ICONS[gameId] : null;
  const gameMeta = gameId ? GAMES.find((g) => g.id === gameId) : undefined;

  if (showImg && thumbnailUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={thumbnailUrl}
        alt={alt}
        className={cn("object-cover", className)}
        onError={() => setImgFailed(true)}
      />
    );
  }

  if (SceneIcon) {
    return (
      <div
        className={cn(
          "flex items-center justify-center overflow-hidden",
          className,
          fallbackClassName
        )}
        style={gameMeta ? { backgroundColor: gameMeta.colors.bg } : undefined}
      >
        <div className="h-full w-full scale-90">
          <SceneIcon />
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center text-xl",
        className,
        fallbackClassName ?? "bg-stone-100 text-stone-400"
      )}
      style={
        gameMeta ? { backgroundColor: gameMeta.colors.bg, color: gameMeta.colors.text } : undefined
      }
    >
      {gameMeta?.glyph ?? "🎮"}
    </div>
  );
}
