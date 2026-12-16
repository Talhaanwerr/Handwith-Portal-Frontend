import { C } from "@/features/landing/palette";

/** A game shown as a cover: its scene art, its name, and the colour of its skill. */
export interface CoverGame {
  id: string;
  title: string;
  /** One line for the coverflow. */
  line: string;
  skill: SkillId;
}

export type SkillId = "maths" | "reading" | "sounds" | "thinking" | "art" | "world";

/** The six skill areas (the categories section), each with one accent colour. */
export const SKILLS: {
  id: SkillId;
  title: string;
  line: string;
  icon: string;
  color: string;
  /** Text colour that reads on `color`. */
  fg: string;
  verb: string;
}[] = [
  {
    id: "maths",
    title: "Early Maths",
    line: "Counting, numbers and first sums, with trains, rockets and toy shops.",
    icon: "keycap_10",
    color: C.violet,
    fg: C.white,
    verb: "COUNT",
  },
  {
    id: "reading",
    title: "Letters & Reading",
    line: "Letter sounds, tracing, blending and first sight words.",
    icon: "pen",
    color: C.orange,
    fg: C.white,
    verb: "READ",
  },
  {
    id: "sounds",
    title: "Rhymes & Sounds",
    line: "Hear the rhyme, find the first sound, sing the song.",
    icon: "drum",
    color: C.blush,
    fg: C.ink,
    verb: "RHYME",
  },
  {
    id: "thinking",
    title: "Sorting & Thinking",
    line: "Sort, match, spot the odd one out and solve puzzles.",
    icon: "light_bulb",
    color: C.blue,
    fg: C.ink,
    verb: "THINK",
  },
  {
    id: "art",
    title: "Art & Making",
    line: "Paint, trace, build and make their own pictures.",
    icon: "paintbrush",
    color: C.glacier,
    fg: C.ink,
    verb: "CREATE",
  },
  {
    id: "world",
    title: "Our World",
    line: "Animals, homes, the sea and sky, and little experiments.",
    icon: "globe_showing_europe-africa",
    color: C.blueDeep,
    fg: C.white,
    verb: "EXPLORE",
  },
];

export const skillOf = (id: SkillId) => SKILLS.find((s) => s.id === id) ?? SKILLS[0];

/** Every cover the page uses. Busy and simple posters take turns, so no stretch shows only busy ones. */
export const COVERS: CoverGame[] = [
  {
    id: "number-train",
    title: "Number Train",
    line: "Count the passengers onto the train.",
    skill: "maths",
  },
  {
    id: "rhyme-rocket",
    title: "Rhyme Rocket",
    line: "Fly the rocket to the planet that rhymes.",
    skill: "sounds",
  },
  {
    id: "letter-tracing",
    title: "Letter Tracing",
    line: "Trace every letter with a finger.",
    skill: "reading",
  },
  {
    id: "jigsaw-fun",
    title: "Jigsaw Fun",
    line: "Drag the pieces to finish the puzzle.",
    skill: "thinking",
  },
  {
    id: "magic-fill-splash",
    title: "Magic Fill",
    line: "Pick a paint and watch the picture come alive.",
    skill: "art",
  },
  {
    id: "try-it-float",
    title: "Try It!",
    line: "Will it float or sink? Guess, then watch.",
    skill: "world",
  },
  {
    id: "our-world-animals",
    title: "Our World",
    line: "Farm or jungle? Sort them where they live.",
    skill: "thinking",
  },
  {
    id: "rocket-countdown",
    title: "Rocket Countdown",
    line: "Count down from ten and blast off.",
    skill: "maths",
  },
  {
    id: "finish-song",
    title: "Finish My Song",
    line: "Pick the word that ends the bird's song.",
    skill: "sounds",
  },
  {
    id: "rainbow-words-red",
    title: "Rainbow Words",
    line: "Meet, find and read the little words.",
    skill: "reading",
  },
  {
    id: "tangram-town",
    title: "Tangram Town",
    line: "Fit the shapes to build the picture.",
    skill: "thinking",
  },
  { id: "brick-lab", title: "Brick Lab", line: "Build towers brick by brick.", skill: "thinking" },
  {
    id: "glow-studio-trace",
    title: "Glow Studio",
    line: "Trace the dots and make it glow.",
    skill: "art",
  },
  {
    id: "phonics-show",
    title: "Phonics Show",
    line: "Find the picture that starts with the sound.",
    skill: "reading",
  },
  {
    id: "our-world-sea",
    title: "Sea and Sky",
    line: "What lives in the sea, what flies in the sky?",
    skill: "world",
  },
  {
    id: "pond-numbers",
    title: "Pond Numbers",
    line: "Hop to the lily pad with the right number.",
    skill: "maths",
  },
  { id: "sort-it", title: "Sort It", line: "Put every thing where it belongs.", skill: "thinking" },
  {
    id: "word-builder-a",
    title: "Word Builder",
    line: "Hear a word, then build it letter by letter.",
    skill: "reading",
  },
  {
    id: "rhyme-families",
    title: "Rhyme Houses",
    line: "Take each picture to the house it rhymes with.",
    skill: "sounds",
  },
  {
    id: "tiny-toy-shop",
    title: "Tiny Toy Shop",
    line: "Add the toys up and pay the right coins.",
    skill: "maths",
  },
  {
    id: "paint-number-dots",
    title: "Paint by Number",
    line: "Match the dot and paint each part.",
    skill: "art",
  },
  {
    id: "sticker-studio-garden",
    title: "Sticker Studio",
    line: "Make your own garden picture.",
    skill: "art",
  },
  {
    id: "colours-sea",
    title: "Paint My Ride",
    line: "Colour boats, ships and submarines.",
    skill: "world",
  },
];

export const coversOf = (skill: SkillId) => COVERS.filter((c) => c.skill === skill);
