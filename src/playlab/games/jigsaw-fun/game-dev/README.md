# Jigsaw Fun — developer notes

> Folder: `src/playlab/games/jigsaw-fun/` · Root: `JigsawFunGame.tsx` (`export function JigsawFunGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

This game is a thin client of the puzzles kit. Read the kit doc first:
[`../../../shared/kits/puzzles/game-dev/README.md`](../../../shared/kits/puzzles/game-dev/README.md).
Its data (`constants/jigsaw.ts`) and its stylesheet (`styles/puzzles.css`) also live in the kit
folder, not here.

## 1. What the child does

The painted park (`TotWorld scene="park"` from the tot kit) behind every screen. The home shows six picture cards —
lion, whale, unicorn, train, cake, planet (`MODULES` in
`src/playlab/shared/kits/puzzles/constants/jigsaw.ts`) — each drawn as its finished Hard jigsaw with
cut lines and the best stars at any level. The child picks a picture, then "How many pieces?":

| Level  | Grid (`GRIDS`) | Pieces |
| ------ | -------------- | ------ |
| Easy   | 2 × 2          | 4      |
| Medium | 3 × 2          | 6      |
| Hard   | 3 × 3          | 9      |

A round is one picture at one level: real knobbed pieces sit in a box the picture's colour; the
child drags each onto the wooden board. Dropped anywhere in its own cell, a piece glides in with
confetti; dropped in another empty cell it goes back with a thud (a miss, the box piece shakes);
dropped anywhere else it just goes back. The last piece in: a star stamps on the corner and the
seams melt away, then the game ends (`GameEnd`): the park stays, the picture's animal rains down
with confetti, nothing is left to press, and the Library's report card comes up with the stars
(0–1 misses → 3, 2–5 → 2, more → 1). 6 pictures × 3 levels = 18 distinct puzzles.

## 2. How it is wired into the portal

| Where                                                        | What                                                                                                                    |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts:278`                                 | card `jigsaw-fun`, title "Jigsaw Fun", `category: "cognitive"`; replaced on the shelf by its lessons.                   |
| `src/constants/gameLessons.ts:38`                            | 6 lessons `jigsaw-fun-<lion                                                                                             | whale | unicorn | train | cake | planet>`, titled "Jigsaw Lion" … "Jigsaw Planet"; each key is a picture id. |
| `src/constants/shelfTitles.ts:148`                           | shelf "Jigsaw Corner" (`thinking`), with `fruit-easy` and `fruit-tricky`.                                               |
| `src/features/super-admin/library/GamePlayer.tsx:446`        | `"jigsaw-fun"` → `JigsawFunGame`.                                                                                       |
| `src/playlab/shared/constants/howToPlay.ts:365`              | two steps (array, no per-level text). In `GATED_GAMES` (`:933`) and `LESSON_HOME_GAMES` (`:1064`).                      |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:288` | `JigsawFunIcon` (inline styles).                                                                                        |
| `src/playlab/playlab.css:93`                                 | no CSS of its own; uses `shared/kits/puzzles/styles/puzzles.css` (`jf-`).                                               |
| `public/audio/jigsaw/`                                       | 21 MP3s (all `jigsaw-*` clips in the manifest). Pictures from `public/games/blend-read/icons/<id>.svg` (all six exist). |

## 3. File map

- `JigsawFunGame.tsx` (75) — `CARDS`, `castOf()` (what rains at the end), `VOICE`, and the `PuzzleShell` call.
- `store/jigsawFunStore.ts` — `createPuzzleStore` with name `jigsaw-fun-progress`.
- `components/JfLevels.tsx` (113) — the "How many pieces?" picker on the shared `ChoiceScreen`.
- `components/JigsawRound.tsx` (168) — one puzzle on `usePuzzleBoard` + `PuzzleStage`; `MADE` clips.
- `components/JigsawArt.tsx` (179) — `JigsawScene` (the flat picture), `JigsawPieceSvg` (one piece),
  `JigsawBoard` (outlines + placed pieces, seams fade when solved).
- `components/JigsawFunIcon.tsx` — the Library card picture.

Kit files it depends on: `constants/jigsaw.ts` (data), `styles/puzzles.css` (all styling),
`components/JfStage.tsx` (`Playroom`, `LeavePill`).

No `NEW-CLIPS.json`, `HOW-TO-PLAY.json` or `cards/` notes here.

## 4. Architecture

### 4.1 Screen flow

Exactly the kit's: `home → level → play → complete` (`PuzzleShell`, history buckets
`menu`/`level`/`play`). See the kit doc, section 4.1.

### 4.2 State

`useJigsawFunStore = createPuzzleStore<ModuleId>({ name: "jigsaw-fun-progress", modules: MODULE_IDS,
starsFor, legacy: ["easy", "medium", "hard"] })`. Fields, `partialize` (`best` only) and the
validated `merge` are the kit's. `legacy` is all three levels because the old game played every cut
(4 → 6 → 9) in one run, so an old `best: { lion: n }` carries to each level.

Local state of note: none beyond `usePuzzleBoard`'s.

### 4.3 Data model

From `src/playlab/shared/kits/puzzles/constants/jigsaw.ts`:

- `MODULES: Scene[]` (6): `{ id, name, picture, sky, far, ground, sun, stars?, accent }`.
- `CELL = 100` picture units per cell, `PIECE_PAD = 30` around each piece for knobs.
- `seedOf(module, cut) = index * 10 + cut` — a different cut per picture and level.
- `cutPaths(module, level)` — the knobbed outline of every piece (cached in `PATHS`).
- `cellCentre(level, i)` — where piece i glides to.
- `judgeDrop(level, taken, piece, x, y)` — own empty cell → that cell; another empty cell → `"miss"`;
  off board or filled → `null`.
- `trayOrder(seed, n)` — fixed shuffle, never identity.
- `starsFor(misses)` — ≤1 → 3, ≤5 → 2, else 1.
- `checkJigsaw()` (`jigsaw.ts:285`) — proves every picture at every level can be finished the way
  the teaching hand shows, and that every off-cell drop is a miss. Nothing calls it: run it by hand
  today after any data change and expect `[]`.

### 4.4 Component tree

```
JigsawFunGame → PuzzleShell { prefix: "jf", tone: "kitchen", world: <TotWorld scene="park" />,
                              cards: CARDS, Levels: JfLevels, Round: JigsawRound,
                              castOf, starsFor, voice: VOICE }
  JfLevels { module, best, onPick, onBack, onExitPortal, gated }
    └─ .jf-pick (CSS vars) > ChoiceScreen (3 plates) + LeavePill
  JigsawRound { module, level, onMiss, onSolved, onHome, onExitPortal }
    └─ usePuzzleBoard(...) → PuzzleStage { prefix: "jf", board: <JigsawBoard …/>,
         tray: JigsawPieceSvg in TrayPiece × n, children: board.layers }
```

Home card art: `<JigsawBoard module level="hard" placed={all} idPrefix="jf-h" />`. The end
(`GameEnd`) rains four of `<Picture id={scene.picture} />` (`castOf`); there is no star card.

### 4.5 Shared code used

The puzzles kit (shell, store, board hook, stage, cheers, `svgUrl`); `TotWorld`; `ChoiceScreen`;
`Picture` (`@shared/art/PictureArt`) for the cast and hero; `useSayOnEnter`, `useHowToPlay`;
`clipText`, `playClip`, `cheerFor` with `cheerSeed`; `cssVars`.

## 5. Round lifecycle

1. `JfLevels` mounts and says `jigsaw-how-many`; each plate is painted from CSS variables
   (`--jf-pic`, `--jf-cut-easy|medium|hard` = the real cut lines via `svgUrl`). Picking a level runs
   `gate(go)` (whole game) or `go()` (lesson, already gated): `playClip("jigsaw-level-<level>")`,
   then `play(level)`.
2. `JigsawRound` mounts keyed `${module}-${level}`; `useSayOnEnter(["jigsaw-pieces-<n>"])`
   ("…4 pieces" etc.). The plate shows the same text via `clipText`.
3. `usePuzzleBoard` runs the drag (kit section 5) with `judge = judgeDrop(level, …)`,
   `homeOf = piece` (every piece has exactly one place), `centreOf = cellCentre`, `pieceBox` fixed
   at `CELL + 2·PIECE_PAD`. Miss: `jigsaw-wrong` + `onMiss`. Idle: `jigsaw-idle` once.
4. Last piece: `cheerId = cheerFor(cheerSeed(index, level))`, then `madeId` if the picture has one
   (`MADE`: lion, whale, train); the board's plate shows `clipText(madeId)` or the typed
   `You made the <name>!`. After 3.3 s `finish` → the end.
5. The end (`GameEnd`): the cheer, then `voice.finished(level)`: `jigsaw-done-hard` at Hard,
   nothing below Hard. No card and no buttons: the Library's report card comes up.

## 6. Lessons

Split by picture (`jigsaw-fun-<id>`). `PuzzleShell` shows only that picture's card on home; tapping
it gates How to Play (`gate(go, lesson)`), then plays `jigsaw-start-<id>` and opens `JfLevels`
with `gated` set, so picking a level does not show the card again. No "Another picture" on the star
card. In `LESSON_HOME_GAMES`, so GamePlayer lets the game show the card itself.

## 7. Audio

All in the manifest under `jigsaw-*`, files in `public/audio/jigsaw/`:
`jigsaw-welcome` (home), `jigsaw-start-<picture>` ×6 (picture picked), `jigsaw-how-many`,
`jigsaw-level-<easy|medium|hard>`, `jigsaw-pieces-<4|6|9>`, `jigsaw-wrong`, `jigsaw-idle`,
`jigsaw-made-<lion|whale|train>`, `jigsaw-done-more`, `jigsaw-done-hard`.

Not recorded and not in the manifest: `jigsaw-made-unicorn`, `-cake`, `-planet`. `MADE`
(`JigsawRound.tsx:36`) leaves them out on purpose; those pictures show the typed line silently and
let the cheer speak.

Cheers: `cheerFor(cheerSeed(...))` on the board and at the end (different seed). SFX from the
kit. No music.

## 8. Styling and layout

All rules are in `src/playlab/shared/kits/puzzles/styles/puzzles.css`, prefix `jf-` (unique to this
game for its own screens; the celebration classes are shared, see the kit doc). The level plates
are `.jf-pick .pl-cs-*` overrides painted from the CSS variables set in `JfLevels`. Sizes are in
`cqh`/`cqw`; portrait at `@media (orientation: portrait)` (`puzzles.css:779`): board on top, box
below, picker 2 × 3. The Library icon is inline-styled. The level cards keep `zoom: 1` (never
the shared menu zoom) and a lesson's single picture card is big and centred: see the kit doc.

## 9. How to extend

- **Add a picture:** add an id to `ModuleId` and a `Scene` to `MODULES` (`jigsaw.ts`), make sure
  `public/games/blend-read/icons/<picture>.svg` exists (and a `Picture` for the cast), record
  `jigsaw-start-<id>` (and optionally `jigsaw-made-<id>`, then add it to `MADE`), add a lesson
  `["<id>", "Jigsaw <Name>"]` to `gameLessons.ts` and the id to "Jigsaw Corner" in `shelfTitles.ts`.
  Run `checkJigsaw()` by hand (it also checks no two pictures share a picture) — nothing runs it.
- **Change a cut / add a level:** `GRIDS` has one entry per `LEVELS` entry (checked by
  `checkJigsaw`). A fourth level means changing `Level`/`LEVELS` in the kit, which also affects Tangram
  Town, plus a `jigsaw-level-<id>` and `jigsaw-pieces-<n>` clip and `--jf-cut-<level>` styling.
- **Stars:** `starsFor` in `jigsaw.ts` (also re-exported by Sort Two Ways — changing it changes that
  game too).
- **Voice line:** manifest + `public/audio/jigsaw/` + `clipText(id)` for any plate text.
- Keep in sync: `MODULES` ↔ lesson keys ↔ shelf ↔ `jigsaw-start-*` clips ↔ `MADE` ↔
  `checkJigsaw`.

## 10. Gotchas

- `JigsawScene` uses flat colours only: gradient ids would be shared by every copy (one per placed
  piece) and tie them all to the first one the document finds.
- SVG ids are `${idPrefix}-${module}-${level}-${i}`; each use passes its own `idPrefix` (`jf-b` board,
  `jf-t` tray, `jf-ghost`, `jf-glide`, `jf-h` home). Reusing a prefix in two places on
  one screen makes clip paths collide.
- The picture inside a piece is `pictureSrc` (Twemoji SVG) while the cast/hero are `Picture`
  (Fluent 3D first), so the same animal can look different on the board and in the rain.
- Renaming a picture id drops its saved stars (the store merge keeps only known keys).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- None.

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkJigsaw` (`src/playlab/shared/kits/puzzles/constants/jigsaw.ts:285`) has no caller in the repo,
  so the data is never actually checked; run it from a shared check script or a test.

### Duplication

None found in this folder beyond what the kit doc lists (`JfLevels` and `TtLevels` are the same
pattern on purpose, with different plate art).

### Oversized / mixed responsibilities

- The game's data (`src/playlab/shared/kits/puzzles/constants/jigsaw.ts`) and styles
  (`src/playlab/shared/kits/puzzles/styles/puzzles.css`) live in the kit folder. Medium. Move them here
  (keep a re-export for `sort-two-ways`'s `starsFor`).

### Security

None found. Client-only; persisted stars are validated by the kit's `merge`.

### Other issues noticed

- `src/playlab/games/jigsaw-fun/components/JigsawRound.tsx:36-40` — unicorn, cake and planet have no
  "You made the …!" recording, so those three finish with a silent typed line. Low. Record
  `jigsaw-made-unicorn|cake|planet` and add them to `MADE`.
- `src/playlab/games/jigsaw-fun/components/JigsawRound.tsx:93` — the fallback
  `` `You made the ${scene.name}!` `` is typed text, not a manifest line. Low. Goes away with the
  recordings above.
- `src/playlab/shared/kits/puzzles/constants/jigsaw.ts:104` — the board uses the Twemoji picture
  while the cast uses Fluent 3D (see section 10). Low.
