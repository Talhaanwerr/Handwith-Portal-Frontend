# Jungle Spy — developer notes

> Folder: `src/playlab/games/jungle-spy/` · Root: `JungleSpyGame.tsx` (`export function JungleSpyGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

A tap-to-find letter hunt in a pastel jungle. Each letter of the alphabet belongs to one
animal (A Ant, B Bear … X X-ray Fish, Y Yak, Z Zebra — 26 in `constants/animals.ts`).

1. **Splash** ("Jungle ABC Spy"): the child taps **ABC** or **abc**. This picks the letter
   case; the two cases keep separate progress and each has its own finale.
2. **Letter grid** ("Jungle Spy"): 26 leafy tiles A–Z (or a–z). A found letter's tile turns gold
   and has a star. Above the tiles is "Found animals n / 26" with a rainbow progress bar.
   Below them are the shared Start options: **Start from A** (every animal from A) and
   **Continue · X** (only animals not yet found). After all 26 are found, Continue becomes
   **See my stars!** and opens the finale. Tapping a tile starts a round at that animal.
   An ABC / abc switch sits on this screen too (hidden in a lesson).
3. **A round**: the animal's photo (or its SVG drawing) stands in the middle with its name
   under it. Letter "bubbles" are scattered around it: as many as the screen holds (12 to 44).
   Exactly **5** of them are the target letter (`TARGET_COUNT`); the rest are other letters.
   The narrator says "Find the A! A is for Ant!" (`jungle-find-a`).
   - Right letter: a correct sound, the letter's name, the bubble pops, and one star of the
     5-star row fills.
   - Wrong letter: a soft error sound, a shake and "Try again!". Nothing is lost, and the
     wrong bubble stays on the board and can be tapped again.
4. **Win**, once all 5 are found. Act one: a garden scene with falling leaves, falling
   animals and the letter itself; a turning sunburst; the animal leaps; six friends pop in
   from the sides; "Great job!" and "You found every A! A is for Ant." Act two, after 1.6 s:
   a **secret door** opens with the next animal's photo inside, plus **Again** / **Next**
   buttons. The whole door is a Next button. On the last animal of the run there is no door,
   only **Again** / **Finish!**.
5. **Finale**: `GameEnd` over the jungle: confetti and falling stars, the cheer "You did
   it!", nothing to press. The Library's report (Home, Replay, Next lesson) opens over it. A
   case with all 26 animals found is reset so Replay starts fresh; a run that ended with
   animals still to find keeps them.

There are no difficulty levels. The content is 2 cases × 26 animals, with one board per round.

## 2. How it is wired into the portal

| Where                                                      | What                                                                                                                                                                                                           |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                   | `jungle-spy`, title "Jungle Spy", `category: "literacy"`. The whole-game card is hidden from the shelf because the game is split (`GAMES` sets `hidden` for any game in `GAME_LESSONS`)                        |
| `src/constants/gameLessons.ts`                             | `jungle-spy-upper` ("Jungle Spy ABC"), `jungle-spy-lower` ("Jungle Spy abc"). The key is the letter case                                                                                                       |
| `src/constants/shelfTitles.ts`                             | Both lessons are in "Letter Hide & Seek" (literacy), next to letter-hunt, dino-dig and space-letters                                                                                                           |
| `src/features/super-admin/library/GamePlayer.tsx`          | `"jungle-spy"` → `import("@games/jungle-spy/JungleSpyGame")` → `JungleSpyGame`                                                                                                                                 |
| `src/playlab/shared/constants/howToPlay.ts`                | `HOW_TO_PLAY["jungle-spy"]`: two lines, no per-module lines. In `GATED_GAMES` and in `LESSON_HOME_GAMES`                                                                                                       |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx`   | `JungleSpyIcon` (from `components/JungleSpyIcon.tsx`): a monkey, two letter tiles, leaves and the hand                                                                                                         |
| `src/playlab/playlab.css`                                  | `@import "./games/jungle-spy/styles/jungle-spy.css";`                                                                                                                                                          |
| `public/games/jungle-spy/animals/`                         | 28 `.jpg` photos plus `README.txt`. Names are the `art` keys and include spaces (`umbrella bird.jpg`, `x-ray fish.jpg`). `fish.jpg` and `walrus.jpg` are not used by this game: shared `PictureArt` reads them |
| `public/audio/jungle/`                                     | `find-a.mp3` … `find-z.mp3` (used). `a.mp3` … `z.mp3` are also here, and nothing references them (see 11)                                                                                                      |
| `public/audio/letters/`, `instructions/`, `encouragement/` | shared letter names, "Try again!", "Next!", "Again!", "Pick a letter", "Great job!", "You did it!"                                                                                                             |

## 3. File map

- `JungleSpyGame.tsx` (92 lines): the root, which runs the screen router. It defines `toBucket` (the history bucket), `handlePop`, `useGameSession` and the lesson key narrowing.
- `store/jungleStore.ts` (140 lines): the zustand + persist store (screen, case, run, found lists). It also exports `foundFor`.
- `constants/animals.ts` (51 lines): `JUNGLE_ANIMALS` (26 × `{letter, name, art}`), `animalFor`, `animalPhotoPath`.
- `components/JungleScreens.tsx` (**401 lines**): `JungleBackdrop` (leaves and a vine), `JungleSplash` (the case pick), `JungleGrid` (A–Z tiles, progress, StartOptions).
- `components/JungleLevel.tsx` (**1,126 lines**, the largest component in the group): the board-layout maths, the round, and the two-act celebration with the secret door.
- `components/JungleComplete.tsx` (19 lines): the shared `GameEnd` over `JungleBackdrop`; it resets the case when all 26 are found.
- `components/AnimalDisplay.tsx` (41 lines): shows the photo first, falls back to the `ANIMAL_ART` drawing, and is keyed per animal.
- `components/JungleSpyIcon.tsx` (42 lines): the Library card picture.
- `styles/jungle-spy.css` (480 lines): every `jsp-` rule.

There are no `NEW-CLIPS.json` or `HOW-TO-PLAY.json` files in this folder.

## 4. Architecture

### 4.1 Screen flow

```
           whole game                                   lesson (upper | lower)
splash ──ABC/abc──▶ grid ──tile/Start/Continue──▶ level      splash ──Play (gate)──▶ grid ──▶ level
  ▲                  │ ▲                            │          ▲                       │
  │      Back pill   │ └──── "Letters" pill ────────┤          └──── Back pill ────────┘
  │   (leaves game)  │                              │
  │                  └──Continue when 26/26──▶ complete ◀── goNext() when advance()=false
```

- `screen` lives in the store (`"splash" | "grid" | "level" | "complete"`). It is set by
  `JungleSplash.pick`, `JungleGrid` (`openLetter`, `onContinue`, `onStartFromA`, Back),
  `JungleLevel` ("Letters" pill, `goNext`). `complete` has no button: Replay on the report
  remounts the game.
- In the whole game the grid's Back pill leaves the game (`onExitPortal` → `PORTAL_ROUTE`),
  and the splash is only seen on entry. In a lesson, the grid's Back goes to the splash.
- `toBucket(screen, inLesson)`: in the whole game, `level` and `complete` are `"play"` and
  everything else is `"menu"`. In a lesson, only `splash` is `"menu"`.
- `handlePop`: `"menu"` → `grid` (a lesson: `splash`). `"play"` → `level` if the store
  still has a `run`, else `grid`.
- `onEnter`: a lesson calls `setCase(lesson)`; then `setScreen("splash")` always runs.
- Screens cross-fade with `SCREEN_TRANSITION` (the exit has `pointerEvents: "none"`), with no
  `mode="wait"`.
- `JungleLevel` is **not keyed per letter** (ocean-hunt and space-letters are). It stays
  mounted across rounds and resets itself; see 5.

### 4.2 State

`store/jungleStore.ts`: `useJungleStore = create(persist(...))`.

| Field / action                             | Meaning                                                                                                                                                   |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `screen: JungleScreen`                     | the current screen (not persisted)                                                                                                                        |
| `letterCase: "upper" \| "lower"`           | the case being played (persisted)                                                                                                                         |
| `currentLetter: string`                    | the canonical uppercase letter of the round (not persisted)                                                                                               |
| `run: LetterRun \| null`                   | this session's letter queue from `@shared/utils/progression`. Session only, but it stays in memory between visits because the store is a module singleton |
| `found: string[]` / `foundLower: string[]` | canonical uppercase letters already found, per case (persisted). `found` kept its old name so older saves still count as uppercase                        |
| `setScreen`, `setCase`                     | plain setters. `setCase` does **not** clear `run` (see 11)                                                                                                |
| `beginRun(startAt, intent)`                | `buildRun(ALPHA, startAt, foundForCase, intent)`; sets `currentLetter = queue[0]`                                                                         |
| `jumpTo(letter)`                           | `jumpRunTo(run, letter)` if a run exists, else a fresh run from that letter                                                                               |
| `advance()`                                | `advanceRun`; returns `false` when the queue is done (the run is still stored)                                                                            |
| `markFound(l)`                             | adds the uppercase letter to the current case's list once                                                                                                 |
| `resetProgress(c?)`                        | empties one case's list; `JungleComplete` calls it as the finale opens, for a full board only                                                             |

- Persist key: `"jungle-spy-progress"`. No `version` is set.
- `partialize`: `{ found, foundLower, letterCase }`.
- `merge`: `savedLetters()` keeps only unique strings that are in `ALPHA` (the animals' letters).
  `oneOf` checks `letterCase` against `["upper","lower"]`.
- `foundFor(state, case)` is the accessor the grid uses.

Local state in `JungleLevel`: `bubbles: Bubble[]`, `shakeId`, `round` (it goes up on Next and on
Again), `sessionKey` (a render-phase reset of `won`/`doorOpen` when
`${currentLetter}|${letterCase}|${round}` changes), `won`, `doorOpen`, `play: PlayArea | null`
(the measured board), and refs `playRef`, `animalRef`, `builtRef` (which board and layout were
last built).

### 4.3 Data model

- `JUNGLE_ANIMALS` (26 entries) is the only content. `art` is both the photo file name
  (`animalPhotoPath(art)` → `/games/jungle-spy/animals/<art>.jpg`) and the key into the shared
  `ANIMAL_ART` registry used for the fallback drawing. The store's `ALPHA` is
  `JUNGLE_ANIMALS.map(a => a.letter)`.
- The board is **generated per round** in `JungleLevel.tsx` by pure functions:
  - `animalFootprint(column)`: the animal's keep-out box from **layout offsets**
    (`offsetWithin`). It uses the photo's painted band, worked out from `naturalWidth/Height`,
    plus the name label, padded by `ANIMAL_PAD = 6`.
  - `bubbleCap(play)`: how many bubbles fit. It is
    `round(freeArea / ((typicalPx + CELL_GAP)² × LETTER_ROOM))`, clamped to 12…44.
  - `letterFontPx(tier)`: `FONT_TIERS [0.115, 0.096, 0.08, 0.065] × min(w,h)`, clamped
    30…104 px. `bubblePx = max(48, font + 12)`.
  - `gridSlots(play, cap, seed, look)`: splits the area into four bands around the animal
    (`bandsAround`) and fills each band with a lattice (`lattice`, four looks). Each cell gets
    jitter from `unit(seed …)`, and a band only one line deep zigzags. The cells are then
    walked with a co-prime stride (`STRIDES`).
    `seedFor(target, round) = code×131 + round×17`; `latticeFor = (code−65+round) % 4`.
  - `buildBubbles(target, case, play, round)`: places bubbles with the shared `scatter()`
    (`max: cap`, `min: min(cap, TARGET_COUNT + 3)`). Then `targets = min(5, total)`, and the
    decoys cycle through a **shuffled** pool of the other 25 letters. The letter-to-seat
    assignment is also shuffled. `shuffle` uses `Math.random`, but it runs inside an effect,
    not during render. The size tier is `slot % 4`, and the colour is `LETTER_COLORS[slot % 8]`.
    Colour follows the seat, never the target, so colour is never a clue.
  - `respread(bubbles, play, target, round)`: on a resize, places the same bubbles again with
    the same seed and keeps each letter and every pop.
- Answers are derived, not stored: a bubble is a target when its letter is `currentLetter`.
- **No self-check function exists.** The board's guarantees are only in the code: at least
  `TARGET_COUNT + 3` bubbles when the screen allows, at most 44, and 5 targets unless the
  board is smaller than that. Check them by hand at the five screen sizes when you change the
  layout constants.

### 4.4 Component tree

```
JungleSpyGame
└─ GameStage > AnimatePresence
   ├─ JungleSplash {onExitPortal}   JungleBackdrop, NavPillButton "Back to Games" (pinned),
   │                                sun, butterflies, .jsp-case-btn ×2 (×1 in a lesson), animal parade
   ├─ JungleGrid {onExitPortal}     JungleBackdrop, NavPillButton "Back" (pinned), title animals,
   │                                case toggle, ProgressBar, 26 .jsp-letter-tile, StartOptions
   ├─ JungleLevel                   JungleBackdrop, top bar (NavPillButton "Letters", "I spy the letter X"),
   │   │                            StarRow, play area [animalRef: AnimalDisplay + .jsp-animal-name],
   │   │                            motion.button.jsp-bubble × N
   │   └─ CelebrationOverlay {sparkles:false}
   │        GardenScene + HomeEnvironment, CelebrationMotif(leaf, extras = useFallingCast),
   │        .jsp-win-rays, act one (.jsp-win-act: photo leap, CALLED_FRIENDS, heading),
   │        act two (.jsp-door with panels + peek + badge, .jsp-win-buttons Again/Next|Finish)
   └─ JungleComplete                GameEnd (world JungleBackdrop, cheer-you-did-it)
AnimalDisplay {art} → AnimalPhoto (keyed by art): <img> → onError → ANIMAL_ART[art]
JungleSpyIcon (Library card only)
```

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`: the standard shell.
- `useGameLesson` (lesson key) and `useHowToPlay().gate` (the How to Play card before play).
- `NavPillButton` (tones `jungle`, `plum`), `ProgressBar`, `StartOptions`, `StarRow`.
- `@shared/utils/progression` (`buildRun`, `jumpRunTo`, `advanceRun`, `continueLetter`) for
  Start from A / Continue.
- `@shared/utils/persisted` (`asRecord`, `oneOf`) for the store's `merge`.
- `@shared/utils/scatter` (`scatter`, the collision-aware placement), `@shared/utils/random`
  (`shuffle`), `@shared/utils/hash` (`unit`), `@shared/hooks/useElementSize`, `cssVars`.
- `CelebrationOverlay`, `CelebrationMotif` (the `leaf` motif plus extras), and `GardenScene` +
  `HomeEnvironment` (`shared/components/animations`, Letter Tracing's garden) as the win
  backdrop.
- `GameEnd` (`shared/components/game/GameEnd`) for the finale.
- `ANIMAL_ART` and named animals (`Monkey`, `Frog`, `Lion` …) from
  `shared/components/illustrations/AnimalArt`.
- Audio: `@shared/audio/sfx` (`playCorrectSound`, `playIncorrectSound`, `playClickSound`,
  `playFanfare`) and `@shared/audio/voice` (`playClip`, `preloadClips`, `clipText`, `stopVoice`).
- Not used: `useIdleHand` / `TeachingHand` (this game has no hint hand), `useDragDrop`,
  `useScheduler`, `cheerFor`, `useSayOnEnter`.

## 5. Round lifecycle

1. **Open.** `JungleGrid` calls `jumpTo(letter)` or `beginRun(0, intent)` and then
   `setScreen("level")`, inside `gate()` in the whole game.
2. **Measure.** A `useLayoutEffect` (deps `[currentLetter, letterCase]`) measures `playRef`
   (offsetWidth/Height) and `animalFootprint(animalRef)` into `play`. It measures again on
   window resize and when the photo's `load` fires. `layoutKey` rounds the measurement
   (40 px / 20 px steps), so sub-pixel reflows are ignored.
3. **Build.** An effect keyed on `boardKey = letter|case|round` and `layoutKey` calls
   `buildBubbles(...)` for a new board, or `respread(...)` when only the layout changed.
   `builtRef` stores which pair was built last.
4. **Intro voice.** An effect (deps `[currentLetter, letterCase, round]`) preloads
   `jungle-find-x`, `letter-x`, `instr-try-again`, `cheer-great-job`, `instr-again` and
   `instr-next`, then plays `jungle-find-x` after 350 ms. Its cleanup calls `stopVoice()`.
5. **Tap.** `tapBubble(b)` returns early once `won` is set or the bubble has popped.
   - A target: `playCorrectSound()` plus `playClip("letter-x")`, and the bubble is marked
     `popped`. `AnimatePresence` plays its exit, scaling to 1.5 while fading.
   - A decoy: `playIncorrectSound()`, `shakeId` set for 500 ms (the framer `x` keyframes run
     as a **tween**), and `playClip("instr-try-again")`.
6. **Win.** Inside the `setBubbles` updater, the last target found schedules
   `setTimeout(350)`. That timer runs `setWon(true)` and `markFound(currentLetter)`, then warms
   the next photo in the alphabet with `new Image()`, then plays
   `playClip("cheer-great-job").then(playFanfare)`.
7. **Act two.** `useEffect([won])` sets `doorOpen` after `DOOR_AFTER_MS = 1600`. The door's
   motion delays are written inline: button 1.15 s, panels swing at 1.7 s, light at 1.75 s,
   the next animal peeks at 2.0 s.
8. **Next.** `goNext()` calls `stopVoice()` and `playClip("instr-next")`, then
   `setRound(r+1)`, then `advance()`. If `advance()` returns `false`,
   `setScreen("complete")`. The new `currentLetter`/`round` resets `won`/`doorOpen` through
   the `sessionKey` check during render and builds a new board.
9. **Again.** `playAgain()` plays `instr-again` and calls `setRound(r+1)`. That gives the same
   animal a new lattice look and a new jitter.
10. **Saved data.** Only `markFound` on a win writes to storage. A half-finished board is
    never saved.
11. **Run end.** `runComplete = !run || run.index >= run.queue.length - 1`. On the last round,
    act two shows Again and Finish! instead of the door. `JungleComplete` calls
    `resetProgress(case)` as it mounts when all 26 are found, and `GameEnd` tells the page the
    game is over.

## 6. Lessons (split games only)

- The lesson keys are `"upper"` and `"lower"` (`jungle-spy-upper` / `-lower`).
  `JungleSpyGame` narrows `useGameLesson()` to those two and ignores any other value.
- `onEnter` sets the lesson's case before the splash. `useGameSession` always calls
  `onEnter` in a lesson, so a reload restarts the lesson.
- `JungleSplash` shows only the lesson's case button. Its `pick` goes through `gate()`, so
  the How to Play card appears here. This is why the game is in `LESSON_HOME_GAMES`:
  GamePlayer mounts it at once with `shown = false`.
- `JungleGrid` (`inLesson`): the case toggle is hidden (`hidden` class), Back goes to the
  splash rather than out of the game, and `gate` just starts, because the card was already
  shown.
- `toBucket` puts `grid`, `level` and `complete` in `"play"`. `handlePop("menu")` returns to
  the splash.
- The finale has no buttons; the report over it is the way on, as in the whole game.

## 7. Audio

| Clip id                           | Where                                                                            | File (manifest)                                                                     |
| --------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `jungle-find-a` … `jungle-find-z` | round intro, 350 ms after the board opens                                        | `/audio/jungle/find-<l>.mp3`. Text "Find the A!", speak "Find the A! A is for Ant!" |
| `letter-a` … `letter-z`           | each correct tap                                                                 | `/audio/letters/<l>.mp3` (letter NAMES, not sounds)                                 |
| `instr-try-again`                 | wrong tap                                                                        | `/audio/instructions/try-again.mp3`                                                 |
| `instr-choose-a-letter`           | grid, 450 ms after mount                                                         | `/audio/instructions/choose-a-letter.mp3`                                           |
| `instr-next`, `instr-again`       | Next / Again on the win screen. Both are cut off at once (see 11)                | `/audio/instructions/next.mp3`, `again.mp3`                                         |
| `cheer-great-job`                 | win, followed by `playFanfare()`. Its text is the win heading through `clipText` | `/audio/encouragement/great-job.mp3`                                                |
| `cheer-you-did-it`                | the finale cheer, said by `GameEnd` after 400 ms                                 | `/audio/encouragement/you-did-it.mp3`                                               |

- SFX: `playCorrectSound`, `playIncorrectSound`, `playClickSound`, `playFanfare`.
- Music: the shared track through `useGameSession` (silent on `splash`).
- The `jungle-find-*` speak lines name the animal. If you rename an animal, re-record its line.
- Unrecorded clips: none. Every id above has an mp3.
- The win subline ("You found every A! A is for Ant.") and the grid labels are typed in JSX
  and never spoken.

## 8. Styling and layout

- `styles/jungle-spy.css` (482 lines). The prefix is `jsp-`, and a grep finds no other file
  under `src/playlab` using it.
- Sizing is mostly `clamp(…, n vmin|vw, …)`. The board is laid out in **JS pixels** against
  the measured play area, not in CSS. Each bubble gets `--pl-x/--pl-y/--pl-size` and
  `--pl-font-size` through `cssVars` and is placed by the shared `.pl-at` (left/top).
  `.jsp-bubble` is centred with **negative margins**, because Framer owns its transform
  (the comment at `jungle-spy.css:145-156` explains why).
- The play area is full width on purpose (it used to be `max-w-3xl`). The animal is pinned at
  `top-[55%] left-1/2` with a translate. That is safe because the translate is on the
  non-animated wrapper.
- The letter picker's scroll box has the class `jsp-pick`. On a phone held sideways
  (`orientation: landscape` and `max-height: 560px`) it has smaller gaps, hides the empty row
  where the ABC / abc switch would be, and sizes each tile
  `clamp(44px, (100vw - 96px) / 13, 52px)`, so the whole alphabet is two rows of thirteen
  with Continue / Start from A under it (before, only A to N showed).
- `@media (orientation: landscape) and (max-height: 560px)` appears three times:
  - it shrinks `.jsp-animal` and `.jsp-win-photo` so the board has room on a phone held
    sideways;
  - it hides `.jsp-win-friend` and shrinks the door, the win buttons and the badge.
- `@media (prefers-reduced-motion: reduce)` hides the door panels (the door is simply open)
  and the sunburst.
- Layers:
  - the top bar, star row and play area are `z-10`;
  - `CelebrationOverlay` is `z-30` (shared);
  - inside the overlay, the garden and rays are `z-0`, act one is `z-1` and the actions are
    `z-10`;
  - the door badge and label are `z-2` inside the door.
- Tailwind tokens: `bg-wash-mint`, `text-jungle`, `text-jungle-muted`, `text-plum`,
  `shadow-pill-jungle`, `text-gold-dim`, `bg-jungle`, and `var(--color-jungle-pale/light)`.
- Filters: `.jsp-animal` (the photo's drop-shadow, also on the leaping `.jsp-win-photo`),
  `.jsp-title-animal`, `.jsp-win-friend` and `.jsp-door-peek`. These elements all move.

## 9. How to extend

- **Change or replace an animal.** Edit its entry in `JUNGLE_ANIMALS`. Keep it one per
  letter, A–Z, in order. `art` must be a key in `ANIMAL_ART` (the fallback drawing). Drop a
  photo at `public/games/jungle-spy/animals/<art>.jpg`; spaces in the name are kept. Update
  the manifest's `jungle-find-<l>` `speak` line and re-record the mp3. Then check that
  `CALLED_FRIENDS` / `FALLING_FRIENDS` / `JSP_TITLE_ANIMALS` keys still exist in `ANIMAL_ART`.
  Shared `PictureArt` reads the same photo files (`SPY` constant), so a renamed photo also
  changes other games.
- **Change how many copies to find.** Set `TARGET_COUNT`. The star row reads the board, so it
  follows. The board's minimum is `TARGET_COUNT + 3`.
- **Change the density or the letter size.** Use `LETTER_ROOM`, `CELL_SURPLUS`, `CELL_GAP`,
  `ANIMAL_PAD`, the 12…44 clamp in `bubbleCap`, and `FONT_TIERS` / `FONT_MIN` / `FONT_MAX`.
  Check the 568 × 320 phone first; the short-landscape media query also shrinks the animal.
- **Change the celebration timing.** Use `DOOR_AFTER_MS` and the inline delays in the door
  block (1.15 / 1.7 / 1.75 / 2.0 s). The friends are in `CALLED_FRIENDS`, which holds the
  position, delay and flip for each.
- **Add a voice line.** Add it to `src/playlab/shared/audio/manifest.json` with an mp3 under
  `public/audio/`, add it to the preload list in the intro effect, and take any on-screen
  text from `clipText(id)`.
- **Add a hint hand.** Copy ocean-hunt's pattern: `useIdleHand(armed, resetKey)`, measure in a
  rAF, then `<TeachingHand fx fy tx ty>`. This game has none today.
- **Add a lesson split.** Add the key to `split("jungle-spy", …)` in `gameLessons.ts` and to
  `shelfTitles.ts`. Widen the `lesson` narrowing in `JungleSpyGame` (only `"upper"|"lower"`
  get through). Handle the key in `JungleSplash` (its button filter) and `JungleGrid`. If the
  lines differ, add per-module How to Play lines (the entry is a plain array today).
- **Keep in sync**: `JUNGLE_ANIMALS` ↔ photos ↔ `jungle-find-*` clips ↔ `ANIMAL_ART` keys;
  `HOW_TO_PLAY["jungle-spy"]`; `JungleSpyIcon`.
- **Self-check.** There is no data self-check function to keep up to date. Any new check must
  be run by hand or from a test, because the repo runs none.

## 10. Gotchas

- **The level is not remounted per letter.** Round state is reset by the `sessionKey`
  render-phase check, by `round`, and by `builtRef` (`boardKey`/`layoutKey`). If you add round
  state, reset it in that same block or key the screen as ocean-hunt does.
- **Measure from layout, never from client rects.** The animal enters at `scale 0.6`, so
  `getBoundingClientRect` during the entrance reports a box that is too small
  (`animalFootprint` comment, 133-147).
- **The wrong-tap shake must stay a tween.** A spring on the 7-keyframe `x` threw "Only two
  keyframes…" on the first wrong tap (comment at 847-853).
- **Bubbles are centred by margin.** A CSS translate is overwritten by Framer's transform, so
  the board drew from each bubble's top-left corner (`jungle-spy.css:145-156`).
- **The photo can change the board after load.** A wide or tall photo shrinks its painted
  band, so the board is measured again on `img.load`. That is why `layoutKey` includes the
  keep-out box.
- **The store outlives the game.** `run` is not persisted, but it survives leaving and
  re-entering within the SPA, and `jumpTo` reuses it (see 11).
- **Other code depends on this folder's photos.** `shared/art/PictureArt.tsx` (`SPY =
"/games/jungle-spy/animals"`) and `games/odd-sound/components/OddSoundIcon.tsx` read
  them. Do not rename or delete a photo without checking.
- **Duplicated hunt logic.** For the matching hunt game, see
  `../../letter-hunt/game-dev/README.md`; that game uses the same `scatter()` solver with
  hand-placed slots.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `animals.ts:2 JungleAnimal`, `jungleStore.ts:15 LetterCase`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 10 lines, 3 copies: `src/playlab/games/jungle-spy/JungleSpyGame.tsx:53-67` · `src/playlab/games/ocean-hunt/OceanHuntGame.tsx:55-67` · `src/playlab/games/space-letters/SpaceLettersGame.tsx:55-67`
- 13 lines, 2 copies: `src/playlab/games/jungle-spy/components/JungleLevel.tsx:1073-1086,1100-1113`

<!-- /AUTO:DEAD-CODE -->

- `components/JungleLevel.tsx:47-57`: an orphan doc comment. It describes `FALLING_FRIENDS`
  (line 83), but the `CALLED_FRIENDS` block sits between them. Move it down to line 83.
- `components/JungleLevel.tsx:797` names `ANIMAL_KEEP_OUT`, and `JungleLevel.tsx:38` plus
  `styles/jungle-spy.css:113-118` name `bubbleCount()` and `scatterSlots()`. None of these
  exist any more (they are now `animalFootprint`, `bubbleCap` and the shared `scatter`).
  Update the comments.
- `JungleSpyGame.tsx:16`: a doc comment attached to nothing (left over from an old `SCREEN`
  constant). Delete it.
- `components/JungleLevel.tsx:653-657`: `useElementSize()` measures the root only to pass
  `dims` to `CelebrationOverlay`, which ignores `size` because `sparkles={false}`
  (`CelebrationOverlay.tsx:59-62`). The ResizeObserver does no useful work. Use a plain ref.
- `components/JungleScreens.tsx:106, 284`: `onExitPortal` is optional, with an `() => {}`
  default, but the root always passes it. Make it required.
- `public/audio/jungle/a.mp3` … `z.mp3`: 26 files that no manifest entry or code references.
  Only `find-*.mp3` are used. Delete them, or confirm with the recording owner first.
- `public/games/jungle-spy/animals/README.txt` lists `alligator.jpg` (it is now `ant.jpg`).
  Fix the note.

### Duplication

- `store/jungleStore.ts:55-140` is the same per-case alphabet run store as
  `letter-hunt/store/huntStore.ts`, `ocean-hunt/store/huntStore.ts`,
  `space-letters/store/spaceStore.ts`, `pirate-match/store/matchStore.ts` and
  `ocean-abc/store/oceanStore.ts`. They share `savedLetters`, the two found lists,
  `beginRun`/`jumpTo`/`advance`/`mark`/`resetProgress`, the same `merge`, and a `xFor`
  accessor. Six copies make each fix a six-file change. Build one
  `createLetterRunStore(name, alpha)` (or slice helpers) next to `@shared/utils/progression`.
- `components/JungleLevel.tsx:1073-1094` and `1100-1118` are the same Again/Next button
  pair, written twice. Make one `<WinButtons next={…}>`.
- `components/JungleLevel.tsx:101-117`: `useFallingCast` builds the falling coloured letter,
  which shared `useLetterFall` (`shared/components/game/CelebrationMotif.tsx:172`) already
  does. Use `[...FALLING_FRIENDS, ...useLetterFall(display, 4)]`.
- `JungleGrid` (`JungleScreens.tsx:284-513`) and `space-letters` `SpaceGrid` are the same
  screen shape: A–Z tiles, a "n / 26" ProgressBar, StartOptions and `instr-choose-a-letter`.
  A shared alphabet-shelf component would serve both.
- Against **letter-hunt** (the sibling hunt), both games:
  - place letters with `scatter()` against a measured area;
  - place them again on resize (`respread` here, `reseatCards` there);
  - use 5 targets plus a `StarRow`;
  - shake through `shakeId` state with Framer keyframes;
  - size letters through `FONT_TIERS` / `FONT_MIN` / `FONT_MAX` (the same shape).

  Only the seat generator differs: here a band lattice around the animal, there
  hand-placed `SLOTS`. A shared "hunt board" hook (measure → scatter → respread → pop) could
  serve both. ocean-hunt and space-letters are not hunts in this sense: they are drag games
  and share only the store and the screens.

### Oversized / mixed responsibilities

- **`components/JungleLevel.tsx`, 1,126 lines.**
  - Lines 125-550 are ~425 lines of pure board-layout maths.
  - The component at 552-1126 is ~575 lines and mixes measuring, board state, voice, win
    timers and ~240 lines of celebration JSX.
  - Split points:
    - `constants/board.ts` for `offsetWithin`, `animalFootprint`, `FONT_TIERS`,
      `letterFontPx`, `lattice`, `bandsAround`, `gridSlots`, `buildBubbles`, `respread`
      and the constants (pure and testable);
    - a `usePlayArea(playRef, animalRef, letter)` hook for lines 603-650;
    - a memoised `LetterBubble` for lines 828-874;
    - `JungleWin.tsx` for lines 880-1121, plus `CALLED_FRIENDS`, `FALLING_FRIENDS`,
      `useFallingCast` and `AnimalIcon`, holding `SecretDoor` (1018-1067) and
      `WinButtons`.

  The level would then be about 200 lines.

- **`components/JungleLevel.tsx:705-736, 824-877`: lag.** Every tap maps the whole `bubbles`
  array, and every wrong tap sets and then clears `shakeId`. All 12–44 `motion.button`s
  re-render two or three times per tap, which is the lag pattern GAME_DEV warns about.
  Memoise the bubble, keep the popped set in a ref or in per-bubble state, and shake with
  `shake(el)` from `@shared/utils/shake`.
- **`components/JungleScreens.tsx`, 401 lines.** It holds three exports. `JungleBackdrop` is
  also used by the level and the finale, so move it into its own file.

### Security

None found. No `dangerouslySetInnerHTML`, `innerHTML`, eval, fetch, `window.open`,
`postMessage` or URL values. The only stored data is the zustand `persist` entry
`jungle-spy-progress`, and its `merge` checks every field (`savedLetters`, `oneOf`).

### Other issues noticed

- `components/JungleLevel.tsx:711-726`: the win is detected **inside the `setBubbles`
  updater**, which starts a `setTimeout` that calls `setWon`, `markFound` and `playClip`.
  React Strict Mode (dev) runs updaters twice, so the cheer can start twice. The timer is
  also never cleared on unmount. Work out "all found" outside the updater and schedule with
  `useScheduler`.
- `components/JungleLevel.tsx:738-751` with `686-703`: `goNext`/`playAgain` play
  `instr-next`/`instr-again`, then bump `round`. The intro effect's cleanup then calls
  `stopVoice()` on the next commit, so "Next!" and "Again!" are cut off almost at once. Drop
  the clips, or stop calling `stopVoice` in that cleanup and rely on `useStopVoiceOnLeave`.
- `store/jungleStore.ts:75, 83-90`: `setCase` keeps `run`, and `jumpTo` reuses any
  existing run. After switching ABC↔abc on the grid, or re-entering the game later in the
  same tab, tapping a tile walks the old queue. A Continue run built for the other case then
  skips letters found only in that case. Clear `run` in `setCase` and in `onEnter`.
- `components/JungleScreens.tsx:498`: the Continue label shows the canonical letter
  ("Continue · C") in lowercase mode, and Start stays "Start from A". ocean-hunt and
  space-letters use `displayLetter()` and pass `startLabel`. Do the same here.
- `components/JungleLevel.tsx:719-721`: the photo warmed during the win is the next one in
  the alphabet, not the run's next (`nextAnimal`, 568-572). On a Continue run it preloads the
  wrong photo. Use `nextAnimal.art`.
- `styles/jungle-spy.css:107-111, 194-204, 53-57`: drop-shadow `filter`s on elements that
  animate (`.jsp-win-photo` leaps, `.jsp-win-friend`, `.jsp-title-animal`). GAME_DEV says no
  filter on moving things. Bake the shadow into the art, or use a static shadow layer.
- `components/JungleLevel.tsx:247-251`: the comment says nothing on the board is random. The
  seat layout is deterministic, but decoy choice and seat assignment use `shuffle`
  (`Math.random`) in an effect. Reword the comment so nobody "fixes" the wrong half.
