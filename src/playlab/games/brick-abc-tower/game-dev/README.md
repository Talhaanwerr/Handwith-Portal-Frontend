# ABC Tower — developer notes

> Folder: `src/playlab/games/brick-abc-tower/` · Root: `BrickAbcTowerGame.tsx` (`export function BrickAbcTowerGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the bricks kit: read `../../../shared/kits/bricks/game-dev/README.md` first.

## 1. What the child does

The alphabet as towers of capital-letter bricks. Each tower is a run of letters; its first
brick is already on a small lilac plate and a card at the top shows the run with "?" on the
next cell. The voice says the first letter and "What letter comes next?". The child stacks the
next letter, choosing from three; each right brick says its name and "Great job!" with a light
chip rain. A wrong letter bumps back, is crossed out and "Try again" + the previous letter are
said once. A finished tower is read from the bottom up and cheered. Three modules:

| Module              | Runs                                       | Towers |
| ------------------- | ------------------------------------------ | ------ |
| `three` (3 Letters) | abc, def, ghi, jkl, mno, pqr, stu, vwx, yz | 9      |
| `five` (5 Letters)  | abcde, fghij, klmno, pqrst, uvwxyz         | 5      |
| `ten` (10 Letters)  | abcdefghij, klmnopqrst, uvwxyz             | 3      |

## 2. How it is wired into the portal

| Where                          | What                                                                             |
| ------------------------------ | -------------------------------------------------------------------------------- |
| `src/constants/games.ts`       | `brick-abc-tower`, "ABC Tower", `literacy` (line 386); whole card hidden (split) |
| `src/constants/gameLessons.ts` | line 105: `brick-abc-tower-three` / `-five` / `-ten` ("ABC Tower 3/5/10")        |
| `src/constants/shelfTitles.ts` | "Hungry for Letters"                                                             |
| `GamePlayer.tsx`               | `brick-abc-tower` → `BrickAbcTowerGame`                                          |
| `howToPlay.ts`                 | `modules.three/five/ten`; in `GATED_GAMES` and `LESSON_HOME_GAMES`               |
| `GameSceneIcons.tsx`           | `BrickAbcTowerIcon` from `brick-lab/components/BrickIcons.tsx`                   |
| `playlab.css`                  | kit `bricks.css` only                                                            |

## 3. File map

- `BrickAbcTowerGame.tsx` (240) — `heroOf(n)`, `MODULES` (three/five/ten),
  `BrickAbcTowerGame`, `startOf(runs, ri)`, and the `AbcTower` round component.

## 4. Architecture

### 4.1 Screen flow

`BrickShell` with three modules: splash (three cards) → play → done.

### 4.2 State

`AbcTower` (props `api`, `runs`): `ri`, `bricks` (starts with `startOf`), `won`, `sparkle`
(chip-rain key, cleared by a 2.6 s timer), `missed` (crossed-out letters keyed `${ri}-${n}`).

### 4.3 Data model

`ABC_RUN_SETS` (literacy.ts:65), `threeLetters`, `inkColor` in
`src/playlab/shared/kits/bricks/constants/literacy.ts`. Bricks carry the CAPITAL in `tag`;
the run strings are lowercase (clip ids). The next letter is `run[bricks.length]`; decoys come
from a pool two letters either side of the run, minus letters already placed.
`checkLiteracy(has)` (literacy.ts:73) checks every set covers a–z and every `letter-*` clip
exists — nothing calls it; run it by hand.

### 4.4 Component tree

`BrickAbcTowerGame` → `BrickShell` (modules) → `AbcTower` → `BrickBoard key={ri}`
(`editable={false}`, `levels={run.length + 1}`, `snap` to `AT` at `y = n`, `accept` by tag,
`trayOff`, `handFrom={answer}`, `plateColor="#C9B6F2"`, `initialYaw={-0.35}`,
`topInset={110}`) with `.bk-abc-card`, `ChipRain` (per right brick), `RoundDots`, `RoundWin`.

### 4.5 Shared code used

Kit pieces (`ChipRain`, `RoundWin`, `RoundDots`), `useIntro`, `useAfterVoice().thenAfter`,
`playSequence`, `cheerFor`, `playStarPop`.

## 5. Round lifecycle

`useIntro([letter-<first>, "brick-abc-next"], ri)` locks the board. Right brick below the top
→ `playSequence([letter-<l>, "cheer-great-job"])` + `ChipRain`. Last → `won`, `playStarPop`,
`thenAfter([letter per run letter…, cheerFor(ri + 2)], next, 120)` → `startOf(runs, ri + 1)` or
`api.finish(all, PLATE)`. Wrong → first time per letter,
`playSequence(["instr-try-again", letter-<previous>])`.

## 6. Lessons (split games only)

`brick-abc-tower-three/-five/-ten` open one module through `BrickShell`: one Play button,
Back returns to that title (kit doc, section 6). Module ids must equal the lesson keys and the
`howToPlay.ts` module keys.

## 7. Audio

`brick-abc-welcome`, `brick-abc-next`, `brick-abc-all`, `letter-a..z`, `cheer-great-job`,
`instr-try-again`, `cheerFor(...)`.

## 8. Styling and layout

`bricks.css` ABC Tower section (line 1216): `.bk-abc-card`, `.bk-abc-cell(--on|--now)`, and its
`max-height: 520px` block.

## 9. How to extend

- Add a module (e.g. 7 letters): add a key to `ABC_RUN_SETS` (runs must join to a–z), a
  `ShellModule` in `MODULES`, a lesson in `gameLessons.ts`, a `modules` entry in
  `howToPlay.ts` and the lesson id in `shelfTitles.ts`. Run `checkLiteracy(has)` by hand.
- Longer runs raise `levels`; check the tower still fits under the 110 px card on short screens.

## 10. Gotchas

- The decoy pool is built with `pool.replace(run.slice(0, n), "")`, which only removes the
  placed letters because they are contiguous in the pool.
- `sparkTimer` is cleared on unmount; it must stay a ref, not state.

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

- `checkLiteracy` (`src/playlab/shared/kits/bricks/constants/literacy.ts:73`) has no caller in
  the repo, so the data is never actually checked; run it from a shared check script or a test.

### Duplication

- `BrickAbcTowerGame.tsx:91, 185–198` — the crossed-out block, copied in three other brick
  games. Medium. Kit hook `useCrossedOut(stepKey)`.

### Oversized / mixed responsibilities

None found.

### Security

None found.

### Other issues noticed

- `BrickAbcTowerGame.tsx:227` vs `:127` — the card cell is coloured `inkColor(l, ri)` but the
  tray brick for the same letter gets `inkColor(l, ri * 7 + n)` through `threeLetters`, so after
  the first brick the colour on the card and the colour of the placed brick usually differ.
  Low. Colour the cell from the placed brick (or pass `ri` as the colour seed).
