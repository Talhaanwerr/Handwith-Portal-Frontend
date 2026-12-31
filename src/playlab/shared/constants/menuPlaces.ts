import { SHELF_TITLES } from "@/constants/shelfTitles";
import { SERIES_TITLES } from "@/constants/seriesTitles";

/**
 * THE PAINTED PLACES a lesson's start menu stands in (see PlaceMenu). One
 * place serves several courses; each lesson only puts its own name on the
 * sign. The pictures are `public/games/menu/<place>-wide.webp` (16:9) and
 * `<place>-tall.webp` (9:16).
 *
 * To give a course the menu, add it to COURSE_PLACE. A lesson whose course is
 * not listed keeps its game's own title screen.
 */
interface Place {
  /** Where the sign's bottom edge and the middle of Play sit, in % of the
   *  picture's height: the sign covers the blank one painted in the picture,
   *  Play stands over the door. */
  wide: { sign: number; play: number };
  tall: { sign: number; play: number };
  /** The tall picture's own sky, above it on a very tall phone. */
  sky: string;
}

export const PLACES = {
  "counting-house": {
    wide: { sign: 60.3, play: 75.2 },
    tall: { sign: 60.4, play: 68.4 },
    sky: "#fbecc5",
  },
  "number-castle": {
    wide: { sign: 63.7, play: 76.8 },
    tall: { sign: 63.2, play: 71.2 },
    sky: "#dbdcf1",
  },
  "cake-house": {
    wide: { sign: 64.8, play: 77 },
    tall: { sign: 65, play: 73.2 },
    sky: "#d5e7d4",
  },
  "brick-house": {
    wide: { sign: 60.4, play: 75.4 },
    tall: { sign: 58.9, play: 67.8 },
    sky: "#f5e2dc",
  },
  "clock-house": {
    wide: { sign: 62.2, play: 75.8 },
    tall: { sign: 62.1, play: 73.3 },
    sky: "#e6daee",
  },
  "letter-house": {
    wide: { sign: 56.6, play: 75.4 },
    tall: { sign: 56, play: 67 },
    sky: "#c4e3dd",
  },
  "sound-stage": {
    wide: { sign: 55.6, play: 72.6 },
    tall: { sign: 54.8, play: 65 },
    sky: "#f9e2d4",
  },
  "word-workshop": {
    wide: { sign: 55.6, play: 70.6 },
    tall: { sign: 58.2, play: 68.6 },
    sky: "#fdf2d4",
  },
  "story-tree": {
    wide: { sign: 58.8, play: 75.4 },
    tall: { sign: 60.8, play: 69.8 },
    sky: "#e6d8ef",
  },
  "word-shop": {
    wide: { sign: 41.2, play: 70.6 },
    tall: { sign: 49.2, play: 65 },
    sky: "#f9dad7",
  },
  "little-airport": {
    wide: { sign: 61, play: 76.8 },
    tall: { sign: 57.2, play: 67.8 },
    sky: "#c7e2ed",
  },
  "little-town": {
    wide: { sign: 57.4, play: 73.4 },
    tall: { sign: 57.6, play: 68.2 },
    sky: "#f9ddc7",
  },
  "happy-home": {
    wide: { sign: 59.4, play: 75.4 },
    tall: { sign: 60.4, play: 71.8 },
    sky: "#d0e6d9",
  },
  "animal-barn": {
    wide: { sign: 57.6, play: 73.6 },
    tall: { sign: 59.4, play: 70.6 },
    sky: "#faecc9",
  },
  "discovery-dome": {
    wide: { sign: 60, play: 75.8 },
    tall: { sign: 64, play: 75.4 },
    sky: "#e6d8ef",
  },
  "puzzle-house": {
    wide: { sign: 59.4, play: 75.4 },
    tall: { sign: 61, play: 73.4 },
    sky: "#c8e3ee",
  },
  "sorting-shed": {
    wide: { sign: 51, play: 70.8 },
    tall: { sign: 53.4, play: 66.6 },
    sky: "#faedcb",
  },
  "lookout-lighthouse": {
    wide: { sign: 59, play: 75.8 },
    tall: { sign: 56.6, play: 73.2 },
    sky: "#c7e3ee",
  },
  "paint-studio": {
    wide: { sign: 59, play: 75.4 },
    tall: { sign: 60.6, play: 71.4 },
    sky: "#faecc8",
  },
  "craft-cottage": {
    wide: { sign: 59.4, play: 75 },
    tall: { sign: 60.2, play: 71.2 },
    sky: "#f9ddc9",
  },
  "little-theatre": {
    wide: { sign: 52.4, play: 69.2 },
    tall: { sign: 54, play: 67.2 },
    sky: "#e6d8ef",
  },
} as const satisfies Record<string, Place>;

type PlaceId = keyof typeof PLACES;

/** Which place each course (a title in shelfTitles.ts or seriesTitles.ts) uses. */
const COURSE_PLACE: Readonly<Record<string, PlaceId>> = {
  // counting things and knowing the numbers
  "Count It Up": "counting-house",
  "Number Match-Up": "counting-house",
  "Wild Numbers": "counting-house",
  // the order of numbers
  "Number Puzzles": "number-castle",
  // parties and food
  "Party Time Maths": "cake-house",
  // adding and taking away
  "My First Sums": "brick-house",
  // measuring, time, shapes and graphs
  "Measure It!": "clock-house",
  // reading: letters
  "Trace Your ABCs": "letter-house",
  "Letter Hide & Seek": "letter-house",
  "Hungry for Letters": "letter-house",
  "Under the Sea ABC": "letter-house",
  // sounds and rhymes
  "Sounds & Phonics": "sound-stage",
  "Rhyme Time": "sound-stage",
  // building words
  "Build-a-Word": "word-workshop",
  "Blend & Read": "word-workshop",
  "Word Builder": "word-workshop",
  // reading words, sentences and stories
  "Read & Spell": "story-tree",
  "Rainbow Words": "story-tree",
  // naming things
  "First Words": "word-shop",
  // our world: far places and big rides
  "Plane Adventure": "little-airport",
  "Up the Burj Khalifa": "little-airport",
  // the town and the people in it
  "Around Town": "little-town",
  // animals
  "Feed Me": "animal-barn",
  // science, nature and the past
  "Try It!": "discovery-dome",
  "Our World": "discovery-dome",
  // puzzles and building
  "Jigsaw Corner": "puzzle-house",
  "Tangram Builders": "puzzle-house",
  "Build with Bricks": "puzzle-house",
  // sorting and grouping
  "Sort & Group": "sorting-shed",
  "Sort & Spot": "sorting-shed",
  "Sort Two Ways": "sorting-shed",
  "Goes Together": "sorting-shed",
  // looking, comparing and finding
  "Look & Compare": "lookout-lighthouse",
  "Look & Find": "lookout-lighthouse",
  "Peek-a-Boo": "lookout-lighthouse",
  "Big and Small": "lookout-lighthouse",
  // painting and colours
  "Colours & Painting": "paint-studio",
  "Magic Fill": "paint-studio",
  "Paint by Number": "paint-studio",
  "Glow Studio": "paint-studio",
  "Brush Painter": "paint-studio",
  "Mix & Paint": "paint-studio",
  "Brush Strokes": "paint-studio",
  "Paint My Ride": "paint-studio",
  // shapes, paper and making things
  "Shape Scenes": "craft-cottage",
  "My Shapes": "craft-cottage",
  "Sticker Studio": "craft-cottage",
  "Make It": "craft-cottage",
};

/** What one lesson's start menu shows. */
export interface LessonMenu {
  place: PlaceId;
  /** The small line on the sign, e.g. "Count It Up". */
  course: string;
  /** The big line on the sign, e.g. "Missing Number". */
  lesson: string;
}

/** The painted menu of a lesson, or `undefined` for one that has none. */
export function menuPlaceFor(gameId: string, lesson: string | undefined): LessonMenu | undefined {
  const course = [...SHELF_TITLES, ...SERIES_TITLES].find((t) => t.ids.includes(gameId))?.title;
  const place = course ? COURSE_PLACE[course] : undefined;
  if (!course || !place || !lesson) return undefined;
  // "First Words: Animals" is only "Animals" under the small line "First Words",
  // and "Try It! Float or Sink" only "Float or Sink"
  const before = [`${course}: `, /[!?]$/.test(course) ? `${course} ` : `${course}: `];
  const said = before.find((b) => lesson.startsWith(b));
  const own = said ? lesson.slice(said.length) : lesson;
  return { place, course, lesson: own };
}
