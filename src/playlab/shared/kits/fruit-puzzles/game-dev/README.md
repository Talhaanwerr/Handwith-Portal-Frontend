# Fruit Puzzles kit (Fruit Puzzles, Tricky Fruit Puzzles) — developer notes

> Folder: `src/playlab/shared/kits/fruit-puzzles/` · Root: `series.tsx` (`export const FruitEasyGame`, `FruitTrickyGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the kit. Repo-wide rules: `src/playlab/GAME_DEV.md`.

The two cards run in the NG shell (`NgShell`, guided, `single`). For the shell's screens, store and
celebration see [`../../ng/game-dev/README.md`](../../ng/game-dev/README.md). The drag pieces
(`TrayPiece`, `GlideIn`, `IdleHand`, `PieceBurst`, `utils/mat`) come from the puzzles kit:
[`../../puzzles/game-dev/README.md`](../../puzzles/game-dev/README.md).

## 1. What the child does

A sunny kitchen (window onto an orchard, a shelf of bowls and jars, a long wooden table). A big
fruit lies in pieces either side of a white plate (above and below it on an upright phone). Its
shape waits on the plate as a soft shadow with white dashed seams. The child drags each piece onto
the plate: close enough to its place, it glides in with a snap and a burst of confetti; anywhere
else it slides back to where it lay, with a soft thud — **no miss is counted, nothing is wrong**.
The last piece in: the fruit's name is said, the fruit bounces, the NG cheer and star run, and the
next fruit comes. Six fruits a run (`GAME_ROUNDS = 6`), then the NG star card.

What the kit gives: one module engine (`PuzzleRoundOf`), the fruit cut geometry, the kitchen world,
the plate/side layout and two Library cards built from it.

### Cards built on the kit

| Card id        | Export (`series.tsx`)                   | Title                  | Store key               | Rounds                                         |
| -------------- | --------------------------------------- | ---------------------- | ----------------------- | ---------------------------------------------- |
| `fruit-easy`   | `FruitEasyGame` (+ `FruitEasyIcon`)     | "Fruit Puzzles"        | `fruit-easy-progress`   | 6 fruits in 2 or 3 big pieces (halves, thirds) |
| `fruit-tricky` | `FruitTrickyGame` (+ `FruitTrickyIcon`) | "Tricky Fruit Puzzles" | `fruit-tricky-progress` | 6 fruits in 4 pieces (quarters, pinwheels)     |

Both cards play the same six fruits (apple, banana, grapes, lemon, orange, pineapple), each cut
differently from the other card. No other game imports this kit.

## 2. How it is wired into the portal

| Where                                                                    | What                                                                                                                                                                           |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/constants/games.ts:1072`, `:1081`                                   | cards `fruit-easy` ("Fruit Puzzles") and `fruit-tricky` ("Tricky Fruit Puzzles").                                                                                              |
| `src/constants/gameLessons.ts:195`                                       | not split (comment: "Fruit Puzzles is already two games").                                                                                                                     |
| `src/constants/shelfTitles.ts:149-150`                                   | both on the "Jigsaw Corner" shelf (`thinking`), after the six Jigsaw Fun lessons.                                                                                              |
| `src/features/super-admin/library/GamePlayer.tsx:416`, `:419`            | `"fruit-easy"` → `FruitEasyGame`, `"fruit-tricky"` → `FruitTrickyGame` (from `@shared/kits/fruit-puzzles/series`).                                                             |
| `src/playlab/shared/constants/howToPlay.ts:363-364`                      | two steps each (arrays). Both in `GATED_GAMES` (`:931-932`); not in `LESSON_HOME_GAMES` (no lessons).                                                                          |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:129`, `:282-283` | `FruitEasyIcon` (`FruitPuzzlesIcon`, apple halves), `FruitTrickyIcon` (tangerine quarters). Inline SVG.                                                                        |
| `src/playlab/playlab.css:62`                                             | imports `shared/kits/fruit-puzzles/styles/fruit-puzzles.css`.                                                                                                                  |
| `public/audio/fruit-puzzles/`                                            | `welcome`, `done`, `mode-easy`, `mode-tricky`, `put` (all `frp-*` clips). Fruit names: `treat-word-<fruit>` (shared). Pictures: `public/games/fluent3d/*.png` via `fluentSrc`. |

## 3. File map

- `series.tsx` (61) — `makeFruit(level, Round, title, storeKey)` and the two card exports + icons.
- `constants/rounds.ts` (276) — modules, voice ids, `ROUNDS` (6 per card), cut geometry
  (`edgePoint`, `seam`, `piecesOf`), `snapsIn`, layout (`layoutOf`), `seedOf`, `checkRounds`.
- `components/PuzzleRound.tsx` (338) — `PuzzleRoundOf` (one fruit), `EasyRound`, `TrickyRound`.
- `components/FruitArt.tsx` (213) — `FruitPieceSvg` (a loose piece), `FruitBoard` (the plate),
  `FruitMiniSvg` (the card miniature). Every drawing makes its own SVG ids with `useId`.
- `components/FruitMinis.tsx` — `ModuleMini` (first fruit of the module on a plate, pieces apart).
- `components/FrpWorld.tsx` (92) — the kitchen world (memo, static).
- `components/FruitPuzzlesIcon.tsx`, `FruitTrickyIcon.tsx` — Library card pictures.
- `styles/fruit-puzzles.css` (184) — every `frp-` rule.
- `NEW-CLIPS.json` — the five `frp-*` clips (all recorded now). `HOW-TO-PLAY.json` — default + per
  module steps (`howToPlay.ts` uses only the card arrays).
- `cards/fruit-easy.how-to-play.json`, `cards/fruit-tricky.how-to-play.json` — each card's steps;
  `cards/*.new-clips.json` — empty lists.

## 4. Architecture

### 4.1 Screen flow

NgShell's `single` flow: the title screen with the card's one module → the six rounds → the star
card. Screens, history buckets and the How to Play gate are NgShell's (see the NG doc). The kit only
supplies `rounds`, `Mini`, `world`, `voice` and the store.

### 4.2 State

Each card's store is `createModuleStore(storeKey, [level], GAME_ROUNDS)` from
`@shared/kits/ng/store/createModuleStore` (`series.tsx:21`): NG fields (`screen`, `module`,
`round`, `misses`, `best`), persist name = the store key, `partialize` best only, `merge` via
`numberMap(best, ids, 1, 3)`. This kit never calls `onMiss`, so `misses` stays 0 and a finished run
is always three stars.

Local state in `PuzzleRoundOf`: `placed[]`, `moves[]` (pieces gliding in or back), `bursts[]`, `lift`
(the lifted piece's plate size and grab offset); refs `fit` (board measured on pick-up), `grab`
(where it lay and where the finger pressed), `taken[]` (read by a drop before the render).

### 4.3 Data model

`constants/rounds.ts`:

- `ModuleId = "easy" | "tricky"`, `MODULES` (`ModuleInfo` with `clip: frp-mode-<id>`), `moduleOf(id)`
  (throws on an unknown id), `VOICE = { welcome: "frp-welcome", done: "frp-done" }`,
  `PUT_CLIP = "frp-put"`, `nameClip(f) = treat-word-<fruit>`.
- Board: `VB` 100 × 100 units, picture `PIC` at 8,8 84 × 84.
- `ROUNDS[module]`: 6 `{ fruit, rays }`. A cut is a list of places round the board edge
  (`edgePoint`, 0–400 clockwise from top-left): `HALF_V`, `HALF_H`, `THIRDS`, `THIRDS_SIDE` (easy),
  `QUARTERS`, `PINWHEEL` (tricky).
- `piecesOf(rays)` — each piece is the slice between two neighbouring wavy seams (`WAVE = 5`) from
  the centre, closed along the edge; returns `{ path, box, centre }`.
- `snapsIn(piece, p)` — within `max(16, 45% of box)` of the piece's centre on both axes.
- `layoutOf(pieces, seed)` — shuffled order (never identity), alternated into two sides, plus the
  size factors `k`, `kp`, `wide`, `tall`, `sw`, `sh` the stylesheet reads. `seedOf(module, round)`.

`checkRounds(has)` (`rounds.ts:257`) proves: `frp-put` exists; 6 rounds per module, no fruit twice;
easy has 2–3 pieces, tricky 4; every fruit has a Fluent picture and a recorded name; no piece box
smaller than 30 units; every layout shuffled. **Nothing in the repo calls it**: the check must be run
by hand today (pass a `has` that looks ids up in the manifest).

### 4.4 Component tree

```
FruitEasyGame / FruitTrickyGame (makeFruit)
└─ .apa-game.frp-game > NgShell { title, guided, single, roundCount: 6, voice: VOICE, store,
                                   modules: [moduleOf(level)], rounds: { [level]: Round },
                                   Mini: ModuleMini, world: <FrpWorld /> }
   └─ EasyRound | TrickyRound → PuzzleRoundOf { module, round, title, onDone, onHome, onExitPortal }
       └─ NgStage { stageRef, playClass: "frp-play", world, round, solved, say, title, overlay }
           ├─ .frp-board (CSS vars --frp-k/kp/wide/tall/sw/sh)
           │   ├─ .frp-side--a  TrayPiece(prefix "frp", FruitPieceSvg) …
           │   ├─ .frp-plate > FruitBoard { fruit, pieces, placed, solved, svgRef }
           │   └─ .frp-side--b  TrayPiece …
           └─ overlay: GlideIn × moves, PieceBurst × bursts, NG celebration overlay,
                       IdleHand, the lifted ghost (.frp-ghost)
```

### 4.5 Shared code used

- NG kit: `NgShell`, `NgStage`, `useRoundCelebration` (`NgKit`), `createModuleStore`, `RoundProps`,
  `Thing` (`SumParts`) for the raining fruit, and `distinct`, `roundChecker`, `shuffled`,
  `GameVoice`, `ModuleInfo` from `ng/constants/kit`.
- Puzzles kit: `TrayPiece`, `PieceBurst`/`BURST_MS`, `GlideIn`/`GLIDE_MS`/`IdleHand`,
  `measureMat`/`toMat`/`fromMat`/`centreIn`.
- Hooks: `useDragDrop` (empty target map, `slopPx: 0`, drops only when `info.moved`),
  `useScheduler`, `useIdleHand`.
- `fluentSrc` (`@shared/constants/fluent3d`) for every fruit picture; `cssVars`;
  `playClip`, `playSequence`, `clipText`; SFX `playPickUpSound`, `playSnapSound`, `playStarPop`,
  `playThudSound`.

## 5. Round lifecycle

1. `PuzzleRoundOf` mounts for `ROUNDS[module][round]`; pieces and layout are memoised; 400 ms later
   `playSequence(["frp-put"])` ("Put the fruit back together!"); the guide bar shows
   `say(clipText(PUT_CLIP))`.
2. **Idle hand:** `useIdleHand(!solved && !busy, done)` — at once the first time, then after 10 s
   untouched; `IdleHand` drags the next piece in `lay.order` to its centre on the plate.
3. **Pick up** (`pickUp`): ignore if solved; measure the plate (`measureMat`) and the piece's place
   on the table; store the grab offset; `lift` makes the ghost the plate's size, held where it was
   pressed; pick-up sound.
4. **Drop** (`onDrop`, only if moved): compute where the piece's middle was let go (correcting for
   the off-centre grab and the size change) and test `snapsIn`.
   - In: mark `taken`, glide from the finger to the place (`GLIDE_MS`), burst + snap, star pop at
     90 ms, then write `placed`; if it was the last: `playClip(treat-word-<fruit>)` and
     `finish(plateRef.current)` (NG celebration, cheer seed `MODULE_SEED[module] + round`, 31 / 47).
   - Out: thud and glide back to where it lay; no miss, no voice.
5. NG's `useRoundCelebration` calls `onDone` and the shell moves to the next round; after round 6
   the NG star card says `frp-done`.

## 6. Lessons

Not split. Each card is already one level (`single`), so `useGameLesson()` is not read here.

## 7. Audio

- `frp-welcome`, `frp-done` (NG title / star card), `frp-mode-easy|tricky` (module card),
  `frp-put` (every round) — `public/audio/fruit-puzzles/`, all recorded (`NEW-CLIPS.json` still lists
  them).
- `treat-word-<apple|banana|grapes|lemon|orange|pineapple>` — the fruit's name on completion (shared
  clips, all in the manifest).
- Cheers come from NG's celebration; SFX as in 4.5. No music.

## 8. Styling and layout

`styles/fruit-puzzles.css`, prefix `frp-` (unique; `frt-icon-*` ids only in the tricky icon SVG).
Sized in the `ng` container's units (`cqh`/`cqw`). Each round sets `--frp-k`, `--frp-kp`,
`--frp-wide`, `--frp-tall`, `--frp-sw`, `--frp-sh` on `.frp-board`; each piece sets `--frp-w`/`--frp-h`.
From those: `--frp-plate: min(var(--frp-room), calc(92cqw / var(--frp-wide)))` and
`--frp-pu` (one board unit of a loose piece in px). Upright: `@media (orientation: portrait)`
(`fruit-puzzles.css:167`) and `@container ng (orientation: portrait)` (`:172`) stack the sides above
and below and size the plate from `--frp-tall`/`--frp-kp`. The glides, bursts and teaching hand use the
puzzles kit's global `jf-*` classes. `.apa-game` hides the NG teacher.

## 9. How to extend

- **Add a card (a third level):** add a `ModuleId` and `MODULES` entry (`rounds.ts`), its six
  `ROUNDS` with new cut constants if needed, a `MODULE_SEED` entry and a `<X>Round` wrapper
  (`PuzzleRound.tsx`), a `makeFruit(...)` export with a NEW store key in `series.tsx`, an icon, then
  `games.ts`, `GamePlayer.tsx`, `GameSceneIcons.tsx`, `howToPlay.ts` (+ `GATED_GAMES`),
  `shelfTitles.ts`, a `frp-mode-<id>` clip and `cards/<id>.how-to-play.json`. Extend `checkRounds`'
  piece-count rule and run it by hand.
- **Change a fruit or cut:** edit `ROUNDS`. A new fruit needs `fluentSrc(<fruit>)` and a
  `treat-word-<fruit>` clip, and must be added to `FruitId`. Run `checkRounds(has)` by hand —
  nothing runs it — and expect `[]` (it catches tiny pieces and unshuffled layouts).
- **Snap tolerance:** `snapsIn` (`rounds.ts:199`).
- **Seam waviness:** `WAVE`. **Gaps/cloth:** `SIDE_GAP`, `CLOTH_PAD` (then the layout factors change).
- Keep in sync: `ROUNDS` ↔ `GAME_ROUNDS` ↔ `checkRounds` ↔ fruit names/pictures ↔ `ModuleMini`
  (uses round 0) ↔ the card icons.

## 10. Gotchas

- The same piece can be on the table, under the finger and gliding at once, so every drawing uses
  `useId` for its clip/mask ids. Do not replace those with fixed ids.
- The drop works in plate units: the ghost is the PLATE's size while carried (`up` factor), so the
  drop point is corrected by the grab offset × `up` before `snapsIn`.
- A wrong drop must stay silent and free (no `onMiss`): the game is for three-year-olds and the star
  card always shows three stars.
- `moduleOf` throws for an unknown id; series keys must match `MODULES`.
- The rounds header comment (`rounds.ts:13-15`) still says "The old two-module game plays the first
  four of each" — there is no two-module game any more.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/fruit-puzzles/constants/rounds.ts:257` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `PuzzleRound.tsx:81 PuzzleRoundOf`, `rounds.ts:33 MODULE_IDS`, `rounds.ts:35 MODULES`, `rounds.ts:72 Point`, `rounds.ts:103 PuzzleRound`, `rounds.ts:135 edgePoint`, `rounds.ts:207 SIDE_GAP`, `rounds.ts:209 CLOTH_PAD`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (6 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkRounds` (`src/playlab/shared/kits/fruit-puzzles/constants/rounds.ts:257`) has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test.
- `src/playlab/shared/kits/fruit-puzzles/constants/rounds.ts:15` — the comment about "the old
  two-module game" describes a game that no longer exists. Low. Delete the sentence.
- `src/playlab/shared/kits/fruit-puzzles/NEW-CLIPS.json` — lists five clips that are all recorded.
  Low. Empty it like the `cards/*.new-clips.json` files.

### Duplication

- `src/playlab/shared/kits/fruit-puzzles/components/PuzzleRound.tsx:81` — a second copy of the
  puzzles kit's `usePuzzleBoard` loop (measure on pick-up, `taken` ref, glide + burst + star pop,
  idle hand, ghost). Medium (two engines to keep in step). Teach `usePuzzleBoard` a distance judge
  and a glide-back, then use it here.
- `src/playlab/shared/kits/fruit-puzzles/components/PuzzleRound.tsx:131-134` — the intro clip is a
  hand-rolled `setTimeout` + `playSequence`; `useSayOnEnter` does this. Low.

### Oversized / mixed responsibilities

None worth splitting: `PuzzleRound.tsx` (338 lines) is one component doing input + render, within
the size guide once the duplication above is removed.

### Security

None found. Client-only; the store is the NG store with a validated `merge`.

### Other issues noticed

- `src/playlab/shared/kits/fruit-puzzles/components/PuzzleRound.tsx:331` — `MODULE_SEED` is declared
  below the component that reads it (works at runtime, reads oddly). Low. Move it to the top.
