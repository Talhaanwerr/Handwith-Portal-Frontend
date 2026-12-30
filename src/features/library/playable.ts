import { GAMES } from "@/constants/games";
import { GAME_LESSONS } from "@/constants/gameLessons";
import { SHELF_TITLES } from "@/constants/shelfTitles";
import type { GameTitleCard, GameTitleLesson, LibraryContentItem } from "./api";

const PLAYLAB_IDS = new Set(GAMES.map((g) => g.id));

export type PlayableKind = "playlab" | "embed" | "unavailable";

export type Playable =
  | { kind: "playlab"; gameId: string }
  | { kind: "embed"; url: string }
  | { kind: "unavailable"; reason: string };

/**
 * Resolve how to play a ContentItem in the library player.
 * Convention: `fileId` (or last path segment of `embedUrl`) matches a PlayLab game id
 * (e.g. letter-tracing). Otherwise `embedUrl` is shown in an iframe (videos/activities).
 */
export function resolvePlayable(item: LibraryContentItem): Playable {
  const fromFile = item.fileId?.trim();
  if (fromFile && PLAYLAB_IDS.has(fromFile)) {
    return { kind: "playlab", gameId: fromFile };
  }

  const embed = item.embedUrl?.trim();
  if (embed) {
    try {
      const url = new URL(
        embed,
        typeof window !== "undefined" ? window.location.origin : "http://localhost"
      );
      const last = url.pathname.split("/").filter(Boolean).pop() ?? "";
      if (PLAYLAB_IDS.has(last)) {
        return { kind: "playlab", gameId: last };
      }
      if (PLAYLAB_IDS.has(embed)) {
        return { kind: "playlab", gameId: embed };
      }
      return { kind: "embed", url: embed };
    } catch {
      if (PLAYLAB_IDS.has(embed)) {
        return { kind: "playlab", gameId: embed };
      }
      return { kind: "embed", url: embed };
    }
  }

  if (item.type === "GAME") {
    return {
      kind: "unavailable",
      reason:
        "This game is not linked to a playable yet. Ask an admin to set fileId to a PlayLab game id.",
    };
  }

  return {
    kind: "unavailable",
    reason: "No playable link is set for this content yet.",
  };
}

/**
 * Resolve how to play a GameLesson (new Title+Lesson model).
 */
export function resolvePlayableFromLesson(lesson: GameTitleLesson): Playable {
  const fromFile = lesson.fileId?.trim();
  if (fromFile && PLAYLAB_IDS.has(fromFile)) {
    return { kind: "playlab", gameId: fromFile };
  }

  const embed = lesson.embedUrl?.trim();
  if (embed) {
    try {
      const url = new URL(
        embed,
        typeof window !== "undefined" ? window.location.origin : "http://localhost"
      );
      const last = url.pathname.split("/").filter(Boolean).pop() ?? "";
      if (PLAYLAB_IDS.has(last)) return { kind: "playlab", gameId: last };
      if (PLAYLAB_IDS.has(embed)) return { kind: "playlab", gameId: embed };
      return { kind: "embed", url: embed };
    } catch {
      if (PLAYLAB_IDS.has(embed)) return { kind: "playlab", gameId: embed };
      return { kind: "embed", url: embed };
    }
  }

  return {
    kind: "unavailable",
    reason:
      "This lesson has no playable content linked yet. Ask an admin to set a file or embed URL.",
  };
}

/**
 * The course a whole PlayLab game now lives in, for the older single-game
 * records: each such game is split into lessons, and its lessons sit in a
 * course on the shelf. Found by the course's name, since its id is the
 * backend's own.
 */
export function courseOfGame(
  gameId: string,
  courses: readonly GameTitleCard[]
): GameTitleCard | undefined {
  const ids = new Set([gameId, ...GAME_LESSONS.filter((l) => l.game === gameId).map((l) => l.id)]);
  const name = SHELF_TITLES.find((t) => t.ids.some((id) => ids.has(id)))
    ?.title.trim()
    .toLowerCase();
  return name ? courses.find((c) => c.name.trim().toLowerCase() === name) : undefined;
}
