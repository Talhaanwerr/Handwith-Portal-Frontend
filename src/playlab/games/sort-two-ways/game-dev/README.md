# Sort Two Ways — developer notes

> Folder: `src/playlab/games/sort-two-ways/` · Root: `SortTwoWaysGame.tsx` (`export function SortTwoWaysGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

The child is in a playroom (Jigsaw Fun's `Playroom`, from the puzzles kit) with the shared
teacher. A checked board holds two grey trays, one above the other. Each tray opens with one
worked example and a black silhouette for each thing still to come. Beside the board: the
teacher's speech bubble ("Let's sort them by colour!"), a 2 × 2 bank of four white round
buttons with the loose things, and the teacher. The child drags each thing into its tray.

The idea is "one collection, two ways": a **set** of six things is sorted by one rule (e.g.
colour), then the board dims, the teacher rises and says "Now sort them another way!", and the
**same six things** are dealt again to be sorted by a second rule (e.g. shape).

- Right tray: the thing glides into its silhouette, confetti bursts from it, the word for the rule
  is said ("blue", "circle", "big", or on a kind board the thing's name, "frog"), the teacher hops.
- Wrong tray: a thud, "Hmm, that one goes in the other tray.", the thing glides back to the bank,
  and one **miss** is counted.
- Open ground or a tap: the thing glides back; nothing counted.
- After the second sort of a set: a star stamps on the board's corner and the set's things rain
  with confetti; then the next set (or the star card).
- End of the module: star card with 1–3 stars from misses, both sorts of the second set shown as
  mini trays, Play again / Another game / Back to Games.

Three modules, each 2 sets × 2 sorts = **4 boards** (`BOARDS = 4`), 12 boards in all
(`MODULES` in `constants/boards.ts:329`):

| Module (`ModuleId`) | Name / tag                                                | Set A                                                         | Set B                                          |
| ------------------- | --------------------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------- |
| `shapes`            | "Colours & Shapes" / "By colour, then by shape"           | blue/yellow circles and squares: colour → shape               | red/yellow triangles and stars: colour → shape |
| `animals`           | "Animals & Things" / "Animal or thing, then big or small" | frog, cat, ball, cup at two sizes: kind → size                | hen, dog, drum, box: kind → size               |
| `sweets`            | "Sweets & Shoes" / "By colour, then sweets or shoes"      | red/blue peppermint, gumdrop, trainer, sneaker: colour → kind | same kinds, other mix: colour → kind           |

Every board has two examples (one per tray) and four loose things (`LOOSE = 4`).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                  |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | card `sort-two-ways`, title "Sort Two Ways", `category: "cognitive"`, glyph 🔀. Hidden automatically (split); its three lessons show.                                                                                                 |
| `src/constants/gameLessons.ts`                           | `split("sort-two-ways", …)`: `sort-two-ways-shapes` "Colours & Shapes", `sort-two-ways-animals` "Animals & Things", `sort-two-ways-sweets` "Sweets & Shoes". Keys are `ModuleId`s.                                                    |
| `src/constants/shelfTitles.ts`                           | its own title "Sort Two Ways" (thinking): the three lessons, then `on-off`.                                                                                                                                                           |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"sort-two-ways"` → `import("@games/sort-two-ways/SortTwoWaysGame").then(m => m.SortTwoWaysGame)` (line ~453).                                                                                                                        |
| `src/playlab/shared/constants/howToPlay.ts`              | `"sort-two-ways"` entry, `default` + `modules.shapes                                                                                                                                                                                  | animals | sweets`. In `GATED_GAMES`and`LESSON_HOME_GAMES`. |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `SortTwoWaysIcon` (`components/SortTwoWaysIcon.tsx`, inline SVG of the board with Leo's shapes).                                                                                                                                      |
| `src/playlab/playlab.css`                                | `@import "./games/sort-two-ways/styles/sort-two-ways.css";`                                                                                                                                                                           |
| `public/games/sort-two-ways/`                            | none. All art is shared code.                                                                                                                                                                                                         |
| `public/audio/…`                                         | `sort2/*.mp3` (welcome, mode-_, by-_, another-way, wrong, done), `mouse/pick-one.mp3`, `instructions/watch-carefully.mp3`, `encouragement/*.mp3`, plus landing words under `words/`, `names/`, `leo/`, `blend/`. All present on disk. |

## 3. File map

- `SortTwoWaysGame.tsx` — root: `GameStage`, `useGameSession`, cross-fading router, lesson handling.
- `store/sortTwoWaysStore.ts` — zustand + `persist` (`sort-two-ways-progress`).
- `constants/boards.ts` (**527 lines**) — types, the six sets, `MODULES`, the answer functions (`attr`, `trayOf`, `looseOf`, `slotsOf`, `bankOrder`, `landingWord`), `starsFor` re-export, and the self-check `checkBoards`.
- `components/SortRound.tsx` (**586 lines**) — one set (two sorts): drag, glides, hand, phases, cheer; also `BankButton` (memoised) and `GlideThing` (WAAPI glide).
- `components/StwHome.tsx` — title + one card per module with a mini preview and best stars; the How to Play gate.
- `components/StwComplete.tsx` — star card and finale.
- `components/ThingArt.tsx` — draws a `Thing` (memoised); `shadow` draws the silhouette.
- `components/SortTwoWaysIcon.tsx` — Library card picture.
- `styles/sort-two-ways.css` (**746 lines**) — all `stw-` rules.
- No `NEW-CLIPS.json` or `HOW-TO-PLAY.json`.

## 4. Architecture

### 4.1 Screen flow

```
home ──module card (How to Play gate, mode clip)──▶ play (board 0..3) ──after board 3──▶ complete
 ▲ Back (any board)                                                                        │
 └────────────── Another game ◀────────────────────────────────────────────────────────────┤
                                                              Play again → play (board 0) ─┘
```

- `StwScreen = "home" | "play" | "complete"` (`store/sortTwoWaysStore.ts:9`).
- `toBucket` (`SortTwoWaysGame.tsx:20`): `home → "menu"`, everything else `"play"`.
- `useGameSession({ screen, step: toBucket(screen), onHistoryPop: handlePop, onEnter: toHome, silentScreen: "home" })`.
- `handlePop` (`:53`): in a lesson, a `play` bucket for another module restarts the lesson module;
  a `play` bucket with a module goes to `complete` if `board >= BOARDS`, else `play`; anything else
  goes home.
- `<AnimatePresence>` without `mode`; screens use `SCREEN_TRANSITION`. The play layer is keyed
  `${module}-${Math.floor(board / 2)}` — **one mount per set**, so both sorts of a set happen in
  the same `SortRound` and the second sort is dealt under the teacher's break.

### 4.2 State

`store/sortTwoWaysStore.ts`, `useSortTwoWaysStore`:

- `screen: StwScreen`; `module: ModuleId | null`; `board: number` (0–3: set `board / 2`, rule
  `board % 2`); `misses: number` (wrong drops this run); `best: Partial<Record<ModuleId, number>>`.
- `setScreen(s)`; `toHome()` (home, board 0, misses 0, keeps `module`); `start(m)` (module, board 0,
  misses 0, play); `advance()` — only when `screen === "play"`, moves `board` and switches to
  `complete` at `BOARDS`; `miss()` — only during play; `restart()`; `record(m, stars)` keeps the
  best.
- `persist` key `sort-two-ways-progress`, no `version`, `partialize` → `{ best }`, `merge` →
  `numberMap(asRecord(persisted)?.best, MODULE_IDS, 1, 3)`.
- The root reads the whole store with `useSortTwoWaysStore()` (no selector).

Local state in `SortRound`: `progress { board, placed, landed }` (sets are discarded when
`progress.board !== board`, so the second sort starts empty), `glides` (things in flight),
`bursts`, `hop`, `phase: "play" | "cheer" | "break" | "set"`, `stamp` (star position), `hand`,
`touched`. `landedRef` counts landings outside state so two glides finishing in one frame both
count.

### 4.3 Data model

`constants/boards.ts`:

- `Criterion = "colour" | "shape" | "kind" | "size"`; `Colour = red | blue | yellow`;
  `Shape = circle | square | triangle | star`; `Size = big | small`;
  `Kind = animal | thing | sweet | shoe`.
- `Look` — what a thing is drawn as: `shape`, `peppermint`, `gumdrop`, `trainer`, `sneaker`, or a
  Twemoji `PictureId` (`frog`, `cat`, `hen`, `dog`, `ball`, `cup`, `drum`, `box`).
- `KIND_OF` (`:42`) derives a thing's kind from its look; kind is never typed per thing.
- `Thing { id, look, colour?, shape?, size?, name }`, built by `shape()`, `pic()`, `sweetOrShoe()`.
- `Tray { value, example }`, `Board { id, criterion, clip, trays: [top, bottom] }`,
  `SortSet { id, things (6), boards: [first, second] }`,
  `SortModule { id, name, tag, aria, sets: [A, B] }`.
- `boardAt(module, n)` → `{ set, board, sort }`.

The answer is derived, never stored: `trayOf(board, thing)` (`:390`) = index of the tray whose
`value` equals `attr(thing, board.criterion)`. `looseOf` = things that are not an example;
`slotsOf(set, board, tray)` = the tray's example, then a silhouette for each loose thing that
belongs there; `bankOrder` = a fixed shuffle seeded from the board id (`seedOf` + shared `unit`),
never `Math.random`; `landingWord` = the rule's value, or the thing's name on a kind board
("shoe" for both shoe looks).

**Self-check.** `checkBoards()` (`:460`) returns problems (empty = fair): each module has
`BOARDS / 2` sets; unique set, board and thing ids; coloured shapes have colour and shape; the two
sorts of a set use different rules and group the things differently; every board's prompt clip
exists in `manifest.json`; the two trays take different values; every thing has exactly one right
tray; each example belongs in its tray and the two examples agree on the other rule (so the trays
show which rule is meant); exactly `LOOSE` loose things and each tray receives at least one; the
bank is exactly the loose things. **Nothing in the repository calls it** (no test, no script); it
was run from an outside harness when the boards were written, and today it must be run by hand.

### 4.4 Component tree

```
SortTwoWaysGame
└─ GameStage > .stw-root (container "stw") > CandyDefs, AnimatePresence
   ├─ StwHome {best, only?, onPick, onExitPortal}
   │    Playroom roomy, Teacher ("Pick one!"), title plate, one .stw-mode card per module
   │    (mini trays via slotsOf + ThingArt, StarRow best), NavPillButton "Back to Games"
   ├─ SortRound {module, board, onAdvance, onMiss, onHome, onExitPortal}
   │    Playroom, .stw-trail (4 stars), .stw-board (2 .stw-tray → .stw-slot → ThingArt / ThingArt shadow),
   │    .stw-side (bubble with clipText, .stw-bank → BankButton ×4, Teacher),
   │    GlideThing per glide, PieceBurst per burst, drag ghost, TeachingHand,
   │    RoundCheer (phase "set"), FigureBreak + Teacher (phase "break"), NavPillButton "Back", .stw-leave
   └─ StwComplete {module, misses, onPlayAgain, onChoose?, onExitPortal, onRecord}
        Playroom roomy, FinaleRain, Teacher (cheer), card: title, both sorts of set B as mini trays, StarRow, buttons
```

`ThingArt { thing, shadow? }` picks the drawing: `ShapeGlyph` with `SHAPE_HUE[colour]`;
`Peppermint`/`Gumdrop` with `SWEET_PAINT[colour]`; trainer = `VOCAB_ART.shoe`; sneaker = Twemoji
`shoe`; others = `Picture id={look}`. Blue shoes are the red drawing under `.stw-tint--blue`.

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `useGameLesson`,
  `useHowToPlay().gate` (called in `StwHome`, not the root).
- Puzzles kit pieces (see `../../../shared/kits/puzzles/game-dev/README.md`): `Playroom` from
  `kits/puzzles/components/JfStage`, `PieceBurst`, `RoundCheer`, `FinaleRain`, `useFinaleCheer`
  from `kits/puzzles/components/Cheer`, and `starsFor` from `kits/puzzles/constants/jigsaw`
  (re-exported by `boards.ts:436`).
- `Teacher` (`@shared/art/Teacher`), `FigureBreak`, `TeachingHand`, `NavPillButton` (tone `kitchen`), `StarRow`.
- `useDragDrop`, `registerTarget`, `toRootPoint`, `useIdleHand`, `useScheduler`, `useSayOnEnter`,
  `useStopVoiceOnLeave`.
- `clipText`, `playClip`, `sayAfter`, `wordClip`, `cheerFor`, SFX.
- Art: `CandyDefs`, `PALETTE`, `VOCAB_ART`, `Gumdrop`, `Peppermint` (`@shared/art/candy`),
  `ShapeGlyph` / `HUES` / `SHAPE_PATHS` (`@shared/art/shapes`), `Picture`, `unit` (`@shared/utils/hash`).

## 5. Round lifecycle

One `SortRound` mount covers a set (boards `2s` and `2s + 1`):

1. Deal: `useSayOnEnter([rule.clip])` says the board's prompt (e.g. `sort2-by-colour`) 450 ms in,
   queued behind the module card's `sort2-mode-*` line. The bubble shows `clipText(rule.clip)`.
   Bank buttons pop in one by one.
2. Hand: on board 0, untouched, nothing placed (`demo`), a timer at 900 ms measures the next move
   (`showNextMove`: first bank thing not placed → its silhouette slot) and queues
   `instr-watch-carefully`. Otherwise `useIdleHand(phase === "play" && !dragging && !busy && !solved, \`${board}:${placed.size}\`)`shows it after 10 s without a touch (at once if it is the game's first hint). A`resize`
   listener re-measures while the hand is up.
3. Pick-up: `pickUp` (only in phase `play`) → `start`, `touched`, hand off, `playPickUpSound`.
4. Drop: `drop(thing, target, info)` (`:226`). A tap does nothing. The carried size is read from the
   ghost. Right tray (`target === trayOf(rule, thing)`) → `placed` gets the id and a glide into the
   thing's slot starts. Wrong tray → `playThudSound`, `sort2-wrong`, `onMiss()`, glide back to its
   bank button. Open ground → glide back. `DROP_SLOP_PX = 30`.
5. `GlideThing` animates transform only (WAAPI, `GLIDE_MS` 220 ms, with a `setTimeout` backstop) and
   calls `glideDone`. For a glide home: `landedRef`/`progress.landed` grow, `playSnapSound`,
   `playStarPop` 90 ms later, `wordClip(landingWord(rule, thing))`, a `PieceBurst` for `BURST_MS`
   (900 ms), teacher hop 700 ms.
6. Fourth landing → `finishBoard` after `SOLVED_PAUSE_MS` (450 ms): phase `cheer`,
   `playCorrectSound`, the board's cheer (`cheerFor(moduleIndex * BOARDS + board)`).
   - First sort: at +1100 ms phase `break` (FigureBreak, teacher says `sort2-another-way`); at
     +2200 ms (`BREAK_SWAP_MS`) glides cleared and `onAdvance()` (same mount, next rule); at
     +3400 ms (`BREAK_MS`) phase `play`.
   - Second sort: a star stamps at the board's top-right (`RoundCheer` with 4 of the set's things
     raining), and `onAdvance()` after `SET_CHEER_MS` (3000 ms) — a new set mounts, or `complete`.
7. `StwComplete`: `stars = starsFor(misses)` (≤1 miss → 3, ≤5 → 2, else 1), `onRecord(module, stars)`
   in an effect (store keeps the best), `useFinaleCheer(cheer, "sort2-done")`.
   Play again → `restart()`; Another game → `toHome()` (hidden in a lesson); Back to Games → portal.

Saved: `best` stars per module only.

## 6. Lessons (split games only)

- `lesson = MODULE_IDS.find(m => m === useGameLesson())` (`SortTwoWaysGame.tsx:51`).
- The lesson opens on the home (`onEnter: toHome`; listed in `LESSON_HOME_GAMES`). `StwHome`
  gets `only={lesson}` and shows just that module's card; tapping it runs the How to Play gate,
  then the mode clip and `start`.
- Back on a board goes home (the lesson's one-card home). `StwComplete` gets no `onChoose`, so
  "Another game" is hidden. Play again replays the module.
- History: `handlePop` restarts the lesson module if the store holds another one.

## 7. Audio

All ids exist in `src/playlab/shared/audio/manifest.json` with MP3s on disk:

- Home: `sort2-welcome`, `mouse-pick-one` (borrowed from Where Is the Mouse?; also the teacher's
  bubble). Card tap: `sort2-mode-shapes|animals|sweets` (`MODE_CLIP` in `StwHome.tsx`).
- Board prompts (`Board.clip`): `sort2-by-colour`, `sort2-by-shape`, `sort2-by-kind-animals`,
  `sort2-by-size`, `sort2-by-kind-sweets`.
- `sort2-another-way` (`BREAK_CLIP`), `sort2-wrong` (`WRONG_CLIP`), `sort2-done` (`DONE_CLIP`),
  `instr-watch-carefully` (first demonstration).
- Landing words via `wordClip`: red, blue, yellow, circle, square, triangle, star, big, small,
  frog, cat, ball, cup, hen, dog, drum, box, peppermint, gumdrop, shoe — all mapped.
- Cheers: `cheerFor(number)` on boards and on the star card.
- On-screen words come from `clipText` (bubble, break label, star-card title), so text and voice
  match.
- SFX: `playPickUpSound`, `playSnapSound`, `playStarPop`, `playThudSound`, `playCorrectSound`,
  `playClickSound`; `useFinaleCheer` adds `playCelebrationSound`.
- `useStopVoiceOnLeave()` in `SortRound` silences the narrator when the round leaves (unless a newer
  screen has started speaking).
- No unrecorded clips found; no `NEW-CLIPS.json`.

## 8. Styling and layout

- `styles/sort-two-ways.css`, prefix `stw-` (grepped: unique in `src/playlab`).
- `.stw-root` is a size container (`container-type: size; container-name: stw`); the game sizes in
  `cqh`/`cqw`. One unit: `.stw-play { --slot: min(21cqh, 11cqw); --btn: calc(var(--slot) * 1.06) }`;
  portrait `--slot: min(23cqw, 10.6cqh)`.
- Landscape: board left, side column (bubble, bank, teacher) right; `.stw-main` starts at
  `top: max(66px, 17cqh)`. Portrait (`@media (orientation: portrait)`): column layout, trail at
  68 px, main at 124 px.
- Silhouette: `.stw-silhouette { filter: brightness(0) }`; blue shoes: `.stw-tint--blue`
  (`hue-rotate(218deg)`); small things: `.stw-art--small` (58 % box).
- The shared Teacher's `.dc-teacher*` classes are restated under `.stw-teacher-slot` and
  `.stw-break-teacher` (never bare), as `GAME_DEV.md` requires.
- z-index: `.stw-main` 3, `.stw-trail` 10, `.stw-glide` 35, home column 5, done centre 5, done
  teacher 4.
- Keyframes: `stw-now` (the current board's star in the trail). Everything else is Framer or WAAPI.
- `.stw-sr` is a visually hidden `aria-live` copy of the bubble text.

## 9. How to extend

- **Change or add a set:** edit/add a `SortSet` in `constants/boards.ts` (6 things, two boards with
  different criteria, an example per tray). A module must keep exactly two sets (`sets` is a tuple
  and `BOARDS = 4`). Run `checkBoards()` by hand (nothing runs it today) and expect `[]`.
- **Add a module:** extend `ModuleId`, add a `SortModule` to `MODULES`, add `MODE_CLIP[id]` in
  `StwHome.tsx` + the clip in `manifest.json`/`public/audio/sort2/`, card colours
  (`.stw-mode--<id>`), How to Play `modules.<id>`, and the lesson in `gameLessons.ts` +
  `shelfTitles.ts`. `cheerFor` seeds use `MODULE_IDS.indexOf`, so order matters only for variety.
- **Add a criterion:** extend `Criterion` and `attr()`; add a prompt clip; make sure
  `landingWord` returns words `wordClip` knows.
- **Add a look:** extend `Look` and `KIND_OF` (kind boards need it), and `ThingArt`'s `Drawing`.
- **Timings:** constants at the top of `SortRound.tsx` (`GLIDE_MS`, `BURST_MS`, `SOLVED_PAUSE_MS`,
  `BREAK_MS`, `BREAK_SWAP_MS`, `SET_CHEER_MS`), the 1100 ms cheer-to-break delay in `finishBoard`.
  `BREAK_MS` must match `FigureBreak`'s own 2.3 s.
- **Stars:** `starsFor` comes from the puzzles kit; changing it there changes Jigsaw Fun too.
- Keep in sync: board clips ↔ manifest (checked by `checkBoards`); module ids ↔ lesson keys ↔ How
  to Play ↔ `MODE_CLIP` ↔ CSS card variants.

## 10. Gotchas

- `checkBoards` is not run by anything in the repo.
- `SortRound` lives for a whole set; any new per-board state must be reset when `board` changes
  (copy the `progress.board === board` pattern), or it leaks into the second sort.
- `advance()` and `miss()` are guarded by `screen === "play"` so late timers from a leaving round
  do nothing; keep the guards.
- Glides finish through a `setTimeout` backstop (`GLIDE_MS + 60`) because a throttled tab may never
  fire the animation's `finish`; landings are counted in `landedRef` so two in one frame both count.
- `CandyDefs` must stay mounted in the root for the peppermint/gumdrop gradients.
- The Playroom's `jf-` rules are global (puzzles kit CSS); do not restyle them bare from here.
- The demo hand on board 0 is timed by its own 900 ms timer as well as `useIdleHand`; both are
  gated by `phase === "play"`.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/sort-two-ways/constants/boards.ts:460` — `checkBoards()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `boards.ts:26 Criterion`, `boards.ts:28 Shape`, `boards.ts:29 Size`, `boards.ts:30 Kind`, `boards.ts:33 Look`, `boards.ts:70 Tray`, `boards.ts:77 Board`, `boards.ts:87 SortSet`, `boards.ts:96 SortModule`, `boards.ts:358 LOOSE`, `boards.ts:375 attr`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkBoards` (`constants/boards.ts:460`) has no caller in the repo, so the data is never
  actually checked; run it from a shared check script or a test. `LOOSE` (`:358`) is used only
  by it.
- `SortTwoWaysGame.tsx:18` — orphan comment line about the screen transition (nothing follows it).
- `components/SortRound.tsx:290` — comment says the hand returns "whenever the child has been still
  for 7 s"; `useIdleHand` waits `IDLE_HAND_MS` = 10 s.

### Duplication

Compared with Sorting Food (`../../food-sort/game-dev/README.md`) and Sort It
(`../../sort-it/game-dev/README.md`): drag and drop is the shared `useDragDrop` in all three, and
this game's answer rule (`trayOf` from a criterion) is different from both others, so not reusing
Sorting Food's `SortingBoard` was deliberate. Copies around the drag:

- `components/SortRound.tsx:161-166` (`boxOf`) is the element-centre helper again (plus size); the
  shared one is `centreIn` in `src/playlab/shared/kits/ng/components/NgKit.tsx:45` — move it to
  `src/playlab/shared/utils/pointer.ts` and add a `boxIn` variant there.
- `components/SortRound.tsx:288-317` — demo timer + idle hand + resize re-measure is what
  `useHandAt(armed, resetKey, measure)` in `src/playlab/shared/hooks/useHandBetween.ts:25` already
  does; food-sort (`SortingBoard.tsx:227-259`) and sort-it (`SortBoard.tsx:124-145`) hand-roll it too.
- `components/SortRound.tsx:262-270` (`pickUp`) is the same 4-line pick-up handler as food-sort's
  `startDrag` and sort-it's `startDrag`.
- `components/SortRound.tsx:531-586` — `GlideThing` (WAAPI glide into a slot or back home with a
  completion callback) overlaps `slideBack` in `src/playlab/shared/utils/slideBack.ts`. Low; if a
  fourth game needs it, move `GlideThing` to `src/playlab/shared/components/game/`.
- `styles/sort-two-ways.css:66-68` `.stw-silhouette` repeats `.sf-silhouette` (food-sort) and the
  word-lesson kit's rule. Trivial.

### Oversized / mixed responsibilities

- `components/SortRound.tsx` (586 lines; `SortRound` itself ~376 lines, `:113-489`) holds the drop
  verdict, glide bookkeeping, the phase timer chain (`finishBoard`), hand timing and all rendering.
  Split: `GlideThing` + `BankButton` to their own files, the phase chain into a `useSetPhases`
  hook, the hand into the shared `useHandAt`.
- `constants/boards.ts` (527 lines) mixes data, rules and the checker; moving `checkBoards` (and
  `partitionOf`/`key`) to `constants/checkBoards.ts` keeps the data file readable.

### Security

None found. The persisted `best` map is validated in `merge` (`numberMap`, known modules, 1–3). No
`innerHTML`, `eval`, URL input, external links or fetches.

### Other issues noticed

- `components/StwComplete.tsx:132` — the button that goes back to this game's module cards is
  labelled "Another game"; the other sorting games say "Another module". Wording only.
