# Brick Lab — developer notes

> Folder: `src/playlab/games/brick-lab/` · Root: `BrickLabGame.tsx` (`export function BrickLabGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the bricks kit: read `../../../shared/kits/bricks/game-dev/README.md` first (BrickShell,
BrickBoard props, round pattern, CSS).

## 1. What the child does

Two ways to build, picked on the title screen:

- **Copy the Design** — a grid of 8 designs (`DESIGNS`): Red and Blue, Red Blue Red, Square,
  Tall Tower, Big and Small, Steps, Duck, House. The child picks one, sees it in a "Build this!"
  card beside the plate (8×6 for the six inline designs, the model's own plate for Duck and
  House), builds the same and taps "That's it!". Right → star pop, cheer,
  "You built it!", back to the picker with a star on that design. Not yet → a written hint
  (more / fewer / colours / shape) and the line "Look at the pattern again.", and the child
  keeps building. Finishing all 8 opens the star card with the last design.
- **Free Build** — a 14×10 plate, eight brick sizes (1×1 … 1×6) in the chosen colour, a
  ten-colour swatch bar, Undo, Clear, a brick counter and "I'm done!", which shows the child's
  own model (cropped to a fitting plate) on the star card. Nothing is wrong in this module.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                       |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `src/constants/games.ts`                                 | `brick-lab`, "Brick Lab", `cognitive` (line 332); whole card hidden because it is split    |
| `src/constants/gameLessons.ts`                           | line 216: `brick-lab-copy` (Copy the Design), `brick-lab-free` (Free Build)                |
| `src/constants/shelfTitles.ts`                           | "Build with Bricks"                                                                        |
| `src/features/super-admin/library/GamePlayer.tsx`        | `brick-lab` → `BrickLabGame`                                                               |
| `src/playlab/shared/constants/howToPlay.ts`              | `brick-lab` with `modules.copy` / `modules.free`; in `GATED_GAMES` and `LESSON_HOME_GAMES` |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `BrickLabIcon` (and the other seven brick icons) from `components/BrickIcons.tsx`          |
| `src/playlab/playlab.css`                                | none of its own; uses the kit's `bricks.css` (line 100)                                    |
| `public/…`                                               | audio only (`public/audio/bricks/`, colour clips)                                          |

## 3. File map

- `BrickLabGame.tsx` (158) — `MODULES` (`copy`, `free`), `BrickLabGame`, and the `FreeBuild`
  module (plate, sizes, swatches, `cropped()` for the star card).
- `components/CopyDesign.tsx` (213) — `CopyDesign` (picker ↔ build), `Picker`, `Build`,
  `copyInset`, `MESSAGE` hints.
- `constants/designs.ts` (170) — `Design`, `DESIGNS` (6 inline + duck and house from
  `STEP_MODELS`), `designTray`, `compareBuild`, `CopyResult`, `checkDesigns`.
- `components/BrickIcons.tsx` (169) — Library card icons for all eight brick games
  (`IconScene` plus `BrickLabIcon`, `BrickCountSortIcon`, … `BrickPlusTowerIcon`).

## 4. Architecture

### 4.1 Screen flow

`BrickShell` with `modules`: splash (two module cards) → play (`CopyDesign` or `FreeBuild`) →
done. Inside Copy the Design a local `chosen: number | null` switches between `Picker` and
`Build` (keyed by design index); the history step stays "play".

### 4.2 State

No store. `CopyDesign`: `chosen`, `done` (set of built design indexes, session only).
`Build`: `bricks`, `won`, `msg`. `FreeBuild`: `bricks`, `color`.

### 4.3 Data model

`Design` = `{ id, name, kind, plate, bricks }`. `designTray(d, index)` offers each distinct
size/colour the design uses, plus a spare 2×2 in an unused colour from design 4 on.
`compareBuild(target, built)` compares filled stud cells with colours, translated to 0,0 (so
where it stands on the plate does not matter; a rotated build does not match).
`checkDesigns()` (designs.ts:157) proves each design is buildable in order, matches itself and
has a tray — nothing calls it, so run it by hand after editing `DESIGNS`.

### 4.4 Component tree

`BrickLabGame` → `BrickShell` → `CopyDesign` → `Picker` (`ModelView` cards) | `Build` →
`BrickBoard` (`plateColor="#8FC9EA"`, `topInsetFor={copyInset}`, `locked={won}`) with
children `.bk-ref` (`ModelView`), `.bk-copy-msg`, `.bk-copy-actions`, `RoundWin`.
`FreeBuild` → `BrickBoard` (`levels={6}`, editable) with `.bk-swatches--bar` and `.bk-hud`.

### 4.5 Shared code used

Bricks kit (`BrickShell`, `BrickBoard`, `ModelView`, `RoundWin`, `COLORS`, hero models),
`useSayOnEnter`, `useAfterVoice().thenAfter`, `cheerFor`, `playStarPop`, `playClickSound`.

## 5. Round lifecycle

Copy: `Picker` says `brick-copy-pick`; `Build` says `brick-copy-same`. The board is fully
editable (move, turn, remove). "That's it!" → `check()`: not same → `setMsg(MESSAGE[hint])` +
`brick-pattern-look`; same → `won`, `playStarPop`, `thenAfter([cheerFor(index + 1),
"brick-steps-done"])` → `onBuilt` adds the index to `done`; all 8 done → `api.finish(bricks,
plate)`, else back to the picker. Free: `brick-lab-drag` on enter, each placed brick says its
colour; "I'm done!" → `api.finish(cropped(bricks))`.

## 6. Lessons (split games only)

`brick-lab-copy` and `brick-lab-free` open the matching module through `BrickShell` (one Play
button, Back returns to it). See the kit doc, section 6.

## 7. Audio

`brick-lab-welcome`, `brick-lab-done`, `brick-lab-drag`, `brick-copy-pick`, `brick-copy-same`,
`brick-pattern-look`, `brick-steps-done`, colour clips `friends-block-*`, `cheerFor(...)`.
All in the manifest; no `NEW-CLIPS.json`.

## 8. Styling and layout

Kit sheet `bricks.css`: `.bk-pick*` (picker grid), `.bk-ref*` (reference card), `.bk-copy-*`
(Copy the Design section from line 1569, breakpoints 760 px / 520 px height), `.bk-swatches`,
`.bk-hud`. `copyInset` keeps 66 px (short), 226 px (narrow, card above) or 96 px clear.
On a phone held sideways the picker shows all eight designs on one screen (four across, two
rows) and the hint ("Keep going! The picture has more bricks.") is one readable line at the
top left: see "The design picker on a sideways phone" in the kit doc.

## 9. How to extend

- Add a design: append to `DESIGNS` in `constants/designs.ts` (or `fromModel(id, kind)` for a
  `STEP_MODELS` entry); run `checkDesigns()` by hand; the picker grid and the "all done" count
  follow the array.
- Add a hint: extend `CopyResult["hint"]`, `compareBuild`, and `MESSAGE` in `CopyDesign.tsx`.
- Add a brick size or colour to Free Build: `SIZES` / `SWATCHES` in `BrickLabGame.tsx`.
- Keep `MODULES` ids = lesson keys in `gameLessons.ts` = `modules` keys in `howToPlay.ts`.

## 10. Gotchas

- Undo removes the LAST element of `bricks` (`slice(0, -1)`); the board appends every placed,
  moved or turned brick, so that is the most recently touched brick.
- `compareBuild` does not accept a build turned 90 degrees.
- The "Designs" button is disabled during the win cheer because `onBuilt` is already queued.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/brick-lab/constants/designs.ts:157` — `checkDesigns()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- None.

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `BrickLabGame.tsx:145` — class `bk-hud-done` has no rule in `bricks.css` (grep). Low.
  Remove it or add the intended style.
- `checkDesigns` (`constants/designs.ts:157`) has no caller in the repo, so the data is never
  actually checked; run it from a shared check script or a test.

### Duplication

- Undo / Clear buttons in `BrickLabGame.tsx:117–140` and `components/CopyDesign.tsx:180–200`.
  Low. One small `<BuildTools>` would do.

### Oversized / mixed responsibilities

- `components/BrickIcons.tsx` holds the Library icons for seven other games, so
  `GameSceneIcons.tsx` imports every brick icon from this game's folder. Low. Move it to
  `src/playlab/shared/kits/bricks/BrickIcons.tsx`.

### Security

None found. No storage, fetches or HTML injection in this folder.

### Other issues noticed

- `components/CopyDesign.tsx:133` — a wrong design says `brick-pattern-look` ("Look at the
  pattern again.") whatever the hint is, while the text says colours / shape / more / fewer.
  Low. Record one line per hint, or a neutral "Look at the picture again."
- `components/CopyDesign.tsx:66` — the heading retypes the `brick-copy-pick` clip text; use
  `clipText("brick-copy-pick")` (GAME_DEV rule). Low.
