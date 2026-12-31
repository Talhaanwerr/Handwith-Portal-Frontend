# Number Safari — developer notes

> Folder: `src/playlab/games/number-safari/` · Root: `NumberSafariGame.tsx` (`export function NumberSafariGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

A counting game on a 16:9 "TV activity" canvas. The child picks one of three safaris (runs),
then plays six levels in a row. Every level is one of two puzzles:

- **count** — a picture with some things in it (ants, stars, apples …). The child taps the
  number that says how many. The right number gets a green ring; up to five things are
  scattered in fixed shapes, more than five line up in rows. One level (`hard-balls-10`) adds
  two decoy acorns that must not be counted.
- **sequence** — a line of things, each carrying a number, one of them a black circle. The
  child drags a number into the gap, or just taps it and it flies there.

A wrong number shakes, then stays faded (`ns-bubble--crossed`, opacity 0.4, no pointer
events) and cannot be tapped again; it counts one miss. A right
answer plays a place sound, the number's recording (if one exists), a cheer, star burst,
ripple and confetti; on levels marked `teacher` the Key Quest teacher jumps and shows the
cheer in a bubble.

**The end** (after the last level): `GameEnd` over the park painting: the teacher cheering, light,
confetti and falling stars, "Well done!" said, nothing to press. The Library's report (Home,
Replay, Next lesson) opens over it with this run's 1–3 stars.

| Run (`Difficulty`) | Name on plate    | Range                    | Levels | Kinds                               | Choices per level |
| ------------------ | ---------------- | ------------------------ | ------ | ----------------------------------- | ----------------- |
| `easy`             | Easy, "1 – 5"    | 1–5                      | 6      | 3 count + 3 sequence (lines of 3)   | 2                 |
| `medium`           | Medium, "1 – 10" | 1–10                     | 6      | 3 count + 3 sequence (lines of 5)   | 3                 |
| `hard`             | Hard, "10 – 50"  | 10–50, steps of 5 and 10 | 6      | 3 count + 3 sequence (lines of 4–5) | 4                 |

18 levels in total (`RUNS` in `constants/levels.ts`). Stars: 0 misses = 3, 1–2 misses = 2,
more = 1 (`starsFor`).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "number-safari"`, title "Number Safari", `category: "numbers"`, glyph 🐜. Not `hidden` in the data, but `GAMES` hides it because it has lessons; its three lesson cards are shown.                                                                                                      |
| `src/constants/gameLessons.ts`                           | `split("number-safari", …)`: `number-safari-easy` "Safari Easy", `number-safari-medium` "Safari Medium", `number-safari-hard` "Safari Hard". Key = `Difficulty`.                                                                                                                             |
| `src/constants/shelfTitles.ts`                           | "Wild Numbers" (numbers), with the two Pond Numbers lessons.                                                                                                                                                                                                                                 |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"number-safari"` → `import("@games/number-safari/NumberSafariGame")` → `NumberSafariGame`.                                                                                                                                                                                                  |
| `src/playlab/shared/constants/howToPlay.ts`              | `HOW_TO_PLAY["number-safari"]`: `default` + `modules.easy/medium/hard` (all four lists are the same two lines). In `GATED_GAMES` and `LESSON_HOME_GAMES`.                                                                                                                                    |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"number-safari": NumberSafariIcon` (from `components/NumberSafariIcon.tsx`).                                                                                                                                                                                                                |
| `src/playlab/playlab.css`                                | `@import "./games/number-safari/styles/number-safari.css";`                                                                                                                                                                                                                                  |
| `public/games/…`, `public/audio/…`                       | No `public/games/number-safari/` folder. Pictures come from `public/games/blend-read/icons/*.svg` (via `Picture`), the teacher photo from `public/games/asset/teacher.jpg` (via `Teacher`). Voice from `public/audio/instructions/`, `public/audio/numbers/`, `public/audio/encouragement/`. |

## 3. File map

- `NumberSafariGame.tsx` (193) — root: screen router, history buckets, lesson handling, the in-play Back / Back to Games pills.
- `store/numberSafariStore.ts` (52) — zustand store (`useSafariStore`), session only.
- `constants/levels.ts` (368) — all 18 levels as data, the `Level` types, `numbersFor`, `SCATTER_MAX`, `RUNS`, names/ranges, `runLength`, `starsFor`.
- `components/LevelScreen.tsx` (484, biggest) — one level of either kind: answer logic, drag/tap, flight, win celebration, plus the private `Gap`, `SequenceScene`, `CountScene`.
- `components/SafariScreens.tsx` (169) — `SplashScreen`, `DifficultyScreen` (shared `ChoiceScreen`), `CompleteScreen` (`GameEnd`).
- `components/NumberBubble.tsx` (70) — the number circle button (`forwardRef`, Framer shake / spring).
- `components/SceneArt.tsx` (41) — `Thing` (the ant from `@shared/art/counting/CountingArt`, or a `Picture`) and `Spark` (star-burst piece).
- `components/NumberSafariIcon.tsx` (77) — Library card picture (`Diorama` from `IconParts`, private `NumberPip`).
- `styles/number-safari.css` (891) — all styles, prefix `ns-`.
- No `NEW-CLIPS.json` / `HOW-TO-PLAY.json` in this folder.

## 4. Architecture

### 4.1 Screen flow

```
splash ──Play──▶ pick ──plate (How to Play gate)──▶ play (level 0..5) ──last level──▶ complete (GameEnd → the report)
  ▲               │ Back                              │ Back pill
  └───────────────┘                                    └──────────▶ pick
```

- `SafariScreen = "splash" | "pick" | "play" | "complete"` lives in the store; `setScreen`,
  `beginRun` and `nextLevel` change it.
- `useGameSession({ screen, step: toBucket(screen), onHistoryPop: handlePop, onEnter: () => setScreen("splash"), silentScreen: "splash" })`.
  Buckets: `splash → "menu"`, `pick → "pick"`, `play`/`complete → "play"`. `handlePop` maps
  them back; on `"play"` it shows `complete` if `levelIndex >= total`.
- Lesson: `lesson` = the lesson key if it is a key of `RUNS`. Splash Play then calls
  `gate(() => pick(lesson), lesson)` (no picker); history `menu`/`pick` go to `splash`; a pop
  into `play` with another run in the store restarts the lesson's run (`beginRun(lesson)`).
- The router is `AnimatePresence mode="sync" initial={false}` with a private `SLIDE`
  transition (in from the right, out to the left, 0.5 s). Each level is keyed
  `level-${difficulty}-${levelIndex}`, so every level mounts clean.

### 4.2 State

`store/numberSafariStore.ts`, `useSafariStore` (zustand, session only):

- `screen: SafariScreen` — current screen.
- `difficulty: Difficulty` — run being played (default `"easy"`).
- `levelIndex: number` — 0-based level in the run.
- `misses: number` — wrong answers this run.
- `setScreen(s)`.
- `beginRun(d)` — `difficulty = d`, `levelIndex = 0`, `misses = 0`, `screen = "play"`.
- `nextLevel()` — no-op unless `screen === "play"` (a late timer from a level that was left
  must not move the game on). Past the last level: `screen = "complete"`.
- `addMiss()` — +1 only while `screen === "play"`.

Nothing is persisted: a run's stars go to the report at its end.

Local state in `LevelScreen`: `placed` (number in the gap), `flight` (number flying in),
`wrong` (shaking value), `crossed` (values tried and wrong), `lit` (right count answer),
`done`; refs `doneRef`, `aliveRef`, `bubbleRefs` (value → element), `targetRefs` (`"gap"`).

### 4.3 Data model

`constants/levels.ts`:

- `Level = CountLevel | SequenceLevel`, both with `id`, `difficulty`, `scene: "leaf" | "meadow" | "shelf" | "sky"`,
  `theme: "ant" | PictureId`, `tone: "blue" | "purple" | "cyan" | "white"`, optional `teacher`.
- `CountLevel`: `count` (the answer), `choices`, `panel: "left" | "right"`, optional
  `decoy: { theme, count }`.
- `SequenceLevel`: `start`, `length`, optional `step` (default 1), `missing` (the answer),
  `choices`, `choicesAt: "top-left" | "bottom-right"`.
- `numbersFor(level)` builds the line (`start + i * step`); the gap is the station whose
  number equals `missing`.
- `SCATTER_MAX = 5`: counts up to 5 use the `ns-cluster-<k>-of-<n>` positions, more use rows.
- `RUNS` (`EASY`, `MEDIUM`, `HARD`, six levels each), `DIFFICULTY_NAMES`, `DIFFICULTY_RANGE`,
  `runLength(d)`, `starsFor(misses)`.

There is **no self-check** for this data (unlike Math Maze's `checkMaze`): nothing proves
that `missing` is on the line, that `choices` holds the answer exactly once, or that a
scattered count/decoy has CSS positions. See section 11.

### 4.4 Component tree

```
NumberSafariGame
└─ GameStage > .ns-root[data-scene] (.ns-side ×2, .ns-canvas)
   ├─ SplashScreen { onStart, onExitPortal }          (Back to Games pill, title, 5 ants, Play)
   ├─ DifficultyScreen { onPick, onBack }             (ChoiceScreen<Difficulty>, OPTIONS)
   ├─ LevelScreen { level, index, total, onMiss, onComplete }
   │   ├─ ProgressBar (.ns-progress)
   │   ├─ SequenceScene { level, placed, targetRefs, bubbles } → Gap, Thing, NumberBubble…
   │   │   or CountScene { level, bubbles }                     → Thing (+decoys), NumberBubble…
   │   ├─ Teacher (when level.teacher)
   │   ├─ flight copy (motion.div .ns-flight) / drag ghost (.pl-drag-ghost)
   │   └─ win: Ripple, Burst(Spark), Burst(confetti squares), Confetti
   ├─ CompleteScreen { stars } → GameEnd { world: Teacher (cheer), cheerId, stars }
   └─ (play only) NavPillButton "Back" + .ns-leave.pl-exit-pill "Back to Games"
```

`NumberBubble` props: `value`, `tone`, `wrong`, `lit`, `used`, `crossed`, `dragging`,
`onPointerDown`, `onClick`, `ariaLabel` (and an unused `selected`, see 11).

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `PORTAL_ROUTE`, `useGameLesson`, `useHowToPlay().gate`.
- `NavPillButton` (tone `"jungle"`), `ChoiceScreen` (tone `"jungle"`), `ProgressBar`, `GameEnd`.
- `useDragDrop` (drag a number to the gap; `tookClick()` stops the drag's click counting as a tap),
  `registerTarget` / `toRootPoint` from `@shared/utils/pointer`, `useScheduler`, `useSayOnEnter`, `cssVars`.
- Celebration: `Burst`, `Confetti`, `Ripple` (`@shared/components/game/*`).
- Art: `Thing` from `@shared/art/counting/CountingArt` (the Numbers 1 – 5 ant), `Picture` from
  `@shared/art/PictureArt`, `Teacher` from `@shared/art/Teacher` (Key Quest's teacher).
- Audio: `playClip`, `sayAfter`, `voiceIdle`, `clipText` (`@shared/audio/voice`), `cheerFor`, SFX
  `playCorrectSound`, `playIncorrectSound`, `playPlaceSound`, `playFanfare`, `playClickSound`.
- Not used: `useIdleHand` / `TeachingHand` — this game has no hint hand.

## 5. Round lifecycle

1. `beginRun(d)` puts the store on `play`, level 0. `LevelScreen` mounts (keyed per level).
2. `useSayOnEnter`: sequence levels say `instr-safari-missing`, plus `instr-safari-drag` on
   the first two levels of the run (`index < 2`); count levels say `instr-safari-count`.
3. Input:
   - Count level: `tapBubble → answerCount(value)`. Right: `setLit`, `playPlaceSound`, the
     number clip, `finish()`. Wrong: `shakeHead(value)`.
   - Sequence level: tap → `offer(value, centreOf(bubble))`; drag → `useDragDrop` `onDrop` →
     `drop()` → `offer()` only when dropped on the gap (slop `DROP_SLOP_PX = 40`); a drop on
     open ground does nothing. `offer`: wrong → `shakeHead`; right → `setFlight` from the
     bubble centre to the gap centre and `schedule(() => land(value), FLIGHT_MS = 500)`.
     `land` places the number, plays the place sound and number clip, then `finish()`.
4. `shakeHead(value)`: ignored if already crossed; else `playIncorrectSound`,
   `instr-try-again`, `onMiss()` (store `addMiss`), add to `crossed`, shake for 450 ms.
5. `finish()` (once, `doneRef`): `playCorrectSound`, `playFanfare` at 320 ms,
   `sayAfter(cheerFor(level.id))`, celebration on screen; after `HOLD_MS = 2400` it waits for
   `voiceIdle()` and then calls `onComplete` (store `nextLevel`) if the level is still mounted.
6. `nextLevel` moves to the next level or, after level 6, to `complete`.
7. `CompleteScreen` is a `GameEnd`: it says `cheer-well-done` and tells the page the game is over
   with `starsFor(misses)` stars.

## 6. Lessons (split games only)

`useGameLesson()` is read in `NumberSafariGame`; a key that is in `RUNS` becomes `lesson`.

- The game still opens on the splash (it is in `LESSON_HOME_GAMES`); Play opens the How to
  Play card through `gate(..., lesson)` and then `beginRun(lesson)`.
- The in-play Back pill goes to `splash` (aria "Back to the Number Safari title") instead of
  `pick`.
- `handlePop` never shows the picker in a lesson and restarts the lesson's run if the store
  holds another run.

## 7. Audio

All clips are in `src/playlab/shared/audio/manifest.json` and their MP3s exist:

- `instr-tap-play` (splash), `instr-safari-pick-level` (picker), `instr-safari-count`,
  `instr-safari-missing`, `instr-safari-drag`, `instr-try-again` — `public/audio/instructions/`.
- `number-<n>` for n in `SPOKEN_NUMBERS` = 1–10, 20, 25, 30, 35, 40, 45, 50
  (`LevelScreen.tsx`, `numberClip`) — `public/audio/numbers/`. Any other number stays silent.
- Cheers: `cheerFor(level.id)` → one of `CHEER_IDS` (`public/audio/encouragement/`); the
  teacher's bubble shows `clipText(cheerFor(level.id))`. The end says `cheer-well-done`.
- SFX: `playClickSound`, `playPlaceSound`, `playCorrectSound`, `playIncorrectSound`,
  `playFanfare`, and `GameEnd`'s celebration sound.
- Music: the shared music via `useGameSession` (silent on `splash`).
- Unrecorded clips: none.

## 8. Styling and layout

- `styles/number-safari.css`, prefix `ns-` (grep of `src/playlab` finds no other user).
  It also restates the shared teacher's global `.dc-teacher*` classes under `.ns-teacher-slot`
  and `.ns-done-teacher`; the teacher's base rules (photo, bubble) live
  in `src/playlab/games/door-count/styles/door-count.css`.
- `.ns-root` is a `container-type: size` stage; the scene's colour is blurred either side
  (`.ns-side`, `data-scene` sets `--ns-side-*`).
- `.ns-canvas` is 16:9: `width: min(100cqw, calc(100cqh * 16 / 9))`, itself a size container.
  Everything inside is sized in `cqh`; the number circle is `--ns-bubble: 14cqh`.
- A number to choose from is `--ns-pick`. It equals `--ns-bubble` on the wide picture and is
  bigger on a phone. It applies only where two or three stand in a row: `LevelScreen` puts
  `ns-level--few` on the level's root then, and `.ns-level--few .ns-choices`,
  `.ns-panel-choices` and `.pl-drag-ghost` take `--ns-bubble: var(--ns-pick)`. Four (the
  tricky run) keep the line's size: they would not fit across a phone. The flying copy starts
  at the picked number's size (`flight.grow`, measured from the two elements) and shrinks into
  the gap.
- Data-driven modifiers: `ns-scene--{leaf,meadow,shelf,sky}`, `ns-bubble--{blue,purple,cyan,white}`,
  `ns-station-number--{blue,cyan,white}` (purple is the base colour), `ns-line--3` / `--4`
  (bigger things; 5 is the default), `ns-choices--{top-left,bottom-right}`,
  `ns-panel--{left,right}`, `ns-cluster-<k>-of-<n>` for n = 1..5, `ns-decoy-1` / `-2`,
  `ns-bubble--wide` for values ≥ 10.
- The phone breakpoint: `@media (max-width: 760px), (orientation: portrait)` — the canvas
  fills the stage, `--ns-bubble: min(14cqh, 17cqw)`, `--ns-pick: min(17cqh, 26cqw)` (about
  half as big again), the progress bar drops to the bottom, choices and the count panel move
  (the panel is taller under `ns-level--few`), the in-level teacher is hidden, picker and
  splash type shrink.
- A phone on its side, `@media (max-width: 760px) and (orientation: landscape)`: the line of
  creatures moves up under the two pills (`top: max(64px, 19cqh)`), both kinds of choices row
  sit in the middle below it, and `--ns-pick: min(24cqh, 26cqw)`.
- A phone on its side wider than 760px (`min-width: 761px` and `max-height: 480px`) keeps the
  wide picture with `--ns-pick: 21cqh`.
- z-index: `.ns-canvas` 1, `.ns-choices`/`.ns-panel` 3, `.ns-progress` 6, `.ns-centre`
  (win burst) 20, the flight copy `z-40` (Tailwind class); splash pieces 2, end teacher 1.
- No `@keyframes`; motion is Framer (bubble shake/spring, gap bounce, flight) and the shared
  celebration pieces. The flying number is centred by margin (`.pl-at`), not a transform.

## 9. How to extend

- **Add a level**: add an object to `EASY`, `MEDIUM` or `HARD` in `constants/levels.ts` with a
  unique `id`. Count level: `count`, `choices` (must contain `count` once), `panel`, `scene`,
  `theme`, `tone`. Counts 1–5 scatter (CSS `ns-cluster-<k>-of-<n>` exists for n ≤ 5); larger
  counts use rows. A `decoy` has CSS positions for at most 2 things (`ns-decoy-1/2`).
  Sequence level: `start`, `length` (3, 4 or 5 have sizes), optional `step`, `missing` (must be
  one of `numbersFor(level)`), `choices`, `choicesAt`. Nothing checks these — test by hand or
  add a check (section 11). `runLength` and the progress bar follow automatically.
- **Voice a new number**: record `number-<n>` in the manifest and `public/audio/numbers/`, then
  add n to `SPOKEN_NUMBERS` in `components/LevelScreen.tsx`.
- **New theme**: any `PictureId` from `@shared/art/PictureArt` works as `theme`; `ant` is the only
  non-picture theme (`SceneArt.tsx`).
- **New scene**: extend `Scene`, add `.ns-root[data-scene="x"]` and `.ns-scene--x` in the CSS.
- **New run**: extend `Difficulty`, `RUNS`, `DIFFICULTY_NAMES`, `DIFFICULTY_RANGE`,
  `OPTIONS` in `SafariScreens.tsx` (plus a `pl-cs-btn--<variant>` paint),
  then `gameLessons.ts`, `shelfTitles.ts`, `HOW_TO_PLAY["number-safari"].modules`.
- **Timings**: `HOLD_MS`, `FLIGHT_MS`, `DROP_SLOP_PX` in `LevelScreen.tsx`; slide speed in `SLIDE`.
- **Stars**: `starsFor` in `constants/levels.ts`.
  Keep in sync: level data ↔ CSS modifier classes ↔ `SPOKEN_NUMBERS` ↔ How to Play lines ↔ lesson ids.

## 10. Gotchas

- The landing of a flying number is a timer (`FLIGHT_MS`), never Framer's completion callback
  (a missed callback froze boards in other games; comment in `LevelScreen.tsx`).
- `tapBubble` returns early on `tookClick()`: without it a dragged wrong number counted twice
  and a drop on open ground counted as a miss.
- `nextLevel` / `addMiss` ignore calls unless `screen === "play"`; `LevelScreen` also checks
  `aliveRef` before `onComplete`. Keep both guards when changing the flow.
- The teacher's classes are Key Quest's and global; restate them under an `ns-` wrapper, never
  bare. His base rules come from `door-count.css`, so this game's teacher depends on that file.
- Sizes are in `cqh` of the 16:9 canvas; a size taken from the width runs things off the
  bottom (header comment in the CSS). In portrait the circle is `min(14cqh, 17cqw)`; 20cqw ran
  the end creatures off the screen.
- `.ns-station-number` has no `--purple` modifier on purpose: purple is the base colour.
- A level's `id` seeds `cheerFor`, which reads only the first letter of a string seed, so the
  whole run says the same cheer (section 11).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `levels.ts:33 Scene`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 12 lines, 2 copies: `src/playlab/games/counting-numbers/components/LevelScreen.tsx:125-146` · `src/playlab/games/number-safari/components/LevelScreen.tsx:125-142`

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/number-safari/components/NumberBubble.tsx:11` — the `selected` prop (used at
  lines 44, 56, 65) is never passed; `LevelScreen` is the only caller. `.ns-bubble--selected`
  (`styles/number-safari.css:141-145`) is therefore unused too. Remove both.
- `src/playlab/games/number-safari/components/SafariScreens.tsx:104-109` — the comment describes
  plates ("easy counts to three … tricky starts the line somewhere in the middle") that no
  longer exist; the plates show `DIFFICULTY_RANGE`. `constants/levels.ts:19` still calls the
  third run "tricky" while its key and label are `hard` / "Hard". Update the comments.

### Duplication

- This game is a re-skin of Numbers 1 – 5 (`src/playlab/games/counting-numbers`, now hidden:
  `src/constants/games.ts:120-122`) and copies its code rather than sharing it:
  `components/NumberBubble.tsx:36-70` ≈ `counting-numbers/components/NumberBubble.tsx:32-54`
  (same props, same shake/spring, `ns-` vs `cn-` classes); `LevelScreen.tsx:153-210`
  (`shakeHead`, `offer`, `answerCount`) ≈ `counting-numbers/components/LevelScreen.tsx:167-200`;
  `SequenceScene` / `CountScene` (`LevelScreen.tsx:404-484`) ≈
  `counting-numbers/components/LevelScreen.tsx:514-623`; the `ns-cluster-*` positions
  (`styles/number-safari.css:359+`) ≈ `cn-cluster-*` in `counting-numbers.css`. The ant and the
  counting levels already live in `src/playlab/shared/art/counting*`; move the bubble and the
  two puzzle boards there too, or retire Numbers 1 – 5 if nothing needs it.
- `LevelScreen.tsx:39-43` (`SPOKEN_NUMBERS`, `numberClip`) is a private list of recorded
  numbers; Math Maze has another with a different range (`math-maze/components/MazeBoard.tsx:49-51`).
  A shared helper that checks the manifest would serve both.

### Oversized / mixed responsibilities

- `components/LevelScreen.tsx` (484 lines): answer rules, drag/flight, win timers, celebration
  and both scene layouts in one file. Move `Gap` / `SequenceScene` / `CountScene` to their own
  file and the answer logic (`offer`, `answerCount`, `shakeHead`, `finish`) into a hook.
- No data self-check (`constants/levels.ts`): GAME_DEV asks for one. A `missing` that is not on
  the line renders no gap, and the right number then flies to (0,0) because
  `centreOf(undefined)` returns `{0,0}` (`LevelScreen.tsx:129, 188`); duplicate `choices`
  values collide in `bubbleRefs` (keyed by value). Add `checkLevels()` next to the data.

### Security

None found. Client-only; nothing is persisted. No HTML injection, fetches or URL input.

### Other issues noticed

- `LevelScreen.tsx:144, 299` — `cheerFor(level.id)`: `cheerFor` uses only the first letter of a
  string seed (`src/playlab/shared/audio/cheers.ts:39`), so every easy level says "You did it!"
  and every medium and hard level "Well done!". Seed with the level index instead.
- `NumberSafariGame.tsx:39-44` — `SLIDE.exit` has no `pointerEvents: "none"` (GAME_DEV rule,
  done by the shared `SCREEN_TRANSITION`), so a screen sliding out still takes taps for 0.5 s
  (e.g. a second plate tap on the leaving picker). Add it to the exit.
