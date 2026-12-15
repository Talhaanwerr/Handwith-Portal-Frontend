/**
 * GAMES SPLIT INTO LESSONS — from the Game Structure Plan ("How each game
 * splits"). Each lesson is one module / level / mode of an existing game,
 * with its own game id so the Library admin can pick it for a lesson.
 *
 * The game's content does not change: GamePlayer opens the parent game with
 * the lesson key (see @shared/lesson/GameLesson), and the game starts straight
 * in that part. The parent game stays as it was.
 *
 * `key` is the game's own id for that part (module id, level id, mode…).
 */
export interface GameLesson {
  /** The lesson's own game id, e.g. "cvc-match-a". */
  id: string;
  /** The game it is a part of, e.g. "cvc-match". */
  game: string;
  /** The game's own key for the part, e.g. "a". */
  key: string;
  /** The lesson's name on the shelf, e.g. "a words". */
  title: string;
}

const split = (game: string, parts: readonly (readonly [key: string, title: string])[]) =>
  parts.map(([key, title]): GameLesson => ({ id: `${game}-${key}`, game, key, title }));

export const GAME_LESSONS: readonly GameLesson[] = [
  // ── splits into 3–8 lessons ──────────────────────────────────────────────
  ...split("shape-match", [
    ["park", "Park"],
    ["farm", "Farm"],
    ["beach", "Beach"],
    ["garden", "Garden"],
    ["pond", "Pond"],
    ["forest", "Forest"],
    ["snow", "Snow"],
    ["night", "Night"],
  ]),
  ...split("jigsaw-fun", [
    ["lion", "Jigsaw Lion"],
    ["whale", "Jigsaw Whale"],
    ["unicorn", "Jigsaw Unicorn"],
    ["train", "Jigsaw Train"],
    ["cake", "Jigsaw Cake"],
    ["planet", "Jigsaw Planet"],
  ]),
  ...split("tangram-town", [
    ["house", "House"],
    ["fish", "Fish"],
    ["cat", "Cat"],
    ["arrow", "Arrow"],
    ["square", "Big Square"],
  ]),
  ...split("blend-read", [
    ["level1", "Level 1"],
    ["level2", "Level 2"],
    ["level3", "Level 3"],
    ["level4", "Level 4"],
    ["level5", "Level 5"],
  ]),
  ...split("cvc-match", [
    ["a", "a words"],
    ["e", "e words"],
    ["i", "i words"],
    ["o", "o words"],
    ["u", "u words"],
  ]),
  ...split("letter-tracing", [
    ["uppercase", "Big Letters"],
    ["lowercase", "Small Letters"],
    ["numbers", "Numbers 1–10"],
    ["sequencing", "Letter Order"],
  ]),
  ...split("math-maze", [
    ["one-five", "Maze Easy"],
    ["one-ten", "Maze Medium"],
    ["count-down", "Maze Tricky"],
    ["twos", "Maze Twos"],
  ]),
  ...split("food-sort", [
    ["colours", "Food Colours"],
    ["shapes", "Food Shapes"],
    ["sizes", "Food Sizes"],
    ["kitchen", "Kitchen"],
  ]),
  ...split("counting-numbers", [
    ["count", "Counting"],
    ["sequence", "Missing Number"],
    ["match", "Match"],
  ]),
  ...split("number-safari", [
    ["easy", "Safari Easy"],
    ["medium", "Safari Medium"],
    ["hard", "Safari Hard"],
  ]),
  ...split("color-shape-friends", [
    ["colors", "Rainbow Colours"],
    ["shapes", "Rainbow Shapes"],
    ["sorter", "Shape Sorter"],
  ]),
  ...split("sort-two-ways", [
    ["shapes", "Colours & Shapes"],
    ["animals", "Animals & Things"],
    ["sweets", "Sweets & Shoes"],
  ]),
  ...split("brick-abc-tower", [
    ["three", "ABC Tower 3"],
    ["five", "ABC Tower 5"],
    ["ten", "ABC Tower 10"],
  ]),
  // ── splits into 2 lessons ────────────────────────────────────────────────
  ...split("jungle-spy", [
    ["upper", "Jungle Spy ABC"],
    ["lower", "Jungle Spy abc"],
  ]),
  ...split("letter-hunt", [
    ["upper", "Letter Hunt ABC"],
    ["lower", "Letter Hunt abc"],
  ]),
  ...split("magnet-match", [
    ["lower", "Magnet Match (sounds)"],
    ["upper", "Magnet Match (names)"],
  ]),
  ...split("dino-dig", [
    ["feed", "Feed the Dinos"],
    ["stones", "River Crossing"],
  ]),
  ...split("feed-the-shark", [
    ["one", "Shark One by One"],
    ["both", "Shark Both"],
  ]),
  ...split("space-letters", [
    ["upper", "Space ABC Big"],
    ["lower", "Space ABC Small"],
  ]),
  ...split("ocean-abc", [
    ["five", "Ocean ABC 5 Times"],
    ["unlimited", "Ocean ABC Unlimited"],
  ]),
  ...split("ocean-hunt", [
    ["upper", "Ocean Hunt Big"],
    ["lower", "Ocean Hunt Small"],
  ]),
  ...split("pirate-match", [
    ["easy", "Pirate Match Easy"],
    ["hard", "Pirate Match Hard"],
  ]),
  ...split("door-count", [
    ["count", "Doors: Count"],
    ["compare", "Doors: More & Less"],
  ]),
  ...split("number-groups", [
    ["plates", "Count the Plates"],
    ["cards", "Number Cards"],
  ]),
  ...split("number-hunt", [
    ["find", "Find the Number"],
    ["boxes", "Group Boxes"],
  ]),
  ...split("pond-numbers", [
    ["quick", "Pond Quick Look"],
    ["more", "Pond One More"],
  ]),
  ...split("birthday-party", [
    ["each", "One for Each"],
    ["candles", "Candles on the Cake"],
  ]),
  ...split("rocket-countdown", [
    ["count", "Count Down"],
    ["fuel", "Fuel the Rocket"],
  ]),
  ...split("tiny-toy-shop", [
    ["pick", "Pick the Toys"],
    ["add", "Add Them Up"],
  ]),
  ...split("drum-beats", [
    ["little", "Little Beats"],
    ["big", "Big Beats"],
  ]),
  ...split("brick-count-sort", [
    ["sort", "Colour Sort"],
    ["tower", "Number Tower"],
  ]),
  ...split("number-train", [
    ["build", "Build the Train"],
    ["missing", "Missing Carriage"],
  ]),
  ...split("silly-robot", [
    ["fix", "Fix the Robot"],
    ["peek", "Robot Quick Look"],
  ]),
  ...split("shadow-match", [
    ["find", "Find the Shadow"],
    ["size", "Shadow Sizes"],
  ]),
  // Fruit Puzzles is already two games (fruit-easy, fruit-tricky)
  ...split("sort-it", [
    ["size", "Big or Small"],
    ["home", "Where It Lives"],
  ]),
  ...split("sock-case", [
    ["pair", "Find the Pair"],
    ["odd", "The Odd Sock"],
  ]),
  ...split("whats-inside", [
    ["peek", "Peek & Guess"],
    ["where", "Where Did It Go?"],
  ]),
  ...split("animal-repair", [
    ["missing", "What's Missing?"],
    ["silly", "Silly Mix-up"],
  ]),
  ...split("find-the-mouse", [
    ["peek", "Peek-a-Mouse"],
    ["count", "Count the Mice"],
  ]),
  ...split("brick-lab", [
    ["copy", "Copy the Design"],
    ["free", "Free Build"],
  ]),
  ...split("plane-trip", [
    ["bags", "Bag Match"],
    ["pack", "Pack for the Trip"],
  ]),
  ...split("plane-seats", [
    ["number", "Seat Numbers"],
    ["sums", "Ticket Sums"],
  ]),
  ...split("plane-snacks", [
    ["snacks", "Snack Trolley"],
    ["window", "Window Spy"],
  ]),
  ...split("burj-lift", [
    ["updown", "Up or Down?"],
    ["match", "Colour Floors"],
  ]),
  ...split("burj-towers", [
    ["tallshort", "Tall or Short?"],
    ["order", "Line Them Up"],
  ]),
  ...split("car-garage", [
    ["build", "Build the Car"],
    ["missing", "Missing Part"],
  ]),
  ...split("feed-the-fish", [
    ["everyone", "Feed Everyone"],
    ["colour", "Feed the Colour Fish"],
  ]),
  ...split("sesame-activities", [
    ["colours", "Colour Match"],
    ["snack", "Street Pals Snacks"],
  ]),
  // Magic Colours was rebuilt as the six Paint My Ride games (colours-*)
  // ── painting: three games, three lessons each ───────────────────────────
  ...split("magic-fill", [
    ["splash", "Colour Splash"],
    ["patterns", "Patterns & Glitter"],
    ["alive", "Bring It Alive"],
  ]),
  ...split("paint-number", [
    ["dots", "Match the Dot"],
    ["numbers", "Numbers 1 to 5"],
    ["mosaic", "Numbers 1 to 10"],
  ]),
  ...split("glow-studio", [
    ["trace", "Trace & Glow"],
    ["mirror", "Mirror Magic"],
    ["stamp", "Stamp the Night"],
  ]),
  // ── painting with a brush: three games, four lessons each ───────────────
  ...split("brush-painter", [
    ["dip", "Dip & Paint"],
    ["match", "Match the Dots"],
    ["rainbow", "Rainbow Brush"],
    ["sparkle", "Sparkle Brush"],
  ]),
  ...split("mix-paint", [
    ["orange", "Make Orange"],
    ["green", "Make Green"],
    ["purple", "Make Purple"],
    ["pink", "Make Pink"],
  ]),
  ...split("brush-strokes", [
    ["lines", "Straight Lines"],
    ["curves", "Curves"],
    ["zigzags", "Zigzags"],
    ["circles", "Circles"],
  ]),
  // ── comparing, measuring and sorting: three games with clay-kid guides ──
  ...split("look-compare", [
    ["large", "Large & Small"],
    ["same", "Same & Different"],
    ["long", "Long & Short"],
  ]),
  ...split("measure-it", [
    ["tall", "Tall & Short"],
    ["heavy", "Heavy & Light"],
    ["blocks", "Measure with Blocks"],
    ["tools", "Measuring Tools"],
  ]),
  ...split("sort-spot", [
    ["kind", "Sort by Kind"],
    ["type", "Sort by Type"],
    ["colour", "Sort by Colour"],
    ["odd", "Which One Doesn't Belong?"],
  ]),
];

export const GAME_LESSON_BY_ID: ReadonlyMap<string, GameLesson> = new Map(
  GAME_LESSONS.map((l) => [l.id, l])
);
