import { C } from "@/features/landing/palette";

/**
 * The backend's learning categories, with the admin panel's names (labels.ts CATEGORY_LABELS). `color`/`fg` are the landing page's strong colours;
 * `tint` and `deep` are the library's light colours (Dec 15),
 * used by Browse for chips, book covers and their spines, always with ink text.
 * Dec 15 round 2: light blue, lilac and neon, alternating.
 */
export const CATEGORIES: {
  id: string;
  label: string;
  icon: string;
  color: string;
  fg: string;
  tint: string;
  deep: string;
}[] = [
  {
    id: "NUMBERS",
    label: "Numbers",
    icon: "keycap_10",
    color: C.violet,
    fg: C.white,
    tint: "var(--color-lib-sky)",
    deep: "var(--color-lib-sky-deep)",
  },
  {
    id: "LITERACY",
    label: "Literacy",
    icon: "pen",
    color: C.sun,
    fg: C.ink,
    tint: "var(--color-lib-lilac)",
    deep: "var(--color-lib-lilac-deep)",
  },
  {
    id: "THINKING_SKILLS",
    label: "Thinking Skills",
    icon: "light_bulb",
    color: C.ink,
    fg: C.white,
    tint: "var(--color-lib-neon-soft)",
    deep: "var(--color-lib-neon)",
  },
  {
    id: "CREATIVITY",
    label: "Creativity",
    icon: "paintbrush",
    color: C.violet,
    fg: C.white,
    tint: "var(--color-lib-sky)",
    deep: "var(--color-lib-sky-deep)",
  },
  {
    id: "THE_WORLD_AROUND_ME",
    label: "The World Around Me",
    icon: "globe_showing_europe-africa",
    color: C.sun,
    fg: C.ink,
    tint: "var(--color-lib-lilac)",
    deep: "var(--color-lib-lilac-deep)",
  },
];

export const categoryOf = (id: string) =>
  CATEGORIES.find((c) => c.id === id) ?? {
    id,
    label: id,
    icon: "game_die",
    color: C.ink,
    fg: C.white,
    tint: "var(--color-lib-lilac)",
    deep: "var(--color-lib-lilac-deep)",
  };

export const AGES: { id: string; label: string }[] = [
  { id: "AGE_2_4", label: "Ages 2–4" },
  { id: "AGE_5_7", label: "Ages 5–7" },
  { id: "AGE_8_10", label: "Ages 8–10" },
];

export const ageLabel = (id: string) => AGES.find((a) => a.id === id)?.label ?? "All ages";

/** The landing page's five skills, sent to the right category here ("sounds" is kept for old links). */
export const SKILL_TO_CATEGORY: Record<string, string> = {
  maths: "NUMBERS",
  reading: "LITERACY",
  sounds: "LITERACY",
  thinking: "THINKING_SKILLS",
  art: "CREATIVITY",
  world: "THE_WORLD_AROUND_ME",
};

export type SortKey = "popular" | "new" | "az";
export const SORTS: { id: SortKey; label: string }[] = [
  { id: "popular", label: "Most played" },
  { id: "new", label: "Newest" },
  { id: "az", label: "A–Z" },
];
