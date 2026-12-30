# Math Maze — developer notes

> Folder: `src/playlab/games/math-maze/` · Root: `MathMazeGame.tsx` (`export function MathMazeGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

A square grid of orange numbers on a building site (Word Site's backdrop). A start flag sits
in one corner and a 2 × 2 trophy (the prize) in the opposite corner. The child walks from the
flag to the prize by tapping the numbers **in order**, and each tap must be the next number
**and** sit right next to the last step (up, down, left or right — no diagonals).

- Right number: it stays lit on a pale green tile (the trail so far), throws a confetti puff,
  says its number (1–10 only), and the builder beside the board gives a thumbs-up.
- A **decoy** (the right value somewhere useless, or any wrong number off the path): "Try
  again!", a red cross stays on it and it can no longer be tapped; the builder shakes his head.
- A **path number tapped too early**: it only shakes (it will be right soon), still a miss.
- Halfway (`ceil(path.length / 2)` steps) and at the prize the board dims and the builder rises
  in a `FigureBreak` with a recorded cheer.
- **The end** (after the prize cheer): `GameEnd` over a garage with the builder cheering:
  confetti and falling stars, one more cheer, nothing to press. The Library's report (Home,
  Replay, Next lesson) opens over it. It gets 1–3 stars from wrong taps (0 = 3, 1–2 = 2,
  more = 1). One walk is one play.

Four runs, three mazes each (12 mazes in `MAZE_POOL`):

| Run (`LevelId`) | Plate            | Grid  | Numbers to tap                  | Path length | Halfway cheer after |
| --------------- | ---------------- | ----- | ------------------------------- | ----------- | ------------------- |
| `one-five`      | Easy, "1 → 5"    | 5 × 5 | 1, 2, 3, 4, 5                   | 5           | 3                   |
| `one-ten`       | Medium, "1 → 10" | 6 × 6 | 1 … 10                          | 10          | 5                   |
| `count-down`    | Tricky, "10 → 1" | 6 × 6 | 10 … 1                          | 10          | 5                   |
| `twos`          | Twos, "2 → 20"   | 6 × 6 | 2, 4 … 20 (decoys are even too) | 10          | 5                   |

Each play of a run deals the **next** maze of its pool (A → B → C → A …), remembered across
visits, so Replay and a later visit are new walks.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                        |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "math-maze"`, title "Math Maze", `category: "numbers"`, glyph 🧭. Hidden by `GAMES` because it has lessons; its four lesson cards are shown.                                                                           |
| `src/constants/gameLessons.ts`                           | `split("math-maze", …)`: `math-maze-one-five` "Maze Easy", `math-maze-one-ten` "Maze Medium", `math-maze-count-down` "Maze Tricky", `math-maze-twos` "Maze Twos". Key = `LevelId`.                                          |
| `src/constants/shelfTitles.ts`                           | "Party Time Maths" (numbers), after the Birthday Party and Rocket Countdown lessons.                                                                                                                                        |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"math-maze"` → `import("@games/math-maze/MathMazeGame")` → `MathMazeGame`.                                                                                                                                                 |
| `src/playlab/shared/constants/howToPlay.ts`              | `HOW_TO_PLAY["math-maze"]`: `default` + `modules["one-five" \| "one-ten" \| "count-down" \| "twos"]`. In `GATED_GAMES` and `LESSON_HOME_GAMES`.                                                                             |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"math-maze": MathMazeIcon` (from `components/MathMazeIcon.tsx`).                                                                                                                                                           |
| `src/playlab/playlab.css`                                | `@import "./games/math-maze/styles/math-maze.css";`                                                                                                                                                                         |
| `public/games/…`, `public/audio/…`                       | No `public/games/math-maze/`. Flag and trophy are Blend & Seek pictures (`public/games/blend-read/icons/`, via `Picture`). Voice from `public/audio/instructions/`, `public/audio/numbers/`, `public/audio/encouragement/`. |

## 3. File map

- `MathMazeGame.tsx` (150) — root: screen router, history buckets, lesson handling, `SiteScene` backdrop, the end.
- `store/mazeStore.ts` (67) — zustand + `persist` store (`useMazeStore`).
- `constants/mazes.ts` (376) — the 12 mazes, `MAZE_POOL`, `LEVEL_ORDER`, `mazeFor`, the maze readers (`sequenceOf`, `pathOf`, `pathFor`, `startOf`, `prizeOf`, `isNeighbour`, …), `checkMaze`, `starsFor`.
- `components/MazeBoard.tsx` (469, biggest TSX) — one maze: memoised `MazeCell`, tap rules, the idle hand, celebrations, pills.
- `components/MazeScreens.tsx` (138) — `SplashScreen`, `PickScreen` (shared `ChoiceScreen`).
- `components/MazeWorker.tsx` (67) — the builder (`SiteWorker`) with a mood → pose + motion, optional speech bubble.
- `components/MazePreview.tsx` (110) — the home screen's 4 × 3 mini maze, built from the board's own tile classes.
- `components/MazeTitle.tsx` (32) — "Math Maze ① → ⑩" title with number badges and an arrow.
- `components/MathMazeIcon.tsx` (164) — Library card picture (`Diorama`, `Picture`).
- `styles/math-maze.css` (661) — all styles, prefix `mz-`.
- No `NEW-CLIPS.json` / `HOW-TO-PLAY.json` in this folder.

## 4. Architecture

### 4.1 Screen flow

```
splash ──Play──▶ pick ──plate (How to Play gate)──▶ play ──prize + cheer──▶ done
  ▲               │ Back                              │ Back pill → pick         (the end, no buttons)
  └───────────────┘                                    │ Back to Games → portal
```

- `MazeScreen = "splash" | "pick" | "play" | "done"` in the store; changed by `setScreen`,
  `begin(level)` and `finish()`.
- `useGameSession({ screen, step: toBucket(screen), onHistoryPop: handlePop, onEnter: () => setScreen("splash"), silentScreen: "splash" })`.
  Buckets: `splash → "menu"`, `pick → "pick"`, `play`/`done → "play"`. `handlePop("play")`
  shows `play` (or restarts the lesson's level, see 6).
- Router: `<AnimatePresence>` without `mode`, every screen wrapped in a `motion.div` with the
  shared `SCREEN_TRANSITION` (exit takes no taps). The board is keyed `play-${maze.id}`.
- `SiteScene` (`@shared/worlds/SiteScene`) sits behind every screen.

### 4.2 State

`store/mazeStore.ts`, `useMazeStore` (zustand `persist`), read field by field with selectors:

- `screen: MazeScreen`.
- `level: LevelId` — run being played (default `"one-five"`).
- `round: number` — which play of the run this is; picks the maze via `mazeFor(level, round)`.
- `misses: number` — wrong taps in this walk.
- `best: Partial<Record<LevelId, number>>` — best stars per run (written, never read; see 11).
- `played: Partial<Record<LevelId, number>>` — mazes finished per run.
- `setScreen(s)`.
- `begin(level)` — `round = played[level] ?? 0`, `misses = 0`, `screen = "play"`.
- `addMiss()` — +1.
- `finish()` — `screen = "done"`, `best[level] = max(best, starsFor(misses))`,
  `played[level] = round + 1`.

Persist: name `"math-maze-progress"`, no `version`, `partialize` keeps `best` and `played`;
`merge` rebuilds them with `numberMap(saved?.best, LEVEL_ORDER, 0, 3)` and
`numberMap(saved?.played, LEVEL_ORDER, 0, 100000)` from `@shared/utils/persisted`.

`MazeBoard` local state: `done` (steps walked), `misses` (local, only re-arms the hand),
`crossed: Set<"r,c">`, `popAt`, `jumping`, `oops`, `breakOn`, `won`, `hand` (root-relative
point or null); refs `alive`, `cellRefs`, `tapRef`.

### 4.3 Data model

`constants/mazes.ts`:

- `Cell = number | "S" | "P"`; `Maze = { id, from, to, step?, grid }`; `Pos`, `Step`.
- Twelve constants `ONE_FIVE_A/B/C`, `ONE_TEN_A/B/C`, `COUNT_DOWN_A/B/C`, `TWOS_A/B/C`.
  `ONE_TEN_A` is the reference video's maze (its one diagonal step removed); the first maze of
  the first three runs is hand-made, the rest came from a generator outside the repo.
- `MAZE_POOL: Record<LevelId, Maze[]>`, `LEVEL_ORDER`, `mazeFor(level, round)` (wraps).
- The answer is **never stored**: `sequenceOf(maze)` lists the numbers (step 1, -1 or
  `maze.step`), and `pathOf(maze)` walks from the start, each time taking the one unused
  neighbour holding the next number; it throws if there are zero or several.
- `PATHS` — `pathOf` for every maze, built once at module load; `pathFor(maze)` reads it.
- `checkMaze(maze)` returns a list of problems (empty = fair): grid not square, not exactly
  one start, prize not a square, `pathOf` failure (zero or two candidates for a step), last
  step not touching the prize, a path number with no decoy copy elsewhere. It is **not
  called in the repo**; the header says it is run by `scratchpad/mmcheck`, which is outside
  the repo. Only the `pathOf` part runs at load (through `PATHS`), and it throws. Today the
  rest must be run by hand.
- `starsFor(misses)`.

### 4.4 Component tree

```
MathMazeGame
└─ GameStage > .mz-root
   ├─ SiteScene (backdrop; its own .cv-site-crew hidden)
   ├─ SplashScreen { onStart, onExitPortal }    (Back to Games pill, sign with MazeTitle big, MazeWorker "wave", MazePreview, Play)
   ├─ PickScreen { onPick, onBack }             (ChoiceScreen<LevelId>, OPTIONS, tone "builder")
   ├─ MazeBoard { maze, onMiss, onWon, onBack, onExitPortal }
   │   ├─ NavPillButton "Back" + .mz-leave.pl-exit-pill "Back to Games"
   │   ├─ .mz-side: MazeTitle { from, to }, ProgressBar, MazeWorker { mood }
   │   ├─ .mz-board (CSS grid, --mz-n): .mz-start, .mz-prize (spans --mz-span), MazeCell × n
   │   │     MazeCell { r, c, value, on, crossed, pop, onTap, register } (memo, plain button)
   │   ├─ TeachingHand (in .mz-hand-big) when `hand` is set
   │   └─ FigureBreak > MazeWorker { mood: "cheer", say } while `breakOn`
   └─ GameEnd { world: .mz-done-worker > MazeWorker "cheer", cheerId, stars }
```

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `useGameLesson`, `useHowToPlay().gate`.
- `NavPillButton` and `ChoiceScreen` (tone `"builder"`), `ProgressBar`, `GameEnd` (the end),
  `FigureBreak` (mid-game and final cheer), `TeachingHand` (guide hand), `useScheduler`,
  `handDelay` / `markHandShown` from `@shared/hooks/useIdleHand` (the game times its own hand),
  `toRootPoint`, `cssVars`.
- Worlds and art: `SiteScene` (`@shared/worlds/SiteScene`, Word Site's site), `SiteWorker`
  (`@shared/worlds/construction/SiteCrew`), `ct-panel-paper` (`shared/styles/construction.css`),
  `ConfettiPuff` (`@shared/art/counting/Placement`), `CrossMark`, `Picture` (`flag`, `trophy`).
- Audio: `playClip`, `sayAfter`, `clipText`, `cheerFor`; SFX `playPlaceSound`,
  `playCorrectSound`, `playIncorrectSound`, `playCelebrationSound`, `playClickSound`.

## 5. Round lifecycle

1. `begin(level)` (after the How to Play gate) → `screen = "play"`; `MazeBoard` mounts for
   `mazeFor(level, round)`. Nothing is said on entry.
2. **Hand**: an effect (deps `done`, `misses`, `locked`, `next`) waits `handDelay()` — 0 for
   the game's first hint, 10 s after that — then `pointAtNext()` measures the next path cell
   and shows `TeachingHand` there, `markHandShown()`, and on step 0 plays
   `instr-watch-carefully`. A second timer re-measures after `HAND_SETTLED_MS` (700 ms, the
   tiles' pop-in); a `resize` listener keeps it on the cell. Every tap re-arms the wait.
3. **Tap** (`MazeCell` → stable `onTap` → `tapRef.current` → `tap(p, value)`): ignored while
   `locked` (`breakOn || won`) or on a walked/crossed cell.
   - Wrong (`value !== next.value` or not `isNeighbour(p, last)`): `playIncorrectSound`,
     `instr-try-again`, `onMiss()` (store `addMiss`); a path cell shakes (`el.animate(SHAKE)`),
     any other cell is added to `crossed`; builder `oops` for `OOPS_MS` (600).
   - Right: `done + 1`, hand hidden, `popAt` (confetti puff), builder `cheer` for `JUMP_MS`
     (1100), `playPlaceSound`, `number-<n>` if n is 1–10.
     - Last step: `won = true`; after 450 ms `playCelebrationSound`,
       `sayAfter(cheerFor(maze.id))`, `FigureBreak`; when both the cheer and `BREAK_MS`
       (2400) are done and the board is still mounted → `onWon()` (store `finish`).
     - Halfway step: `playCorrectSound`; after 350 ms `playCelebrationSound`,
       `sayAfter(cheerFor(half))`, `FigureBreak` until 350 + `BREAK_MS`.
     - Otherwise `playCorrectSound`.
4. `finish()` banks stars and `played`; the root shows `GameEnd` with `starsFor(misses)`. Its
   cheer is the one after the prize cheer in `CHEER_IDS`.
5. Replay in the Library's report remounts the game on the splash; the next `begin(level)` deals
   the next maze of the pool. A walk left by Back does not count, so the same maze comes back
   next time.

## 6. Lessons (split games only)

`useGameLesson()` in `MathMazeGame`; `lesson = LEVEL_ORDER.find((l) => l === lessonKey)`.

- The game opens on the splash (it is in `LESSON_HOME_GAMES`); Play calls
  `gate(() => begin(lesson), lesson)` — no picker.
- `toPick` (the board's Back pill) goes to `splash`.
- `handlePop`: `menu` or `pick` → `splash`; `play` with another level in the store →
  `begin(lesson)`.

## 7. Audio

All ids are in `src/playlab/shared/audio/manifest.json` and their MP3s exist:

- `instr-watch-carefully` (with the first hint of each maze), `instr-try-again` (every wrong
  tap) — `public/audio/instructions/`.
- `number-1` … `number-10` — `public/audio/numbers/` (`numberClip` in `MazeBoard.tsx`).
  12–18 have no recording; `number-20` does exist but is not used (see 11).
- Cheers: `cheerFor(half)` at halfway, `cheerFor(maze.id)` at the prize
  (`public/audio/encouragement/`); the builder's bubble shows `clipText` of the same id.
- The end: the cheer after `cheerFor(maze.id)` in `CHEER_IDS`.
- No voice on the splash or picker.
- SFX: `playPlaceSound`, `playCorrectSound`, `playIncorrectSound`, `playCelebrationSound`,
  `playClickSound`. Music via `useGameSession` (silent on `splash`).
- Unrecorded clips: none used.

## 8. Styling and layout

- `styles/math-maze.css`, prefix `mz-` (no other `mz-` rules in `src/playlab`). It also uses
  `.cv-site-crew` (hidden under `.mz-root`) and the shared `.pl-*` classes (`pl-exit-pill`,
  `pl-cs-btn--twos` paint under `.mz-pick`, `pl-hand` under `.mz-hand-big` / `.mz-home-hand`).
- Sizing rule (header comment): the board is a square from the smaller free side.
  Landscape: `.mz-play { --mz-board: min(100dvh - 16px, 100vw - 104px - var(--mz-gap) - var(--mz-side-w) - 16px, 640px) }`,
  board on the left, a side column (`--mz-side-w: clamp(120px, 22vw, 300px)`) with title, bar
  and builder; the 104px left padding keeps the board clear of the Back pill.
- `.mz-board` is a CSS grid of `--mz-n` × `--mz-n`; cells place themselves with `--mz-r` /
  `--mz-c`, the prize spans `--mz-span`; glyph size `calc(var(--mz-board) / var(--mz-n) * 0.5)`.
  Gaps and padding are a fraction of the board so a 6 × 6 cell stays about 48px on 568 × 320.
- `@media (orientation: portrait)`: the side column becomes a row above the board,
  `--mz-board: min(100vw - 24px, 100dvh - 68px - 110px - 36px, 640px)`, home screen grid
  areas `sign / maze / worker play`.
- `@media (prefers-reduced-motion: reduce)` stops the home ring and Play glow.
- Keyframes: `mz-home-ring` (preview's next tile), `mz-home-glow` (Play button).
- z-index is low and local: `.mz-says` 1, `.mz-home-hand` 2, `.mz-done-worker` 1.
- `.mz-board.mz-home-maze` needs two classes to beat `.mz-board`'s size later in the file.
- The guide hand is drawn at twice the shared size and darker under `.mz-hand-big`.

## 9. How to extend

- **Add a maze to a run**: add a `Maze` constant in `constants/mazes.ts` (unique `id`, `from`,
  `to`, `step` for twos, square `grid` with one `"S"` and a square block of `"P"`), add it to
  that run's array in `MAZE_POOL`, then run `checkMaze` on it by hand and expect `[]` (there
  is no in-repo runner today — call it from a scratch script). An ambiguous path makes `pathOf` throw at
  module load and the whole game fails to open.
- **Add a run**: extend `LevelId`, `MAZE_POOL`, `LEVEL_ORDER` (also the store's `merge` keys),
  `OPTIONS` in `MazeScreens.tsx` (+ a `.mz-pick .pl-cs-btn--<variant>` paint), then
  `gameLessons.ts`, `shelfTitles.ts`, `HOW_TO_PLAY["math-maze"].modules`.
- **Bigger grids**: sizes follow `--mz-n`, but check the 568 × 320 phone — a 6 × 6 cell is
  already near the 44–48px floor.
- **Voice more numbers**: record `number-<n>` and widen `numberClip` in `MazeBoard.tsx`.
- **Timings**: `HAND_SETTLED_MS`, `BREAK_MS`, `JUMP_MS`, `OOPS_MS` and the 450 / 350 ms delays in `MazeBoard.tsx`.
- **Stars**: `starsFor` in `constants/mazes.ts`.
  Keep in sync: maze data ↔ `checkMaze` ↔ `LEVEL_ORDER` / store `merge` ↔ picker `OPTIONS` ↔
  How to Play modules ↔ lesson ids.

## 10. Gotchas

- The tap rule is "next number AND next to the last step". `pathOf` proves only one cell can
  satisfy it at each step, which is why `tap()` compares value + neighbour instead of the exact
  path cell. Changing the rule means changing both.
- A path number tapped early must never be crossed out — it only shakes (comment in `tap`).
- `MazeCell` is memoised and gets stable callbacks (`onTap` via `tapRef`, `register`);
  passing inline handlers again re-renders every cell per tap (the lag GAME_DEV describes).
- The final `onWon` waits for both the cheer's `sayAfter` promise and `BREAK_MS`, and is
  skipped if the board was left (`alive`); the store's `finish` / `addMiss` themselves have no
  `screen === "play"` guard (Number Safari's store has one), so keep the `alive` check.
- The board's backdrop is `SiteScene`, whose `cv-*` styles live in Word Site's
  `src/playlab/games/cvc-match/styles/cvc-match.css`; `.mz-root .cv-site-crew { display: none }`
  hides its own bricklayer. The notice board uses `ct-panel-paper` from
  `src/playlab/shared/styles/construction.css`.
- The builder moves with multi-keyframe tweens (`MOVES` in `MazeWorker.tsx`), never springs.
- Screens cross-fade (no `mode="wait"`): waiting once stranded the finish card on screen.
- `played` survives reloads, so a child returning to a run gets its next maze, not maze A.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/math-maze/constants/mazes.ts:346` — `checkMaze()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `mazes.ts:49 Step`, `mazes.ts:237 MAZE_POOL`, `mazes.ts:256 sequenceOf`, `mazes.ts:267 cellAt`, `mazes.ts:309 pathOf`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 15 lines, 2 copies: `src/playlab/games/food-sort/styles/food-sort.css:298-312` · `src/playlab/games/math-maze/styles/math-maze.css:290-304`

<!-- /AUTO:DEAD-CODE -->

- `checkMaze` (`constants/mazes.ts:346`) has no caller in the repo, so the data is never
  actually checked; run it from a shared check script or a test. Its header
  (`mazes.ts:15-16`) says it is run by `scratchpad/mmcheck`, which is not in the repo. Only the
  `pathOf` part runs (through `PATHS`, `mazes.ts:330-334`) and it throws at import. Decoy,
  prize-shape and "last step touches the prize" checks are unenforced for the next person.
  Add a script under `scripts/` (or a dev-only assertion over `MAZE_POOL`).
- `store/mazeStore.ts:19, 48, 56, 61` — `best` is written and persisted but nothing reads it
  (the end uses `starsFor(misses)`). Show it on the picker or drop it.
- `MathMazeGame.tsx:29-35` — an orphaned comment describing a local screen-transition constant
  that no longer exists (the file uses the shared `SCREEN_TRANSITION`). Remove it.

### Duplication

- `components/MazeBoard.tsx:57-64, 262` — the `SHAKE` keyframes and `el.animate` call
  re-implement `shake()` from `src/playlab/shared/utils/shake.ts`. Use the shared one.
- `components/MazeBoard.tsx:47-51` — a private `numberClip` (1–10); Number Safari has another
  with a different range (`number-safari/components/LevelScreen.tsx:39-43`). A shared helper
  that checks the manifest would serve both.

### Oversized / mixed responsibilities

- `components/MazeBoard.tsx:164-469` — `MazeBoard` is about 300 lines: hand timing (217-247),
  tap judging + scoring + celebration timers (249-322) and rendering. Move the hand into a
  small hook and the judging (`value === next.value && isNeighbour`) into a pure function in
  `constants/mazes.ts`, leaving the component to render and schedule.

### Security

None found. Client-only; persisted `best` / `played` are validated in `merge`
(`store/mazeStore.ts:57-64`). No HTML injection, fetches or URL input.

### Other issues noticed

- `components/MazeBoard.tsx:47-51` — `number-20` is recorded (`public/audio/numbers/20.mp3`, in
  the manifest) but `numberClip` only voices 1–10, so the twos run's final step is silent and
  the "Only 1 to 10 are recorded" comment is stale. Allow 20 (or check the manifest).
- `components/MazeBoard.tsx:346` — in a lesson the Back pill's aria-label still says "Back to
  choosing a maze" although it goes to the title. Pass the label in (Number Safari does this).
- `components/MazeBoard.tsx:288, 339` — `cheerFor(maze.id)` reads only the first letter of a
  string seed (`src/playlab/shared/audio/cheers.ts:39`), so every maze of a run gets the same
  prize cheer (`one-*` and `twos-*` "You did it!", `count-down-*` "Well done!"). Use a numeric seed.
