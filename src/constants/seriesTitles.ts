import type { ShelfTitle } from "@/constants/shelfTitles";

/**
 * SERIES TITLES — games that were made as one series from the start, each with
 * a section of its own on the Library shelf. A title that is also in
 * shelfTitles.ts under another name (Rhyme Games, Shapes) takes its start menu
 * from there.
 *
 * A new series needs a place for its start menu too: add its title to
 * COURSE_PLACE in playlab/shared/constants/menuPlaces.ts.
 */
export const SERIES_TITLES: readonly ShelfTitle[] = [
  {
    title: "Rhyme Games",
    category: "literacy",
    ids: [
      "rhyme-or-not",
      "rhyme-match",
      "rhyme-families",
      "rhyme-rocket",
      "silly-sandwich",
      "rhyme-detective",
      "finish-song",
      "magic-hat",
      "rhyme-train",
    ],
  },
  {
    title: "Paint My Ride",
    category: "creativity",
    ids: [
      "colours-road",
      "colours-sea",
      "colours-sky",
      "colours-space",
      "colours-emergency",
      "colours-build",
    ],
  },
  {
    title: "First Words",
    category: "literacy",
    ids: ["words-animals", "words-food", "words-home", "words-out", "words-body"],
  },
  {
    title: "Word Builder",
    category: "literacy",
    ids: ["word-builder-a", "word-builder-e", "word-builder-i", "word-builder-o", "word-builder-u"],
  },
  {
    title: "Rainbow Words",
    category: "literacy",
    ids: [
      "rainbow-words-red",
      "rainbow-words-orange",
      "rainbow-words-yellow",
      "rainbow-words-green",
      "rainbow-words-blue",
      "rainbow-words-indigo",
      "rainbow-words-violet",
    ],
  },
  {
    title: "Our World",
    category: "world",
    ids: [
      "our-world-animals",
      "our-world-sea",
      "our-world-road",
      "our-world-food",
      "our-world-play",
      "our-world-body",
    ],
  },
  {
    title: "Sticker Studio",
    category: "creativity",
    ids: [
      "sticker-studio-garden",
      "sticker-studio-space",
      "sticker-studio-farm",
      "sticker-studio-park",
      "sticker-studio-street",
      "sticker-studio-party",
    ],
  },
  {
    title: "Try It!",
    category: "world",
    ids: ["try-it-float", "try-it-roll"],
  },
  {
    title: "Feed Me",
    category: "world",
    ids: ["feed-me-farm", "feed-me-jungle", "feed-me-wild"],
  },
  {
    title: "Goes Together",
    category: "thinking",
    ids: ["goes-together-weather", "goes-together-homes", "goes-together-things"],
  },
  {
    title: "Big and Small",
    category: "thinking",
    ids: ["big-small-animals", "big-small-food", "big-small-toys"],
  },
  {
    title: "Peek-a-Boo",
    category: "thinking",
    ids: ["peek-a-boo-garden", "peek-a-boo-home", "peek-a-boo-farm"],
  },
  {
    title: "Make It",
    category: "creativity",
    ids: ["make-it-garden", "make-it-sky", "make-it-party"],
  },
  {
    title: "Shapes",
    category: "creativity",
    ids: ["shape-circle", "shape-square", "shape-triangle", "shape-rectangle", "shape-star"],
  },
];
