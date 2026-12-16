/**
 * THE SHELF TITLES — Part 1 of the Game Structure Plan ("Titles and their
 * lessons"), renamed for the shelf: every title on the Library shelf and the games that are its
 * lessons, in order, by learning category. Split games appear as their lesson
 * ids (see gameLessons.ts); games that stay whole appear as themselves.
 */
export interface ShelfTitle {
  title: string;
  category: "literacy" | "numbers" | "thinking" | "creativity" | "world";
  ids: readonly string[];
}

const range = (game: string, keys: readonly string[]) => keys.map((k) => `${game}-${k}`);

export const SHELF_TITLES: readonly ShelfTitle[] = [
  // ── Literacy ─────────────────────────────────────────────────────────────
  {
    title: "Trace Your ABCs",
    category: "literacy",
    ids: range("letter-tracing", ["uppercase", "lowercase", "numbers", "sequencing"]),
  },
  {
    title: "Letter Hide & Seek",
    category: "literacy",
    ids: [
      ...range("jungle-spy", ["upper", "lower"]),
      ...range("letter-hunt", ["upper", "lower"]),
      ...range("dino-dig", ["feed", "stones"]),
      ...range("space-letters", ["upper", "lower"]),
    ],
  },
  {
    title: "Hungry for Letters",
    category: "literacy",
    ids: [
      ...range("feed-the-shark", ["one", "both"]),
      ...range("brick-abc-tower", ["three", "five", "ten"]),
    ],
  },
  {
    title: "Sounds & Phonics",
    category: "literacy",
    ids: ["brick-first-sound", "phonics-show", "sound-show", "odd-sound", "magnet-match-lower"],
  },
  {
    title: "Under the Sea ABC",
    category: "literacy",
    ids: [
      ...range("ocean-abc", ["five", "unlimited"]),
      ...range("ocean-hunt", ["upper", "lower"]),
      "magnet-match-upper",
    ],
  },
  {
    title: "Build-a-Word",
    category: "literacy",
    ids: range("cvc-match", ["a", "e", "i", "o", "u"]),
  },
  {
    title: "Blend & Read",
    category: "literacy",
    ids: range("blend-read", ["level1", "level2", "level3", "level4", "level5"]),
  },
  {
    title: "Read & Spell",
    category: "literacy",
    ids: ["word-quiz", "brick-spell-words", ...range("pirate-match", ["easy", "hard"])],
  },
  {
    title: "Rhyme Time",
    category: "literacy",
    ids: [
      "rhyme-or-not",
      "rhyme-match",
      "rhyme-families",
      "rhyme-rocket",
      "silly-sandwich",
      "rhyme-detective",
      "finish-song",
      "rhyme-train",
      "magic-hat",
    ],
  },
  {
    title: "First Words",
    category: "literacy",
    ids: ["words-animals", "words-food", "words-home", "words-out", "words-body"],
  },
  // ── Numbers ──────────────────────────────────────────────────────────────
  {
    title: "Count It Up",
    category: "numbers",
    ids: [
      ...range("counting-numbers", ["count", "sequence", "match"]),
      ...range("door-count", ["count", "compare"]),
    ],
  },
  {
    title: "Number Match-Up",
    category: "numbers",
    ids: [
      ...range("number-groups", ["plates", "cards"]),
      ...range("number-hunt", ["find", "boxes"]),
      "number-match",
    ],
  },
  {
    title: "Wild Numbers",
    category: "numbers",
    ids: [
      ...range("number-safari", ["easy", "medium", "hard"]),
      ...range("pond-numbers", ["quick", "more"]),
    ],
  },
  {
    title: "Party Time Maths",
    category: "numbers",
    ids: [
      ...range("birthday-party", ["each", "candles"]),
      ...range("rocket-countdown", ["count", "fuel"]),
      ...range("math-maze", ["one-five", "one-ten", "count-down", "twos"]),
    ],
  },
  {
    title: "My First Sums",
    category: "numbers",
    ids: [
      ...range("tiny-toy-shop", ["pick", "add"]),
      ...range("drum-beats", ["little", "big"]),
      "brick-plus-tower",
      ...range("brick-count-sort", ["sort", "tower"]),
    ],
  },
  {
    title: "Number Puzzles",
    category: "numbers",
    ids: [
      ...range("number-train", ["build", "missing"]),
      ...range("silly-robot", ["fix", "peek"]),
      ...range("shadow-match", ["find", "size"]),
    ],
  },
  {
    title: "Measure It!",
    category: "numbers",
    ids: range("measure-it", ["tall", "heavy", "blocks", "tools"]),
  },
  // ── Thinking Skills ──────────────────────────────────────────────────────
  {
    title: "Jigsaw Corner",
    category: "thinking",
    ids: [
      ...range("jigsaw-fun", ["lion", "whale", "unicorn", "train", "cake", "planet"]),
      "fruit-easy",
      "fruit-tricky",
    ],
  },
  {
    title: "Tangram Builders",
    category: "thinking",
    ids: range("tangram-town", ["house", "fish", "cat", "arrow", "square"]),
  },
  {
    title: "Sort & Group",
    category: "thinking",
    ids: [
      ...range("sort-it", ["size", "home"]),
      ...range("food-sort", ["colours", "shapes", "sizes", "kitchen"]),
    ],
  },
  {
    title: "Sort & Spot",
    category: "thinking",
    ids: range("sort-spot", ["kind", "type", "colour", "odd"]),
  },
  {
    title: "Sort Two Ways",
    category: "thinking",
    ids: [...range("sort-two-ways", ["shapes", "animals", "sweets"]), "on-off"],
  },
  {
    title: "Look & Compare",
    category: "thinking",
    ids: range("look-compare", ["large", "same", "long"]),
  },
  {
    title: "Look & Find",
    category: "thinking",
    ids: [
      ...range("sock-case", ["pair", "odd"]),
      ...range("whats-inside", ["peek", "where"]),
      ...range("animal-repair", ["missing", "silly"]),
      ...range("find-the-mouse", ["peek", "count"]),
    ],
  },
  {
    title: "Build with Bricks",
    category: "thinking",
    ids: [...range("brick-lab", ["copy", "free"]), "brick-build-steps", "brick-pattern-wall"],
  },
  // ── Creativity ───────────────────────────────────────────────────────────
  {
    title: "Colours & Painting",
    category: "creativity",
    ids: ["color-paint", ...range("color-shape-friends", ["colors", "shapes", "sorter"])],
  },
  {
    title: "Magic Fill",
    category: "creativity",
    ids: range("magic-fill", ["splash", "patterns", "alive"]),
  },
  {
    title: "Paint by Number",
    category: "creativity",
    ids: range("paint-number", ["dots", "numbers", "mosaic"]),
  },
  {
    title: "Glow Studio",
    category: "creativity",
    ids: range("glow-studio", ["trace", "mirror", "stamp"]),
  },
  {
    title: "Brush Painter",
    category: "creativity",
    ids: range("brush-painter", ["dip", "match", "rainbow", "sparkle"]),
  },
  {
    title: "Mix & Paint",
    category: "creativity",
    ids: range("mix-paint", ["orange", "green", "purple", "pink"]),
  },
  {
    title: "Brush Strokes",
    category: "creativity",
    ids: range("brush-strokes", ["lines", "curves", "zigzags", "circles"]),
  },
  {
    title: "Shape Scenes",
    category: "creativity",
    ids: range("shape-match", [
      "park",
      "farm",
      "beach",
      "garden",
      "pond",
      "forest",
      "snow",
      "night",
    ]),
  },
  {
    title: "My Shapes",
    category: "creativity",
    ids: ["shape-circle", "shape-square", "shape-triangle", "shape-rectangle", "shape-star"],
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
  // ── The World Around Me ──────────────────────────────────────────────────
  {
    title: "Plane Adventure",
    category: "world",
    ids: [
      ...range("plane-trip", ["bags", "pack"]),
      ...range("plane-seats", ["number", "sums"]),
      ...range("plane-snacks", ["snacks", "window"]),
    ],
  },
  {
    title: "Up the Burj Khalifa",
    category: "world",
    ids: [
      ...range("burj-lift", ["updown", "match"]),
      ...range("burj-towers", ["tallshort", "order"]),
    ],
  },
  {
    title: "Around Town",
    category: "world",
    ids: [
      ...range("car-garage", ["build", "missing"]),
      ...range("feed-the-fish", ["everyone", "colour"]),
      ...range("sesame-activities", ["colours", "snack"]),
    ],
  },
];
