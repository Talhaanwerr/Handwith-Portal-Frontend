# Tangram Town — developer notes

> Folder: `src/playlab/games/tangram-town/` · Root: `TangramTownGame.tsx` (`export function TangramTownGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Tangram Town runs on the puzzles kit (`PuzzleShell`, `usePuzzleBoard`, `PuzzleStage`,
`createPuzzleStore`). Read the kit doc for the shared parts:
[`../../../shared/kits/puzzles/game-dev/README.md`](../../../shared/kits/puzzles/game-dev/README.md).
Unlike Jigsaw Fun, this game keeps its own data and stylesheet in its folder.

## 1. What the child does

A quiet art studio (a pinboard of tangram cards, a shelf with a cup of pencils and books, a desk).
The home shows five picture cards, each the finished tangram in the seven classic colours:
house, fish, cat, arrow, big square (`FIGURES` in `constants/tangram.ts`). The child picks one,
then "How much help?":

| Level  | Guide (`GUIDES`) | What the board shows                                                   |
| ------ | ---------------- | ---------------------------------------------------------------------- |
| Easy   | `colour`         | every outline tinted and edged in the colour of the piece that fits it |
| Medium | `lines`          | the dark silhouette with every piece's outline dashed in white         |
| Hard   | `none`           | the silhouette alone                                                   |

A round is one figure at one level: the seven tangram pieces (two big triangles, a medium one, two
small ones, a square, a parallelogram) wait in a box, each already turned the way its outline needs
(no rotating — the puzzle is which shape goes where). Dropped inside, or within `SNAP = 1.1` units of
the centre of, a free outline of its own shape and turn, the piece glides in; on a different free
outline it is a miss (thud, the box piece shakes); anywhere else it goes back. Two pieces of the
same shape and turn are interchangeable. Last piece: star stamp, confetti, the pieces rain, then the
star card: stars (0–1 misses → 3, 2–4 → 2, more → 1), "Play again", "Try <Medium|Hard>",
"Another picture", "Back to Games". 5 figures × 3 levels = 15 puzzles.

## 2. How it is wired into the portal

| Where                                                        | What                                                                                                                                   |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts:287`                                 | card `tangram-town`, title "Tangram Town", `category: "cognitive"`; replaced on the shelf by its lessons.                              |
| `src/constants/gameLessons.ts:46`                            | 5 lessons `tangram-town-<house                                                                                                         | fish   | cat                                                                                                          | arrow | square>` ("House" … "Big Square"); key = figure id. |
| `src/constants/shelfTitles.ts:154`                           | shelf "Tangram Builders" (`thinking`).                                                                                                 |
| `src/features/super-admin/library/GamePlayer.tsx:449`        | `"tangram-town"` → `TangramTownGame`.                                                                                                  |
| `src/playlab/shared/constants/howToPlay.ts:738`              | `default` steps plus `modules.easy                                                                                                     | medium | hard`(keyed by LEVEL, used by`TtLevels`' gate). In `GATED_GAMES` (`:977`) and `LESSON_HOME_GAMES` (`:1065`). |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:289` | `TangramTownIcon` (inline styles; the cat built from the real figure data).                                                            |
| `src/playlab/playlab.css:95`                                 | imports `games/tangram-town/styles/tangram-town.css` (and relies on `puzzles.css`, line 93, for the shared `jf-` celebration classes). |
| `public/audio/tangram/`                                      | 15 MP3s: every `tangram-*` clip in the manifest. No `public/games/tangram-town/`.                                                      |

## 3. File map

- `TangramTownGame.tsx` (85) — `CARDS`, `BUILT_WITH`, `finale()`, the `PuzzleShell` call.
- `store/tangramTownStore.ts` — `createPuzzleStore` name `tangram-town-progress`, `legacy: ["medium", "hard"]`.
- `constants/tangram.ts` (518) — piece kinds, `FIGURES` (5 × 7 slots), `GUIDES`, `PIECE_COLORS`,
  geometry (`boxOf`, `figureBox`, `slotCentre`, `inside`), `trayOrder`, `judgeDrop`, `placeFor`,
  `checkTangram`, `starsFor`.
- `components/TangramRound.tsx` (160) — one figure on `usePuzzleBoard` + `PuzzleStage`.
- `components/TtLevels.tsx` (77) — "How much help?" on the shared `ChoiceScreen`.
- `components/TangramArt.tsx` (162) — `guideShapes` (one source for board and plates), `FigureSvg`,
  `guideImage` (a guide as a CSS image), `TanPiece`.
- `components/Studio.tsx` (39) — the studio world (`roomy` adds pinboard and shelf).
- `components/TangramTownIcon.tsx` (49) — Library card picture.
- `styles/tangram-town.css` (706) — every `tt-` rule.

No `NEW-CLIPS.json`, `HOW-TO-PLAY.json` or `cards/` notes here.

## 4. Architecture

### 4.1 Screen flow

The kit's `home → level → play → complete` (history buckets `menu` / `level` / `play`). See the kit
doc, section 4.1.

### 4.2 State

`useTangramTownStore = createPuzzleStore<ModuleId>({ name: "tangram-town-progress", modules:
MODULE_IDS, starsFor, legacy: ["medium", "hard"] })` (`store/tangramTownStore.ts`). Fields, actions,
`partialize` (`best` only) and the validated `merge` are the kit's. `legacy` carries an old
per-figure best (from before levels, when a run built each figure with lines then without) to
Medium and Hard.

### 4.3 Data model

`constants/tangram.ts`:

- `Kind = "big" | "medium" | "small" | "square" | "para"`; `Slot = { kind, pts }` (integer grid,
  y down); `Figure = { id, name, accent, slots[7] }`.
- `FIGURES` (5): house, fish, cat, arrow, square (`name: "big square"`). Slot `i` is coloured
  `PIECE_COLORS[i]` (7 colours); `ALL_PLACED` = every slot holding its own piece.
- `formOf(slot)` = kind + normalised points: two slots with the same form take the same piece.
- `trayOrder(fig, level)` — seeded shuffle per figure and level, never figure order.
- `judgeDrop(fig, taken, piece, x, y)` — the nearest free slot of the piece's form whose centre is
  within `SNAP` or which contains the point; else `"miss"` if the point is inside any free slot;
  else `null`.
- `placeFor(fig, taken, piece)` — its own slot, or a free twin's (where the teaching hand goes).
- `starsFor(misses)` — ≤1 → 3, ≤4 → 2, else 1.

`checkTangram()` (`tangram.ts:421`) proves for every figure and level: box orders differ per figure;
guides differ per level; colours are distinct; one colour per slot; every drop point is on the board;
the box holds each piece once, not in figure order; the figure can be built the way the teaching hand
shows; any drop inside an outline of the piece's own form is taken and any other is a miss; twins
are followed by the hand; the set is exactly the seven classic pieces (edge lengths in `EDGES`); no
overlaps and total area 16 (sampled on a 0.05 grid). **Nothing in the repo calls it**: run it by hand
today after any change to `FIGURES` and expect `[]`.

### 4.4 Component tree

```
TangramTownGame → PuzzleShell { prefix: "tt", tone: "ocean", world: <Studio roomy />,
     title: "Tangram Town", subtitle: "Pick a picture to build", cards: CARDS,
     Levels: TtLevels, Round: TangramRound, finale, starsFor, voice: { welcome: "tangram-welcome" } }
  TtLevels { module, best, onPick, onBack, onExitPortal, gated }
    └─ .tt-pick (CSS vars --tt-guide-easy|medium|hard) > ChoiceScreen + LeavePill
  TangramRound { module, level, onMiss, onSolved, onHome, onExitPortal }
    └─ usePuzzleBoard(...) → PuzzleStage { prefix: "tt", tone: "ocean", world: <Studio />,
         board: <FigureSvg fig filled guide svgRef />, tray: .tt-tray of TrayPiece(TanPiece),
         children: board.layers }
```

Home card art: `<FigureSvg filled={ALL_PLACED} guide="none" />`. Star card: the same with `wave`
(pieces bob), hero `<Picture id="trophy" />`, cast = the seven `TanPiece`s, line
"You built the <name> with the colours|lines|no lines!".

### 4.5 Shared code used

The puzzles kit (shell, store, board hook, `PuzzleStage`/`TrayPiece`, `LeavePill`, cheers,
`svgUrl`, `levels.ts`); `ChoiceScreen`; `Picture` (trophy); `useSayOnEnter`, `useHowToPlay`;
`clipText`, `cheerFor` + `cheerSeed`; `cssVars`; `unit` (`@shared/utils/hash`).

## 5. Round lifecycle

1. `TtLevels`: the three plates show the real empty board for each guide (`guideImage` → CSS
   variable). Whole game: `gate(() => onPick(level), level)`, so the How to Play card shows the
   level's steps; lesson: `onPick(level)` directly. No voice on this screen.
2. `TangramRound` mounts (keyed by figure and level). `sayId` = `tangram-no-lines` on Hard, else
   `tangram-build-<figure>` (`big-square` for the square, `clipName`); `useSayOnEnter([sayId])`.
3. `usePuzzleBoard` with `judge = judgeDrop(fig, …)`, `homeOf = placeFor`, `centreOf = slotCentre`,
   `pieceBox` = slot box + `PIECE_PAD = 0.16`. Miss → `tangram-wrong` + `onMiss`. Idle →
   `tangram-idle` once per puzzle.
4. Last piece: `cheerFor(cheerSeed(index, level))`, then `tangram-made-<figure>`; the plate shows
   its text. After 3.3 s → star card (`useFinaleCheer`, no `finished` clip is passed).

## 6. Lessons

Split by figure (`tangram-town-<id>`; key `square` is "Big Square"). The kit shows only that
figure's card, gates How to Play with the figure id (no `modules.<figure>` entry exists, so the
`default` steps show), then opens `TtLevels` with `gated`. No "Another picture" on the star card.

## 7. Audio

Manifest `tangram-*`, files in `public/audio/tangram/`:
`tangram-welcome` (home), `tangram-build-<house|fish|cat|arrow|big-square>`, `tangram-no-lines`
(Hard), `tangram-wrong`, `tangram-idle`, `tangram-made-<…>` ×5. `tangram-done` ("You built it
twice!") is recorded but never played (left from the old two-build run). Cheers via `cheerFor`;
SFX from the kit; no music. Nothing unrecorded.

## 8. Styling and layout

`styles/tangram-town.css`, prefix `tt-` (unique). It styles the kit's prefixed classes
(`tt-root`, `tt-plate`, `tt-dots`, `tt-mat`, `tt-box`, `tt-tpiece`, `tt-home-col`, `tt-cards`,
`tt-card`, `tt-done-*`, `tt-frame*`) plus its own (`tt-world`, `tt-wall`, `tt-desk`, `tt-pinboard`,
`tt-shelf`, `tt-figure`, `tt-placed`, `tt-tan`, `tt-tray`, `tt-pick`). Accent from
`--tt-accent`. Layout in `cqh`/`cqw`: board (`.tt-mat`) left 3cqw → right 40cqw, box (`.tt-box`) from
62cqw; tray pieces sized by `--w`/`--h` (board units) × `--tu`. Portrait
(`@media (orientation: portrait)`, `tangram-town.css:621`): board on top (to 44cqh from the bottom),
box from 58cqh, pinboard and shelf hidden, level plates as wide rows. Animations: `tt-wave`
(finale bob), `tt-sweep` (shine on solve). `.jf-cast > .tt-tan` sizes the raining pieces.

## 9. How to extend

- **Add a figure:** add the id to `ModuleId` and a `Figure` to `FIGURES` with exactly the seven
  classic slots in grid units, one per `PIECE_COLORS` index (the area must be 16, no overlaps).
  Record `tangram-build-<id>` and `tangram-made-<id>` (update `clipName` if the clip name differs from
  the id), add a lesson to `gameLessons.ts` and the id to "Tangram Builders" in `shelfTitles.ts`.
  Run `checkTangram()` by hand — nothing runs it — and fix every line it returns.
- **Change a guide / level:** `GUIDES` (one per level, must differ), `guideShapes` in
  `TangramArt.tsx` (board and plates both read it), `GUIDE_WORD` in `TtLevels`, `BUILT_WITH` in the
  root, and `howToPlay.ts` `tangram-town.modules.<level>`.
- **Snap distance:** `SNAP` in `tangram.ts` (then re-run `checkTangram`).
- **Stars:** `starsFor` in `tangram.ts`.
- Keep in sync: `FIGURES` ↔ lesson keys ↔ shelf ↔ `tangram-build-*`/`tangram-made-*` clips ↔
  `checkTangram` ↔ the icon (uses the `cat` figure).

## 10. Gotchas

- Pieces never rotate: the tray piece is drawn from the slot's own points, so twins must share the
  same turn to be interchangeable (`formOf`).
- `checkTangram`'s overlap sampling uses different x and y offsets on purpose (equal offsets land
  exactly on 45° edges and read as false overlaps — comment at `tangram.ts:496`).
- `guideImage` passes SVG through `svgUrl`; it must stay self-contained markup.
- `FigureSvg` is memoised so a drag does not redraw the board; keep its props stable.
- The How to Play `modules` are keyed by level names (`easy|medium|hard`), not by figure ids; a
  lesson therefore shows the `default` steps.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/tangram-town/constants/tangram.ts:421` — `checkTangram()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `tangram.ts:22 Kind`, `tangram.ts:23 Pt`, `tangram.ts:304 Box`, `tangram.ts:389 inside`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkTangram` (`src/playlab/games/tangram-town/constants/tangram.ts:421`) has no caller in the repo,
  so the data is never actually checked; run it from a shared check script or a test.
- `tangram-done` (manifest, `public/audio/tangram/done.mp3`, "You built it twice!") is never played.
  Low. Remove the clip or pass it as `voice.finished`.

### Duplication

- `src/playlab/games/tangram-town/components/TtLevels.tsx` and
  `src/playlab/games/jigsaw-fun/components/JfLevels.tsx` are the same ChoiceScreen-with-painted-plates
  pattern. Low. A kit `PuzzleLevels` taking `preview`/`paint` would cover both.
- `starsFor` (`tangram.ts:514`) is a third star rule beside the kit's jigsaw one and NG's. Low.

### Oversized / mixed responsibilities

- `src/playlab/games/tangram-town/constants/tangram.ts` (518 lines) — data, geometry and a 90-line
  `checkTangram` in one file. Low. Move geometry (`boxOf`, `inside`, `formOf`) and the check to their
  own files.
- `src/playlab/games/tangram-town/styles/tangram-town.css` (706 lines) re-styles every kit class for
  the `tt-` prefix (much of it mirrors the `jf-` rules in `puzzles.css`). Low. Shared kit layout rules
  with per-game variables would shrink both.

### Security

None found. `svgUrl` encodes the game's own constants only; persisted stars are validated by the kit.

### Other issues noticed

- `src/playlab/games/tangram-town/components/TangramRound.tsx:97` — Hard always says
  `tangram-no-lines` ("Now build it with no lines!"), which assumes the child just built it with
  lines; a child who picks Hard first hears "Now …". Low. Record a neutral line for Hard.
