# Rhyme Houses (rhyme-families) — developer notes

> Folder: `src/playlab/games/rhyme-families/` · Root: `RhymeFamiliesGame.tsx` (`export function RhymeFamiliesGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

The third rung of the rhyme games: word families.

- Title screen (NgShell `single`): the name, one Play card with the miniature (the cat house and a
  hat going in), "Welcome to Rhyme Houses!" / "Rhyme Houses! Take each picture to the house it
  rhymes with." / "Tap Play to start.".
- A round is a street (`RyhWorld`) with two or three little houses in a row. Each house has a roof
  in its family's colour and the family's picture on a round sign (the cat house is the -at house).
- One picture at a time comes up the path: its word is said, then "Which house?".
- Drag it to the house it rhymes with: it goes in and stands along the front, the pair is said
  ("hat, cat!"), then the next picture comes up.
- Drop it on the wrong house: it slides back, "Try again!", that house dims (a second drop there
  just slides back, no second miss) and the right house glows. Each wrong house costs one miss.
- A tap on a house says its word; a tap (no drag) on the picture says the picture's word.
- Left alone after "Which house?": the hand drags the picture to the right house with
  "Watch carefully!" (at once the first time in the game, then after 10 s without a touch).
- A break card after each of rounds 1-5; the star card after round 6 (0 misses → 3 stars, 1–3 → 2,
  more → 1). Behind the break and star cards the street is dimmed.

Data: **6 rounds** — rounds 1-2 have 2 houses and 4 pictures, rounds 3-6 have 3 houses and 6
pictures (32 pictures in all). Five families: -at (cat), -og (dog), -ar (car), -en (hen), -an (van);
each house gets exactly two pictures a round.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "rhyme-families"`, title "Rhyme Houses", `category: "literacy"`, glyph 🏠, shown (line 494)                                                                                    |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                                                           |
| `src/constants/shelfTitles.ts`                           | "Rhyme Time" (literacy) section, line 75                                                                                                                                            |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"rhyme-families"` → `@games/rhyme-families/RhymeFamiliesGame` → `RhymeFamiliesGame` (lines 121-122)                                                                                |
| `src/playlab/shared/constants/howToPlay.ts`              | line 599: default and module `houses` steps "Listen to the word for the picture." / "Drag it to the house it rhymes with."; in `GATED_GAMES` (line 956); not in `LESSON_HOME_GAMES` |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"rhyme-families": RhymeFamiliesIcon` (import line 39, map line 208)                                                                                                                |
| `src/playlab/playlab.css`                                | `@import "./games/rhyme-families/styles/rhyme-families.css";` (line 65)                                                                                                             |
| `public/games/…`                                         | none of its own; Fluent pictures and animal photos via `RhymePic`                                                                                                                   |
| `public/audio/…`                                         | `public/audio/rhyme-families/` (welcome, done, mode-houses, which), word clips, `instr-try-again`, `instr-watch-carefully`, cheers                                                  |

## 3. File map

- `RhymeFamiliesGame.tsx` — root: `createModuleStore("rhyme-families-progress", MODULE_IDS, HOUSE_ROUNDS)` and one `NgShell` inside `div.apa-game.ryh-game`.
- `constants/rounds.ts` — `ModuleId`, `MODULES`, `VOICE`, `WHICH`, `HOUSE_ROUNDS`, `ROOF`, `HouseRound`, `ROUNDS`, `homeOf`, `checkRounds`.
- `components/HousesRound.tsx` (303 lines) — one round: the path, the drag, the houses (`House`), the hand.
- `components/HouseArt.tsx` — the house drawing (SVG, roof from `--ryh-roof`), used by the round and the mini.
- `components/RyhMini.tsx` — `ModuleMini` (the cat house, a hat).
- `components/RhymeFamiliesIcon.tsx` — the Library card picture.
- `styles/rhyme-families.css` (225 lines) — prefix `ryh-`, plus the shared `.ryh-world` rules.
- `HOW-TO-PLAY.json`, `NEW-CLIPS.json` — notes copies (the four `ryh-*` clips are recorded).

## 4. Architecture

### 4.1 Screen flow

NgShell's (kit doc 4.1): `home ──Play (gate)──> round 0 ──> break ──> … ──> round 5 ──> complete`
(`breakEvery = 1`, `roundCount = 6`). `useGameSession` in NgShell, buckets `"menu"` / `"play"`.
Rounds remount per round.

### 4.2 State

Store: `useRhymeFamiliesStore = createModuleStore("rhyme-families-progress", ["houses"], 6)`
(`RhymeFamiliesGame.tsx:18-22`). Kit fields and actions; persist key `rhyme-families-progress`,
`partialize` → `{ best }`, `merge` keeps `best.houses` as a whole number 1–3.

Local state in `HousesRound`:

- `idx` — the picture on the path (0 … pictures.length; `word` is clamped to the last).
- `waiting` — between a right drop and the next picture (no drags).
- `hint` — the right house glows.
- `wrong: number[]` — houses this picture was wrongly taken to.
- `ready` — the picture whose word and "Which house?" have been said.
- Derived: `home = homeOf(r, word)`, `done` (the last picture put away), `guests` (memoised list of
  pictures per house), `live`.
- Refs: `stageRef`, `rowRef`, `pieceRef`, `targets` (house index → element; each `House` registers
  itself), `alive`.

### 4.3 Data model

`constants/rounds.ts`:

- `HouseRound { houses: readonly Word[]; pictures: readonly Word[] }` (line 54) — houses left to
  right by their own word; pictures in the order they come up the path.
- `ROUNDS` (line 61), 6 rounds; `ROOF` (line 46) — roof colour per family word (cat, dog, car, hen, van).
- `homeOf(r, w)` (line 71) — index of the house whose word `rhymes` with `w` (derived).
- `WHICH = "ryh-which"`, `HOUSE_ROUNDS = 6`.
- `checkRounds()` (line 77) — `checkWords()`, 2 houses in rounds 1-2 and 3 after, two pictures per
  house, no picture twice, a roof colour for every house, no two houses rhyming, every picture
  rhyming with exactly one house and never a house's own word, never three in a row to the same
  house, and the first picture of the game going to house 1. No code calls it: run it by hand after
  editing `ROUNDS` and expect `[]`.

### 4.4 Component tree

```
RhymeFamiliesGame
└─ div.apa-game.ryh-game > NgShell (title "Rhyme Houses", guided, single, roundCount 6, breakEvery 1,
                                    voice, store, modules, rounds { houses: HousesRound }, Mini, world <RyhWorld/>)
   └─ HousesRound (round, title, onDone, onMiss, onHome, onExitPortal)
      └─ NgStage (playClass "ryh-play ryh-play--{2|3}", overlay = cheers + drag ghost + TeachingHand)
         └─ div.ryh-board
            ├─ div.ryh-houses > House ×2|3 (index, word, guests, lit, spent, glow, onTap, register)
            │                    └─ HouseArt · span.ryh-sign > RhymePic · span.ryh-guests > RhymePic…
            └─ div.ryh-path > (live) div.ryh-piece > RhymePic (the picture to drag)
```

### 4.5 Shared code used

- NgShell kit: `NgShell`, `createModuleStore`, `RoundProps`, `NgStage`, `useRoundCelebration`,
  `roundChecker`, `distinct`, `ROUND_COUNT`; `.apa-game` hides the teacher.
- Rhyme art: `RhymePic`, `clipFor`, `rhymes`, `checkWords`; world `src/playlab/shared/worlds/RyhWorld.tsx`.
- `useDragDrop` (`slopPx: 24`), `slideBack`, `useIdleHand`, `useHandAt` (speaks "Watch
  carefully!"), `useScheduler`, `TeachingHand`, `cssVars` (roof colour).
- Voice `sayAfter`, `playSequenceChecked`, `playClip`, `clipText`; SFX pick-up, incorrect, star pop.

## 5. Round lifecycle

`HousesRound.tsx`:

1. **First picture** (effect, lines 81-93): after 450 ms, `sayAfter(word)` and `sayAfter(WHICH)` →
   `setReady(0)`.
2. **Hand**: `idle = useIdleHand(ready === idx && live && dragging === null, "${idx}-${hint}")`;
   `useHandAt(idle, stageRef, piece, house[home])`.
3. **Pick up** — `pick` (lines 149-152): refused after solving, while `waiting`, or when all are
   placed; `start(e, word)` + pick-up sound.
4. **Drop** — `onDrop` (lines 126-146):
   - Not moved: say the word.
   - Off any house, or on a house already in `wrong`: `slideBack`, no miss.
   - Wrong house: `playIncorrectSound`, "Try again!", `slideBack`, `hint = true`, add to `wrong`,
     `onMiss()`.
   - Right house → `right(h)` (lines 95-120): `idx + 1`, `waiting = true`, clear `hint` / `wrong`,
     `playStarPop`, `burst(house)`, `playSequenceChecked([word, house word], 150)`; then the last
     picture → `finish(row)`, else after 250 ms the next picture's word + "Which house?" →
     `setReady(idx + 1)`.
5. `finish` → cheer → `onDone` → NgShell `advance()` → break card or star card (records `best.houses`).

## 6. Lessons (split games only)

Not applicable — not split.

## 7. Audio

- `ryh-welcome` "Welcome to Rhyme Houses!", `ryh-done` "Every picture is home!",
  `ryh-mode-houses` "Rhyme Houses! Take each picture to the house it rhymes with.", `ryh-which`
  "Which house?" — `public/audio/rhyme-families/`, all in the manifest.
- Word clips via `clipFor`; `instr-try-again`; `instr-watch-carefully` (hand); `instr-tap-play`;
  round cheers.
- Bar text: "hat … Which house?", "Try again!", then "hat, cat!" while waiting, then the cheer.
- SFX: pick-up, incorrect, star pop; the kit's correct sound with the cheer.
- Unrecorded clips: none.

## 8. Styling and layout

- `styles/rhyme-families.css`, prefix `ryh-` (unique). Pictures use `.ryn-pic-img` from
  `rhyme-or-not.css`.
- `.ryh-play` sets `--ryh-house: min(47cqh, 30cqw)` (`--3`: `min(45cqh, 26cqw)`) and
  `--ryh-piece: max(76px, min(21cqh, 14cqw))`; a house is `1.2 ×` as tall as wide.
- `.ryh-house.is-lit` (drag over), `.is-wrong` (opacity 0.45), `.is-hint` (`ryh-hint`, a
  `box-shadow` + `background-color` loop). `--ryh-roof` is set per house with `cssVars`.
- `.ryh-game .ng-done .ryh-world::after` dims the street behind the break card (`NgCheckpoint`),
  which carries `.ng-done`. The end (`NgComplete` → `GameEnd`) has no card and is not dimmed.
- `@container ng (max-height: 520px)` and `@container ng (orientation: portrait)` retune the sizes
  (portrait: `--ryh-house: min(45cqw, 28cqh)`, three houses at 30cqw, bigger board gap).
- `.ryh-world` (lines 9-18) styles the shared `RyhWorld`, which the sticker-studio kit also uses.

## 9. How to extend

- **Change a round**: edit `ROUNDS` in `constants/rounds.ts`. Two pictures per house, no picture
  that is a house's own word, no three in a row to one house, round 1's first picture for house 1.
  Then run `checkRounds()` by hand (nothing calls it today) and expect `[]`.
- **A new family**: needs at least two more words of that rime in `WORDS`
  (`src/playlab/shared/art/rhyme/words.ts`), each with a picture and a clip, and a colour in `ROOF`.
- **More houses**: `checkRounds` fixes 2 then 3 (`i < 2 ? 2 : 3`); the CSS has `--2`/`--3` sizes
  only (`.ryh-play--3`). Add a `--4` size and update the check.
- **More rounds**: change `HOUSE_ROUNDS`.
- **Timings**: the 450 ms first-picture delay and the 250 ms gap in `right`.
- **Keep in sync**: `ROUNDS` ↔ `ROOF` ↔ `checkRounds` ↔ `words.ts` ↔ manifest ↔ `howToPlay.ts`
  ↔ `RyhMini` / `RhymeFamiliesIcon`.

## 10. Gotchas

- Houses register themselves as drop targets in an effect (`House`, lines 268-272); a house that
  is not mounted cannot be a target.
- `guests` is memoised on purpose (a new array per render would defeat `House`'s `memo`).
- The `word` index is clamped (`Math.min(idx, length - 1)`) because `idx` runs one past the last
  picture while the round finishes.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/rhyme-families/constants/rounds.ts:77` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:54 HouseRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (2 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- 10 lines, 2 copies: `src/playlab/games/rhyme-families/components/HousesRound.tsx:265-274` · `src/playlab/games/rhyme-train/components/TrainRound.tsx:348-357`

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/rhyme-families/constants/rounds.ts:77` — `checkRounds` has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test. Low.

### Duplication

- `src/playlab/games/rhyme-families/constants/rounds.ts:71` — `homeOf` is the same derivation as
  rhyme-train's `carOf` (`src/playlab/games/rhyme-train/constants/rounds.ts:67`), and the two
  `checkRounds` share the "every item fits exactly one bin, bins never rhyme" rules. A shared
  `binOf` / `checkBins` in `src/playlab/shared/art/rhyme/` would serve both. Low.
- `src/playlab/games/rhyme-families/components/HousesRound.tsx:72-78` — local `alive` ref repeated
  in every rhyme round (see rhyme-or-not's doc). Low.

### Oversized / mixed responsibilities

- `src/playlab/games/rhyme-families/styles/rhyme-families.css:9-18` — `.ryh-world` styles the shared
  `src/playlab/shared/worlds/RyhWorld.tsx`, which the sticker-studio kit also renders
  (`src/playlab/shared/kits/sticker-studio/components/StkRounds.tsx:18`); move it next to the world. Low.

### Security

None found (client-only; `best` validated by `createModuleStore`'s `merge`).

### Other issues noticed

- `src/playlab/games/rhyme-families/styles/rhyme-families.css:69-82` — `ryh-hint` animates
  `box-shadow` and `background-color` forever (GAME_DEV: animate only transform and opacity). Low.
