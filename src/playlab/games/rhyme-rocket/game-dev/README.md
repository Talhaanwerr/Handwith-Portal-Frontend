# Rhyme Rocket — developer notes

> Folder: `src/playlab/games/rhyme-rocket/` · Root: `RhymeRocketGame.tsx` (`export function RhymeRocketGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

Hearing rhyme as a flight, in deep space (`RrkWorld`, twinkling stars).

- Title screen (NgShell `single`): the name, one Play card with the miniature (a jar planet and the
  star rocket flying up to it), "Welcome to Rhyme Rocket!" / "Rhyme Rocket! Fly to the planet that
  rhymes." / "Tap Play to start.".
- A round is **three trips**. For each trip the rocket on the launch pad shows a picture in its
  window; "I fly to the planet that rhymes with … star" is said, then the three planets across the
  sky are named one by one, each lighting up as it is said. One planet's picture rhymes.
- Drag the rocket up to the rhyming planet: it docks under it, the planet glows gold, "star … jar …
  Yes! They rhyme!", then "Blast off!" and the rocket zooms off the top. The next trip starts.
- Drop on a wrong planet: the rocket wobbles and slides home, "Try again!", that planet is crossed
  out (faded, no taps) and the right planet glows. A second drop on it just slides back. Each wrong
  planet costs one miss.
- Tapping the rocket (no drag) says its word; tapping a planet says the planet's word and stops the
  naming.
- Left alone after the naming: the hand drags the rocket to the right planet. On round 1 the hand
  is silent and may show as soon as the rocket's word is said (at most 2 s after the start); from
  round 2 on it says "Watch carefully!".
- Break cards after rounds 2 and 4 (`breakEvery = 2`); the star card after round 6 (0 misses → 3
  stars, 1–3 → 2, more → 1).

Data: **6 rounds × 3 trips = 18 trips**, three planets each, exactly one rhyme.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                       |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "rhyme-rocket"`, title "Rhyme Rocket", `category: "literacy"`, glyph 🚀, shown (line 503)                                                                             |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                                                  |
| `src/constants/shelfTitles.ts`                           | "Rhyme Time" (literacy) section, line 76                                                                                                                                   |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"rhyme-rocket"` → `@games/rhyme-rocket/RhymeRocketGame` → `RhymeRocketGame` (lines 126-127)                                                                               |
| `src/playlab/shared/constants/howToPlay.ts`              | line 617: "Listen to the word on the rocket." / "Fly it to the planet that rhymes." (plain array, no module keys); in `GATED_GAMES` (line 959); not in `LESSON_HOME_GAMES` |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"rhyme-rocket": RhymeRocketIcon` (import line 40, map line 209)                                                                                                           |
| `src/playlab/playlab.css`                                | `@import "./games/rhyme-rocket/styles/rhyme-rocket.css";` (line 66)                                                                                                        |
| `public/games/…`                                         | none of its own; Fluent pictures and animal photos via `RhymePic`                                                                                                          |
| `public/audio/…`                                         | `public/audio/rhyme-rocket/` (welcome, done, mode-fly, fly, blast), word clips, `ryn-yes`, `instr-try-again`, `instr-watch-carefully`, cheers                              |

## 3. File map

- `RhymeRocketGame.tsx` — root: `createModuleStore("rhyme-rocket-progress", MODULE_IDS, ROCKET_ROUNDS)` and one `NgShell`.
- `constants/rounds.ts` — `ModuleId`, `MODULES`, `VOICE`, `FLY`, `BLAST`, `ROCKET_ROUNDS`, `TRIPS`, `Trip`, `ROUNDS`, `answerOf`, `checkRounds`.
- `components/FlyRound.tsx` (364 lines) — one round: the trip opening, the drag, the dock/blast, `Planet`.
- `components/RocketArt.tsx` — the rocket drawing with its word in the window (`flame` for flight); used by the round and the mini only.
- `components/RrkMini.tsx` — `ModuleMini`.
- `components/RhymeRocketIcon.tsx` — the Library card picture.
- `styles/rhyme-rocket.css` (344 lines) — prefix `rrk-`, plus the shared `.rrk-world` and `.rrk-twinkle` rules.
- `HOW-TO-PLAY.json`, `NEW-CLIPS.json` — notes copies (the five `rrk-*` clips are recorded).

## 4. Architecture

### 4.1 Screen flow

NgShell's (kit doc 4.1): `home ──Play (gate)──> rounds 0-1 ──> break ──> rounds 2-3 ──> break ──>
rounds 4-5 ──> complete` (`breakEvery = 2`, `roundCount = 6`). `useGameSession` in NgShell, buckets
`"menu"` / `"play"`. Rounds remount per round.

### 4.2 State

Store: `useRhymeRocketStore = createModuleStore("rhyme-rocket-progress", ["fly"], 6)`
(`RhymeRocketGame.tsx:18`). Kit fields and actions; persist key `rhyme-rocket-progress`,
`partialize` → `{ best }`, `merge` keeps `best.fly` as a whole number 1–3.

Local state in `FlyRound`:

- `idx` — the trip (0–2).
- `phase: "wait" | "dock" | "blast"` (+ `phaseRef`, set together by `go(p)`).
- `hint`, `wobble` (a counter that re-keys the wobble span), `wrong: number[]` (crossed-out planets).
- `naming` — the planet being named in the opening (-1: none).
- `ready` — the trip whose opening has been said (the hand waits for it).
- Refs: `acted` (bumped by any drop or planet tap; stops the naming), `alive`, `stageRef`,
  `boardRef`, `rocketRef`, `planetRefs`, `targets` (planet index → element).
- `useRoundCelebration` (`solved`, `burst`, `finish`, `say`, `overlay`), `useDragDrop`.

### 4.3 Data model

`constants/rounds.ts`:

- `Trip { target: Word; options: readonly [Word, Word, Word] }` (line 47) — the rocket's word and
  the planets left to right.
- `ROUNDS` (line 54): 6 rounds of `TRIPS = 3`.
- `answerOf(t)` (line 88) — the index of the planet that `rhymes` with the target (derived).
- `FLY = "rrk-fly"`, `BLAST = "rrk-blast"`, `ROCKET_ROUNDS = 6`.
- `checkRounds()` (line 92) — `checkWords()`, 6 rounds of 3 trips, no target twice in a round,
  the answer in at least two places per round, no planet twice, the target never a planet, exactly
  one rhyme, no rhyme pair twice in the game. No code calls it: run it by hand after editing
  `ROUNDS` and expect `[]`.

### 4.4 Component tree

```
RhymeRocketGame
└─ div.apa-game > NgShell (title "Rhyme Rocket", guided, single, roundCount 6, breakEvery 2,
                           voice, store, modules, rounds { fly: FlyRound }, Mini, world <RrkWorld/>)
   └─ FlyRound (round, title, onDone, onMiss, onHome, onExitPortal)
      └─ NgStage (playClass "rrk-play", overlay = cheers + drag ghost (RocketArt flame) + TeachingHand)
         └─ div.rrk-board
            ├─ div.rrk-sky-row > Planet ×3 (index, word, lit, spent, naming, hint, docked, blast,
            │                               rocketWord, onTap, register)
            │                    └─ span.rrk-planet > craters + RhymePic; (docked) RocketArt flame
            └─ div.rrk-launch > div.rrk-rocket > span.rrk-wobble > RocketArt · span.rrk-pad
```

### 4.5 Shared code used

- NgShell kit: `NgShell`, `createModuleStore`, `RoundProps`, `NgStage`, `useRoundCelebration`,
  `roundChecker`, `distinct`, `ROUND_COUNT`; `.apa-game` hides the teacher.
- Rhyme art: `RhymePic`, `clipFor`, `rhymes`, `checkWords`, `SAY_YES`; world
  `src/playlab/shared/worlds/RrkWorld.tsx`.
- `useDragDrop` (`slopPx: 24`), `slideBack`, `useIdleHand`, `useQuietHand`
  (`src/playlab/shared/hooks/useQuietHand.ts`, `voiced = round > 0`), `useScheduler`, `TeachingHand`.
- Voice `sayAfter`, `playSequenceChecked` (with a per-clip callback for the naming), `playClip`,
  `clipText`; SFX pick-up, incorrect, star pop.

## 5. Round lifecycle

`FlyRound.tsx`:

1. **Opening** (effect, lines 97-126), 450 ms (first trip) or 200 ms: `sayAfter(FLY)`, then
   `sayAfter(target)`; then, if the child has not acted (`acted` unchanged) and the phase is still
   `"wait"`, `playSequenceChecked(planet words, 250, i => setNaming(i))`; then `naming = -1`,
   `ready = idx`. On round 1 `ready` is also set right after the target word and by a 2 s cap
   (`ARM_CAP_MS`).
2. **Hand**: `idle = useIdleHand(ready === idx && phase === "wait" && !solved && dragging === null,
"${idx}-${hint}")`; `useQuietHand(idle, round > 0, stageRef, rocket, planet[answer])`.
3. **Drag** — `pick` (lines 185-191) only in phase `"wait"`.
4. **Drop** — `onDrop` (lines 159-182), ignored unless phase `"wait"`; every drop bumps `acted`:
   - Not moved: say the target word.
   - Off the planets or on a crossed-out one: `slideBack`.
   - Wrong planet: incorrect sound, "Try again!", `slideBack`, `wobble + 1`, `hint`, add to
     `wrong`, `onMiss()`.
   - Right planet → `right()` (lines 128-153): phase `"dock"`, `playStarPop`, `burst(planet)`,
     `playSequenceChecked([target, answer, SAY_YES], 200)` → phase `"blast"`, `playClip(BLAST)`,
     then after 1100 ms the last trip → `finish(board)`, else the next trip (`wobble`, `wrong` reset,
     phase `"wait"`).
5. **Planet tap** — `tapPlanet` (lines 193-201): bumps `acted`, stops the naming glow, says the word.
6. `finish` → cheer → `onDone` → NgShell `advance()` → break card (after rounds 2 and 4) or star
   card (records `best.fly`).

## 6. Lessons (split games only)

Not applicable — not split.

## 7. Audio

- `rrk-welcome` "Welcome to Rhyme Rocket!", `rrk-done` "Zoom! You flew to every rhyme!",
  `rrk-mode-fly` "Rhyme Rocket! Fly to the planet that rhymes.", `rrk-fly` "I fly to the planet
  that rhymes with", `rrk-blast` "Blast off!" — `public/audio/rhyme-rocket/`, all in the manifest.
- Borrowed: `ryn-yes`, `instr-try-again`, `instr-watch-carefully` (rounds 2-6 hand),
  `instr-tap-play`, round cheers. Word clips via `clipFor`.
- SFX: pick-up, incorrect, star pop; the kit's correct sound with the cheer.
- Unrecorded clips: none.

## 8. Styling and layout

- `styles/rhyme-rocket.css`, prefix `rrk-` (unique). Pictures use `.ryn-pic-img` from
  `rhyme-or-not.css`.
- `.rrk-play`: `--rrk-planet: min(28cqh, 22cqw)`, `--rrk-rocket: min(36cqh, 30cqw)`, `--rrk-gap: 7cqh`.
- Planets bob forever (`rrk-bob`, `transform`), staggered by `animation-delay`; the middle one
  wears a ring (`::before`). `.is-naming` / `.is-lit` / `.is-docked` are box-shadow rings;
  `.is-hint` loops `rrk-hint` (box-shadow). `.rrk-planet-slot.is-wrong` fades to 0.4 with no
  pointer events. `.rrk-wobble.is-wobbling` plays `rrk-wobble` once per wrong drop.
- The blast is a framer `y: -1400` on `.rrk-docked`. Layers: planet 1, docked rocket 2, pad rocket 1.
- `@container ng (max-height: 520px)` and `@container ng (orientation: portrait)` retune the
  three size variables (portrait: `--rrk-gap: 12cqh`, the ringed planet lifted more).
- `.rrk-world` and `.rrk-twinkle` (lines 9-31) style the shared `RrkWorld`, which the make-it and
  sticker-studio kits also render.

## 9. How to extend

- **Change or add a trip**: edit `ROUNDS` in `constants/rounds.ts` — words from `WORDS` only, one
  rhyming planet, the answer moving between places, no rhyme pair repeated in the game. Then run
  `checkRounds()` by hand (nothing calls it today) and expect `[]`.
- **More trips a round**: change `TRIPS` (the check reads it).
- **More rounds**: change `ROCKET_ROUNDS`; consider `breakEvery` in `RhymeRocketGame.tsx`.
- **Timings**: `ARM_CAP_MS`, the 450/200 ms opening delay, the 250 ms naming gap, the 1100 ms blast
  in `FlyRound.tsx`.
- **Keep in sync**: `ROUNDS` ↔ `checkRounds` ↔ `words.ts` ↔ manifest ↔ `howToPlay.ts` ↔
  `RrkMini` / `RhymeRocketIcon`.

## 10. Gotchas

- The opening names the planets only if the child has not acted (`acted` counter); any drop or
  planet tap stops it. A new interaction that should stop the naming must bump `acted`.
- Phase checks use `phaseRef` because drops arrive between renders.
- Round 1's hand is silent (`useQuietHand` with `voiced = false`) so it never talks over the
  opening; Rhyme Match and Rhyme Houses use the always-speaking `useHandAt`.
- Silly Sandwich copied this round's opening and timing (see 11).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/rhyme-rocket/constants/rounds.ts:92` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:45 TRIPS`, `rounds.ts:47 Trip`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (2 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/rhyme-rocket/constants/rounds.ts:92` — `checkRounds` has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test. Low.
- `src/playlab/games/rhyme-rocket/constants/rounds.ts:8-9` — the header points at
  `rhyme-or-not/constants/words`, which no longer exists; the list is
  `src/playlab/shared/art/rhyme/words.ts`. Low.

### Duplication

- `src/playlab/games/rhyme-rocket/components/FlyRound.tsx:97-126` — this opening (ask, target
  word, name the options with a per-clip glow, round-1 cap) and the `ARM_CAP_MS` / `TRY` constants
  (lines 23-25) are copied in `src/playlab/games/silly-sandwich/components/MakeRound.tsx:115-142`
  and `:32-34`. Move them into a shared hook (for example `useNamedOptions`) in
  `src/playlab/shared/art/rhyme/`. Medium.
- `src/playlab/games/rhyme-rocket/constants/rounds.ts:47-92` — `Trip`, `answerOf` and
  `checkRounds` match rhyme-match's `MatchItem`, `answerOf` and `checkRounds`
  (`src/playlab/games/rhyme-match/constants/rounds.ts:42-91`). Low.
- `src/playlab/games/rhyme-rocket/components/FlyRound.tsx:82-88` — local `alive` ref repeated in
  every rhyme round (see rhyme-or-not's doc). Low.

### Oversized / mixed responsibilities

- `src/playlab/games/rhyme-rocket/components/FlyRound.tsx:40-295` — a 255-line component holding the
  opening voice chain, drag rules, dock/blast timing and markup. Split the opening into a hook (see
  above) and the launch pad into its own memo component. Low.
- `src/playlab/games/rhyme-rocket/styles/rhyme-rocket.css:9-31` — `.rrk-world` and `.rrk-twinkle`
  style the shared `src/playlab/shared/worlds/RrkWorld.tsx`, also rendered by
  `src/playlab/shared/kits/make-it/components/MakeIt.tsx:19` and
  `src/playlab/shared/kits/sticker-studio/components/StkRounds.tsx:17`; move them next to the world. Low.

### Security

None found (client-only; `best` validated by `createModuleStore`'s `merge`).

### Other issues noticed

- `src/playlab/games/rhyme-rocket/styles/rhyme-rocket.css:171-189` — `rrk-hint` animates
  `box-shadow` forever (GAME_DEV: animate only transform and opacity). Low.
