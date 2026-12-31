import type { GameTitleDetail, GameTitleLesson } from "./api";
import { AGE_LABELS, CATEGORY_LABELS, DIFFICULTY_LABELS, labelOrRaw } from "./labels";

/**
 * Helpers for the game (title) page and the lesson player.
 *
 * The backend gives a game one free-text Description. The page reads these
 * out of it, so admins can fill the new layout without more fields:
 *   - a YouTube link on its own line → the trailer, for games whose YouTube
 *     field (GameTitle.youtubeUrl, which comes first) is still empty;
 *   - lines that start with "-", "*" or "•" → the short "what your child does" lines
 *     shown on the banner;
 *   - a short first line (one line, no full stop) → the About heading;
 *   - everything else → the About this course text.
 */

type Tag = GameTitleDetail["tags"][number];

export type TitleCopy = {
  lines: string[];
  heading: string | null;
  about: string[];
  trailer: { videoId: string; url: string } | null;
};

const HEADING_MAX = 80;

const YOUTUBE_URL =
  /https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^\s]*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})[^\s)]*/i;
const BULLET = /^[-*•]\s+(.+)$/;

export function readTitleCopy(description: string | null): TitleCopy {
  const lines: string[] = [];
  const about: string[] = [];
  let trailer: TitleCopy["trailer"] = null;
  let paragraph: string[] = [];

  const closeParagraph = () => {
    if (paragraph.length > 0) about.push(paragraph.join(" "));
    paragraph = [];
  };

  for (const raw of (description ?? "").split(/\r?\n/)) {
    const line = raw.trim();
    const video = line.match(YOUTUBE_URL);
    if (video) {
      // the whole line is dropped: it usually reads "Trailer: <link>"
      if (!trailer) trailer = { videoId: video[1]!, url: video[0] };
      continue;
    }
    const bullet = line.match(BULLET);
    if (bullet) {
      closeParagraph();
      lines.push(bullet[1]!);
      continue;
    }
    if (!line) {
      closeParagraph();
      continue;
    }
    paragraph.push(line);
  }
  closeParagraph();
  const first = about[0];
  const heading =
    about.length > 1 && first && first.length <= HEADING_MAX && !/[.!?]$/.test(first)
      ? about.shift()!
      : null;
  return { lines, heading, about, trailer };
}

/** "Ages 2–4" → "2–4", for the banner's "years old" figure. */
export function ageFigure(ageRange: string): string {
  return (AGE_LABELS[ageRange] ?? ageRange).replace(/^Ages\s+/i, "");
}

export type TagGroup = { label: string; values: string[] };

const TAG_GROUPS: [category: string, label: string][] = [
  ["SKILL_AREA", "Skill areas"],
  ["DIFFICULTY", "Difficulty"],
  ["DURATION", "Duration"],
  ["THERAPY_RELEVANCE", "Therapy relevance"],
];

/**
 * The fields an admin sets when adding a game and its lessons, grouped the way
 * the admin forms group them: learning category and age range from the game,
 * then its tags (and its lessons' tags) by tag category.
 */
export function titleTagGroups(title: GameTitleDetail): TagGroup[] {
  const tags = new Map<string, Tag>();
  for (const tag of title.tags) tags.set(tag.id, tag);
  for (const lesson of title.lessons) for (const tag of lesson.tags) tags.set(tag.id, tag);

  const groups: TagGroup[] = [
    {
      label: "Learning category",
      values: [title.categoryLabel || labelOrRaw(CATEGORY_LABELS, title.category)],
    },
    { label: "Age range", values: [AGE_LABELS[title.ageRange] ?? title.ageRange] },
  ];

  for (const [category, label] of TAG_GROUPS) {
    const values = [...tags.values()].filter((t) => t.category === category).map((t) => t.label);
    if (category === "DIFFICULTY" && values.length === 0) {
      // lessons always carry a difficulty, even when no difficulty tag is set
      const levels = [...new Set(title.lessons.map((l) => l.difficulty))];
      values.push(...levels.map((d) => labelOrRaw(DIFFICULTY_LABELS, d)));
    }
    if (values.length > 0) groups.push({ label, values });
  }
  return groups;
}

/** Tag ids of a game, used to find other games that share them. */
export function titleTagIds(title: Pick<GameTitleDetail, "tags">): Set<string> {
  return new Set(title.tags.map((t) => t.id));
}

/** Lessons in play order. */
export function orderedLessons(lessons: GameTitleLesson[]): GameTitleLesson[] {
  return [...lessons].sort((a, b) => a.sortOrder - b.sortOrder);
}

/**
 * Stars on the end-of-lesson board of a play that was left before its end (a
 * game played to the end gives its own). The backend saves a score and a
 * completion percentage, not stars, so they come from the score (or from
 * completion while games do not report a score yet).
 */
export function starsFor(score: number | null, completionPct: number | null): 0 | 1 | 2 | 3 {
  const pct = score ?? completionPct;
  if (pct == null || pct <= 0) return 0;
  if (pct >= 90) return 3;
  if (pct >= 60) return 2;
  return 1;
}

/** 302 → "5:02" */
export function formatClock(totalSecs: number): string {
  const secs = Math.max(0, Math.round(totalSecs));
  const m = Math.floor(secs / 60);
  return `${m}:${(secs % 60).toString().padStart(2, "0")}`;
}
