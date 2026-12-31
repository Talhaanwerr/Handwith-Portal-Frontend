# Numbers 1 - 5 — developer notes

> Folder: `src/playlab/games/counting-numbers/` · Root: `CountingNumbersGame.tsx` (`export function CountingNumbersGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

**Status: hidden.** The card is `hidden: true` in `src/constants/games.ts:122`. The comment there
says Number Safari now carries these puzzles. The code stays: the route `/play/counting-numbers`
still plays, and this game's stylesheet still styles shared art that four other games draw (see 10 and 11).

## 1. What the child does

The game is a "children's TV" counting activity. One 16:9 canvas sits in the middle of the
screen, with the current scene's colours blurred out to either side. The child taps the
title to start. Then come 22 levels of three kinds of puzzle, all with numbers 1–5:

- **match**: a white board with three cards of things (for example 2, 3 and 5 stars), an
  empty black circle under each card, and the three numbers in a lavender strip below. The
  child puts each number under the card it counts, by dragging it or by tapping the number
  and then the circle.
- **sequence** ("missing number"): a row of balloons, ants or doors labelled in order, with
  one label replaced by a black circle. The child drags or taps the missing number, and it
  flies into the gap.
- **count**: a picture with some things in it (birds, apples, flowers…) and a panel of 2–3
  numbers. The child taps how many. The right number gets a green ring.

A wrong number shakes and plays `playIncorrectSound`. Nothing is crossed out, and the child
can try the same number again. When a level is done there are stars, confetti and the
fanfare. A green progress strip then rises with Pip riding the fill, and the next level
slides in from the right. Every 4 levels (`BREAK_EVERY`) a friend from the cast (`pip`,
`nova`, `dot`, `rusty`, `momo`, in turn) rises from below to cheer over a dimmed screen.
**The end** (after the last level): `GameEnd` over a painted party scene with the cast dancing:
confetti and falling stars, "Well done!" and then "You're a number star!", nothing to press. The
Library's report (Home, Replay, Next lesson) opens over it. After Replay, the title's tap starts
the run again from level 1.

Level counts, from `src/playlab/shared/art/counting-numbers/levels.ts`:

| Run                      | Levels | Store key                            |
| ------------------------ | ------ | ------------------------------------ |
| whole game (mixed order) | 22     | `counting-numbers-progress`          |
| lesson `count`           | 8      | `counting-numbers-count-progress`    |
| lesson `sequence`        | 9      | `counting-numbers-sequence-progress` |
| lesson `match`           | 5      | `counting-numbers-match-progress`    |

There is **no narration** in the levels: the game plays no voice clips there, only SFX (the end
says one cheer, see section 7), and it has no idle teaching hand.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                               |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts:113-123`                         | id `counting-numbers`, title "Numbers 1 - 5", `category: "numbers"`, `hidden: true`. Its lesson cards copy `hidden` from the parent (`games.ts` `GAMES` builder), so they are hidden too.          |
| `src/constants/gameLessons.ts:85-89`                     | split: `counting-numbers-count` ("Counting"), `counting-numbers-sequence` ("Missing Number"), `counting-numbers-match` ("Match"). The key is a `Level["kind"]`.                                    |
| `src/constants/shelfTitles.ts:94`                        | listed under "Count It Up" (numbers). The Library drops hidden cards (`src/features/super-admin/library/ContentLibraryAdmin.tsx:157-166`), so in practice that section shows only Count the Doors. |
| `src/features/super-admin/library/GamePlayer.tsx:59-62`  | `"counting-numbers"` → `CountingNumbersGame`                                                                                                                                                       |
| `src/playlab/shared/constants/howToPlay.ts:234-237`      | one flat two-line entry (count wording) for the whole game and every lesson. It is in `GATED_GAMES` (line 921) and `LESSON_HOME_GAMES` (line 1072).                                                |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | none — the card would fall back to the glyph 🔢                                                                                                                                                    |
| `src/playlab/playlab.css:31`                             | `@import "./games/counting-numbers/styles/counting-numbers.css";`                                                                                                                                  |
| `public/games/…`, `public/audio/…`                       | none. All art is inline SVG from `src/playlab/shared/art/counting/`.                                                                                                                               |

## 3. File map

| File                                     | Purpose                                                                                                                                                                         |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CountingNumbersGame.tsx` (187)          | Root: screen router (title / play / final), the friend break between blocks of levels, the Back pill, the lesson pick-up                                                        |
| `components/LevelScreen.tsx` (**648**)   | One level of any kind: tap/drag input, answer check, flight, win sequence. Also the three compositions `MatchBoard`, `SequenceScene` and `CountScene`, plus `Friend` and `Slot` |
| `components/CountingScreens.tsx` (130)   | `TitleScreen`, `CelebrationBreak` (friend cheering between levels), `FinalScreen` (the end)                                                                                     |
| `components/NumberBubble.tsx` (54)       | The number circle (`motion.button`, `forwardRef`), with the shake on wrong and the spring when selected                                                                         |
| `store/countingStore.ts` (62)            | `makeCountingStore` factory and the four persisted stores                                                                                                                       |
| `styles/counting-numbers.css` (**1072**) | Everything `cn-*`, including the rules for the shared counting art (see 10)                                                                                                     |

Data and art this game owns but keeps in `shared/` (other games use parts of them):

- `src/playlab/shared/art/counting-numbers/levels.ts` (358): `LEVELS`, the types, `BREAK_EVERY`, `LEVEL_KINDS`, `levelsOf`
- `src/playlab/shared/art/counting/Characters.tsx` (318): `Character`, `CHARACTER_NAMES`, poses
- `src/playlab/shared/art/counting/CountingArt.tsx` (355): `Thing`, `ANT_COLORS`, `Door`, `Plate`, `TableAndChair`
- `src/playlab/shared/art/counting/Placement.tsx` (150): `FlyingNumber`, `ProgressStrip`, `StarBurst`, `ConfettiPuff`, `Flight`

There is no `NEW-CLIPS.json` or `HOW-TO-PLAY.json`.

## 4. Architecture

### 4.1 Screen flow

```
title ──tap (gate → How to Play card)──► play: level 0 … level N-1 ──► final
  ▲                                        │   every 4th level: CelebrationBreak (2.3 s)
  └────────────── Back pill ───────────────┘   final: the end, no buttons
title ── Back pill ──► router.replace(PORTAL_ROUTE)
```

- `CountingScreen = "title" | "play" | "final"` (`countingStore.ts:7`).
- `toBucket` (`CountingNumbersGame.tsx:36`) maps `title` → `"menu"`; `play` and `final` → `"play"`.
- `useGameSession({ screen, step: toBucket(screen), onHistoryPop: handlePop, onEnter: () => setScreen("title"), silentScreen: "title" })`.
  Music starts on the first screen that is not the title.
- `handlePop` (`CountingNumbersGame.tsx:91`): `"menu"` → title; `"play"` → `final` if the run
  is finished, else `play`.
- The screens are in one `AnimatePresence mode="sync"` with `SCREEN` (a slide of 0.55 s whose
  exit has `pointerEvents: "none"`). The level `motion.div` is keyed `level-${levelIndex}`, so
  every level mounts fresh.
- The Back pill (`NavPillButton`, tone `plum`, pinned) leaves the game on the title. During play
  it goes back to the title, never to the previous level. It also clears `cheerer`. It is not
  shown on `final`.

### 4.2 State

`store/countingStore.ts` — `makeCountingStore(name, total)` builds one zustand store per run:

| Field / action    | Meaning                                                                                                                                                                     |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `screen`          | `"title" \| "play" \| "final"` (not persisted)                                                                                                                              |
| `levelIndex`      | 0-based level now being played. It equals `total` once the run is finished.                                                                                                 |
| `setScreen(s)`    | plain setter                                                                                                                                                                |
| `nextLevel()`     | Does nothing unless `screen === "play"`. This guard means a late break timer cannot advance the title. Otherwise it adds 1, and the last level also sets `screen: "final"`. |
| `resetProgress()` | `levelIndex: 0`                                                                                                                                                             |

- `persist` names: `counting-numbers-progress` (`useCountingStore`, 22 levels). The lesson
  runs are `counting-numbers-count-progress` (`useCountRun`), `-sequence-progress`
  (`useSequenceRun`) and `-match-progress` (`useMatchRun`).
- `partialize`: `{ levelIndex }` only. No `version`.
- `merge`: `levelIndex: wholeNumber(asRecord(persisted)?.levelIndex, 0, total, 0)` (from
  `@shared/utils/persisted`). Anything that is not a whole number from 0 to total falls back to 0.
- The root calls all four hooks on every render, in a fixed order (`runs` object,
  `CountingNumbersGame.tsx:78-83`), and uses `runs[lesson ?? "all"]`. This keeps the hook
  order stable whichever run is in use.
- Local state in the root: `cheerer: CharacterId | null` (the friend on the break).
- Local state in `LevelScreen`:
  - `placed` (target id → number)
  - `selected` (tap-picked number)
  - `drag` (`{ value, sx, sy }`)
  - `flight` (`Flight`)
  - `wrong`, `lit`, `showStrip`, `done`
  - refs: `doneRef`, `flightTargetRef`, `bubbleRefs` (value → element), `targetRefs` (target id → element), `ghostRef`, `fingerRef`

### 4.3 Data model

`src/playlab/shared/art/counting-numbers/levels.ts`:

- `Level = CountLevel | SequenceLevel | MatchLevel`, all extending `LevelBase { id, scene, theme, tone, character? }`.
  - `Scene`: `field | park | hall | classroom | board | panel` (backdrops painted in CSS).
  - `Theme`: 12 things (`star`, `apple`, `balloon`, `ant`, `door`, `bird`, `fish`, `flower`,
    `cupcake`, `duck`, `kite`, `block`), drawn by `Thing` in `CountingArt.tsx`.
  - `Tone`: `purple | blue | cyan | white` (bubble colour).
- `CountLevel { count, choices, panel: "left" | "right" }` — the answer is `count`.
- `SequenceLevel { start, length, missing, choices, choicesAt }` — the row is `start..start+length-1`
  and the answer is `missing`.
- `MatchLevel { cards, choices }` — the answer for card `i` is `cards[i]`. The comment says the
  cards are "Distinct", and the code relies on that (refs and `used` are keyed by value).
- `LEVELS` has 22 rows: the six "reference" screens first, then 16 more in the same three shapes.
  Of these, 8 are `count`, 9 are `sequence` and 5 are `match`.
- `targetsFor(level)` (`LevelScreen.tsx:71`) derives the drop targets:
  - match: one per card, `card-${i}` expecting `cards[i]`
  - sequence: a single `gap` expecting `missing`
  - count: none (it is answered by tapping)
- `levelsOf(kind?)` returns `BY_KIND[kind]` or the whole list. The lists are built once, so they
  are the same arrays every time.
- **No self-check exists** for this data. Nothing checks these things:
  - that `missing` lies inside the row
  - that every `choices` list contains the answer exactly once
  - that `cards` are distinct
  - that counts stay within 1–5. The `cn-cluster-K-of-N` CSS only covers N ≤ 5 (`counting-numbers.css:293-352`).

  Today a new level must be checked by hand (see 9).

### 4.4 Component tree

```
CountingNumbersGame
└─ GameStage
   └─ .cn-root[data-scene]
      ├─ .cn-side--l / --r                  (blurred scene colour)
      ├─ .cn-canvas (16:9, container-type: size)
      │  ├─ AnimatePresence
      │  │  ├─ TitleScreen { onStart }      → Character(pip), Thing(ant)×5
      │  │  ├─ LevelScreen { level, index, total, paused, onComplete }
      │  │  │  ├─ MatchBoard | SequenceScene | CountScene { level, placed, done, targetRefs, onTapTarget, bubbles }
      │  │  │  │   ├─ Friend { id, className, done, idle }
      │  │  │  │   ├─ Slot { id, placed, targetRefs, onTap, tone, label } (+ ConfettiPuff on landing)
      │  │  │  │   └─ NumberBubble × choices
      │  │  │  ├─ FlyingNumber { flight, tone, onArrive: land }
      │  │  │  ├─ StarBurst + Confetti (done)
      │  │  │  ├─ drag ghost (.cn-flight, moved by style.transform)
      │  │  │  └─ ProgressStrip { value }
      │  │  └─ FinalScreen  → GameEnd (.cn-final: CnWorld, .cn-final-cast)
      │  └─ CelebrationBreak { id }          (while cheerer !== null)
      └─ NavPillButton (pinned)
```

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `useScheduler`, `NavPillButton`, `PORTAL_ROUTE`,
  `useHowToPlay().gate`, and `useGameLesson` for the lesson key.
- `@shared/art/counting/*`: the whole cast and all the drawings (see 3).
- `Confetti` (`@shared/components/game/Confetti`), `GameEnd` (the end), `cssVars`.
- `findDropTarget`, `registerTarget` and `toRootPoint` from `@shared/utils/pointer`, for
  hit-testing drops and reading root-relative points.
- SFX: `playClickSound`, `playCorrectSound`, `playIncorrectSound`, `playPlaceSound`, `playFanfare`.
- **Not used**:
  - `useDragDrop`: the drag is hand-written in `LevelScreen`.
  - `useIdleHand` / `TeachingHand`: there is no hint hand.
  - `useSayOnEnter` and any voice.

## 5. Round lifecycle

1. The root renders `LevelScreen` for `levels[levelIndex]` with `paused = cheerer !== null`.
   `.cn-level--paused` sets `pointer-events: none`.
2. **Input**:
   - `tapBubble(value)`:
     - count level → `answerCount`
     - sequence level → `offer(value, "gap", centre of the bubble)`
     - match level → toggles `selected`
   - `tapTarget(id)`: on a match level, offers the `selected` number to that circle.
   - `startDrag` (on pointer down; ignored on count levels): captures the pointer and sets
     `drag`. `moveDrag` writes the ghost's `transform` directly, with no state change. `endDrag`
     treats a release under `MOVE_SLOP_PX = 8` px as a tap. Otherwise it calls `findDropTarget`
     with `DROP_SLOP_PX = 40`, skipping filled targets, and then `offer`s the number. A release
     over open ground does nothing.
3. **`offer(value, targetId, from)`**: it is ignored during a flight, while paused, or after
   the level is done. A wrong number goes to `shakeHead`: `playIncorrectSound`, `wrong` is
   cleared after 450 ms, and the number can be tried again. A right number sets `flight`. The
   flight goes from the bubble to the target's centre (`centreOf`), and the bubble shows as
   `used` while it flies.
4. **`land()`** (`FlyingNumber.onArrive`): `playPlaceSound` and `placed[targetId] = value`.
   When every target is filled it calls `finish()`. The result is worked out outside the state
   updater on purpose (see the comment at `LevelScreen.tsx:159`).
5. **`answerCount(value)`**: a wrong number goes to `shakeHead`. The right number sets `lit`,
   plays `playPlaceSound` and calls `finish()`.
6. **`finish()`**: guarded by `doneRef`.
   - It sets `done`, so the friend jumps and the stars and confetti show, and plays `playCorrectSound`.
   - `playFanfare` follows at 350 ms, and the strip shows at `STRIP_AFTER_MS = 900`.
   - `onComplete` runs at 900 + `STRIP_HOLD_MS = 2600` ms.
7. **Root `complete()`**: if `(levelIndex + 1) % BREAK_EVERY === 0` and it is not the last
   level, it sets `cheerer` from `CHEERERS` and schedules `setCheerer(null); nextLevel()` after
   `BREAK_MS = 2300`. Otherwise it calls `nextLevel()` straight away.
8. After the last level `nextLevel` sets `screen: "final"` (the end; `levelIndex` stays at the
   total). Replay remounts the game on the title, where `start()` sees a finished run and calls
   `resetProgress()`. Progress (`levelIndex`) is saved after every level, so the title's Play
   carries on where the child stopped.

## 6. Lessons (split games only)

- `useGameLesson()` gives `"count" | "sequence" | "match"`. Matching it against `LEVEL_KINDS`
  gives `lesson`. `levelsOf(lesson)` gives only that kind, in game order, and
  `runs[lesson ?? "all"]` picks that lesson's own persisted store. So a lesson never moves the
  whole game's place.
- Because the game is in `LESSON_HOME_GAMES`, a lesson opens on the same title. Tapping it calls
  `gate(start)`, and `HowToPlayProvider` passes `lessonKey`. But `howToPlay.ts` has only a flat
  entry for this game, so all three lessons show the counting lines.
- Back works as in the whole game: play → title, title → `PORTAL_ROUTE`. `useGameSession` makes
  a reload of a lesson re-enter on the title (`onEnter` always runs in a lesson).
- The friend break still comes every 4 levels inside a lesson.

## 7. Audio

- **Voice: none** on the title and in the levels. The end (`GameEnd`) says `cheer-well-done`,
  then `count-done`.
- SFX: `playClickSound` (start, Back), `playIncorrectSound` (wrong), `playPlaceSound` (a number
  lands / count answered), `playCorrectSound` + `playFanfare` (level done).
- Music: the shared session music from `useGameSession`, silent on the title.
- There is no `NEW-CLIPS.json`, so no clips are waiting to be recorded.

## 8. Styling and layout

- `styles/counting-numbers.css`, prefix `cn-`. No other game defines `.cn-*` rules.
  `src/playlab/games/on-off/styles/on-off.css:101` restyles `.cn-table-svg` under its own
  wrapper, because on-off draws the shared `TableAndChair`.
- Layout:
  - `.cn-root` is `container-type: size`.
  - `.cn-canvas` is `width: min(100cqw, calc(100cqh * 16 / 9)); aspect-ratio: 16 / 9`. It is a
    container too, and sizes everything inside in `cqh`. `--cn-bubble: 14cqh` is the base size.
  - The file header explains why it uses height units (a stack sized off the width ran off the bottom).
- There are no `@media` or `@container` queries. Portrait phones get the same 16:9 canvas
  letterboxed, and `GameStage`'s rotate prompt appears.
- z-index inside the canvas:

  | z-index | Layer                                 |
  | ------- | ------------------------------------- |
  | 1       | board / friend / scenes               |
  | 5       | `.cn-screen::before` (dark wipe edge) |
  | 10      | `.cn-tap` (tap-anywhere buttons)      |
  | 20      | `.cn-centre` (star burst point)       |
  | 25      | `.cn-progress`                        |
  | 30      | `.cn-break`                           |
  | 40      | drag ghost (Tailwind `z-40`)          |

- Scene backdrops are CSS gradients keyed by `data-scene` on `.cn-root` (side colours) and by
  `.cn-scene--<scene>` on the screen.
- `cn-cluster-K-of-N` places K of N things on a card or picture (N ≤ 5).
- No CSS `@keyframes`. All motion is Framer: the slide, the bubble shake/spring, the friend bob
  and jump, and the break rise.

## 9. How to extend

- **Add a level**: add a row to `LEVELS` in `src/playlab/shared/art/counting-numbers/levels.ts`
  using an existing `Scene`, `Theme` and `Tone`. Keep these rules by hand, because nothing checks them:
  - every number is 1–5
  - `choices` contains the answer once and has no repeats
  - `cards` are distinct
  - `missing` is inside `start..start+length-1`

  The lesson stores' `total` comes from `levelsOf(kind).length`, so their `merge` clamps follow
  automatically. Adding a level moves later levels' indexes, so a saved `levelIndex` can point at
  a different level after a deploy.

- **Add a theme / thing**: add it to `Theme` and draw it in `Thing`
  (`src/playlab/shared/art/counting/CountingArt.tsx`). Food Sort and Number Safari draw `Thing`
  too, so check them.
- **Add a scene**: add it to `Scene`. Then add `.cn-root[data-scene="…"]` side colours and a
  `.cn-scene--…` backdrop in the CSS.
- **Change timings**: `STRIP_AFTER_MS`, `STRIP_HOLD_MS`, `DROP_SLOP_PX`, `MOVE_SLOP_PX`
  (`LevelScreen.tsx:36-43`). Also `BREAK_MS` and `CHEERERS` (`CountingNumbersGame.tsx:53-56`),
  and `BREAK_EVERY` (`levels.ts:342`).
- **Add a lesson split**: add a key to `LEVEL_KINDS`, the matching `lessonStore(kind)` export in
  `countingStore.ts`, a line in the `runs` object, and a row in `gameLessons.ts`. To give each
  lesson its own How to Play text, turn the `howToPlay.ts` entry into
  `{ default, modules: { count, sequence, match } }`.
- **Add voice**: none exists. Follow GAME_DEV ("Audio"): add the clips to
  `src/playlab/shared/audio/manifest.json`, record them, and take the screen text from `clipText`.
- **Bring it back on the shelf**: remove `hidden: true` in `games.ts`, and add a picture to
  `GameSceneIcons.tsx`, using inline styles (the Library page does not load `playlab.css`).

## 10. Gotchas

- **This stylesheet styles shared art.** The rules for the shared counting art live in this file:
  - `.cn-thing-svg` (353), `.cn-character-svg` (358), `.cn-confetti` (363), `.cn-door-svg` (592),
    `.cn-table-svg` (737), `.cn-plate-svg` (750)
  - `.cn-flight` and `.cn-bubble*` (`FlyingNumber`), `.cn-progress*` (`ProgressStrip`), `.cn-centre` (`StarBurst`)

  Food Sort (`Thing`, `Plate`), Number Safari (`Thing`), Math Maze (`ConfettiPuff`) and On & Off
  (`TableAndChair`) draw those components. Removing or renaming rules here changes those games,
  even though this game is hidden.

- **Distinct values are assumed.** `bubbleRefs`, `used` and the bubble keys are keyed by the
  number's value (`LevelScreen.tsx:117, 282-293`). A level with two equal choices or cards breaks
  hit-testing and the "used" look.
- **The root's scheduler outlives a Back press.** The break timer (`CountingNumbersGame.tsx:116`)
  is not cancelled by Back. `nextLevel`'s `screen !== "play"` guard (`countingStore.ts:218`)
  usually absorbs it (see 11).
- **The drag uses pointer capture on the bubble**, and move/up are read on `.cn-level` through
  bubbling. A ghost is hidden while `paused`. The pointer-up that follows still clears it.
- **The title screen is one big invisible button** (`.cn-tap`, z 10) under the art.
  Anything tappable added there needs a higher z-index.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `levels.ts:34 Scene`, `levels.ts:82 LEVELS`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 12 lines, 2 copies: `src/playlab/games/counting-numbers/components/LevelScreen.tsx:125-146` · `src/playlab/games/number-safari/components/LevelScreen.tsx:125-142`

<!-- /AUTO:DEAD-CODE -->

- `components/LevelScreen.tsx:93` — the default `total = TOTAL_LEVELS` is never used: the only
  caller (`CountingNumbersGame.tsx:148`) always passes `total`. Low; make the prop required and
  drop the `TOTAL_LEVELS` import.
- The whole game is hidden (`src/constants/games.ts:122`). Number Safari copies most of it (see
  Duplication). Deleting the folder is not possible today without first moving the shared-art
  CSS out (see below).

### Duplication

- `components/NumberBubble.tsx:32-54`, the answer logic `LevelScreen.tsx:167-208`
  (`shakeHead`/`offer`/`answerCount`), the scenes `LevelScreen.tsx:514-623` and the
  `cn-cluster-*` CSS are near-copied in Number Safari. The copies are
  `src/playlab/games/number-safari/components/NumberBubble.tsx:36-70`,
  `number-safari/components/LevelScreen.tsx:153-210` and `:404-484`, and the `ns-cluster-*` CSS.
  Medium. Move the bubble and the boards into `src/playlab/shared/art/counting*` (the levels and
  art already live there), or retire this game. See `../../number-safari/game-dev/README.md`.
- `components/LevelScreen.tsx:128-135` (`centreOf`), `:153-193` (`land`/`shakeHead`/`offer`) and
  `:212-278` (tap pick-up and drag) are the same shape as
  `src/playlab/games/number-match/components/RoundBoard.tsx:145-152, 211-267, 271-371`. Number
  Pals was built out of this game's match level. Low. One shared "number into slot" hook would
  serve both.
- `components/LevelScreen.tsx:235-278` hand-writes a drag (pointer capture, a ghost moved by
  `style.transform`, tap-vs-drop slop, `findDropTarget`). This is what `useDragDrop`
  (`src/playlab/shared/hooks/useDragDrop.ts:61`) does. Low; use the hook.

### Oversized / mixed responsibilities

- `components/LevelScreen.tsx` is 623 lines. The `LevelScreen` function (lines 90-376, ~285
  lines) mixes input handling, answer rules, flight bookkeeping, the win timer chain and
  rendering. Low. Move `MatchBoard`/`SequenceScene`/`CountScene`/`Slot`/`Friend` to their own
  file, and the answer and flight logic into a hook.
- `styles/counting-numbers.css` holds the rules for shared art (see 10). Medium: a hidden game's
  stylesheet is a dependency of four live games. Move those rules into a stylesheet next to
  `src/playlab/shared/art/counting/` and import it from `playlab.css`.

### Security

None found. The four persisted stores keep only `levelIndex`, and each is checked in `merge` with
`wholeNumber(…, 0, total, 0)`. There is no `innerHTML`, `eval`, URL input, fetch or external link.

### Other issues noticed

- `src/playlab/shared/constants/howToPlay.ts:234-237` has one flat entry, so the "Missing Number"
  and "Match" lessons show "Count the things… show how many". Low; make it
  `{ default, modules: { count, sequence, match } }`.
- `CountingNumbersGame.tsx:116-119` — the friend-break timer is scheduled on the root's
  scheduler, so Back does not cancel it. If the child presses Back during a break and starts
  again within 2.3 s (title → card → Play), the stale timer calls `nextLevel()` while `screen`
  is `"play"`, and one level is skipped. Low. Keep a generation counter like Door Count's
  `genRef`, or schedule the break from a component that unmounts on Back.
- `src/playlab/shared/art/counting-numbers/levels.ts:82` — there is no self-check for `LEVELS`
  (GAME_DEV "Make level data check itself"). Low while hidden. Add a `checkLevels()` covering the
  rules in 9, and run it from a shared check script or a test.
- The game is silent: it has no question voice, no number names and no hint hand, against the
  newer games' pattern. Low; it only matters if the game comes back on the shelf.
