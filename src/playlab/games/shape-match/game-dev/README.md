# Shapes & Pictures (Leo's Puzzles) — developer notes

> Folder: `src/playlab/games/shape-match/` · Root: `ShapeMatchGame.tsx` (`export function ShapeMatchGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

The Library card is called "Shapes & Pictures"; the code, comments and voice lines call the game
"Leo's Puzzles" (Leo is the lion cub host). Both names mean this folder.

## 1. What the child does

A meadow with Leo the lion cub standing in it. The start screen (`ShapeHome`) is a shelf of eight
picture cards, one per module: The Park, The Farm, The Beach, The Garden, The Pond, The Forest, The
Snow, The Night (`MODULES` in `constants/modules.ts`). Any card can be picked in any order; a card
that has been finished keeps its colours and wears a tick, the rest sit behind a soft veil. A
two-tap "Start again" button wipes every tick (`RESET_ARM_MS = 4000` between the two taps).

Every module is the same six rounds (`ROUNDS_PER_MODULE = 6`, built by `roundsOf`):

| #   | Round id suffix | Kind       | What the child does                                                                              |
| --- | --------------- | ---------- | ------------------------------------------------------------------------------------------------ |
| 1   | `-match`        | `match`    | Drag (or tap, then tap) each of three shapes onto the outline of the same shape.                 |
| 2   | `-combine-a`    | `combine`  | "[shape] + [shape] + [shape] = ?" — pick the one card of four that has all three.                |
| 3   | `-combine-b`    | `combine`  | The same with the module's second set of three.                                                  |
| 4   | `-jigsaw`       | `jigsaw`   | The module's picture cut into three tall pieces, one missing; pick the missing piece from three. |
| 5   | `-picture`      | `scene`    | The picture with its things missing (sun, tree, ball…); drag each back into its gap.             |
| 6   | `-hello`        | `visitors` | Four animals wander in from the edges; tap each to say hello.                                    |

So the whole game is 8 modules × 6 rounds = 48 rounds. Wrong moves are never punished: a piece that
does not fit wiggles back to where it came from and Leo shakes his head ("leo-oops"); there is no
miss counter and no stars. After round 6 the module's "well done" card (`ModuleDone`) shows the
finished picture and offers the next picture or home.

The combining sets get harder down the list (later sets share a colour or repeat a shape; `night`
has "triangle-triangle-square" as its second set on purpose, see the comment at `modules.ts:128`).

## 2. How it is wired into the portal

| Where                                                        | What                                                                                                                                                              |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts:143`                                 | card `shape-match`, title "Shapes & Pictures", `category: "cognitive"`, glyph 🔺. Hidden on the shelf because the game is split (lesson cards replace it).        |
| `src/constants/gameLessons.ts:28`                            | split into 8 lessons: `shape-match-park`, `-farm`, `-beach`, `-garden`, `-pond`, `-forest`, `-snow`, `-night` (titles "Park" … "Night"). Each key is a module id. |
| `src/constants/shelfTitles.ts:207`                           | shelf "Shape Scenes" (`creativity`) holds the 8 lesson ids.                                                                                                       |
| `src/features/super-admin/library/GamePlayer.tsx:70`         | `"shape-match"` → `ShapeMatchGame`.                                                                                                                               |
| `src/playlab/shared/constants/howToPlay.ts:665`              | two steps (plain array, no per-module text). In `GATED_GAMES` (`:965`) and `LESSON_HOME_GAMES` (`:1066`).                                                         |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:191` | `ShapeMatchIcon` (`components/ShapeMatchIcon.tsx`); lesson cards inherit it.                                                                                      |
| `src/playlab/playlab.css:37`                                 | imports `games/shape-match/styles/shape-match.css`.                                                                                                               |
| `public/audio/leo/`                                          | 50 MP3s, every `leo-*` clip in the manifest is recorded. Also uses `instr-watch-carefully`. No `public/games/shape-match/` folder (all art is inline SVG).        |

## 3. File map

- `ShapeMatchGame.tsx` (464 lines) — root: store wiring, lessons, history, Leo's mood and lines,
  round timers (`handleSolved`), the screen router, the Back pill.
- `store/shapeStore.ts` — zustand store, persisted ticks (`finished`).
- `constants/modules.ts` (228) — the eight `MODULES`, the round types, `roundsOf`/`roundAt`, jigsaw
  and picture-round helpers (`missingPiece`, `jigsawChoices`, `loosePieces`), `askFor`.
- `constants/sets.ts` (210) — the 12 three-shape `SETS`, `CARD_COUNT = 4`, `answerCards` (the right
  card plus near misses: `recoloured`, `missingOne`, `reshaped`; right-card position dealt by `placeIn`).
- `constants/scenes.ts` (172) — `SCENES` (name, paper, band, `decor`, `pieces`), `spotsOf`, `decorOf`.
- `constants/visitors.ts` (126) — animal casts per scene, `visitorsOf` (edge, entrance, greeting, delay), `visitorCount`.
- `constants/things.ts` — `ThingId` union and `THING_NAMES`.
- `hooks/useCarry.ts` (412) — lift / carry / aim / snap / refuse for every board (drag, or tap-then-tap).
- `hooks/useDemoHand.ts` (117) — the "watch me" demo hand on teaching rounds.
- `components/Meadow.tsx` — sky and grass, mounted once behind every screen.
- `components/Leo.tsx` (406) — `Leo` (mood + speech bubble) and `LeoFigure`.
- `components/ShapeHome.tsx` — the shelf of eight pictures, ticks, two-tap reset.
- `components/MatchBoard.tsx` (277), `CombineBoard.tsx` (360), `JigsawBoard.tsx` (247),
  `SceneBoard.tsx` (278), `AnimalMeadow.tsx` (335) — the five round boards.
- `components/SceneArt.tsx` (342) — `SCENE_ART` drawings per `ThingId`, `Thing`, `ScenePicture`.
- `components/ModuleDone.tsx` (284) — the end-of-module celebration card.
- `components/Banner.tsx` — the instruction banner above a board.
- `components/ShapeMatchIcon.tsx` — Library card picture.
- `styles/shape-match.css` (1,366 lines) — every `sm-` rule and the `smicon-` icon rules.

No `NEW-CLIPS.json`, `HOW-TO-PLAY.json` or `cards/` notes in this folder.

## 4. Architecture

### 4.1 Screen flow

```
home (ShapeHome) --tap card--> [How to Play gate] --> play (round 0..5) --> done (ModuleDone)
   ^                                                     |                     |
   +------------------ Back pill / goHome ---------------+---- onHome ---------+
                                                         done --onNext--> play (next module,
                                                                          or same one in a lesson)
```

Store `screen`: `"home" | "play" | "done"`. Inside `play` the root keeps a local `phase`
(`"play" | "cheer" | "interlude"`): during `interlude` no board is mounted and Leo says what is
coming next.

`useGameSession({ screen, step: toBucket(screen), onHistoryPop: handlePop, onEnter: goHome })`:
buckets are `"menu"` (home) and `"play"` (play and done). Browser Back to `menu` calls
`interrupt()` then `goHome()`. `onEnter` always lands on the start screen (no `silentScreen` is
passed).

Screen changes cross-fade with `SCREEN_TRANSITION` (no `mode="wait"`). Boards inside `play` slide
with a nested `AnimatePresence mode="sync"` keyed by `seed` (`SLIDE`, 0.42 s).

### 4.2 State

`store/shapeStore.ts` — `useShapeStore`, `persist` name `shape-match-progress`, no version.

| Field / action       | Meaning                                                                       |
| -------------------- | ----------------------------------------------------------------------------- |
| `screen`             | `"home"                                                                       | "play" | "done"` |
| `module`             | open module index (0–7)                                                       |
| `round`              | round index in the module (0–5)                                               |
| `finished: string[]` | module ids finished at least once (the ticks)                                 |
| `openModule(index)`  | clamp index, `screen: "play"`, `round: 0`                                     |
| `nextRound()`        | `round + 1`, or at the end: add the module id to `finished`, `screen: "done"` |
| `nextModule()`       | next module's round 0, or `home` after the last                               |
| `goHome()`           | `screen: "home"`, `round: 0`                                                  |
| `resetAll()`         | clear `finished`, back to home, module 0                                      |

`partialize` keeps only `finished`. `merge` (`shapeStore.ts:67`) keeps string ids that still name a
module, de-duplicated; anything else is dropped.

Local state in the root that matters:

- `phase`, `aside` (`"none" | "yes" | "oops"`), `settled` (the seed Leo has finished looking at),
  `nudging` (idle hint on).
- `genRef` — a generation counter; `interrupt()` bumps it so a pending "next round" timer from a
  board that has been left does nothing.
- `solvedSeed` — the seed already counted as won, so a board's `onSolved` firing twice cannot skip
  a round (`handleSolved` returns early).
- `seed = moduleIndex * ROUNDS_PER_MODULE + round` — fixes cards, tray order and the missing piece;
  also the `cheerFor(seed)` seed.
- `teach = (inLesson || moduleIndex === 0) && round !== 2` — the demo hand runs on every round of the
  first module (and of any lesson) except the second combining round.

### 4.3 Data model

- `MODULES` (`modules.ts:84`): `{ id, title, scene, asks: [setId, setId] }`, 8 entries.
- `Round` union (`modules.ts:65`): `MatchRound { pieces }`, `CombineRound { set }`,
  `JigsawRound { scene }`, `SceneRound { scene }`, `VisitorsRound { scene }`. `roundsOf` builds the
  six once per module and caches them in `ROUNDS_BY_MODULE` (stable identity matters, see section 10).
- `SETS` (`sets.ts:43`): 12 `PieceSet { id, parts: Piece[3] }` where `Piece = { shape, hue }`.
  Shapes used: circle, square, triangle, rect, oval, star, heart, diamond, pentagon.
- `answerCards(set, seed)` (`sets.ts:200`): 4 cards, one `right`, three near misses (one recoloured
  part, one part missing, one part reshaped). The right card's position is dealt in blocks of four
  (`placeIn`) so it never sits in the same place more than twice running.
- `SCENES` (`scenes.ts:79`): per scene `paper`, `band`, `bandHeight`, `night?`, `decor` (always
  drawn) and `pieces` (what the picture round takes out). `spotsOf`/`decorOf` place them.
- Jigsaw: `JIGSAW_PIECES = 3`; `missingPiece(scene, seed)`, `jigsawChoices` (never in picture
  order). Picture round: `loosePieces` (never in gap order).
- Visitors: `CASTS` (4 animals per scene), `visitorsOf(scene, seed)` assigns a free edge per
  entrance type and rotates greetings by module; `visitorCount(scene)` hellos finish the round.

Answers are derived (the right card, the missing piece, which outline fits), never stored.
There is **no self-check function** for this game's data (no `checkRounds`-style proof as
GAME_DEV asks); nothing checks the sets, cards or scene spots today, so any data change must be
checked by playing it.

### 4.4 Component tree

```
ShapeMatchGame
└─ GameStage > .sm-root > .sm-canvas > .sm-stage
   ├─ Meadow                                  (always)
   ├─ ShapeHome { finished, only?, onOpen, onReset }          screen home
   ├─ .sm-slide (keyed by seed)                                screen play, phase !== interlude
   │   ├─ MatchBoard   { pieces, seed, locked, teach, onGreet, onWrong, onSolved }
   │   ├─ CombineBoard { set, seed, locked, teach, onWrong, onSolved }
   │   ├─ JigsawBoard  { scene, seed, locked, teach, onWrong, onSolved }
   │   ├─ SceneBoard   { round, seed, locked, teach, onGreet, onWrong, onSolved }
   │   └─ AnimalMeadow { scene, seed: moduleIndex, locked, onGreet, onSolved }
   ├─ ModuleDone { outing, index, hasNext, onNext, onHome }   screen done
   └─ Leo { mood, say }                                        while playing
└─ NavPillButton ("Back to Games" | "Back" | "Pictures"), tone "plum"
```

Every board uses `useCarry` (except `AnimalMeadow`, which is taps only) and shows a `Banner`.
`locked = phase !== "play"` blocks input while Leo cheers.

### 4.5 Shared code used

- `GameStage`, `NavPillButton`, `Button`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`.
- `useGameSession`, `useGameLesson`, `useHowToPlay().gate` (start of a module).
- `useScheduler` (all round timers; cleared on unmount).
- `@shared/utils/pointer` (`findDropTarget`, `registerTarget`, `toRootPoint`) inside `useCarry`.
- `@shared/art/shapes/ShapeArt`: `ShapeGlyph`, `Tick`, `Twinkle`. Note `ShapeGlyph` draws with the
  class `.sm-art`, which is defined in this game's CSS (`shape-match.css:149`) — see section 10.
- `@shared/utils/hash` `unit()` for every deal; `cheerFor`, `playClip`, `sayAfter`, `stopVoice`,
  `clipText`; SFX `playPickUpSound`, `playSnapSound`, `playThudSound`, `playClickSound`.
- `@shared/utils/persisted` `asRecord` in the store merge.
- Not used: `useDragDrop`, `useIdleHand`, `TeachingHand` (the game has its own `useCarry`,
  `useDemoHand` and idle nudge).

## 5. Round lifecycle

1. **Arrive.** `openModule` (or `nextRound`) changes `seed`; the board slides in. An effect resets
   `solvedSeed` and after `WATCH_MS = 1300` sets `settled` (Leo stops "watching" the new board).
   Another effect waits `ASK_AFTER_MS = 350` and queues the round line with `sayAfter(lineFor(round))`
   (`leo-match`, `leo-combine`, `leo-jigsaw`, `leo-scene-<scene>`, `leo-visitors`).
2. **Teach.** When `teach` is true the board runs `useDemoHand`: it says `instr-watch-carefully` and
   a hand walks the moves once.
3. **Idle nudge.** A window `pointerdown` listener restarts a `IDLE_HINT_MS = 4500` timer; when it
   fires `nudging` turns on (Leo points at where the answers are, never at the right one) and, except
   on the visitors round, `sayAfter("leo-hint")`.
4. **Input.** `useCarry` handles drag or tap-then-tap. `offer(id, hole, from)` checks `isOpen` and
   `fits`; a fit flies in (`FLIGHT_MS = 380`, snap sound) and calls the board's `onPlaced`; a refusal
   wiggles home (`SHAKE_MS = 560`, thud) and calls `onRefused`. Boards call the root's `onGreet`
   (`react`: Leo "yes" for `REACT_MS = 700`) per good piece and `onWrong` (`commiserate`: "leo-oops",
   Leo "oops" for `OOPS_MS = 900`) per refusal. `MatchBoard` says the shape name
   (`leo-shape-<shape>`, only for `SPOKEN_SHAPES`).
5. **Win.** The board calls `onSolved` → `handleSolved` (`ShapeMatchGame.tsx:263`): ignore if this
   seed was already won; `phase = "cheer"`, `playClip(cheerFor(seed))`.
   - Not the last round: after `CHEER_MS = 2100` → `phase = "interlude"`, the board unmounts, Leo
     waves and `sayAfter(nextLineFor(next))` ("leo-next-puzzle", "-jigsaw", "-picture",
     "-visitors" or "-more"); after `CHEER_MS + INTERLUDE_MS` (3100 ms) → `phase = "play"`,
     `nextRound()`.
   - Last round: after `CHEER_MS` → `nextRound()` sets `screen: "done"` and saves the tick.
     Every timer checks `alive()` (the generation) first.
6. **Done.** `ModuleDone` runs its beats (`BEATS` at 0/150/320/600/950/1250 ms): beat 1 says
   `leo-made-<scene>`, beat 5 `leo-hooray`. `onNext` → `nextModule()` (whole game) or
   `openModule(lessonIndex)` (lesson: the same picture again). `onHome` → `goHome()`.

Leo's `mood` is derived in priority order: cheer phase → `yes` aside → `oops` aside → interlude
(`wave`) → nudging (`point`) → watching (`watch`) → `idle`. His bubble shows `clipText` of the
cheer or of the next-line.

## 6. Lessons

`useGameLesson()` gives the lesson key (a module id); `lessonIndex = MODULES.findIndex(...)`.
In a lesson:

- `ShapeHome` gets `only={lessonIndex}` and shows just that card; tapping it gates How to Play
  (`gate(() => { interrupt(); openModule(lessonIndex) })`).
- `teach` is on for every round except round 2 (as in module 0 of the whole game).
- `ModuleDone` always has a "next", which replays the same picture.
- The Back pill reads "Back" (to the lesson's start screen) instead of "Pictures".
- `LESSON_HOME_GAMES` contains `shape-match`, so GamePlayer lets the lesson open on this start
  screen and the game shows the How to Play card itself.

## 7. Audio

All voice is the `leo-*` family in `src/playlab/shared/audio/manifest.json`, files in
`public/audio/leo/` (50, all recorded):

- home: `leo-home`, `leo-home-again`; rounds: `leo-match`, `leo-combine`, `leo-jigsaw`,
  `leo-scene-<scene>` ×8, `leo-visitors`; between rounds: `leo-next-puzzle`, `leo-next-jigsaw`,
  `leo-next-picture`, `leo-next-visitors`, `leo-next-more`; feedback: `leo-oops`, `leo-hint`;
  shapes: `leo-shape-<circle|heart|oval|rectangle|square|star|triangle>` (no diamond/pentagon —
  `MatchBoard` skips unspoken shapes); animals: `leo-hello-<animal>` ×13; done: `leo-made-<scene>` ×8,
  `leo-hooray`.
- `instr-watch-carefully` (demo hand).
- Cheers: `cheerFor(seed)` with a numeric seed, so the praise varies per round.
- SFX: `playPickUpSound`, `playSnapSound`, `playThudSound` (useCarry), `playClickSound` (pill).
- No music of its own. Nothing is unrecorded.

## 8. Styling and layout

- One file, `styles/shape-match.css`, prefix `sm-` (game) and `smicon-` (Library icon). The prefix
  is unique to this game, but `.sm-art` is also used by shared `ShapeGlyph`.
- Sizing unit: `--u: min(1cqh, 0.5625cqw)` (a 16:9 design unit); the portrait / squarish layout is
  `@container (max-aspect-ratio: 1 / 1)` (`shape-match.css:1107`) with `--u: min(1cqh, 1.5cqw)`.
- z-index layers: `.sm-leo` 6, `.sm-ghost` 40, `.sm-flight` 41, `.sm-reward` 50.
- The carried ghost is moved with CSS variables `--sm-x`/`--sm-y` written straight onto the element
  (no React render per move); its lean is a framer `useSpring` (`MAX_TILT` 15°).
- `.smicon-*` rules (`shape-match.css:1315-1366`) style the Library card picture.

## 9. How to extend

- **Add a module (picture):** add a `SceneId` and its entry to `SCENES` (`scenes.ts`), drawings for
  any new `ThingId` in `things.ts` + `SCENE_ART` (`SceneArt.tsx:245`), a cast in `CASTS`
  (`visitors.ts`), a `MODULES` entry with two set ids, the card tilt in `ShapeHome` `TILT` (one per
  card), and record `leo-scene-<id>` and `leo-made-<id>`. To expose it as a lesson add
  `["<id>", "<Title>"]` to `split("shape-match", ...)` in `gameLessons.ts` and the id to the "Shape
  Scenes" shelf. There is no self-check: play every round of the new module.
- **Add or change a combining set:** edit `SETS` (`sets.ts`); keep three parts, different enough for
  the module's place in the list. A new shape needs a path in `@shared/art/shapes` and, if it should
  be spoken, a `leo-shape-<shape>` clip and an entry in `MatchBoard`'s `SPOKEN_SHAPES`.
- **Add a round kind:** extend the `Round` union and `roundsOf` (`modules.ts:159`), raise
  `ROUNDS_PER_MODULE`, add a board under `components/`, render it in the root's `.sm-slide` block,
  and add lines to `lineFor` / `nextLineFor` (`ShapeMatchGame.tsx`) with recorded clips.
- **Timings:** `CHEER_MS`, `INTERLUDE_MS`, `REACT_MS`, `OOPS_MS`, `WATCH_MS`, `IDLE_HINT_MS`,
  `ASK_AFTER_MS` at the top of `ShapeMatchGame.tsx`; `SHAKE_MS`, `FLIGHT_MS`, `DROP_SLOP_PX` in
  `useCarry.ts`; `BEATS` in `ModuleDone.tsx`; the combine landing (`STAGGER_MS`/`FIRST_MS`/`TRAVEL_MS`) in
  `CombineBoard.tsx`.
- **Add a voice line:** add the clip to the manifest, record it into `public/audio/leo/`, and use
  `clipText(id)` for any on-screen text of it.
- Keep in sync: `MODULES` ↔ `gameLessons.ts` split ↔ `shelfTitles.ts` ↔ `leo-scene-*`/`leo-made-*`
  clips ↔ `SCENES` ↔ `CASTS` ↔ `TILT`.

## 10. Gotchas

- **Round identity must stay stable.** `roundsOf` caches the six rounds per module; an earlier
  version built fresh objects per call and effects keyed on the round re-fired and skipped a round
  (comments at `modules.ts:149` and `ShapeMatchGame.tsx:246`). `handleSolved` depends on the
  `nextLine` string, not the round object, for the same reason.
- **`solvedSeed` and `genRef` are load-bearing.** Removing either lets a board's repeated
  `onSolved` or a stale timer advance the wrong round.
- **`.sm-art` lives here but is shared.** `ShapeGlyph` (`src/playlab/shared/art/shapes/ShapeArt.tsx:37`)
  renders `className="sm-art"`; color-shape-friends, food-sort and sort-two-ways rely on that rule.
  Do not rename or delete it with this game.
- **The Library page does not load `playlab.css`.** `ShapeMatchIcon` uses `smicon-*` classes that only
  exist in `shape-match.css`, so on a fresh Library visit its sky/ground/banner sizes are missing (see
  section 11).
- `useCarry` measures against the board root, never the viewport, because the boards sit inside a
  transformed framer ancestor.
- The idle nudge listens on `window` (`pointerdown`, capture), so any tap anywhere resets it.
- The nested slide uses `mode="sync"` (allowed; the GAME_DEV ban is on `mode="wait"` for screens).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `SceneArt.tsx:245 SCENE_ART`, `modules.ts:159 roundsOf`, `scenes.ts:53 Spot`, `sets.ts:171 AnswerCard`, `useCarry.ts:62 CarryDrag`, `useCarry.ts:71 CarryFlight`, `useDemoHand.ts:40 DemoHand`

**Unused locals / parameters (tsc):**

- `src/playlab/games/shape-match/constants/modules.ts(185,30): error TS6133: 'scene' is declared but its value is never read.`

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 16 lines, 2 copies: `src/playlab/games/shape-match/components/MatchBoard.tsx:117-138,198-207,248-265` · `src/playlab/games/shape-match/components/SceneBoard.tsx:100-121,201-210,249-266`

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/shape-match/constants/modules.ts:185` — `missingPiece(scene, seed)` never reads
  `scene`; the result depends on `seed` only. Low. Drop the parameter (and from `jigsawChoices`
  callers) or use it.
- `src/playlab/games/shape-match/constants/things.ts:18,26,35` — `kite`, `lion`, `elephant` are in
  `ThingId` but no scene `decor`/`pieces` or cast uses them, so their drawings (e.g. `Kite`,
  `SceneArt.tsx:120`, mapped at `:253`) never render. Low. Remove them or use them in a scene.
- `src/playlab/games/shape-match/components/AnimalMeadow.tsx:80` — `brim` ternary has identical
  `"62%"` branches for `right` and the fallback. Low. Collapse to `edge === "left" ? "-62%" : "62%"`.
- `src/playlab/games/shape-match/components/MatchBoard.tsx:83` — comment says a shape belongs "in
  the same colour"; `fits` compares shape only. Low. Fix the comment.

### Duplication

- `src/playlab/games/shape-match/hooks/useCarry.ts:108` — a full drag engine (lift, ghost, slop,
  tilt spring) beside the shared `@shared/hooks/useDragDrop`; number-match's `RoundBoard.tsx` has
  the same tilt idea. Medium (two engines to keep fixed). Move the tap-then-tap and tilt features
  into `useDragDrop` or a shared wrapper, then use it here.
- Ghost / flight / tray JSX is repeated in `MatchBoard.tsx` (~199–269), `JigsawBoard.tsx`
  (~173–239) and `SceneBoard.tsx` (~202–270). Low. Extract a `CarryLayer` component.
- Banner text is typed in each board although `askFor` (`modules.ts:222`, used only by
  `SceneBoard.tsx:127`) and the manifest `leo-*` clips hold the same sentences. Low. Give
  `Banner` `clipText(lineFor(round))` so the plate and the voice cannot drift.
- `ModuleDone.tsx:181` ("You made the …!"), `:281` ("Hooray!") and `ShapeHome.tsx:142`
  ("Play with me!") are typed instead of `clipText(...)` of the matching clips. Low.

### Oversized / mixed responsibilities

- `src/playlab/games/shape-match/ShapeMatchGame.tsx` (464 lines) — timers, Leo's mood, the idle
  nudge, voice lines, lessons and the screen router in one component. Medium. Move the
  attention/celebration logic (`settled`, `nudging`, `handleSolved`, `mood`, `say`) into a
  `useLeoDirector(seed, round, …)` hook; keep the root as wiring + router.
- `src/playlab/games/shape-match/styles/shape-match.css` (1,366 lines) — one stylesheet for five
  boards, Leo, home, done and the Library icon. Low. Split per board, and move `.sm-art` to the
  shared art.
- `src/playlab/games/shape-match/hooks/useCarry.ts` (412 lines) and `AnimalMeadow.tsx`'s
  `arrival()` (`:73`, ~85 lines) are past the size guide. Low.

### Security

None found. Persisted state is validated in `merge` (`shapeStore.ts:67`); no HTML injection,
fetches, URLs or `postMessage`.

### Other issues noticed

- `src/playlab/games/shape-match/components/CombineBoard.tsx:218` — tapping the empty "?" slot
  calls `offer(right, SLOT, …)` with the RIGHT card, so a tap on the slot solves the puzzle without
  choosing anything. Medium. Make the slot accept only the card the child picked (`useCarry`'s
  `picked`), or do nothing.
- `src/playlab/games/shape-match/components/ShapeMatchIcon.tsx` (classes in
  `styles/shape-match.css:1315-1366`) — the Library page does not import `playlab.css`, so the card's
  `smicon-*` sizes and colours are missing on a fresh Library visit. Medium. Use inline styles like
  the other card icons.
- `src/playlab/games/shape-match/hooks/useCarry.ts:325-336` — `letGo` has no "moved" check; a plain
  tap on a tray piece lying within `DROP_SLOP_PX` (56 px) of an open hole counts as a drop.
  Low. Require movement past a threshold, as `useDragDrop` does.
- `src/playlab/games/shape-match/components/MatchBoard.tsx:93-98` — `onPlaced` marks the piece id,
  not the hole, as placed; correct only because the three match shapes always differ. Low.
- `src/playlab/games/shape-match/ShapeMatchGame.tsx:195-215` — the idle nudge is its own 4.5 s
  window timer, repeating after every touch; GAME_DEV's hint rule (`useIdleHand`: first at once,
  later after 10 s) is not followed. Low. Use `useIdleHand` / `handDelay`.
- `src/playlab/games/shape-match/styles/shape-match.css:505-511` — `.sm-ghost` is declared twice and
  carries a `filter: drop-shadow` on a moving element (GAME_DEV lag rule). Low. Merge and use a
  pre-drawn shadow.
- `src/constants/games.ts:145` names the card "Shapes & Pictures" while code, clips and
  `scenes.ts`'s header ("Shape Match") use other names. Low. Pick one name for docs and code.
