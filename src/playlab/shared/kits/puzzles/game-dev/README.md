# Puzzles kit (PuzzleShell, usePuzzleBoard, Cheer, JfStage) — developer notes

> Folder: `src/playlab/shared/kits/puzzles/` · Root: `components/PuzzleShell.tsx` (`export function PuzzleShell`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the kit. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

This is a KIT, not a game. It gives:

1. **The picture-puzzle game frame** — `PuzzleShell`: pictures (home) → how hard (level picker) →
   one puzzle → star card, with history, lessons, How to Play, voice and best stars per picture and
   level. A game hands in its data, its level picker and its board.
2. **The shared drag-onto-a-board engine** — `usePuzzleBoard`: pick a piece from a box, drop it on an
   SVG board, the game's `judge` says where it goes; glides, confetti, teaching hand, last-piece cheer.
3. **Celebration pieces used far beyond the puzzles** — `Cheer.tsx` (`PieceBurst`, `RoundCheer`,
   `FinaleRain`, `useFinaleCheer`), `PieceMotion.tsx` (`GlideIn`, `IdleHand`), and the
   `jf-*` celebration CSS in `styles/puzzles.css`.
4. **The playroom world** — `JfStage.tsx` (`Playroom`, `LeavePill`).
5. **Board geometry** — `utils/mat.ts` (`measureMat`, `toMat`, `fromMat`, `centreIn`) and
   `utils/svgUrl.ts`.
6. **Jigsaw Fun's own data and layout** — `constants/jigsaw.ts` and most of `styles/puzzles.css`
   (these belong to one game but live here; see section 11).

From a child's side, a game on the full shell looks like this: a row of picture cards with best
stars; tap one, choose Easy / Medium / Hard on the shared `ChoiceScreen`; drag pieces from a box
beside the board onto the board; a wrong place sends the piece back with a thud (a miss); the last
piece triggers a star stamp, confetti and the picture's cast raining; then a star card with
"Play again", "Try <harder>", "Another picture" and "Back to Games".

### Games and cards built on the kit

Full shell (`PuzzleShell` + `usePuzzleBoard` + `createPuzzleStore`):

| Card id                                                   | Game folder                      | Pictures × levels                            |
| --------------------------------------------------------- | -------------------------------- | -------------------------------------------- |
| `jigsaw-fun` (lessons `jigsaw-fun-lion` … `-planet`)      | `src/playlab/games/jigsaw-fun`   | 6 pictures × 3 cuts (4 / 6 / 9 pieces)       |
| `tangram-town` (lessons `tangram-town-house` … `-square`) | `src/playlab/games/tangram-town` | 5 figures × 3 guides (colour / lines / none) |

Parts only (no shell):

| User                                                                                              | What it takes                                                                                                                              |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/playlab/shared/kits/ng/components/NgKit.tsx` (every NgShell game and series card)            | `PieceBurst`, `RoundCheer`                                                                                                                 |
| `src/playlab/shared/kits/ng/components/NgComplete.tsx`, `NgCheckpoint.tsx`                        | `FinaleRain`, `useFinaleCheer`                                                                                                             |
| `src/playlab/shared/kits/fruit-puzzles/components/PuzzleRound.tsx` (`fruit-easy`, `fruit-tricky`) | `TrayPiece`, `PieceBurst`, `BURST_MS`, `GlideIn`, `GLIDE_MS`, `IdleHand`, `utils/mat`                                                      |
| `src/playlab/shared/kits/bricks/BrickShell.tsx` (brick cards)                                     | `Playroom`, `LeavePill`, `useFinaleCheer`                                                                                                  |
| `src/playlab/shared/kits/show/components/ShowScreens.tsx`                                         | `FinaleRain`, `useFinaleCheer`                                                                                                             |
| `src/playlab/shared/worlds/NgWorlds.tsx`                                                          | `Playroom` (as `JigsawPlayroom`)                                                                                                           |
| `src/playlab/games/sort-two-ways`                                                                 | `PieceBurst`, `RoundCheer`, `FinaleRain`, `useFinaleCheer`, `Playroom`; re-exports `starsFor` from `constants/jigsaw.ts` (`boards.ts:436`) |
| `src/playlab/games/on-off`                                                                        | `PieceBurst`, `RoundCheer`, `FinaleRain`, `useFinaleCheer`, `Playroom`                                                                     |
| `src/playlab/games/feed-the-fish`                                                                 | `PieceBurst`, `BURST_MS`, `FinaleRain`, `useFinaleCheer`, `LeavePill`                                                                      |

Because `RoundCheer`/`PieceBurst` render `jf-cheer`, `jf-stamp`, `jf-bit` … and those classes are
defined only in `styles/puzzles.css`, that stylesheet is load-bearing for every NgShell game.

## 2. How it is wired into the portal

| Where                                             | What                                                                                                                  |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                          | none for the kit itself; see `jigsaw-fun` (`:278`) and `tangram-town` (`:287`).                                       |
| `src/constants/gameLessons.ts`                    | none for the kit; the two shell games split by picture (`:38`, `:46`).                                                |
| `src/features/super-admin/library/GamePlayer.tsx` | none directly; loads `JigsawFunGame` (`:446`) and `TangramTownGame` (`:449`).                                         |
| `src/playlab/shared/constants/howToPlay.ts`       | none for the kit; both shell games are in `GATED_GAMES` and `LESSON_HOME_GAMES` (`:1064-1065`).                       |
| `src/playlab/playlab.css:93`                      | imports `shared/kits/puzzles/styles/puzzles.css` (comment: Jigsaw Fun, celebration classes shared with Tangram Town). |
| public assets                                     | none of its own; `constants/jigsaw.ts` `pictureSrc` reads `public/games/blend-read/icons/<id>.svg`.                   |

## 3. File map

- `components/PuzzleShell.tsx` (232) — the game frame: `PuzzleShell`, `PuzzleLevelsProps`,
  `PuzzleRoundProps`, `PuzzleVoice`, history buckets.
- `components/PuzzleHome.tsx` — `PuzzleHome` (picture cards, best stars via `bestOf`), `PuzzleCard`.
- `components/PuzzleComplete.tsx` — `PuzzleComplete` (the star card), `PuzzleFinale`.
- `components/PuzzleStage.tsx` — `PuzzleStage` (plate, dots, board `-mat`, box, pills), `TrayPiece`.
- `components/PieceMotion.tsx` — `GLIDE_MS = 200`, `GlideIn`, `IdleHand`.
- `components/Cheer.tsx` (174) — `BURST_MS = 900`, `PieceBurst`, `STAMP_AT`, `RoundCheer`,
  `FinaleRain`, `useFinaleCheer`.
- `components/JfStage.tsx` — `Playroom` (memo, `roomy` adds window + shelf), `LeavePill`.
- `hooks/usePuzzleBoard.tsx` (274) — the board engine, `PuzzleBoardOptions`, `SOLVED_MS = 3300`.
- `store/puzzleStore.ts` — `createPuzzleStore`, `PuzzleState`, `PuzzleScreen`, `bestOf`.
- `constants/levels.ts` — `Level`, `LEVELS`, `LEVEL_NAMES`, `Verdict`, `harderThan`, `starsText`,
  `bestKey`, `cheerSeed`.
- `constants/jigsaw.ts` (330) — Jigsaw Fun's data and rules: `MODULES` (6 scenes), `GRIDS`, piece
  outlines (`piecePath`, `cutPaths`), `judgeDrop`, `trayOrder`, `checkJigsaw`, `starsFor`.
- `utils/mat.ts` — `ViewBox`, `MatFit`, `measureMat`, `toMat`, `fromMat`, `centreIn`.
- `utils/svgUrl.ts` — an SVG body as a CSS `url("data:…")`.
- `styles/puzzles.css` (863) — Jigsaw Fun's whole stylesheet (`jf-` prefix) plus the shared
  celebration classes.

## 4. Architecture

### 4.1 Screen flow

```
home (PuzzleHome) --pick picture--> level (game's Levels) --pick level--> play (game's Round)
   ^        ^                           |  ^                                  |
   |        +------- onBack/toHome -----+  +---- (Back pill: onHome) ---------+--> complete
   +------------------------------- "Another picture" / Back ------------------------+ (PuzzleComplete)
```

`PuzzleScreen = "home" | "level" | "play" | "complete"`. `PuzzleShell` renders one of them inside
`AnimatePresence` (no `mode`), each in a `${prefix}-layer` with `SCREEN_TRANSITION`.

`useGameSession({ screen, step: toBucket(screen), onHistoryPop: handlePop, onEnter: toHome,
silentScreen: "home" })`. Buckets: `home` → `"menu"`, `level` → `"level"`, `play` and `complete` →
`"play"`. `handlePop`: `"menu"` (or no module, or a lesson whose module differs) → home; `"level"` →
level; `"play"` → `play(level)` again.

### 4.2 State

`createPuzzleStore<M>({ name, modules, starsFor, legacy })` (`store/puzzleStore.ts:42`) returns a
zustand `persist` hook (name = `name`, no version).

| Field / action          | Meaning                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------- |
| `screen`                | `PuzzleScreen`                                                                              |
| `module: M              | null`                                                                                       | picked picture |
| `level: Level`          | `"easy"                                                                                     | "medium"       | "hard"` |
| `misses`                | wrong drops in this puzzle                                                                  |
| `best`                  | best stars per `bestKey(module, level)` (`"lion/easy"`)                                     |
| `setScreen(s)`          | raw screen change (history)                                                                 |
| `toHome()`              | home, misses 0                                                                              |
| `choose(m)`             | set module, go to `level`                                                                   |
| `play(level)`           | set level, misses 0, `play`                                                                 |
| `miss()`                | misses + 1 (not limited to the play screen)                                                 |
| `finish(module, level)` | only if `screen === "play"` and module/level match: keep the better stars, go to `complete` |

`partialize` keeps `best` only. `merge` (`puzzleStore.ts:81`): keeps keys in the known
picture/level set with values 1–3 (`numberMap`), and migrates the pre-level shape
(`best: { lion: 2 }`) by copying a picture's old stars to every level named in `legacy`.
`bestOf(best, module)` is the max over levels (the home card's stars).

### 4.3 Data model

The kit's shared terms (`constants/levels.ts`): `Level`, `LEVELS`, `Verdict = number | "miss" | null`
(place index, a wrong empty place, or "just goes back"), `cheerSeed(pictureIndex, level, extra)`
(numeric, because `cheerFor` with a string only uses the first letter).

A game supplies the rest through `usePuzzleBoard` callbacks: `judge(taken, piece, x, y)`,
`homeOf(taken, piece)`, `centreOf(place)`, `pieceArt(piece, role)`, `pieceBox(piece)`, the box
`order`, and the board `vb` in its own units.

Jigsaw Fun's data lives in `constants/jigsaw.ts`: `MODULES` (6 `Scene`s: lion, whale, unicorn,
train, cake, planet), `GRIDS` (2×2, 3×2, 3×3 — one per level), `CELL = 100`, `PIECE_PAD = 30`,
knobbed outlines from `piecePath`/`cutPaths` (cached per picture/level), `judgeDrop` (own cell →
the cell; another empty cell → `"miss"`; off board or filled → `null`), `trayOrder` (seeded shuffle,
never identity), `starsFor` (≤1 miss → 3, ≤5 → 2, else 1).

`checkJigsaw()` (`jigsaw.ts:285`) proves: one cut per level with more pieces each level, tray holds
every piece once and not in order, no `NaN` in paths, every drop at the middle and edges of a cell is
judged right, and no two pictures share a picture. **Nothing in the repo calls it**: the check must
be run by hand today (for example from a scratch test that imports it and expects `[]`).

### 4.4 Component tree

```
PuzzleShell { prefix, store, moduleIds, title, subtitle, tone, world, cards, Levels, Round,
              finale, starsFor, voice }
└─ GameStage > .{prefix}-root > AnimatePresence
   ├─ PuzzleHome { prefix, title, subtitle, tone, world, cards (one in a lesson), best,
   │               welcome, onPick, onExitPortal }  → NavPillButton "Back to Games"
   ├─ Levels { module, best, onPick: play, onBack: toHome, onExitPortal, gated }   (the game's)
   ├─ Round  { module, level, onMiss: miss, onSolved, onHome: toHome, onExitPortal } (the game's)
   │    └─ usePuzzleBoard(...) + PuzzleStage { prefix, stageRef, accent, world, say, solved,
   │         pieces, placed, boxLabel, tone, backAria, board, tray, onHome, onExitPortal }
   │         ├─ board (game SVG, gets board.svgRef)   ├─ tray of TrayPiece
   │         └─ children = board.layers (GlideIn, PieceBurst, RoundCheer, IdleHand, ghost)
   └─ PuzzleComplete { prefix, world, finale, level, stars, cheerId, afterCheer,
                       onPlay, onChoose (absent in a lesson), onExitPortal }
        └─ FinaleRain, frame (finale.art + finale.hero), StarRow, buttons
```

### 4.5 Shared code used

- `GameStage`, `NavPillButton`, `StarRow`, `ChoiceScreen` (in the games' level pickers),
  `TeachingHand` (inside `IdleHand`), `Confetti`, `CelebrationMotif`, `GodRays`, `Picture`.
- Hooks: `useGameSession`, `useGameLesson`, `useHowToPlay`, `useDragDrop` (`slopPx: 0`, drops only
  when `info.moved`), `useScheduler`, `useIdleHand`, `useStopVoiceOnLeave`, `useSayOnEnter`.
- Audio: `playClip`, `sayAfter`, `stopVoice`, `clipText`, `cheerFor`; SFX `playPickUpSound`,
  `playSnapSound`, `playStarPop`, `playThudSound`, `playCorrectSound`, `playCelebrationSound`,
  `playClickSound`.
- `shake` (`@shared/utils/shake`) for a missed piece in the box; `unit` (`@shared/utils/hash`);
  `cssVars`; `asRecord`/`numberMap` (`@shared/utils/persisted`).

## 5. Round lifecycle

Inside `usePuzzleBoard` (`hooks/usePuzzleBoard.tsx:194`):

1. **Open.** The game's `Round` mounts keyed by `${module}-${level}` (fresh state each time) and
   usually calls `useSayOnEnter([sayId])` for its instruction.
2. **Idle hand.** `useIdleHand(!solved && dragging === null && glides.length === 0, done)`: the first
   time in the session at once, later after 10 s untouched. `IdleHand` takes the next piece in `order`
   to `centreOf(homeOf(placed, next))`. The first time it shows in a puzzle the board says `idleId`.
3. **Pick up.** `pickUp` measures the board once (`measureMat`) and stores it in `fit`, sets the ghost
   scale, starts `useDragDrop`, plays pick-up. Nothing is measured on the drop frame.
4. **Drop.** `onDrop` (only if `info.moved`): convert to board units (`toMat`), `judge(taken.current,
…)`:
   - `"miss"` → thud, `missId` clip, `onMiss()` (store `miss`), shake the box piece.
   - `null` → nothing (the piece is just back in the box).
   - a place → `taken.current[place] = piece`; add a `GlideIn` from the finger to the place centre
     and a `PieceBurst` there; snap sound; star pop after 90 ms; remove the burst after
     `BURST_MS = 900`; after `GLIDE_MS = 200` `land()` writes `placed`.
5. **Last piece.** `land(..., last)` stamps a star at `STAMP_AT` of the board, then after 300 ms
   plays `playCorrectSound`, the `cheerId` clip and `sayAfter(madeId)`; `RoundCheer` shows (confetti,
   cast rain after 280 ms, stamp); after `SOLVED_MS = 3300` it calls `onSolved` → shell `finish()`.
6. **Star card.** `PuzzleComplete` mounts; `useFinaleCheer(cheerId, afterCheer)` speaks the cheer
   after 400 ms, then the celebration sound and `voice.finished(level)`. Stars = `starsFor(misses)`.
   Buttons: Play again (`play(level)`), Try harder (`harderThan(level)`), Another picture (not in a
   lesson), Back to Games.

`finish` ignores a call unless that very puzzle is still on screen, so a delayed `onSolved` after
the child pressed Back cannot jump to a star card.

## 6. Lessons

`PuzzleShell` reads `useGameLesson()`; `lesson = moduleIds.find(m => m === lessonKey)`. In a lesson:

- Home shows only that picture's card; tapping it runs `gate(go, lesson)` (How to Play) before the
  level picker. The game's `Levels` receives `gated` so it does not gate again.
- Without a lesson, the game's `Levels` gates on the picked level (`gate(..., level)`), so
  `howToPlay.ts` can give per-level steps (Tangram Town does).
- The star card has no "Another picture" (`onChoose` undefined).
- Back from a level picker goes home to that one card.

## 7. Audio

The kit has no clips of its own. It plays what a game passes in:

- `PuzzleVoice`: `welcome` (home, via `useSayOnEnter`), `picked(module)` (on picture pick),
  `finished(level)` (after the star-card cheer).
- `usePuzzleBoard`: `cheerId` (use `cheerFor(cheerSeed(...))`), `madeId`, `missId`, `idleId`.
- `PuzzleComplete` title is `clipText(cheerId)`; its cheer uses `cheerSeed(pictureIndex, level,
misses + 1)` so it usually differs from the board's.
- SFX listed in 4.5. No music.

## 8. Styling and layout

- `styles/puzzles.css` (863 lines), prefix `jf-`. Every class in `PuzzleShell`, `PuzzleHome`,
  `PuzzleStage`, `PuzzleComplete` and the ghost is built from the game's `prefix`
  (`${prefix}-mat`, `${prefix}-box`, `${prefix}-card` …), so each game styles them in its own CSS
  (`jf-` here, `tt-` in `tangram-town.css`).
- Global classes not prefixed per game: `jf-world`/`jf-wall`/`jf-window`/`jf-shelf`/`jf-table`
  (`Playroom`), `jf-cheer`, `jf-stamp-at`, `jf-stamp`, `jf-cast`, the `PieceBurst` bits
  (`--jf-dx`, `--jf-dy`, `--jf-spin`, `--jf-scale`, `--jf-delay`, `--jf-dur`, keyframes `jf-bit-fly`,
  `jf-ring`) and `GlideIn` (`jf-glide`). These are used by many other games.
- Accent colour: `--${prefix}-accent` set inline on the stage, the home cards and the star card.
- Sizes are in `cqh`/`cqw` of the stage; portrait: `@media (orientation: portrait)` (`puzzles.css:779`):
  board on top, box below, picker 2 × 3.
- Animations are CSS transform/opacity only (`jf-glide`, `jf-bit-fly`, `jf-sweep`) so they run on the
  compositor; `Playroom` is static and memoised.

## 9. How to extend

**A new picture-puzzle game on the full shell** (Tangram Town is the smallest example):

1. Data file in the game folder: a `ModuleId` union, the pictures, a `judgeDrop` that returns a
   `Verdict`, a `trayOrder` that never returns identity, a `starsFor`, and a self-check (copy
   `checkJigsaw`/`checkTangram`). Run the check by hand today; nothing calls it.
2. Store: `createPuzzleStore({ name: "<id>-progress", modules, starsFor, legacy: [] })`.
3. `Levels` component taking `PuzzleLevelsProps<M>` (normally `ChoiceScreen` + `LeavePill`; gate with
   `gate(() => onPick(level), level)` unless `gated`).
4. `Round` component taking `PuzzleRoundProps<M>`: call `usePuzzleBoard({...})`, render
   `PuzzleStage` with the board SVG (`svgRef={board.svgRef}`), a tray of `TrayPiece`, and
   `{board.layers}` as children.
5. Root: `PuzzleShell` with `prefix`, `cards`, `finale(module, level)`, `voice`.
6. CSS: copy the `tt-` rules for your prefix (`-root`, `-layer`, `-screen`, `-plate`, `-dots`, `-mat`,
   `-box`, `-tpiece`, `-ghost`, `-home-col`, `-cards`, `-card`, `-done-*`, `-frame*`) and import it in
   `playlab.css`.
7. Wire the card: `games.ts`, `GamePlayer.tsx`, `GameSceneIcons.tsx` (inline-styled icon),
   `howToPlay.ts` (`GATED_GAMES`, and `LESSON_HOME_GAMES` if split), optional lesson split in
   `gameLessons.ts` keyed by module id.

**Using parts only:** `RoundCheer` + `PieceBurst` for a round win, `FinaleRain` + `useFinaleCheer`
behind a star card, `Playroom` as a world. Make sure `puzzles.css` stays imported.

Keep in sync: a game's `ModuleId`s ↔ its lesson split keys ↔ `bestKey` in old saves (renaming a
picture id drops its saved stars, the merge only keeps known keys).

## 10. Gotchas

- `TrayPiece` is memoised: its `art` must be a stable element (rounds build tray art once with
  `useMemo`), or every drag re-renders the box.
- Measure on pick-up, not on drop (`utils/mat.ts` comment): a layout read in the drop handler stalls
  the frame the celebration starts on.
- `cheerFor` with a string seed uses only its first letter; always pass `cheerSeed(...)`.
- `finish` must stay guarded by screen + module + level, or a late `onSolved` pulls a child who left
  onto a star card.
- `svgUrl` only works for self-contained SVG; an `<image>` inside a CSS data URL does not load.
- `pictureSrc` (`jigsaw.ts:104`) hardcodes the Twemoji path, while `Picture` elsewhere prefers the
  Fluent 3D image (see section 11).
- Deleting or renaming anything `jf-` in `puzzles.css` breaks the celebrations of every NgShell game,
  brick card, Sort Two Ways, On & Off and Feed the Fish.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/puzzles/constants/jigsaw.ts:285` — `checkJigsaw()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `PieceMotion.tsx:53 HandPath`, `jigsaw.ts:22 Scene`, `jigsaw.ts:111 GRIDS`, `usePuzzleBoard.tsx:45 PuzzleBoardOptions`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 14 lines, 2 copies: `src/playlab/shared/kits/bricks/RoundWin.tsx:74-89` · `src/playlab/shared/kits/puzzles/components/Cheer.tsx:121-136`

<!-- /AUTO:DEAD-CODE -->

- `checkJigsaw` (`src/playlab/shared/kits/puzzles/constants/jigsaw.ts:285`) has no caller in the repo,
  so the data is never actually checked; run it from a shared check script or a test.

### Duplication

- `src/playlab/shared/kits/fruit-puzzles/components/PuzzleRound.tsx:81` re-implements most of
  `usePuzzleBoard` (fit on pick-up, glide, burst, idle hand, `taken` ref) because the hook has no
  "slide back to where it lay" path and no free-snap judge. Medium. Add an optional return-glide and
  a distance judge to `usePuzzleBoard` and use it there.
- `starsFor` rules exist in `constants/jigsaw.ts:326`, `games/tangram-town/constants/tangram.ts:514`
  and `shared/kits/ng/constants/kit.ts:34`, each with different thresholds. Low. If the difference is
  not deliberate, move one rule into `levels.ts`.

### Oversized / mixed responsibilities

- `src/playlab/shared/kits/puzzles/constants/jigsaw.ts` — Jigsaw Fun's data and rules live in the
  shared kit, while Tangram Town keeps its data in its own folder. Medium (the kit carries one game's
  content; Sort Two Ways even imports `starsFor` from it). Move it to
  `src/playlab/games/jigsaw-fun/constants/jigsaw.ts`, keep a re-export for `sort-two-ways`.
- `src/playlab/shared/kits/puzzles/styles/puzzles.css` (863 lines) — Jigsaw Fun's entire layout
  mixed with portal-wide celebration classes. Medium. Split into `celebrations.css` (kit, shared) and
  `jigsaw-fun.css` (game).

### Security

None found. `svgUrl` encodes only strings built from the games' own constants; persisted `best` is
validated in `merge`.

### Other issues noticed

- `src/playlab/shared/kits/puzzles/constants/jigsaw.ts:104` — `pictureSrc` hardcodes
  `/games/blend-read/icons/<id>.svg` (Twemoji) and bypasses `PictureArt`'s Fluent-first choice, so the
  jigsaw shows a flat picture while the cast, hero and card name use the 3D `Picture`. Low. Use the
  same source as `Picture`.
- `src/playlab/shared/kits/puzzles/store/puzzleStore.ts:67` — `miss()` counts on any screen (the NG
  store only counts during play). Low today (only the board calls it). Guard with
  `s.screen === "play"`.
- `src/playlab/shared/kits/puzzles/components/Cheer.tsx:13-16` — the header lists the old borrowers
  ("Count & Match and Number Hunt"); every NgShell game now uses these through `NgKit`. Low. Update
  the comment.
