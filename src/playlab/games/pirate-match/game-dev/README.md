# Pirate Match — developer notes

> Folder: `src/playlab/games/pirate-match/` · Root: `PirateMatchGame.tsx` (`export function PirateMatchGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

A pirate world (ocean, island with a palm, a ship in the corner). Each round shows up to three
big letters on white "planks" in a left column and, in a right column, the object photo for
each of those letters on a parchment card (Apple for A, Ball for B … the letter-tracing anchor
words). The child drags each letter onto its own picture. The columns are rotated against each
other so a pair never sits on the same row.

- Right picture: the letter flies onto the card, a gold coin and the letter appear on it, the
  letter and its word are spoken ("C — Cat!"), and the letter leaves the left column into a
  "found" strip of gold chips.
- Wrong picture: a soft "incorrect" SFX and the letter goes home. Not counted, never crossed out.
- Open water / a tap with no movement: nothing happens.
- When every letter of the round is matched: a treasure-chest celebration (`MatchWin`), the
  cheer, then the next round by itself.
- After the last letter of the run: the shared alphabet finale (`AlphabetFinale`).

Choices: letter case (BIG `upper` / small `lower`) and difficulty (`easy` / `hard`).
A run walks the alphabet A–Z: 26 rounds, one _target_ letter per round (only the target is
marked done; the other letters on the board are practice).

- Easy: the companions come from letters _before_ the target. A has a 1-tile board, B a 2-tile
  board, C–Z 3 tiles. A full Easy run is 75 pairs (1 + 2 + 24 × 3).
- Hard: the companions are the target +7 and +15 places round the alphabet. Always 3 tiles,
  78 pairs a run.

Progress is kept per difficulty and per case (four alphabets in all). The doorway screen offers
"Start from A" and, when there is saved progress, "Continue · <next letter>" (or "See my
alphabet!" when all 26 are done).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                      |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "pirate-match"`, title "Pirate Match", `category: "literacy"`. The whole-game card is hidden automatically because the game is split (see `GAMES` at the end of the file).                           |
| `src/constants/gameLessons.ts`                           | `pirate-match-easy` (key `easy`, "Pirate Match Easy"), `pirate-match-hard` (key `hard`, "Pirate Match Hard"). The key is a `MatchDifficulty`.                                                             |
| `src/constants/shelfTitles.ts`                           | Both lessons on the "Read & Spell" shelf (literacy), after `word-quiz` and `brick-spell-words`.                                                                                                           |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"pirate-match"` → `import("@games/pirate-match/PirateMatchGame")`, export `PirateMatchGame`.                                                                                                             |
| `src/playlab/shared/constants/howToPlay.ts`              | `"pirate-match"`: one list for the whole game ("Look at the letter and the pictures next to it." / "Then drag each letter to the picture that it matches."). In `GATED_GAMES` and in `LESSON_HOME_GAMES`. |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `PirateMatchIcon` from `components/PirateMatchIcon.tsx` (ship, open chest, letter tile, dotted route, coin).                                                                                              |
| `src/playlab/playlab.css`                                | `@import "./games/pirate-match/styles/pirate-match.css";`                                                                                                                                                 |
| `public/games/<id>/…` , `public/audio/…`                 | No `public/games/pirate-match/`. Photos come from `public/games/letter-tracing/objects/<word>.jpg`; voice from `public/audio/` (letters, names, words, instructions, encouragement).                      |

## 3. File map

- `PirateMatchGame.tsx` — root. Screen router (`AnimatePresence`, no `mode`), `useGameSession`, lesson handling, history buckets (`toBucket`, `handlePop`).
- `store/matchStore.ts` — zustand + `persist` store (`useMatchStore`), `doneFor`, `displayLetter`.
- `constants/rounds.ts` — `ALPHA`, `MatchDifficulty`, the deal (`roundLetters`, `buildRound`), pair maths (`roundSize`, `pairsIn`).
- `components/MatchScreens.tsx` (277 lines) — `MatchSplash`, `MatchCaseSelect`, `MatchDifficultySelect`, `MatchStart` (the doorway).
- `components/MatchLevel.tsx` (579 lines, the biggest) — one round: board, drag, hint hand + `TraceTrail`, landing, audio, advance; also `ObjectPicture`.
- `components/MatchWin.tsx` — the per-round treasure celebration shown inside `CelebrationOverlay`.
- `components/MatchComplete.tsx` — the end-of-alphabet finale (`AlphabetFinale`).
- `components/PirateMatchIcon.tsx` — Library card picture.
- `styles/pirate-match.css` (422 lines) — all `pm-` rules, plus the `pm-world-*` placement that the shared `PirateWorld` relies on (see 10).

No `NEW-CLIPS.json`, `HOW-TO-PLAY.json` or `cards/` in this folder.

## 4. Architecture

### 4.1 Screen flow

`MatchScreen = "splash" | "case" | "difficulty" | "start" | "level" | "complete"`.

```
Whole game:
 splash ──(2 s or tap)──> case ──pick──> difficulty ──pick──> start ──Start/Continue (gate)──> level ⇄ level … ──> complete
   ^                        │Back          │Back                 │Back          │Back (pill)              │Play again → level
   └────────────────────────┘              └──> case             └──> case       └──> start                 │Back to Games → portal

Lesson (easy / hard):
 splash ──> case ──pick (gate: How to Play card)──> start ──Start/Continue (no second card)──> level … ──> complete
            │Back = "Back to Games" (leaves)
```

- `MatchSplash` moves on after `SPLASH_MS = 2000` (via `useScheduler`) or on any pointer down.
- `MatchCaseSelect` uses the shared `CaseSelectScreen`. In a lesson its pick runs `gate()` (the How to Play card), then goes straight to `start`; outside a lesson it goes to `difficulty`.
- `MatchStart` (the doorway) calls `gate()` from Start/Continue in the whole game; in a lesson it calls `start()` directly (the card was already shown).
- In-round Back always goes to `start` (`MatchLevel.tsx:324-330`).
- Rounds are keyed `level-${currentLetter}-${letterCase}` so every round remounts fresh.

History (`useGameSession`, `PirateMatchGame.tsx:57-65`): `toBucket(screen, inLesson)` →
`"menu"` for splash/case/difficulty/start (in a lesson only splash/case), `"play"` for
level/complete (in a lesson also start). `handlePop`: `"menu"` → `start` (lesson: `case`);
`"play"` → `level` if a `run` exists, else `start`. `onEnter`: `setDifficulty(lesson)` when in a
lesson, then `setScreen("splash")`. `silentScreen` is the default `"splash"`.

### 4.2 State

`useMatchStore` in `store/matchStore.ts`, `persist` name `"pirate-match-progress"`, no `version`.

| Field / action              | Meaning                                                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `screen`                    | current screen (not persisted)                                                                                     |
| `letterCase`                | `"upper"` / `"lower"` (persisted)                                                                                  |
| `difficulty`                | `"easy"` / `"hard"` (persisted)                                                                                    |
| `currentLetter`             | uppercase target of the round (not persisted)                                                                      |
| `run`                       | `LetterRun` from `@shared/utils/progression` (`{ queue, index }`), not persisted                                   |
| `done`, `doneLower`         | uppercase letters finished in the current difficulty, per case                                                     |
| `byDifficulty`              | `{ easy?: {done, doneLower}, hard?: {...} }` — the other difficulty's lists                                        |
| `setScreen`, `setCase`      | plain setters                                                                                                      |
| `setDifficulty(d)`          | stashes the live lists under the old difficulty and swaps in `d`'s                                                 |
| `beginRun(startAt, intent)` | `buildRun(ALPHA, startAt, doneForCase, intent)`; `"fresh"` = whole tail from A, `"continue"` = only undone letters |
| `advance()`                 | `advanceRun`; returns false when the run is finished                                                               |
| `markDone(l)`               | adds the uppercase letter to the current case's list once                                                          |
| `resetProgress(c?)`         | empties one case's list (current difficulty only)                                                                  |

`partialize` saves `done`, `doneLower`, `letterCase`, `difficulty` and `byDifficulty` with the
live difficulty's lists folded in. `merge` (`matchStore.ts:135-160`) checks every field with
`asRecord` / `oneOf` and `savedLetters` (string, A–Z, de-duplicated); a save from before
`byDifficulty` existed carries its single pair of lists over as the saved difficulty's.
Helpers: `doneFor(state, case)`, `displayLetter(letter, case)` (data and clip ids stay uppercase).

Local state that matters (`MatchLevel`): `matched` (letters seated this round), `drag`,
`flying`, `readyCard` (card under a correct drag, for the glow), `hint` (measured hand
endpoints), refs `landedRef`, `advancedRef`, `aliveRef`, `movedRef`, `cardRefs`, `tileRefs`,
`ghostRef`.

### 4.3 Data model

All in `constants/rounds.ts`, deterministic (no `Math.random`).

- `ALPHA` — 26 uppercase letters. `ROUND_SIZE = 3`, `COMPANION_COUNT = 2`.
- Hard: `HARD_OFFSETS = [7, 15]` (co-prime with 26) → `[target, target+7, target+15]`.
- Easy: `precedingCompanions(i, 2)` — two picks from a Knuth hash of the index (`scatterSeed`), topped up from the nearest preceding letters. A → 1 letter, B → 2, C onward → 3.
- `roundLetters(target, difficulty)` — the board, target first.
- `buildRound(target, difficulty)` → `{ letters, cards }`: left column rotated by the target's index, right column rotated one further (crossed rows). This is the only call the level makes.
- `roundSize`, `pairsIn(queue, difficulty)` — the "x / y ⚓" pill counts pairs, summed because Easy's first rounds are short.

The word for each letter comes from `LETTER_WORDS` in `src/playlab/shared/kits/tracing/constants/phonics.ts`
(re-exported by `src/playlab/shared/art/spaceVocab.ts` as `getLetterWord`, with `ANCHOR_ART` and
`objectPhotoPath`). There is no self-check function for the deal (no `checkRounds`); the
comments in `rounds.ts` are the only proof that every board has distinct letters.

### 4.4 Component tree

```
PirateMatchGame
└─ GameStage
   └─ AnimatePresence (cross-fade, SCREEN_TRANSITION)
      ├─ MatchSplash { onExitPortal }           PirateWorld(ship=false), PirateShip bob, PirateParrot
      ├─ MatchCaseSelect { onExitPortal }       CaseSelectScreen(tone="pirate", backdrop=PirateWorld)
      ├─ MatchDifficultySelect                  ChoiceScreen<MatchDifficulty>(DIFFICULTY_OPTIONS)
      ├─ MatchStart                             PirateWorld, NavPillButton, ProgressBar, StartOptions
      ├─ MatchLevel (key letter+case)
      │   ├─ PirateWorld, NavPillButton, StarRow, pp-pill counter
      │   ├─ .pm-board: letter tiles (motion.button) · .pm-found chips · picture cards (ObjectPicture, GoldCoin)
      │   ├─ CelebrationOverlay → MatchWin { shown, letters, cheerId }
      │   ├─ TraceTrail + TeachingHand (hint)
      │   └─ flying letter (motion.div) · drag ghost (.pm-ghost.pl-at)
      └─ MatchComplete { onExitPortal }         AlphabetFinale(backdrop=PirateWorld, mascot=PirateParrot)
```

### 4.5 Shared code used

- `@shared/worlds/pirate/*` — `PirateWorld`, `PirateShip`, `PirateParrot`, `TreasureChest`, `GoldCoin`, `TreasureGem`; UI surfaces `pp-world`, `pp-panel-parchment`, `pp-trim-gold`, `pp-pill`, `pp-progress-fill`, `bg-pirate`, `bg-pirate-gold` from `src/playlab/shared/styles/pirate.css`.
- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `useGameLesson`, `useHowToPlay().gate`.
- `CaseSelectScreen`, `ChoiceScreen`, `StartOptions`, `ProgressBar`, `NavPillButton` (`tone="pirate"`), `StarRow`.
- `@shared/utils/progression` (`buildRun`, `advanceRun`, `continueLetter`), `@shared/utils/persisted`.
- `useIdleHand` (when the hand shows), `TeachingHand`, `useScheduler`, `useStopVoiceOnLeave`, `useElementSize`, `toRootPoint` / `registerTarget` (`@shared/utils/pointer`), `cssVars`.
- `CelebrationOverlay`, `Burst`, `Ripple`, `AlphabetFinale`.
- `@shared/art/spaceVocab` (`ANCHOR_ART`, `getLetterWord`, `objectPhotoPath`).
- Not used: `useDragDrop` (the drag is hand-rolled, see 11), `useSayOnEnter`.

## 5. Round lifecycle

1. **Mount** (`MatchLevel`): `buildRound` deals `letters` / `cards`; `cheerFor(currentLetter)` picks the round's praise.
2. **Intro voice**: `preloadClips` for every `letter-*`, word clip, the cheer and `instr-your-turn`; after 400 ms `playSequence(["instr-your-turn"])` ("Now it's your turn!").
3. **Hint hand**: `useIdleHand(!!nextLetter && !drag && !flying, handKey)` with `handKey = "<letter>#<matched.length>"`. The game's first hint shows at once, later ones after 10 s without a touch. When idle, one animation frame measures the first unmatched tile and its card (`toRoot`) into `hint`; `TraceTrail` (dotted gold S-curve with a red X, CSS `pm-march`) and `TeachingHand` draw from tile to card. Re-measured on window resize.
4. **Drag**: `startDrag` (pointer capture, click SFX, `drag` state) → `moveDrag` writes `--pl-x/--pl-y` on the ghost (no render per move) and sets `readyCard` only when the right card is under the finger (`cardAt`: centre distance ≤ max(44 px, 55 % of card width)) → `endDrag`.
5. **Drop**: no movement (≤ 6 px) → nothing. Not over a card → nothing. Wrong card → `playIncorrectSound()`, letter returns. Right card → `flying` animates the letter onto the card in `FLIGHT_S = 0.16 s`; `land(letter)` runs from `onAnimationComplete` and from a backup `schedule` at 310 ms, guarded by `landedRef` so it runs once.
6. **`land`**: `stopVoice`, `playCorrectSound`, `playStarPop`, add to `matched`. Not the last pair → `playSequence(["letter-x", wordClip(x)], 200)`. Last pair → `markDone(currentLetter)` and `playSequence([letter, word, cheerId], 220)`; when that audio really ends, `schedule(…, ADVANCE_MS = 2200)` calls `advance()` and, if the run is over, `setScreen("complete")`. `aliveRef` / `advancedRef` stop a late promise from moving a round that has gone.
7. **Celebration**: as soon as `matched` is full, `CelebrationOverlay` (tint `pm-win-tint`, no sparkles) shows `MatchWin`: chest lands and rocks; lid opens at `OPEN_S = 1.0 s` (`playStarPop`); treasure `Burst` at 1.05 s (28 pieces: coins, gems, the round's letters); the big letter rises at 1.2 s (`playChime`, `Ripple`); parrot at 1.5 s; heading `clipText(cheerId)` at 1.9 s.
8. **Next round**: `advance()` changes `currentLetter`, the level remounts (new key).
9. **End**: `MatchComplete` → `AlphabetFinale` with `clipId="cheer-you-did-it"`; "Play again" = `resetProgress(case)` + `beginRun(0, "fresh")` + `level`. Saved: only the done lists (via `persist`).

## 6. Lessons (split games only)

`PirateMatchGame.tsx:39-40`: `useGameLesson()` is accepted only as `"easy"` or `"hard"`.

- `onEnter` calls `setDifficulty(lesson)` so the lesson plays (and saves into) that difficulty's lists.
- The difficulty screen is never shown. `MatchCaseSelect` is the lesson's home: its Back reads "Back to Games" and leaves the game; its pick opens the How to Play card through `gate()` and goes to the doorway.
- `MatchStart` skips the second `gate()` in a lesson.
- History: splash/case are "menu", everything else "play"; a pop to "menu" lands on `case`.
- `MatchComplete` is the same in a lesson (Play again / Back to Games from `AlphabetFinale`).

## 7. Audio

All ids are in `src/playlab/shared/audio/manifest.json`; files under `public/audio/`.

- `instr-your-turn` — round intro.
- `letter-a` … `letter-z` — letter names (`letters/`).
- Object word: `wordClip(letter)` (`MatchLevel.tsx:48-51`) uses `name-<word>` when the manifest has it (17 letters: apple, ball, cat, dog, egg, fish, hat, jam, lion, moon, nest, penguin, queen, sun, van, water, box), otherwise the alphabet clip `word-<letter>` (goat, igloo, kite, octopus, rabbit, tiger, umbrella, yo-yo, zebra have no `name-*` clip yet).
- Praise: `cheerFor(currentLetter)` from `@shared/audio/cheers` (one of five `cheer-*` ids), shown with `clipText(cheerId)` in `MatchWin`. Finale: `cheer-you-did-it`.
- SFX (`@shared/audio/sfx`): `playClickSound`, `playCorrectSound`, `playIncorrectSound`, `playStarPop`, `playChime`.
- Music: the shared loop from `useGameSession`, silent on `splash`.
- Unrecorded: nothing referenced is missing from the manifest. No `NEW-CLIPS.json`.

## 8. Styling and layout

- File: `styles/pirate-match.css`, prefix `pm-` (only this file defines `.pm-*`; the shared `PirateWorld` also _uses_ `pm-world-*`, see 10).
- One sizing dial: `--pm-tile: max(120px, min(36vw, 22vh, 250px))`; cards are square at the same size (`--pm-card-w/-h`), `--pm-gap: clamp(10px, 2vh, 20px)`. Short landscape (`@media (orientation: landscape) and (max-height: 560px)`) drops to `max(64px, min(14vw, 20vh, 105px))` so three rows fit on 568 × 320. The win stage has its own short-landscape block (chest, letter, parrot smaller).
- `.pm-board` is `flex: 1` under the top bar with `gap: clamp(34px, 16vw, 260px)` of "open water" between columns.
- Type and art sizes use `clamp(…, Nvmin, …)`.
- Z layers: world (absolute) < top bar `z-20` / board `z-10` < trace SVG `z-30` < flying letter and drag ghost `z-40`; in `MatchWin`: beam 0, letter zone 1, chest 2, treasure mouth 3, parrot and heading 4.
- Animation: `@keyframes pm-march` (dotted trail, `stroke-dashoffset`), everything else Framer. The drag ghost uses the shared `.pl-at` (left/top from CSS variables, margin-centred, never a transform).

## 9. How to extend

- **Change who the companions are**: edit `HARD_OFFSETS` or `precedingCompanions` in `constants/rounds.ts`. Keep `roundLetters` returning distinct letters, target first; `pairsIn` and the star row read the length, so short boards are fine. There is no check function, so verify by hand (or add a `checkRounds()` that loops `ALPHA` × both difficulties) — nothing runs it today.
- **Add a difficulty**: extend `MatchDifficulty`, `DIFFICULTIES` in `matchStore.ts` (used by `merge`), `roundLetters`, `DIFFICULTY_OPTIONS` in `MatchScreens.tsx`, and add a lesson line in `src/constants/gameLessons.ts`, a shelf id in `shelfTitles.ts`, and a `modules` entry in `howToPlay.ts` if the lines differ.
- **Change a picture or word**: the list is `LETTER_WORDS` in the tracing kit (shared with letter-tracing and Space ABC — change it there and all three change). Photos: `public/games/letter-tracing/objects/<word>.jpg`; the SVG fallback is `ANCHOR_ART`.
- **Add a voice line**: add the id to `shared/audio/manifest.json` and the MP3 under `public/audio/`; read screen text with `clipText(id)`. When a `name-<word>` clip is recorded, `wordClip` starts using it automatically.
- **Timings**: `SPLASH_MS` (`MatchScreens.tsx`), `ADVANCE_MS`, `FLIGHT_S`, `SNAP_MIN_PX`, `SNAP_RATIO` (`MatchLevel.tsx`), the `*_S` timeline in `MatchWin.tsx`.
- **Keep in sync**: `MatchDifficulty` ↔ lesson keys in `gameLessons.ts` ↔ the `lesson` guard in `PirateMatchGame.tsx:40`; How to Play text ↔ what the round does; `PirateMatchIcon` ↔ the look of the board.

## 10. Gotchas

- `src/playlab/shared/worlds/pirate/PirateWorld.tsx` uses the classes `pm-world-ship`, `pm-world-island`, `pm-world-palm`, which are defined only in this game's CSS (`pirate-match.css:34-54`). What's Inside (`games/whats-inside/components/WsiWorld.tsx`) renders `PirateWorld` too, so renaming or removing those rules breaks its island.
- Rounds cross-fade, so `MatchLevel` must not call `stopVoice()` in its unmount cleanup — it would cut the next round's first line. `useStopVoiceOnLeave` handles leaving.
- The advance is chained on the audio promise, not a fixed timer. `playSequence` (`shared/audio/voice.ts`) resolves even when a clip is missing or stopped, so the round still moves on; a Back press mid-praise is caught by `aliveRef`.
- `land` can be reported twice (animation end and backup timer); `landedRef` must stay.
- A matched letter leaves the left column on purpose (a faded tile read as "still to do").
- The Y photo path is `yo-yo.jpg` but the file on disk is `yoyo.jpg`, so Y always shows the SVG fallback (see 11).
- The pill text is `whitespace-nowrap shrink-0` on purpose: "3 / 21 ⚓" used to wrap onto three lines.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:76 roundLetters`, `rounds.ts:86 roundSize`, `rounds.ts:98 MatchRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 14 lines, 2 copies: `src/playlab/games/ocean-hunt/store/huntStore.ts:57-73,66-80` · `src/playlab/games/pirate-match/store/matchStore.ts:87-103,96-110`
- 12 lines, 2 copies: `src/playlab/games/ocean-hunt/components/HuntScreens.tsx:252-267` · `src/playlab/games/pirate-match/components/MatchScreens.tsx:259-274`
- 11 lines, 2 copies: `src/playlab/games/pirate-match/components/MatchLevel.tsx:182-193` · `src/playlab/games/space-letters/components/SpaceLevel.tsx:249-260`
- 10 lines, 2 copies: `src/playlab/games/ocean-hunt/components/HuntComplete.tsx:20-32` · `src/playlab/games/pirate-match/components/MatchComplete.tsx:21-33`

<!-- /AUTO:DEAD-CODE -->

- `PirateMatchGame.tsx:21` — a doc comment ("Screens cross-fade … must not take taps") attached to nothing; the `SCREEN` constant it described is now the shared `SCREEN_TRANSITION`. Delete it.
- `components/PirateMatchIcon.tsx:28-29` — a stray section header for "12 · Key Quest" (another game's icon) left at the end of the file. Delete it.
- `components/MatchLevel.tsx:139` — leftover editor note `// <-- Add rootRef here`. Delete it.

### Duplication

- `components/MatchLevel.tsx:158-303` — hand-rolled drag (`cardAt` with `SNAP_MIN_PX`/`SNAP_RATIO`, `startDrag`/`moveDrag`/`endDrag`, `movedRef`, `--pl-x/--pl-y` ghost) is the same code as `games/ocean-hunt/components/HuntLevel.tsx:169-297` and `games/space-letters/components/SpaceLevel.tsx:226-376`. The shared `useDragDrop` + `findDropTarget` (`@shared/hooks/useDragDrop`, `@shared/utils/pointer`) already do this. Medium.
- `components/MatchLevel.tsx:553-579` — `ObjectPicture`/`ObjectPictureInner` (photo first, `ANCHOR_ART` fallback, remount by letter) repeats `games/space-letters/components/VocabObject.tsx`. Move one copy into `src/playlab/shared/art/` next to `spaceVocab.ts`. Low.
- `store/matchStore.ts:17-23, 87-118, 166-173` — the per-case alphabet store (`savedLetters`, `beginRun`, `advance`, `markDone`, `resetProgress`, `doneFor`, `displayLetter`) is copied in ocean-hunt, ocean-abc, space-letters, jungle-spy and letter-hunt stores. A shared slice/helpers in `@shared/utils/progression` would remove six copies. Medium.
- `components/MatchComplete.tsx:9-10` — `UPPER`/`LOWER` re-declare `ALPHA` from `constants/rounds.ts` (the same pair is in five other `*Complete.tsx` files). Low.
- `pirate-match.css:34-54` — see Gotchas: shared `PirateWorld` depends on these game rules. Move them to `src/playlab/shared/styles/pirate.css` under a `pp-world-*` name. Medium.

### Oversized / mixed responsibilities

- `components/MatchLevel.tsx:84-500` — `MatchLevel` is ~416 lines: deal, pair maths, hint measuring, drag state machine, landing/audio/advance and all JSX in one function. Split into a drag hook (or `useDragDrop`), a `useHintPath` hook, and a `<MatchBoard>` for the two columns. Medium.
- `components/MatchLevel.tsx:85-86` (and `MatchScreens.tsx:186`) — subscribes to the whole store twice (`useMatchStore()` destructured plus `const store = useMatchStore()`), so every store write re-renders the board. Use selectors. Low.

### Security

None found. No `innerHTML`, `eval`, fetches, `window.open` or `postMessage`. `localStorage` goes through zustand `persist` with a field-by-field `merge` (`matchStore.ts:135-160`).

### Other issues noticed

- `src/playlab/shared/art/spaceVocab.ts:28` — `objectPhotoPath("yo-yo")` asks for `/games/letter-tracing/objects/yo-yo.jpg`, but the file is `public/games/letter-tracing/objects/yoyo.jpg`; every Y round makes a 404 and shows the SVG. Rename the file to `yo-yo.jpg` (letter-tracing's `AnchorWordCard.tsx` builds the same path). Low.
- `constants/rounds.ts` — no self-check for the deal, though GAME_DEV asks every game to prove its level data. Add a `checkRounds()` (distinct letters, target present, Easy 75 / Hard 78 pairs) and run it from a shared check script or a test. Low.
