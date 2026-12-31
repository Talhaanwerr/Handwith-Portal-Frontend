import type { StickerTheme } from "@shared/kits/tracing/types";

/** Theme unlocked every 5 letters */
export const BACKGROUND_THEMES: {
  threshold: number;
  theme: StickerTheme;
  label: string;
  colors: [string, string];
}[] = [
  { threshold: 0, theme: "garden", label: "Garden", colors: ["#C8F0D8", "#E8F8EF"] },
  { threshold: 5, theme: "ocean", label: "Ocean", colors: ["#BDEEFF", "#EAF8FF"] },
  { threshold: 10, theme: "sky", label: "Sky", colors: ["#D4EEFF", "#EEF7FF"] },
  { threshold: 15, theme: "forest", label: "Forest", colors: ["#D6EAD0", "#EBF5E8"] },
  { threshold: 20, theme: "safari", label: "Safari", colors: ["#FAE8C6", "#FFF5E6"] },
  { threshold: 25, theme: "space", label: "Space", colors: ["#E0D8F5", "#F0EBFF"] },
];

export function getThemeForProgress(completedCount: number): StickerTheme {
  let theme: StickerTheme = "garden";
  for (const t of BACKGROUND_THEMES) {
    if (completedCount >= t.threshold) {
      theme = t.theme;
    }
  }
  return theme;
}

export function getThemeColors(theme: StickerTheme): [string, string] {
  const found = BACKGROUND_THEMES.find((t) => t.theme === theme);
  return found ? found.colors : ["#C8F0D8", "#E8F8EF"];
}
