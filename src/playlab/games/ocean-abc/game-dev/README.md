# Ocean ABC — developer notes

> Folder: `src/playlab/games/ocean-abc/` · Root: `OceanAbcGame.tsx` (`export function OceanAbcGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

The Trace stage is built on the tracing kit: read
`../../../shared/kits/tracing/game-dev/README.md` for the canvas.

## 1. What the child does

An underwater alphabet. The child picks an activity, then UPPERCASE or lowercase, then a
letter in a grid of 26 bubbles (or Continue / Start from A). Each letter is one scene with up to
three stages:

- **Build** — the letter's outline waits in the water; its pieces (usually three for
  capitals, two for small letters) drift past in bubbles. The child drags each piece to its
  own place; near enough, it settles in. A drop aimed at the letter but in the wrong place
  gives a soft note and the piece goes back. Never a failure.
- **Pop** — bubbles rise, some with the letter, some with look-alike letters. Tapping the
  letter pops it (the letter is said). Tapping another letter wobbles it and says its name.
  A missed target comes back down on a parachute for a second chance. "5 Times" ends at five
  pops; "Unlimited" runs until the child taps Next.
- **Trace** — the letter is traced on the kit canvas in ocean colours, with the pencil demo.

When the letter is finished: a celebration (bubbles, god rays, fish swimming in), then a giant
clam opens with a pearl showing the next letter; tapping the clam (or waiting 5.4 s) goes on.
After the last letter of the run: "You did it!" finale.

Activities (`OceanModule`): **Full Voyage** (`combined`: build → pop → trace), **Build**,
**Pop**, **Trace**.

## 2. How it is wired into the portal

| Where                          | What                                                                                                                                                             |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`       | `ocean-abc`, "Ocean ABC", `literacy` (line 75); whole card hidden because it is split                                                                            |
| `src/constants/gameLessons.ts` | line 135: `ocean-abc-five` ("Ocean ABC 5 Times"), `ocean-abc-unlimited` ("Ocean ABC Unlimited") — both Pop only                                                  |
| `src/constants/shelfTitles.ts` | "Under the Sea ABC" (line 46): both lessons                                                                                                                      |
| `GamePlayer.tsx`               | `src/features/super-admin/library/GamePlayer.tsx:47` → `OceanAbcGame`                                                                                            |
| `howToPlay.ts`                 | `src/playlab/shared/constants/howToPlay.ts:514`: `default` + `modules.combined/build/pop/trace`; in `GATED_GAMES` (line 946) and `LESSON_HOME_GAMES` (line 1087) |
| `GameSceneIcons.tsx`           | `OceanAbcIcon` (import line 157, map line 186)                                                                                                                   |
| `playlab.css`                  | `src/playlab/playlab.css:23` imports `styles/ocean-abc.css`                                                                                                      |
| `public/…`                     | none of its own (no `public/games/ocean-abc`); audio from the shared manifest                                                                                    |

## 3. File map

- `OceanAbcGame.tsx` (137) — `toStep`, the root: lesson setup, history, screen switch.
- `store/oceanStore.ts` (248) — zustand + persist: screens, case, letter, stage, module, pop
  mode, run, done lists per track; `stagesFor`, `doneFor`, `displayLetter`, `OCEAN_ALPHA`.
- `components/OceanScreens.tsx` (472) — `OceanWorld` (shared backdrop), `OceanSplash`,
  `OceanPopModeSelect`, `OceanModeSelect` (case), `OceanModules` (activity), `OceanGrid`.
- `components/OceanLevel.tsx` (450) — one letter: top bar, the active stage, the celebration
  and the clam.
- `components/BuildStage.tsx` (390) — drag-the-pieces stage on `LetterPuzzle`.
- `components/PopStage.tsx` (188) — bubble view, HUD, tap cue, Unlimited's Next button.
- `hooks/usePopGame.ts` (312) — the bubble simulation loop (rAF), spawning, taps.
- `constants/pop.ts` (210) — pure bubble rules: phases, speeds, spawn timing, seeded random
  (`makeRandom`, `seedFor`), `stepBubbles`, `tapOutcome`, `TARGET_GOAL = 5`.
- `constants/decoys.ts` (77) — `decoysFor(letter)`: confusable letters first, then fixed
  alphabet offsets, five decoys.
- `components/TraceStage.tsx` (96) — kit `TracingCanvas` with `OCEAN_TRACE_THEME`.
- `components/OceanComplete.tsx` (55) — `AlphabetFinale` for the case just played.
- `components/OceanAbcIcon.tsx` (47) — Library card art.
- `styles/ocean-abc.css` (785) — every `oab-` class.

## 4. Architecture

### 4.1 Screen flow

```
splash (2 s, tap skips) → modules ─(gate)→ mode (case) ─┬→ grid → level → … → complete
                                                        └→ popMode (Pop only) → grid
```

`level` holds the stages; `advance()` moves to the next letter of the run, or `complete`
when the run is over. Grid's Continue goes straight to `complete` when all 26 are done. Back
pills: popMode → mode, mode → modules, grid → mode, level ("Letters") → grid; the splash
pill and the modules pill leave to the portal (the modules pill is labelled "Back" outside a
lesson, "Back to Games" in one). History step = the screen name, except `level` and `complete`,
which both map to `play` (`toStep`).

### 4.2 State

`useOceanStore` (`store/oceanStore.ts`): `screen`, `letterCase`, `currentLetter`, `stage`,
`module`, `popMode`, `run` (session only), `done` / `doneLower` (finished capitals, stored
uppercase), and `tracks` (saved done lists for the other progress tracks). There are three
tracks (`trackOf`): `main` (Full Voyage, Build, Trace share one record), `pop-five`,
`pop-unlimited`; `setModule` / `setPopMode` swap the live lists through `switchTrack`.
Persist key `ocean-abc-progress`, no `version`; `partialize` keeps done lists, tracks, case,
module and pop mode; `merge` validates each field (`oneOf`, `savedLetters`).

Component state: `OceanLevel` (`celebrating`, `clamOpen`, `advancedRef`), `BuildStage`
(`placed`, `drag`, `flying`, `snapReady`, `hint`), `usePopGame` (bubbles in a ref,
`correct`, `wrongId`, `caughtId`).

### 4.3 Data model

Letters are `OCEAN_ALPHA` (A–Z), always stored uppercase and shown with `displayLetter`.
`stagesFor(module)` is `["build", "pop", "trace"]` for `combined`, else the one stage. Runs come
from `@shared/utils/progression` (Start from A = all, Continue = undone, tap = from that letter
to Z). Build pieces come from `layoutForGlyph` / `pieceGeometry` (`@shared/utils/letterJigsaw`).
Pop rules are pure functions in `constants/pop.ts`; each round is seeded by
`seedFor(letter, mode)`, so a replay deals the same rhythm. Trace data is the kit's
`LETTER_DATA` / `LOWERCASE_LETTER_DATA`.

The game has no self-check function (no check that `decoysFor` never returns the target or a
duplicate, or that every letter has a build layout and trace data). Check by hand today;
`TraceStage` skips ahead if a letter has no trace data.

### 4.4 Component tree

```
OceanAbcGame → GameStage → AnimatePresence
  OceanSplash | OceanModules | OceanModeSelect | OceanPopModeSelect (ChoiceScreen)
  OceanGrid → NavPillButton, ProgressBar, 26 bubble tiles, StartOptions
  OceanLevel key=level-<letter>-<case> → OceanWorld, NavPillButton "Letters",
      Back to Games button, StarRow (Full Voyage only),
      BuildStage | PopStage | TraceStage (cross-faded, keyed per letter and case),
      CelebrationOverlay → GodRays, BubblePops, CelebrationMotif, SwimIn, SwimAcross,
      Ripple, clam button
  OceanComplete → AlphabetFinale (FriendlyShark mascot)
```

### 4.5 Shared code used

Kit: `TracingCanvas`, letter data. Shared: `GameStage`, `useGameSession`, `useGameLesson`,
`useHowToPlay().gate`, `ChoiceScreen`, `StartOptions`, `NavPillButton`, `ProgressBar`,
`StarRow`, `Button`, `AlphabetFinale`, `CelebrationOverlay`, `CelebrationMotif` +
`useLetterFall`, `BubblePops`, `GodRays`, `SwimIn` / `SwimAcross`, `Ripple`, `ANIMAL_ART`,
`FriendlyShark`, `materialFor` (`@shared/art/oceanMaterials`), `LetterPuzzle`
(`LetterAssembly`, `LetterPiece`, `useGlyphFit`, `piecesFor`), `letterJigsaw`,
`registerTarget` / `toRootPoint`, `TeachingHand` + `useIdleHand`, `useScheduler`,
`useElementSize`, `useStopVoiceOnLeave`, voice and sfx, `cheerFor`, `continueLetter`,
`cssVars`.

## 5. Round lifecycle

1. Grid: `jumpTo(letter)` (or `beginRun`) sets `currentLetter`, `stage = stagesFor(module)[0]`,
   `screen = "level"`.
2. `OceanLevel` (keyed per letter and case): after 350 ms plays `letter-<x>` then
   `instr-your-turn` (`STAGE_CLIP`) on every stage change.
3. A stage calls `onComplete` → `handleStageDone`: `nextStage()` moves to the next stage of
   the activity; after the last one, `markDone(letter)`, `celebrating`, `cheerFor(letter)`
   then fanfare.
   - Build: last piece lands → `onComplete` after 1.1 s.
   - Pop: "5 Times" → `onGoalReached` 0.9 s after the fifth pop → chime → `onComplete`;
     "Unlimited" → the Next button. Full Voyage always uses "5 Times".
   - Trace: canvas `onComplete` → chime → `onComplete` after 0.8 s.
4. Celebration: the clam opens after `CLAM_AFTER_MS` (1.8 s); `goNext` runs on a clam tap or
   after `ADVANCE_MS` (5.4 s), guarded by `advancedRef` so it runs once. `advance()` → next
   letter, or `complete`.

## 6. Lessons (split games only)

`useGameLesson()` returns `five` or `unlimited`. `onEnter` sets `module = "pop"` and
`popMode` to the lesson, then opens the splash. The activity list shows only the Pop card (the
lesson's Play, through the How to Play gate), the case screen goes straight to the grid
(no 5 Times / Unlimited choice), and the Pop track keeps its own progress. Full Voyage, Build
and Trace are not part of any lesson.

## 7. Audio

Voice: `letter-a..z` (letter intro, every pop, every decoy tap), `instr-your-turn`,
`instr-choose-a-letter` (grid), `cheerFor(...)`, `cheer-you-did-it` (finale). Sfx: click,
correct, incorrect, chime, star pop, fanfare. All in the manifest.

## 8. Styling and layout

`styles/ocean-abc.css`, prefix `oab-` (unique in the repo). The letter size is one variable,
`--oab-letter: max(200px, min(64vw, 46vh, 560px))` (line 20), shrunk in short landscape
(`@media (orientation: landscape) and (max-height: 560px)`, lines 28 and 715). The trace board
is `min(460px, 82vw, 62vh)` square (`.oab-trace-board`, line 543). Each letter's material
colours come from `materialFor(letter)` as `--pl-from/--pl-to/--pl-rim/--pl-cut/--pl-glow` on
the level root. Bubble positions in Pop are set through CSS variables from the simulation, not
React state per frame.

## 9. How to extend

- **Add an activity:** add it to `OceanModule` and `stagesFor`, a card in `OceanModules`, a
  `modules` entry in `howToPlay.ts`, and decide its track in `trackOf`. If it is a new stage,
  add it to `Stage` / `STAGES`, a component with an `onComplete` prop, and a branch in
  `OceanLevel`.
- **Make Build / Trace / Full Voyage lessons:** add their keys to `gameLessons.ts`,
  `shelfTitles.ts` and the `lesson` check in `OceanAbcGame.tsx` (today it accepts only
  `five` / `unlimited`), and set `module` in `onEnter`.
- **Tune Pop:** speeds, `MAX_ALIVE`, `SPAWN_GAP_MS`, `TARGET_EVERY`, `TARGET_GOAL` in
  `constants/pop.ts`; look-alike letters in `CONFUSABLE` (`constants/decoys.ts`). There is no
  check function; test by hand.
- **Tune Build:** `SNAP_RATIO` / `SNAP_MIN_PX` in `BuildStage.tsx`; piece layouts in
  `@shared/utils/letterJigsaw` (shared with other games).

## 10. Gotchas

- The three menu screens each have their own history step on purpose (comment at
  `OceanAbcGame.tsx:24–37`); collapsing them caused a module ⇄ alphabet loop before.
- Stages cross-fade without `mode="wait"`; a leaving stage gets `pointerEvents: "none"`.
- `goNext` can be reached by the clam tap and the timer; `advancedRef` stops a double advance.
- Progress is per track: a child who finished A–Z in Full Voyage has not finished Pop.
- `done` stores capitals for both cases; use `doneFor(state, case)` and `displayLetter`.
- The store has no `version`; a shape change needs `merge` updates (it already validates
  every field) or a `version` + `migrate`.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `pop.ts:43 BubblePhase`, `pop.ts:72 RISE_SPEED`, `pop.ts:78 FALL_SPEED`, `pop.ts:84 SPAWN_GAP_MS`, `pop.ts:97 SPAWN_GROUP_WEIGHTS`, `pop.ts:199 TapOutcome`, `usePopGame.ts:39 PopGame`, `oceanStore.ts:25 Stage`, `oceanStore.ts:26 STAGES`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 10 lines, 3 copies: `src/playlab/games/jungle-spy/components/JungleComplete.tsx:24-39` · `src/playlab/games/ocean-abc/components/OceanComplete.tsx:23-35` · `src/playlab/games/space-letters/components/SpaceComplete.tsx:22-34`
- 10 lines, 3 copies: `src/playlab/games/ocean-abc/components/OceanScreens.tsx:73-86` · `src/playlab/games/ocean-hunt/components/HuntScreens.tsx:70-83` · `src/playlab/games/space-letters/components/SpaceScreens.tsx:92-105`
- 11 lines, 2 copies: `src/playlab/games/ocean-abc/components/BuildStage.tsx:89-103` · `src/playlab/games/space-letters/components/SpaceLevel.tsx:219-233`
- 11 lines, 2 copies: `src/playlab/games/ocean-abc/components/OceanScreens.tsx:429-444` · `src/playlab/games/space-letters/components/SpaceScreens.tsx:307-322`

<!-- /AUTO:DEAD-CODE -->

- `src/constants/gameLessons.ts:135` with `src/constants/games.ts:1208–1210` — only the two Pop
  lessons are on the shelf and the whole `ocean-abc` card is hidden, so Full Voyage, Build and
  Trace (most of this folder: `BuildStage.tsx`, `TraceStage.tsx`, the activity and case
  screens) are reachable only through the direct `/play/ocean-abc` URL. Low (product
  decision to confirm). Add lessons for them or remove them.
- `components/OceanLevel.tsx:35–39` — `STAGE_CLIP` maps all three stages to the same clip.
  Low. Replace it with the clip id, or record a line per stage.

### Duplication

None found beyond the shared pieces already reused.

### Oversized / mixed responsibilities

None over the limits that matter; `OceanScreens.tsx` (472) holds five screens and the
backdrop. Low. Split it by screen if it grows.

### Security

None found. Saved state is validated in `merge` (`oneOf`, `savedLetters`); no HTML
injection, no network.

### Other issues noticed

- `OceanAbcGame.tsx:65` — medium bug. `handlePop` restores `splash`, `modules`, `mode` and
  `grid` but not `popMode`, although `toStep` gives `popMode` its own step. Going back (or
  reloading) to the 5 Times / Unlimited screen leaves the game on the current screen while the
  URL says `popMode`, so the next Back press seems to do nothing — the bug the comment at lines
  24–37 describes. Fix: add `step === "popMode"` to the list.
- `components/OceanComplete.tsx:25–29` with `components/OceanLevel.tsx:172` — medium bug. The
  finale appears whenever a run ends, not only when all 26 are done: tapping X on the grid
  builds an X–Z run, and after Z the child sees "You finished all 26 uppercase letters!". Its
  Play Again calls `resetProgress(letterCase)`, wiping that track's saved letters. Fix: go to
  `complete` only when `doneFor(state, case).length === 26` (else back to `grid`), and make
  Play Again a fresh run without the reset.
- `components/BuildStage.tsx:147–155` — medium (performance). `moveDrag` calls `setDrag` and
  `setSnapReady` on every pointer move, so the stage re-renders per move (GAME_DEV asks for
  CSS-variable drags). Fix: keep the drag in a ref and move the ghost through `--pl-x/--pl-y`,
  as Letter Order does; set `snapReady` only when it changes.
- `components/BuildStage.tsx:341–343` — the settle animation animates `left` / `top`. Low.
  Animate `x` / `y` (transform).
- `components/OceanScreens.tsx:375` — the grid's Back always goes to `mode`, skipping the
  `popMode` screen the child came through in Pop. Low. Go to `popMode` when `module === "pop"`
  and not in a lesson.
- `components/OceanScreens.tsx:388` — "Pick a uppercase letter". Low. "Pick an uppercase
  letter".
- `hooks/usePopGame.ts:299–306` — the `setCorrect` updater schedules `onGoalReached`. Updaters
  should be pure; StrictMode runs them twice (the `goalReachedRef` guard hides it). Low. Compute
  the next count outside the updater.
- `components/OceanLevel.tsx:112`, `components/OceanScreens.tsx:342` — the whole store is read
  with `useOceanStore()`, so these screens re-render on every store change. Low. Use selectors.
