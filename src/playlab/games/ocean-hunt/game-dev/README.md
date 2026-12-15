# Ocean Hunt — developer notes

> Folder: `src/playlab/games/ocean-hunt/` · Root: `OceanHuntGame.tsx` (`export function OceanHuntGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

An underwater "missing letter" game. The world is the shared ocean: the same seabed, rays and
bubbles as Feed the Shark and Ocean ABC.

1. **Splash** ("Ocean Hunt — Find the missing letter", a friendly shark). It moves on by itself
   after 2 s (`SPLASH_MS`); a tap anywhere skips it.
2. **Case choice** ("Which letters?"): the shared `CaseSelectScreen` with two plates,
   **UPPERCASE ABC** and **lowercase abc**. Each case keeps its own progress and its own finale.
3. **Doorway** (`HuntStart`): the heading, "Which uppercase letter is hiding?", "Letters found
   n / 26" with a progress bar, and the shared Start options:
   - **Start from A** (or "Start from a"): every letter A→Z;
   - **Continue · x**: only letters not done yet, offered once some are done;
   - **See my alphabet!**: shown once all 26 are done, and opens the finale.

   There is no A–Z picker: a run always walks the alphabet in order.

4. **A round** (one letter): four letters in a row of bubbles, with one bubble empty. The target
   is the **last** of the four (B C D ?). The exception is A, B and C, where the window
   slides right so it still shows four real letters (`? B C D` for A). Three letters wait on
   the sand: the answer and two decoys.
   - The narrator reads the visible letters in order (letter names).
   - The child **drags** a sand letter into the empty bubble. When the right letter is close
     enough, the bubble glows.
   - Right letter: it settles in (0.16 s), there is a star burst at the bubble, then a
     full-screen ocean celebration (light rays, popping bubbles, the letter rising, whale,
     jellyfish, turtle and x-ray fish swimming in). A cheer plays, then the four letters are
     read back in order. 1.5 s after the voice ends, the next letter opens.
   - Wrong letter dropped on the bubble: a soft error note, and the letter goes back to the
     sand. It can be tried again; it is not crossed out.
   - A drop in open water, or a tap without moving, does nothing.
   - A ghost hand shows the move from the correct sand letter to the bubble. It appears at
     once the first time in the session, then after 10 s with no touch.
   - A chip in the top-right shows "done / total ⭐" for the current run.
5. **Finale** (`AlphabetFinale`): the 26 letters of the case, "You did it!", the shark.
   **Hunt uppercase/lowercase letters again** resets that case and starts a fresh run straight
   in the level.

Rounds per run: 26 with Start from A, or only the undone letters with Continue.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                             |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `ocean-hunt`, title "Ocean Hunt", `category: "literacy"`. The whole card is hidden because the game is split     |
| `src/constants/gameLessons.ts`                           | `ocean-hunt-upper` ("Ocean Hunt Big"), `ocean-hunt-lower` ("Ocean Hunt Small"). The key is the letter case       |
| `src/constants/shelfTitles.ts`                           | Both are in "Under the Sea ABC" (literacy), with Ocean ABC and `magnet-match-upper`                              |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"ocean-hunt"` → `OceanHuntGame`                                                                                 |
| `src/playlab/shared/constants/howToPlay.ts`              | `HOW_TO_PLAY["ocean-hunt"]`: two lines, no per-module lines. In `GATED_GAMES` and `LESSON_HOME_GAMES`            |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `OceanHuntIcon`: `OceanBackdrop`, the A ? C bubbles, a dragged B, a dotted route and the hand                    |
| `src/playlab/playlab.css`                                | `@import "./games/ocean-hunt/styles/ocean-hunt.css";`                                                            |
| `public/games/ocean-hunt/`                               | none (the folder does not exist). The shark art comes from shared `SharkArt` (`/games/feed-the-shark/shark.png`) |
| `public/audio/`                                          | `letters/`, `encouragement/` (shared clips only)                                                                 |

## 3. File map

- `OceanHuntGame.tsx` (104 lines): the root, which runs the screen router. It defines `toBucket`, `handlePop`, `useGameSession`, and keys the screens per case and per letter.
- `store/huntStore.ts` (114 lines): the zustand + persist store, with `doneFor` and `displayLetter`.
- `constants/sequence.ts` (47 lines): `ALPHA`, `WINDOW_SIZE = 4`, `OPTION_COUNT = 3`, `sequenceWindow()`, `optionsFor()`. Everything is a pure function of the letter.
- `components/HuntScreens.tsx` (270 lines): `HuntWorld` (the water, `OceanBackdrop` and `BubbleStream`), `HuntSplash`, `HuntCaseSelect`, `LESSON_CASES`, `HuntStart` (the doorway).
- `components/HuntLevel.tsx` (**497 lines**): one round. It handles the strip, the sand letters, the drag, landing, the hint hand and the celebration.
- `components/HuntComplete.tsx` (52 lines): a wrapper around `AlphabetFinale`.
- `components/StarBurst.tsx` (55 lines): 12 precomputed stars that burst out of the filled bubble.
- `components/OceanHuntIcon.tsx` (51 lines): the Library card picture.
- `styles/ocean-hunt.css` (299 lines): every `oh-` rule, plus overrides for the shared case picker.

There are no `NEW-CLIPS.json` or `HOW-TO-PLAY.json` files.

## 4. Architecture

### 4.1 Screen flow

```
splash ──2 s / tap──▶ case ──plate──▶ start ──Start/Continue (gate)──▶ level ⟲ (advance) ──▶ complete
  │                    │  ▲             │  ▲                              │                     │
  └─ Back to Games ────┴──┼─(portal)    │  └────────── Back pill ─────────┘   Play again ──▶ level
                          └── Back ─────┘                                    Back to Games ──▶ portal
```

- The store's `screen` is one of `"splash" | "case" | "start" | "level" | "complete"`.
- The root keys `start` as `start-${letterCase}` and `level` as
  `level-${currentLetter}-${letterCase}`, so **every round mounts fresh**.
- `toBucket`: in the whole game, `level` and `complete` are `"play"` and the rest `"menu"`. In
  a lesson, `splash` and `case` are `"menu"` and the rest `"play"`.
- `handlePop`: `"menu"` → `start` (a lesson: `case`). `"play"` → `level` if a `run` exists,
  else `start`.
- `onEnter`: a lesson runs `setCase(lesson)`, then `setScreen("splash")`.
- Who moves the screen:
  - `HuntSplash.go` → `case`;
  - `HuntCaseSelect.pick` → `start`;
  - `HuntStart` → `level`, or `complete` when all are done, and Back → `case`;
  - `HuntLevel`'s Back → `start`, and `land` → `advance()` / `complete`;
  - `HuntComplete.playAgain` → `level`.

### 4.2 State

`store/huntStore.ts`: `useHuntStore = create(persist(...))`.

| Field / action                           | Meaning                                                                                        |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `screen: HuntScreen`                     | the current screen (not persisted)                                                             |
| `letterCase: "upper" \| "lower"`         | persisted                                                                                      |
| `currentLetter: string`                  | the canonical uppercase target of the round                                                    |
| `run: LetterRun \| null`                 | the session queue (`@shared/utils/progression`). Not persisted; it stays in memory for the tab |
| `done: string[]` / `doneLower: string[]` | letters finished, per case, canonical uppercase (persisted)                                    |
| `setScreen`, `setCase`                   | setters                                                                                        |
| `beginRun(startAt, intent)`              | `buildRun(ALPHA, startAt, doneForCase, intent)`; sets `currentLetter`                          |
| `advance()`                              | moves the run on. Returns `false` when it is exhausted                                         |
| `markDone(l)`                            | adds the letter to the current case's list once                                                |
| `resetProgress(c?)`                      | empties one case's list                                                                        |

There is no `jumpTo`, because this game has no letter grid.

- Persist key: `"ocean-hunt-progress"`. No `version`.
- `partialize`: `{ done, doneLower, letterCase }`.
- `merge`: `savedLetters()` (unique A–Z strings only) and `oneOf` for `letterCase`.
- Helpers: `doneFor(state, case)` and `displayLetter(letter, case)`. Data and clip ids stay
  uppercase; only the display changes.

Local state in `HuntLevel`:

- `placed` (the bubble is filled);
- `drag` (`{letter, x, y}`, set only at start and end);
- `flying` (the 0.16 s settle);
- `snapReady` (the glow);
- `hint` (the measured hand path);
- refs `advancedRef`, `aliveRef`, `landedRef`, `movedRef`, `ghostRef`, `slotRef` and
  `optionRefs`.

### 4.3 Data model

`constants/sequence.ts` is the whole data set. Everything is worked out from the target
letter, with no randomness.

- `sequenceWindow(letter)`: `start = clamp(i − 3, 0, 22)`. It returns
  `{ letters: ALPHA.slice(start, start + 4), missingIndex: i − start }`. The target sits at
  index 3, except for A, B and C (indexes 0, 1 and 2).
- `optionsFor(letter)`: `[ALPHA[i], ALPHA[(i+5)%26], ALPHA[(i+17)%26]]`, rotated by `i % 3`
  so the answer's position changes from letter to letter. Offsets 5 and 17 are non-zero and
  different mod 26, so the three options are always different letters. A decoy may already
  be visible in the strip; the comment says this is on purpose.
- The answer is derived: it is `currentLetter`.
- Colours come from `materialFor(letter)` in `@shared/art/oceanMaterials`, a per-letter
  gradient (`from`, `to`, `rim`, `glow`). The game passes these as `--pl-from/--pl-to/--pl-rim`.
- **There is no self-check function.** Fairness holds by construction (distinct offsets, a
  window always inside the alphabet). If you change the offsets or `WINDOW_SIZE`, check all 26
  letters by hand or add a check and run it from a test, because the repo does not run data
  checks today.

### 4.4 Component tree

```
OceanHuntGame
└─ GameStage > AnimatePresence
   ├─ HuntSplash {onExitPortal}      HuntWorld, NavPillButton "Back to Games" (pinned), title, FriendlyShark
   ├─ HuntCaseSelect {onExitPortal}  .oh-screen > CaseSelectScreen (whole game)
   │                                 or ChoiceScreen with LESSON_CASES filtered to the lesson
   ├─ HuntStart                      HuntWorld, NavPillButton "Back" (pinned), heading, ProgressBar, StartOptions
   ├─ HuntLevel   (key: level-<L>-<case>)
   │    HuntWorld, top bar (NavPillButton "Back", .oh-pill run counter),
   │    .oh-sequence > .oh-seq-item ×4 > button.oh-seq-bubble (slotRef on the empty one) [+ StarBurst],
   │    .oh-options > motion.button.oh-option ×3 (onPointerDown → startDrag),
   │    CelebrationOverlay {sparkles:false}: GodRays, BubblePops(40),
   │        CelebrationMotif(bubble, 22, extras = useLetterFall), SwimIn(HUNT_FRIENDS),
   │        .oh-win-letter, .oh-win-heading,
   │    TeachingHand (when idle), flying settle (motion.div), drag ghost (.oh-ghost.pl-at)
   └─ HuntComplete {onExitPortal}    AlphabetFinale (backdrop HuntWorld, mascot FriendlyShark)
OceanHuntIcon (Library card only)
```

### 4.5 Shared code used

- Shell: `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `useGameLesson`,
  `useHowToPlay().gate`.
- Screens: `CaseSelectScreen` and `ChoiceScreen` (the case plates), `StartOptions`,
  `ProgressBar`, `NavPillButton` (tone `ocean`, surface `strong`), `AlphabetFinale`.
- World and art: `OceanBackdrop` and `BubbleStream` (`@shared/worlds/OceanBackdrop`),
  `FriendlyShark` (`@shared/art/SharkArt`), `materialFor` (`@shared/art/oceanMaterials`),
  `ANIMAL_ART` (the swimmers).
- Celebration: `CelebrationOverlay`, `CelebrationMotif` + `useLetterFall`, `BubblePops`,
  `GodRays`, `SwimIn`.
- Hint: `useIdleHand` (the shared clock: the first hint at once, later ones after 10 s) and
  `TeachingHand`.
- Timing and audio lifecycle: `useScheduler` (timers cleared on unmount) and
  `useStopVoiceOnLeave` (stops the voice only if no newer round has mounted).
- Pointer and size helpers: `toRootPoint` and `registerTarget` (`@shared/utils/pointer`),
  `useElementSize`, `cssVars`.
- Progress: `@shared/utils/progression` (`buildRun`, `advanceRun`, `continueLetter`) and
  `@shared/utils/persisted`.
- Audio: `playSequence`, `preloadClips`, `stopVoice` and `clipText` (voice), `cheerFor`
  (cheers), and `playCorrectSound`, `playIncorrectSound`, `playClickSound`, `playStarPop` (sfx).
- **Not** used: `useDragDrop`. The drag is written by hand (see 11).

## 5. Round lifecycle

1. **Mount.** `HuntLevel` mounts with a key per letter. `sequenceWindow` / `optionsFor` /
   `cheerFor(currentLetter)` / `materialFor` are memoised.
2. **Arrival voice** (effect at 157-166). It preloads the strip's letter clips plus the cheer,
   then after 400 ms calls `playSequence(visible letter-x ids, 240 ms gap)`. The missing
   letter is not read.
3. **Hint.** `useIdleHand(!placed && !drag && !flying, currentLetter)` arms the hand. When it
   fires, a rAF measures the correct `optionRefs` element and the `slotRef` bubble
   (`toRoot`), and `<TeachingHand>` draws the path. It is measured again on resize.
4. **Drag.**
   - `startDrag` (`pointerdown` on a sand letter) is refused while dragging, flying or
     placed. It captures the pointer, plays a click and sets `drag`.
   - `moveDrag` (`onPointerMove` on the root) writes `--pl-x/--pl-y` straight onto
     `ghostRef`, with no render. It marks the drag as moved once it passes 6 px, and sets
     `snapReady` for the correct letter inside the snap radius.
5. **Drop** (`endDrag`, on `pointerup` or `pointercancel`):
   - no movement: a tap, ignored;
   - not within `max(SNAP_MIN_PX = 44, bubbleWidth × SNAP_RATIO 0.9)` of the bubble's centre:
     silent;
   - the wrong letter: `playIncorrectSound()`, and the letter stays on the sand;
   - the right letter: `setFlying({from drop point → bubble centre})`, with
     `schedule(land, FLIGHT_S×1000 + 150)` as a backstop to the flight's
     `onAnimationComplete`.
6. **`land()`** runs once (`landedRef`). It clears `flying`, sets `placed` (the bubble fills
   and `StarBurst` plays), calls `stopVoice()`, `playCorrectSound()`, `playStarPop()` and
   `markDone(currentLetter)`, and opens the celebration overlay. It then calls
   `playSequence([cheerId, …4 strip letters], 220)`.
7. **Advance.** When that sequence resolves (its real end), and only if the round is still
   mounted (`aliveRef`) and has not already advanced (`advancedRef`), it runs
   `schedule(() => advance() || setScreen("complete"), ADVANCE_MS = 1500)`. The new letter's
   key remounts the level.
8. **Leave.** The Back pill calls `stopVoice()`, then `setScreen("start")`. Leaving the level
   also triggers `useStopVoiceOnLeave`.
9. **Saved data.** `done` / `doneLower` are written on each landing. The run itself is not
   saved.

## 6. Lessons (split games only)

- Keys `"upper"` / `"lower"`. `OceanHuntGame` narrows `useGameLesson()` to those values.
- `onEnter` sets the case. The splash still plays, then the case screen shows **only that
  plate**, through a `ChoiceScreen` with `backLabel="Back to Games"` (it leaves the game).
  Its pick goes through `gate()`, so the How to Play card appears here; the game is in
  `LESSON_HOME_GAMES`.
- `HuntStart` in a lesson: `gate` just starts (the card was already shown), and Back returns
  to the case screen, which is the lesson's home.
- `toBucket` puts `start`, `level` and `complete` in `"play"`. `handlePop("menu")` returns to
  `case`.

## 7. Audio

| Clip id                                                                                                                                    | Where                                                                           | File                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | --------------------------------------- |
| `letter-a` … `letter-z`                                                                                                                    | the strip read on arrival (without the missing one) and read back after the win | `/audio/letters/<l>.mp3` (letter names) |
| `cheerFor(letter)`: one of `cheer-great-job`, `cheer-amazing`, `cheer-well-done`, `cheer-wonderful`, `cheer-you-did-it` (letter index % 5) | first line after a landing; its text is the overlay heading through `clipText`  | `/audio/encouragement/*.mp3`            |
| `cheer-you-did-it`                                                                                                                         | finale (`AlphabetFinale` plays it after 900 ms)                                 | `/audio/encouragement/you-did-it.mp3`   |

- SFX: `playClickSound` (drag start, buttons), `playIncorrectSound` (wrong letter at the
  bubble), `playCorrectSound` and `playStarPop` (landing).
- Music: shared, through `useGameSession`. The splash leaves on a timer without a tap, so the
  AudioContext may still be locked on the case screen; music starts at the first real tap.
- No instruction line is spoken ("Which letter is missing?" does not exist); the How to Play
  card carries the instructions. Every clip used is recorded. There is no `NEW-CLIPS.json`.

## 8. Styling and layout

- `styles/ocean-hunt.css` (299 lines). The prefix is `oh-`, and no other file under
  `src/playlab` uses it.
- The world's water is `.oh-water`, but the rays, sand, seabed and bubbles come from the shared
  `OceanBackdrop`, whose `fs-*` rules live in **feed-the-shark's** stylesheet
  (`games/feed-the-shark/styles/feed-the-shark.css`). See 11.
- One sizing dial controls everything: `--oh-bubble: max(64px, min(19vw, 16vh, 128px))` and
  `--oh-option = 0.92 × --oh-bubble`.
  - Short landscape (`max-height: 560px`): `max(56px, min(11vw, 20vh, 96px))`.
  - Very short landscape (`max-height: 420px`): `max(48px, min(11vw, 17vh, 78px))`, with
    tighter strip margins and the sand row's `bottom` lowered.
- `.oh-sequence` is a centred flex row that **wraps**, so the empty bubble is never cut off
  on a narrow screen. `.oh-options` is absolutely positioned with
  `bottom: min(clamp(72px, 15vh, 170px), 24vh)`, so it follows the seabed.
- The ghost is centred by negative margins (`.oh-ghost`) and placed by `.pl-at` (left/top).
  The flight is a `motion.div` that animates `x`/`y`.
- `.oh-screen .pl-cs-*` re-skins the shared case picker (`ChoiceScreen`) for this game, with
  frosted plates (`backdrop-filter`).
- Keyframes: `oh-breathe` (the empty bubble's pulse). `.oh-seq-bubble--ready` is the glow.
- Layers: the top bar is `z-20`; the strip and sand are `z-10`; `CelebrationOverlay` is
  `z-30`; the flight and the drag ghost are `z-40`.
- Glyphs use `background-clip: text` with a gradient from `--pl-from/--pl-to`, plus a
  two-layer drop-shadow `filter`. The ghost and the flight carry that filter while they move.

## 9. How to extend

- **Change the strip length.** Set `WINDOW_SIZE`. `sequenceWindow` clamps it inside the
  alphabet. Re-check `--oh-bubble` on a 320 px-wide phone; the row wraps, but five or more
  bubbles need a smaller dial.
- **Change the decoys.** Edit the offsets in `optionsFor` and `OPTION_COUNT`. Keep the offsets
  non-zero and different mod 26. The rotation uses `i % OPTION_COUNT`.
- **Change the drop tolerance.** Use `SNAP_RATIO` / `SNAP_MIN_PX` (`HuntLevel.tsx:35-36`).
- **Change the timing.** Use `SPLASH_MS` (HuntScreens), `ADVANCE_MS`, `FLIGHT_S`, the arrival
  delay (400 ms) and gap (240 ms), and the read-back gap (220 ms).
- **Change the celebration.** Use `HUNT_FRIENDS` (`ANIMAL_ART` keys, sides, sizes),
  `BubblePops count`, and `CelebrationMotif count`.
- **Add a spoken instruction.** Add a manifest entry and mp3, then put the id at the head of
  the arrival `playSequence` list and in `preloadClips`. Show any text with `clipText`.
- **Add a lesson split.** Update `gameLessons.ts` and `shelfTitles.ts`, widen the `lesson`
  narrowing in `OceanHuntGame`, and filter `LESSON_CASES` (or a new list) in
  `HuntCaseSelect`.
- **Replace the hand-written drag** with `useDragDrop`. That is the recommended first step
  before any bigger change (see 11).
- **Keep in sync**: `sequence.ts` ↔ the store's `ALPHA` (one list, imported); the How to Play
  lines; `OceanHuntIcon`. There is no self-check to update, so any data change must be
  checked by hand.

## 10. Gotchas

- **A dead round must not advance.** `land()`'s `playSequence(...).then` checks `aliveRef`
  and `advancedRef`, because the voice promise can resolve after Back or after the remount.
- **Do not call `stopVoice()` in the arrival effect's cleanup.** Rounds cross-fade, and a stop
  there cut off the next round's first line. `useStopVoiceOnLeave` does the job (comment at
  163-165).
- **A tap is not a drop.** `movedRef` must pass 6 px before a release counts.
- **The ghost is root-relative** (`toRootPoint`), never `position: fixed`. Fixed breaks
  inside Framer's transformed screen wrappers.
- **The strip bobs.** Each `.oh-seq-item` animates `y`, so the snap test measures the slot
  with `getBoundingClientRect` at drop time, not a cached box.
- **Part of the world's CSS lives in another game.** Deleting or renaming `fs-*` rules in
  feed-the-shark breaks this game's backdrop and its Library card (`OceanHuntIcon` draws
  `OceanBackdrop`; whether those layers style correctly on the Library page, which does not
  load `playlab.css`, has not been checked in a browser).
- **The splash listens to `onPointerDown`** on its whole area to skip ahead, and the "Back to
  Games" pill is inside that area (see 11).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `sequence.ts:14 WINDOW_SIZE`, `sequence.ts:15 OPTION_COUNT`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 10 lines, 3 copies: `src/playlab/games/jungle-spy/JungleSpyGame.tsx:53-67` · `src/playlab/games/ocean-hunt/OceanHuntGame.tsx:55-67` · `src/playlab/games/space-letters/SpaceLettersGame.tsx:55-67`
- 10 lines, 3 copies: `src/playlab/games/ocean-abc/components/OceanScreens.tsx:73-86` · `src/playlab/games/ocean-hunt/components/HuntScreens.tsx:70-83` · `src/playlab/games/space-letters/components/SpaceScreens.tsx:92-105`
- 14 lines, 2 copies: `src/playlab/games/ocean-hunt/store/huntStore.ts:57-73,66-80` · `src/playlab/games/pirate-match/store/matchStore.ts:87-103,96-110`
- 12 lines, 2 copies: `src/playlab/games/ocean-hunt/components/HuntScreens.tsx:252-267` · `src/playlab/games/pirate-match/components/MatchScreens.tsx:259-274`
- 10 lines, 2 copies: `src/playlab/games/ocean-hunt/components/HuntComplete.tsx:20-32` · `src/playlab/games/pirate-match/components/MatchComplete.tsx:21-33`

<!-- /AUTO:DEAD-CODE -->

- `OceanHuntGame.tsx:16`: a doc comment attached to nothing (left over from an old `SCREEN`
  constant). Delete it.
- `components/HuntLevel.tsx:37-39`: an orphan doc comment for a removed advance constant. It
  sits directly above `ADVANCE_MS`'s own comment. Delete it.
- `components/HuntLevel.tsx:152`: a leftover `// <-- Added rootRef here`. Delete it.
- `constants/sequence.ts:14-15`: `WINDOW_SIZE` and `OPTION_COUNT` are exported but only used
  inside the file. Drop the `export`, or leave it if tests are planned.

### Duplication

- `components/HuntLevel.tsx:150-297`: a hand-written drag engine (`toRoot`, `startDrag` /
  `moveDrag` / `endDrag`, `movedRef`, the `ghostRef` CSS-variable ghost, the flight and the
  `landedRef` backstop). It is near-identical to `pirate-match/components/MatchLevel.tsx:206-303`
  and `space-letters/components/SpaceLevel.tsx:219-376` (same `SNAP_MIN_PX`, `FLIGHT_S = 0.16`,
  the same 6 px threshold). The shared `useDragDrop` (`@shared/hooks/useDragDrop`) already
  does this, with a transform ghost and window-level listeners. Move the game onto it.
- `store/huntStore.ts:10-108` is the per-case alphabet run store copied across six games
  (jungle-spy, letter-hunt, space-letters, pirate-match, ocean-abc). Make one shared factory
  (see jungle-spy's doc).
- `components/HuntScreens.tsx:148-163`: `LESSON_CASES` is a verbatim copy of `CASE_OPTIONS`
  in `shared/components/game/CaseSelectScreen.tsx:12-27`. Export `CASE_OPTIONS`, or give
  `CaseSelectScreen` an `only?: SelectableCase` prop.
- `components/HuntComplete.tsx:9-10`: `UPPER`/`LOWER` repeat `ALPHA` from
  `constants/sequence.ts`, and the same pair is in every `AlphabetFinale` wrapper. Derive
  them from `ALPHA`, or let `AlphabetFinale` take the case.
- `components/StarBurst.tsx`: a game-local `StarBurst`, while `shared/art/counting/Placement.tsx:44`
  exports another `StarBurst`. They share a name and a job but not the code. Keep one in
  `shared/components/game/`.

### Oversized / mixed responsibilities

- `components/HuntLevel.tsx:99-497`: one ~400-line component holds the voice, the hint
  measuring, the drag state machine, landing and advancing, and the celebration JSX. After
  moving to `useDragDrop`, split out `<HuntWin>` (the overlay block at 422-456) and a
  `useSlotHint(optionRefs, slotRef, letter)` hook (182-201).
- `components/HuntLevel.tsx:100-101`: `useHuntStore()` is called twice, destructured and
  again as `store`. Both subscribe to the whole store, so any write re-renders the round.
  Use selectors.

### Security

None found. No `dangerouslySetInnerHTML`, `innerHTML`, eval, fetch, `window.open`,
`postMessage` or URL values. The persisted `ocean-hunt-progress` entry is checked in `merge`.

### Other issues noticed

- **Mixed responsibility: the world's CSS lives in another game.** `components/HuntScreens.tsx:30-37`
  renders the shared `OceanBackdrop`, whose `fs-rays` / `fs-sand` / `fs-seabed` /
  `fs-bubble` rules exist only in `feed-the-shark/styles/feed-the-shark.css`. This game's
  world depends on another game's stylesheet. Move those rules to a shared ocean stylesheet
  (also reported under feed-the-shark).
- `components/HuntLevel.tsx:273-278`: a wrong letter goes back to the sand and can be dragged
  again. GAME_DEV says a wrong choice stays crossed out and cannot be tried again. Keep a
  `wrong` set, and dim and disable those options.
- `components/HuntScreens.tsx:61`: the splash's `onPointerDown={go}` also fires when the
  child presses the "Back to Games" pill inside it. The screen switches to `case`, and the
  exit sets `pointerEvents: none`, before the pill's `click`. Whether the click still lands
  has not been checked in a browser. Stop propagation in the pill, or put the skip handler
  on a background layer.
- `styles/ocean-hunt.css:234-244, 249-259`: the drag ghost moves by `left/top` (`.pl-at`)
  and its glyph carries a two-layer drop-shadow `filter`, against GAME_DEV's lag rules.
  `useDragDrop`'s `.pl-drag-ghost` moves by transform. Drop the filter on the moving copies.
