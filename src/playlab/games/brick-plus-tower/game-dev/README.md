# Plus Tower — developer notes

> Folder: `src/playlab/games/brick-plus-tower/` · Root: `BrickPlusTowerGame.tsx` (`export function BrickPlusTowerGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the bricks kit: read `../../../shared/kits/bricks/game-dev/README.md` first.

## 1. What the child does

A sum card says, for example, "2 + 1 = ?" with a row of pips under each number. The child
stacks 2×2 bricks on one spot: the tray offers only red until there are `a` bricks, then only
blue ("Now add the blue bricks."). Each brick says the running count and fills a pip. When the
tower reaches `a + b` the round is won at once (the tray empties), the tower is read as a
sentence ("two plus one makes three") and cheered. 8 sums (`PLUS_ROUNDS`), answers
2–5. There is no wrong answer to cross out: the tray only ever offers the right colour.

## 2. How it is wired into the portal

| Where                          | What                                                            |
| ------------------------------ | --------------------------------------------------------------- |
| `src/constants/games.ts`       | `brick-plus-tower`, "Plus Tower", `numbers` (line 395)          |
| `src/constants/gameLessons.ts` | not split                                                       |
| `src/constants/shelfTitles.ts` | "My First Sums"                                                 |
| `GamePlayer.tsx`               | `brick-plus-tower` → `BrickPlusTowerGame`                       |
| `howToPlay.ts`                 | two steps; in `GATED_GAMES`                                     |
| `GameSceneIcons.tsx`           | `BrickPlusTowerIcon` from `brick-lab/components/BrickIcons.tsx` |
| `playlab.css`                  | kit `bricks.css` only                                           |

## 3. File map

- `BrickPlusTowerGame.tsx` (183) — `HERO`, `BrickPlusTowerGame`, the `Plus` round component
  and `SumPart` (one number with its pips).

## 4. Architecture

### 4.1 Screen flow

`BrickShell` with one `play`: splash → play → done.

### 4.2 State

`Plus`: `ri`, `bricks`, `won`; `prevColor` ref for the colour-switch cue.

### 4.3 Data model

`PLUS_ROUNDS` (`{ a, b }`), `FIRST_COLOR = "red"`, `ADD_COLOR = "blue"`, `MATH_PLATE` 4×4,
`MATH_SPOT` in `src/playlab/shared/kits/bricks/constants/maths.ts`. Tray colour =
`n < a ? red : blue`. `checkMaths(has)` (maths.ts:34) checks sums stay ≤ 5 and `number-1..5`
exist — nothing calls it; run it by hand after editing the sums.

### 4.4 Component tree

`BrickPlusTowerGame` → `BrickShell` → `Plus` → `BrickBoard key={ri}` (`editable={false}`,
`levels={6}`, `snap` to `MATH_SPOT` at `y = n`, `ok` while `n < sum`, `marks` on an empty
plate, `handFrom={0}`, `topInset={100}`) with `.bk-sum-card` (`SumPart` ×2, signs, answer),
`RoundDots`, `RoundWin`.

### 4.5 Shared code used

Kit pieces, `useIntro`, `useAfterVoice().thenAfter`, `cheerFor`, `playStarPop`, framer-motion
for the answer pop.

## 5. Round lifecycle

`useIntro(["brick-plus-build" (round 1 only), number-a, "math-plus", number-b], ri)` locks the
board. Each `onPlaced` below the sum says `number-<n>`. An effect (`BrickPlusTowerGame.tsx:71–76`)
plays `brick-plus-now-blue` when the tray colour flips to blue. The last brick → `won`,
`playStarPop`, `thenAfter([number-a, math-plus, number-b, math-makes, number-sum,
cheerFor(ri + 1)], next, 140)` → next sum or `api.finish()`.

## 6. Lessons (split games only)

Not applicable.

## 7. Audio

`brick-plus-welcome`, `brick-plus-build`, `brick-plus-now-blue`, `brick-plus-all`,
`brick-tower-enough`, `math-plus`, `math-makes`, `number-1..5`, `cheerFor(...)`.

## 8. Styling and layout

`bricks.css` sum card section (line 1441): `.bk-sum-card`, `.bk-sum-part(--now)`,
`.bk-sum-num`, `.bk-sum-pips`, `.bk-sum-sign`, `.bk-sum-answer(--done)`.

## 9. How to extend

- Add a sum: append to `PLUS_ROUNDS` (both numbers ≥ 1, total ≤ 5 unless `checkMaths` and the
  `number-*` clips are extended). Run `checkMaths(has)` by hand.
- Change colours: `FIRST_COLOR` / `ADD_COLOR` (the pips read `.bk-c--<colour>`).

## 10. Gotchas

- `onRejected` (`BrickPlusTowerGame.tsx:132`) is unreachable: there is no `accept`, the tray
  empties the moment the sum is reached, and even a `snap` result with `ok: false` is a plain
  thud that never calls `onRejected`.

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

- `BrickPlusTowerGame.tsx:132` — `onRejected` (and with it `brick-tower-enough` in this game)
  never fires (see Gotchas). Low. Remove it.
- `checkMaths` (`src/playlab/shared/kits/bricks/constants/maths.ts:34`) has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test.

### Duplication

None found.

### Oversized / mixed responsibilities

None found.

### Security

None found.

### Other issues noticed

- `BrickPlusTowerGame.tsx:71–76` with `:92` — medium bug. When the `a`-th red brick lands,
  `onPlaced` plays `number-<a>`; the re-render flips the colour and the effect then calls
  `playClip("brick-plus-now-blue")`, and `playClip` stops the current voice. So the count for
  the last red brick is cut off every round. Fix: say the cue from `onPlaced` after the number
  (`playSequence([number-a, "brick-plus-now-blue"])`) and drop the effect, or use `sayAfter`.
