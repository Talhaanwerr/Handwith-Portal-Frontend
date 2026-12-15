# Paint by Number — developer notes

> Folder: `src/playlab/games/paint-number/` · Root: `PaintNumberGame.tsx` (`export function PaintNumberGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

This game is built on the painting kit. See `../../../shared/kits/paint-studio/game-dev/README.md`
for the pictures, `PaintPicture`, `PaintPots`, the paints and the worlds. The shell and store
come from the `ng` kit (`../../../shared/kits/ng/game-dev/README.md`).

## 1. What the child does

The game teaches colours and counting.

- **Picture lessons (Match the Dot, Numbers 1 to 5).** An animal stands on the studio table, and
  every blank part carries a mark: a dot of its colour, or a number. The child picks the pot
  that matches the mark, then taps the part.
  - The right pot fills the part, and the paint spreads from the finger.
  - A wrong pot makes the part flash red. The line says "Oops! Look at the dot." (or "…the
    number."), and the tap counts as a miss.
  - Tapping a part before picking any pot wiggles the pots and says "First pick a paint pot!".
    That tap is not a miss.
  - When every part is painted, the animal is named and does a happy wiggle.
- **Mosaic lesson (Numbers 1 to 10).** A 9 × 7 board of numbered squares hides a picture.
  - The child picks a number pot and taps a square with that number. Every square of that
    number fills, in a ripple from the tapped square.
  - When all the numbers are in, the grid lines melt away, the picture is named, and the round
    is won.

There are three lessons (modules), with 4 rounds each (`ROUND_TOTAL = 4`):

| Lesson id              | Module    | Title           | Rounds (pictures)                                       | Pots                                                          |
| ---------------------- | --------- | --------------- | ------------------------------------------------------- | ------------------------------------------------------------- |
| `paint-number-dots`    | `dots`    | Match the Dot   | duck, fish, frog (each with its own colours), butterfly | the picture's colours (2–3), named by colour                  |
| `paint-number-numbers` | `numbers` | Numbers 1 to 5  | lion, turtle, whale, owl                                | the picture's colours (3–5) in rainbow order, numbered from 1 |
| `paint-number-mosaic`  | `mosaic`  | Numbers 1 to 10 | heart, sun, tree, boat (`MOSAICS`)                      | the numbers on that board; together the four boards use 1–10  |

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                     |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `paint-number` (line 1181), "Paint by Number", `category: "cognitive"`; hidden automatically because it is split (`games.ts:1209`)                       |
| `src/constants/gameLessons.ts`                           | lines 259–263: `paint-number-dots` → `dots`, `paint-number-numbers` → `numbers`, `paint-number-mosaic` → `mosaic`                                        |
| `src/constants/shelfTitles.ts`                           | "Paint by Number" (category `creativity`), lines 197–201                                                                                                 |
| `src/features/super-admin/library/GamePlayer.tsx`        | line 393: `paint-number` → `PaintNumberGame`                                                                                                             |
| `src/playlab/shared/constants/howToPlay.ts`              | lines 203–216: `default` plus `dots`, `numbers`, `mosaic` steps; in `GATED_GAMES` (914) and `LESSON_HOME_GAMES` (1050)                                   |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | imports 117–120; map 271–273 → `PaintNumber{Dots,Numbers,Mosaic}Icon` from `components/PnMini.tsx`                                                       |
| `src/playlab/playlab.css`                                | line 60: `@import "./games/paint-number/styles/paint-number.css";` (plus `paint-studio.css` at 59)                                                       |
| `public/audio/paint-number/`                             | `pn-*` lines (all recorded)                                                                                                                              |
| `public/audio/` other                                    | `number-1` … `number-10`, `friends-is-<colour>`, `name-<animal>`, `name-heart`, `name-sun`, `name-tree`, `mgc-name-boat` (`public/audio/magic-colours/`) |

## 3. File map

- `PaintNumberGame.tsx` (61 lines): `usePaintNumberStore`, the `DotsRound` and `NumbersRound`
  wrappers around `NumberRoundOf`, the `ROUNDS` map (with `mosaic: MosaicRound`), and
  `PaintNumberGame`.
- `constants/game.ts` (121 lines):
  - `PnModule`, `TITLE`, `STORE_KEY` (`paint-number-progress`), `ROUND_TOTAL` and `MODULES`;
  - `PnPicture`, `DOT_ROUNDS` and `NUMBER_ROUNDS`;
  - `colourOf` and `coloursOf`;
  - `PROMPT`, `TRY_AGAIN`, `PICK_FIRST` and `VOICE`;
  - `checkRounds` (line 106).
- `constants/mosaics.ts` (124 lines):
  - `COLS` 9, `ROWS` 7 and `CELL` 40;
  - `NUM_COLOURS` (1–7 are the paint colours; 8 brown, 9 sky, 10 white);
  - `Mosaic` and `MOSAICS`;
  - `numAt` and `numbersOf`;
  - `checkMosaics` (line 113).
- `components/NumberRound.tsx` (258 lines): `NAME_MS`, `ALIVE_MIN_MS`, `ALIVE_LATEST_MS`, `JOY`,
  and `NumberRoundOf` (55–258), which is used for both `dots` and `numbers`.
- `components/MosaicRound.tsx` (331 lines): the mosaic lesson.
  - Constants: `SPREAD_MS`, `NAME_MS`, `REVEAL_MIN_MS`, `REVEAL_LATEST_MS`.
  - Pot helpers: the `Pot` type (`n${number}`), `potOf` and `numOf`.
  - `Board` (memo, 39–130), which draws 63 `pbn-cell` rects.
  - `MosaicRound` (140–331).
- `components/PnMini.tsx` (102 lines): `PictureMini`, `MosaicMini`, `PnMini`, `PnIcon`, and
  the three Library icons.
- `styles/paint-number.css` (33 lines): prefix `pbn-`.
- `NEW-CLIPS.json`: the 11 `pn-*` lines, all recorded.

## 4. Architecture

### 4.1 Screen flow

`NgShell` runs `guided` with three modules.

```
home --Play (How to Play gate)--> play: 4 rounds of the module --> complete (stars from misses)
```

- **Lessons.** In a lesson, `useGameLesson()` reduces the game to that lesson's module, and the
  home screen shows one Play card. See section 6.
- **`useGameSession`.** Buckets are `menu` and `play`. `onHistoryPop` is `handlePop`, and
  `onEnter` is `toHome`.

### 4.2 State

- **Store.** `createModuleStore("paint-number-progress", ["dots", "numbers", "mosaic"], 4)`
  (`PaintNumberGame.tsx`). One store serves all three lessons.
  - State: `screen`, `module`, `round`, `misses`, `best`.
  - Actions: `setScreen`, `toHome`, `start`, `advance`, `miss`, `restart`, `record`.
  - Persistence: `partialize` keeps only `best`. `merge` keeps only known ids, as numbers 1–3.
    There is no version.
- **`NumberRoundOf` local state.**
  - Pots and choice:
    - `selected`: starts as `null`, so the child must pick first.
    - `pots`: from `coloursOf(spec)`.
    - `numbers`: colour → 1…n, in the numbers lesson only.
  - Painting:
    - `paint` and `pops`.
    - `wrong` (`{ id, key }`): makes the part flash.
    - `hint`: a counter that wiggles the pots.
    - `tick`: a ref that makes keys.
  - Round display:
    - `line`.
    - `alive`.
    - `done`, derived from whether every part is painted.
- **`MosaicRound` local state.**
  - Pots and choice: `selected` (a `Pot`), `hint` and `tick`.
  - Painting:
    - `filled`: the numbers painted so far.
    - `from`: number → the [row, col] where its ripple starts.
    - `wrong`: `{ r, c, key }`.
  - Round display:
    - `line`.
    - `revealed`.
    - `done`: every number on the board is filled.
  - `tapRef` holds the latest `tap`, so the memoised `Board` gets one stable `onCell`. Picking a
    pot then does not re-render the 63 squares.

### 4.3 Data model

- **`PnPicture`** is `{ pic: PicId, colours? }`. `colours` overrides the picture's own part
  colours, which is how Match the Dot keeps to three colours or fewer.
  - `colourOf(r, part)` returns the override, else the part colour, else `"red"`.
  - `coloursOf(r)` returns the picture's colours in `RAINBOW_ORDER`. The numbers lesson numbers
    its pots in that order, from 1.
- **`Mosaic`** is `{ id, name, clip, rows: string[7] }`. Each row is 9 digits, and `"0"` means 10.
  - `numAt(m, r, c)` reads one square.
  - `numbersOf(m)` returns the sorted set of numbers on the board.
- **Self-checks.**
  - `checkRounds()` (`constants/game.ts:106`) checks that every dots round has 2–3 colours and
    every numbers round 3–5. Between the numbers rounds, 5 must appear. It then appends
    `checkMosaics()`.
  - `checkMosaics()` (`mosaics.ts:113`) checks that every board is 9 × 7 digits, and that the
    four boards together use every number from 1 to 10.
  - **Neither has a caller in the repo.** `checkMosaics` is only called by `checkRounds`, which
    nothing calls, so the check must be run by hand today.
  - Neither checks that `DOT_ROUNDS`, `NUMBER_ROUNDS` and `MOSAICS` each have `ROUND_TOTAL`
    entries.

### 4.4 Component tree

```
PaintNumberGame
  <div class="apa-game ps-game">
    NgShell(title "Paint by Number", guided, roundCount 4, voice, store, modules, rounds = {dots: DotsRound, numbers: NumbersRound, mosaic: MosaicRound}, Mini = PnMini, world <StudioWorld/>)
      DotsRound / NumbersRound → NumberRoundOf(module)
        NgStage playClass "ps-play ps-play--number ps-play--studio" world <StudioWorld/>
          .ps-board > .ps-frame > .ps-easel + motion.div.ps-pic
                PaintPicture(pic, paint, pops, labels (dot | num), wrong, onTap = tap)
              PaintPots(pots, selected, numbers?, hint, onPick = pick)
      MosaicRound
        NgStage playClass "ps-play ps-play--mosaic ps-play--studio"
          .ps-board > .ps-frame.ps-frame--mosaic > Board(m, filled, from, wrong, revealed, onTap = onCell)
              PaintPots(pots = n1…, selected, numbers, colours = NUM_COLOURS, hint, onPick = pick)
Library: PaintNumber{Dots,Numbers,Mosaic}Icon → PnIcon → IconFrame > PictureMini | MosaicMini
```

### 4.5 Shared code used

- **paint-studio kit:**
  - Pictures and paints: `PICTURES`, `colourWordClip`.
  - Drawing: `PaintPicture`, with its `PartLabel`, `Pop` and `At` types.
  - Pots: `PaintPots`, including its `numbers`, `colours` and `hint` props.
  - Worlds and helpers: `StudioWorld`, `svgPointIn`, `lineText`, `IconFrame`.
- **ng kit:** `NgShell`, `NgStage`, `createModuleStore`, `useRoundCelebration`, `centreIn`.
- **Hand:** `shared/hooks/useIdleHand` and `TeachingHand`.
- **Colours:** `shared/art/paintColors` (`PAINT_COLORS`, `RAINBOW_ORDER`).
- **Audio:**
  - `shared/audio/voice`: `playClip`, `playSequence`, `sayAfter`, `clipText`.
  - `shared/audio/sfx`: `playClickSound`, `playIncorrectSound`, `playStarPop`, `playFanfare`.

## 5. Round lifecycle

**Picture rounds (`NumberRoundOf`, `components/NumberRound.tsx:55–258`)**

1. **Open.** The cheer `cast` is the picture in its finished colours. The intro at 450 ms is
   `playSequence([pic.clip, PROMPT[module]])`, for example "Lion! Pick a number. Then tap the
   part with that number!".
2. **Labels.** Each blank part gets a label (a dot, or a number in the part's colour). A part's
   label disappears once it is painted.
3. **Hand.** `useIdleHand(!!next && !solved, paintedCount)` arms the hand, which moves from the
   right pot for the next blank part to that part's `at` (via `svgPointIn`).
4. **Pick.** `pick(c)` sets `selected` and plays `playClickSound()`. It then plays `number-<n>`
   (in the numbers lesson) or `friends-is-<colour>` (in the dots lesson).
5. **Tap** (`tap`, line 162). The tap is ignored if the round is solved or the part is
   already painted.
   - **No pot yet:** `hint + 1` (the pots wiggle) and `PICK_FIRST`. This is not a miss.
   - **Wrong colour:**
     - `wrong = { id, key }` (the part flashes red) and `TRY_AGAIN[module]`;
     - `playIncorrectSound()`;
     - `onMiss()`, which counts toward stars.
   - **Right colour:** a pop, `paint[part]`, `playStarPop()` and `burst(el)`.
6. **Done** (effect at lines 118–149).
   - After `NAME_MS` (700 ms), the name goes into the bar and is said with `sayAfter`.
   - `go()` runs when the name has been said and `ALIVE_MIN_MS` (1500 ms) has passed, or
     `ALIVE_LATEST_MS` (3800 ms) at the latest. It runs `alive`, then `playFanfare()`, then
     `finish`.
   - The picture plays `JOY`, a multi-keyframe tween.

**Mosaic rounds (`MosaicRound`, `components/MosaicRound.tsx:140–331`)**

1. **Open.** At 450 ms, `playSequence([PROMPT.mosaic])` plays. The cheer `cast` is the finished
   board.
2. **Hand.** It moves from the next unfilled number's pot to a square with that number.
3. **Pick.** `pick(p)` plays `playClickSound()` and `number-<n>`.
4. **Tap** (`tap`, line 234). The tap is ignored if the round is solved or the number is
   already filled.
   - **No pot yet:** hint and `PICK_FIRST`.
   - **Wrong number:** `wrong`, `TRY_AGAIN.mosaic`, `playIncorrectSound()` and `onMiss()`.
   - **Right number:** the ripple start is stored in `from`, the number is added to `filled`,
     then `playStarPop()` and `burst`.
   - The ripple itself is CSS. Each cell's `transitionDelay` grows with its distance from the
     tapped square, times `SPREAD_MS` (55 ms).
5. **Done.**
   - At `NAME_MS` (900 ms), `revealed` (the grid strokes fade to 0) and the picture name.
   - `go()` runs when the name has been said and `REVEAL_MIN_MS` (1600 ms) has passed, or
     `REVEAL_LATEST_MS` (4000 ms) at the latest. It runs `playFanfare()`, then `finish`.

**End of a run.** After round 4, `NgComplete` shows `starsFor(misses)`: 0 misses gives 3 stars,
1–3 misses give 2, more give 1. It plays `pn-done` and records `best[module]`.

## 6. Lessons (split games only)

- **Lesson ids.** `gameLessons.ts:259–263` maps `paint-number-dots`, `-numbers` and `-mosaic`
  to the module keys.
- **Opening a lesson.** `GamePlayer` sets `GameLessonProvider lesson={key}`. Because
  `paint-number` is in `LESSON_HOME_GAMES`, the lesson opens on the game's home screen. Its Play
  button shows the How to Play card with `howToPlayFor("paint-number", key)`.
- **Inside a lesson.** `NgShell` (`NgShell.tsx:88–92`) keeps only that module, titles the
  screen with its name, and shows one Play card.
- **Store.** One store (`paint-number-progress`) serves all three lessons. `handlePop` resumes
  play only if the stored module is the lesson's own.
- **Leaving.** Back and leave go through `useGameSession` and `NgShell`'s home.

## 7. Audio

| Clip              | Text                                                       |
| ----------------- | ---------------------------------------------------------- |
| `pn-welcome`      | Welcome to Paint by Number!                                |
| `pn-done`         | You painted it all!                                        |
| `pn-mode-dots`    | Match the dot! Paint each part with the colour of its dot. |
| `pn-mode-numbers` | Numbers one to five! Find the number, then paint.          |
| `pn-mode-mosaic`  | Numbers one to ten! Find the hidden picture.               |
| `pn-tap-dots`     | Pick the colour of a dot. Then tap that part!              |
| `pn-tap-numbers`  | Pick a number. Then tap the part with that number!         |
| `pn-tap-mosaic`   | Pick a number. Then tap a square with that number!         |
| `pn-try-dot`      | Oops! Look at the dot.                                     |
| `pn-try-number`   | Oops! Look at the number. (also the mosaic's wrong line)   |
| `pn-pick-first`   | First pick a paint pot!                                    |

- **Other clips used:**
  - `number-1` … `number-10` (pots);
  - `friends-is-<colour>` (dots pots);
  - `name-<animal>` (pictures);
  - `name-heart`, `name-sun` and `name-tree` (mosaics);
  - `mgc-name-boat`, Paint My Ride's line, for the sailboat mosaic.
- **Status:** all files exist, including the 11 `pn-*` lines in `public/audio/paint-number/`.
- **Cheers:** `cheerSeed` is `round + 7 + moduleIndex * 5` for the pictures and
  `round + 19 + 9` for the mosaic.
- **SFX:** `playClickSound`, `playIncorrectSound`, `playStarPop`, `playFanfare`, plus the
  correct sound.

## 8. Styling and layout

- **Board and pots.** These come from the kit's `ps-` classes (`paint-studio.css`).
  - The mosaic frame is `.ps-frame--mosaic`, with aspect ratio 372/292.
  - Each mosaic board uses 4 or 5 numbers (heart 1,3,7,9; sun 2,3,9,10; tree 1,4,8,9; boat 1,3,5,6,9), so only the boat gets `ps-pots--many` (more than 4 pots).
- **Own styles.** `styles/paint-number.css` (33 lines) uses the unique prefix `pbn-`.
  - `.pbn-board`: `touch-action: manipulation`, no text selection.
  - `.pbn-cell`: a 3 px light stroke. It transitions `fill` (0.35 s) and `stroke-width` (0.8 s).
  - `.pbn-board.is-revealed .pbn-cell`: `stroke-width: 0`, so the grid melts away.
  - `.pbn-cell-n`: the number text, with `pointer-events: none`.
- **Ripple.** The ripple is a per-cell inline `transitionDelay`.
- **Unused hooks.** The `playClass` modifiers (`ps-play--number`, `ps-play--mosaic`,
  `ps-play--studio`) have no CSS rules.

## 9. How to extend

- **Add or change a picture round.**
  - Edit `DOT_ROUNDS` or `NUMBER_ROUNDS` in `constants/game.ts`.
  - Use `colours` to recolour parts.
  - Keep dots rounds at 2–3 colours and numbers rounds at 3–5. Make sure 5 appears somewhere.
  - Keep exactly `ROUND_TOTAL` (4) entries; nothing checks this.
  - Run `checkRounds()` by hand. Nothing calls it today.
- **Add a mosaic.**
  - Add a `MOSAICS` entry: 7 rows of 9 digits, `"0"` = 10, and a `clip` for its name.
  - The four boards must still cover 1–10 between them.
  - Record the name clip if it is new.
  - Run `checkRounds()` (which includes `checkMosaics()`) by hand.
- **Change a number's colour.** Edit `NUM_COLOURS`. Pots and squares both read it.
- **Add a lesson.** Add a `PnModule` id and a `MODULES` entry with a
  `pn-mode-<id>` clip, a round component in `PaintNumberGame.tsx`'s `ROUNDS`, plus `PROMPT`,
  `TRY_AGAIN`, and a `PnMini` branch and icon. Wire it in `gameLessons.ts`, `shelfTitles.ts`,
  `howToPlay.ts` and `GameSceneIcons.tsx`.
- **Change timings.** Edit the constants at the top of `NumberRound.tsx` and `MosaicRound.tsx`.

Keep in sync:

- round lists ↔ `ROUND_TOTAL` ↔ self-checks;
- `MOSAICS` clips ↔ the manifest;
- lesson keys ↔ `gameLessons.ts` ↔ `howToPlay.ts` modules ↔ icons.

## 10. Gotchas

- **A tap before picking a pot is not a miss.** It only wiggles the pots (`hint`). A wrong pot
  is a miss. This is the only painting game where stars can drop.
- **Mosaic pot ids are strings.** They are `n1` … `n10` (the `Pot` type). `PaintPots` is generic
  over the id, so the mosaic passes its own `numbers` and `colours` maps.
- **The board re-renders only when the picture changes.** `Board` is memoised and gets its tap
  handler through `tapRef`. Do not pass a fresh `onTap` each render, or the 63 squares
  re-render on every pick.
- **One clip comes from Paint My Ride.** The sailboat mosaic uses `mgc-name-boat`. Renaming or
  removing that clip breaks this game.
- **Number labels are computed in two places.** `NumberRoundOf` builds the `numbers` map, and
  `PictureMini` uses `order.indexOf(c) + 1`. If one changes, the Library card and the game can
  disagree.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/paint-number/constants/game.ts:106` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `game.ts:55 PnPicture`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (1 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- 10 lines, 3 copies: `src/playlab/games/magic-fill/components/FillRound.tsx:199-212` · `src/playlab/games/paint-number/components/MosaicRound.tsx:289-302` · `src/playlab/games/paint-number/components/NumberRound.tsx:221-234`
- 12 lines, 2 copies: `src/playlab/games/magic-fill/components/FillRound.tsx:112-127,200-213` · `src/playlab/games/paint-number/components/NumberRound.tsx:110-124,222-235`
- 10 lines, 2 copies: `src/playlab/games/paint-number/components/MosaicRound.tsx:288-298` · `src/playlab/games/paint-number/components/NumberRound.tsx:220-230`

<!-- /AUTO:DEAD-CODE -->

- The `playClass` modifiers `ps-play--number`, `ps-play--mosaic` and `ps-play--studio`
  (`NumberRound.tsx:219`, `MosaicRound.tsx:287`) have no CSS rules. They are harmless hooks.

### Duplication

- `components/NumberRound.tsx:35–44` (`NAME_MS`, `ALIVE_MIN_MS`, `ALIVE_LATEST_MS`, `JOY`) and
  the done effect at `NumberRound.tsx:118–149` are copies of `src/playlab/games/magic-fill/components/FillRound.tsx:26–38`
  and `:121–152`. `MosaicRound.tsx:190–221` is a third variant of the same effect. Move a
  `useNameThenAlive` hook and `JOY` into the paint-studio kit.
- The tap and pick code is near-identical in `NumberRound.tsx` and `MosaicRound.tsx`:
  - the no-pot `PICK_FIRST` and `hint` branch;
  - the wrong branch: `wrong` flash, `TRY_AGAIN`, `playIncorrectSound`, `onMiss`;
  - the pick that sets the line and plays the click and the clip.

  A small `usePaintChoice` hook could serve both.

- The rAF hand effect is copied at `NumberRound.tsx:206` and `MosaicRound.tsx:275`. It is also
  in Magic Fill and Glow Studio.
- `components/PnMini.tsx:44–82`: `MosaicMini` draws its own grid, a second copy of the cell and
  number markup in `Board` (`MosaicRound.tsx:39–130`). Export a light `MosaicGrid` from a
  non-round file (so the Library bundle does not import the round) and use it in both.
- `checkRounds` (`constants/game.ts:106`) has no caller in the repo, so the data is never
  actually checked. Run it from a shared check script or a test.
- `checkMosaics` (`constants/mosaics.ts:113`) is called only from `checkRounds`, which nothing
  calls, so the boards are never actually checked. Run it from a shared check script or a test.

### Oversized / mixed responsibilities

- `NumberRoundOf` (`components/NumberRound.tsx:55–258`) is about 200 lines. It holds pots and
  numbering, labels, the tap rules, three timer effects, hand measuring and the render in one
  component. Extract the hooks above, plus a `labelsFor(spec, paint, numbers)` helper.
- `MosaicRound` (`components/MosaicRound.tsx:140–331`) is about 190 lines, with the same mix.
  `MosaicRound.tsx` as a file is 331 lines.

### Security

None found. The game runs on the client only, and its store merge is validated.

### Other issues noticed

- `styles/paint-number.css:17–26`: `.pbn-cell` transitions `fill` and `stroke-width` on 63 SVG
  rects. On reveal, all 63 animate `stroke-width` at once. `GAME_DEV.md` asks for
  transform/opacity animations only. An opacity fade on a separate grid-lines layer would do the
  same job more cheaply. Not measured.
- `components/MosaicRound.tsx` `Board`: the cells have `onClick` but no `role` or `tabIndex`
  (lines 64–77), so the mosaic cannot be played with a keyboard. `PaintPicture` parts can be.
  Low.
- No round-count check: `DOT_ROUNDS[round]`, `NUMBER_ROUNDS[round]` and `MOSAICS[round]` would
  be `undefined` if a list had fewer than `ROUND_TOTAL` entries. Add the length check to
  `checkRounds`.
