import { C } from "@/features/landing/palette";

/** The backend's learning categories, in the landing page's colours. */
export const CATEGORIES: {
  id: string;
  label: string;
  icon: string;
  color: string;
  fg: string;
}[] = [
  { id: "NUMBERS", label: "Numbers", icon: "keycap_10", color: C.red, fg: C.white },
  { id: "LITERACY", label: "Letters & Words", icon: "pen", color: C.neon, fg: C.ink },
  { id: "THINKING_SKILLS", label: "Thinking", icon: "light_bulb", color: C.ink, fg: C.white },
  { id: "CREATIVITY", label: "Creativity", icon: "paintbrush", color: C.red, fg: C.white },
  {
    id: "THE_WORLD_AROUND_ME",
    label: "Our World",
    icon: "globe_showing_europe-africa",
    color: C.neon,
    fg: C.ink,
  },
];

export const categoryOf = (id: string) =>
  CATEGORIES.find((c) => c.id === id) ?? {
    id,
    label: id,
    icon: "game_die",
    color: C.ink,
    fg: C.white,
  };

export const AGES: { id: string; label: string }[] = [
  { id: "AGE_2_4", label: "Ages 2–4" },
  { id: "AGE_5_7", label: "Ages 5–7" },
  { id: "AGE_8_10", label: "Ages 8–10" },
];

export const ageLabel = (id: string) => AGES.find((a) => a.id === id)?.label ?? "All ages";

/** The landing page's six skills, sent to the right category here. */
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
