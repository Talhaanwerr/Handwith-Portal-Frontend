# Pattern Wall — developer notes

> Folder: `src/playlab/games/brick-pattern-wall/` · Root: `BrickPatternWallGame.tsx` (`export function BrickPatternWallGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the bricks kit: read `../../../shared/kits/bricks/game-dev/README.md` first.

## 1. What the child does

A row of 2×2 bricks on a long yellow plate repeats a colour pattern; a glowing spot marks the
next place. The voice names the colours already there, then asks what comes next. The child
drags (or taps) the next colour from the tray. A wrong colour bumps back, is crossed out in the
tray and "Look at the pattern again." is said once. Filling the row wins the level. 6 levels
(`PATTERNS`): AB, AB, AAB, ABB, ABC (6 long, 3–4 given) and green-teal-green-pink, an ABAC
unit (8 long, 4 given). The component comment calls the last one "ABCD"; the data is ABAC. The star
card shows the last wall.

## 2. How it is wired into the portal

| Where                          | What                                                              |
| ------------------------------ | ----------------------------------------------------------------- |
| `src/constants/games.ts`       | `brick-pattern-wall`, "Pattern Wall", `cognitive` (line 350)      |
| `src/constants/gameLessons.ts` | not split                                                         |
| `src/constants/shelfTitles.ts` | "Build with Bricks"                                               |
| `GamePlayer.tsx`               | `brick-pattern-wall` → `BrickPatternWallGame`                     |
| `howToPlay.ts`                 | two steps; in `GATED_GAMES`                                       |
| `GameSceneIcons.tsx`           | `BrickPatternWallIcon` from `brick-lab/components/BrickIcons.tsx` |
| `playlab.css`                  | kit `bricks.css` only                                             |

## 3. File map

- `BrickPatternWallGame.tsx` (172) — `BrickPatternWallGame` (BrickShell), `givenBricks(li)`,
  the `Wall` round component.

## 4. Architecture

### 4.1 Screen flow

`BrickShell` with one `play`: splash → play → done.

### 4.2 State

`Wall`: `li` (level), `bricks` (starts as `givenBricks(li)`), `won`, `missed` (crossed-out
colours keyed `${li}-${n}`).

### 4.3 Data model

`PATTERNS`, `PATTERN_W = 2`, `patternColor`, `patternPlate` (width = length × 2, depth 4),
`patternChoices` (the unit's colours + one spare, rotated by level) in
`src/playlab/shared/kits/bricks/constants/models.ts`. The answer is
`patternColor(level, bricks.length)`. `checkPattern` runs inside `checkAll()` (models.ts:268),
which nothing calls — run it by hand after editing `PATTERNS`.

### 4.4 Component tree

`BrickPatternWallGame` → `BrickShell` → `Wall` → `BrickBoard key={li}` (`editable={false}`,
`levels={3}`, `snap` always to the next x, `accept` by colour, `marks=[slot]`, `trayOff`,
`handFrom={answer}`, `plateColor="#F3C85A"`, `initialYaw={-0.32}`) with `RoundDots`,
`RoundWin`.

### 4.5 Shared code used

Kit pieces above, `useIntro`, `useAfterVoice().thenAfter`, `cheerFor`, `playStarPop`.

## 5. Round lifecycle

`useIntro([colour clip per given brick…, "brick-pattern-next"], li)` locks the board. Right
brick → `onPlaced` says its colour; the last one → `won`, `playStarPop`,
`thenAfter([cheerFor(li + 1), "brick-pattern-done"])` → `givenBricks(li + 1)` or
`api.finish(all, plate)`. Wrong → `accept` false → `onRejected` → `cross(colour)` → first time
only, `brick-pattern-look`.

## 6. Lessons (split games only)

Not applicable.

## 7. Audio

`brick-pattern-welcome`, `brick-pattern-next`, `brick-pattern-look`, `brick-pattern-done`,
`brick-pattern-all`, `friends-block-*`, `cheerFor(...)`.

## 8. Styling and layout

No game-specific CSS beyond the kit's board, tray and round dots.

## 9. How to extend

- Add a level: append to `PATTERNS` (`given` must show at least one whole unit and leave
  something to build). Run `checkAll()` by hand. The intro names each given brick with
  `COLORS[c].clip` (`friends-block-*`); all ten colours have one.

## 10. Gotchas

- `snap` ignores the brick's own landing and always targets the next slot; a drag off the plate
  returns `null` (no drop).
- The crossed-out list resets on every new brick (`key` includes `n`).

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

- `checkAll` (`src/playlab/shared/kits/bricks/constants/models.ts:268`) has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test.

### Duplication

- `BrickPatternWallGame.tsx:56, 131–145` — the crossed-out block (`NONE`, `missed`,
  `trayOff`, `cross`) is the same in first-sound, spell-words and abc-tower. Medium. Move to a
  kit hook `useCrossedOut(stepKey)`.

### Oversized / mixed responsibilities

None found.

### Security

None found.

### Other issues noticed

- `BrickPatternWallGame.tsx:29` — the comment promises an ABCD level; the last `PATTERNS`
  entry is ABAC (green, teal, green, pink). Low. Fix the comment, or change the data if four
  different colours were intended.
