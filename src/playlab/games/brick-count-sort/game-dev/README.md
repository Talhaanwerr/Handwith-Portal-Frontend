# Sort & Count — developer notes

> Folder: `src/playlab/games/brick-count-sort/` · Root: `BrickCountSortGame.tsx` (`export function BrickCountSortGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the bricks kit: read `../../../shared/kits/bricks/game-dev/README.md` first.

## 1. What the child does

Two modules on the title screen:

- **Colour Sort** — a conveyor belt brings one brick at a time; the child drags it into the
  crate of the same colour. 3 rounds (`FACTORY_ROUNDS`): 2 crates / 6 bricks, 3 / 8, 4 / 10.
  Each brick's colour is said as it rolls in. A wrong crate shakes, the brick stays, and the
  voice says "That one is red." Sorting the whole belt wins the round.
- **Number Tower** — "Build a tower of five." The child stacks 2×2 bricks on one spot (rainbow
  colours); each brick says its number. The round does not end by itself: the child taps
  "That's it!". Wrong count → the tower is counted aloud and "Let's count them again." Up to
  two bricks past the target (never past 10) can be stacked; beyond that a brick will not go on
  (a thud only — see section 11). "− 1" takes the top brick off. 6 towers: 3, 5, 4, 7, 6, 10.

## 2. How it is wired into the portal

| Where                          | What                                                                                     |
| ------------------------------ | ---------------------------------------------------------------------------------------- |
| `src/constants/games.ts`       | `brick-count-sort`, "Sort & Count", `numbers` (line 368); whole card hidden (split)      |
| `src/constants/gameLessons.ts` | line 179: `brick-count-sort-sort` (Colour Sort), `brick-count-sort-tower` (Number Tower) |
| `src/constants/shelfTitles.ts` | "My First Sums" (both lessons)                                                           |
| `GamePlayer.tsx`               | `brick-count-sort` → `BrickCountSortGame`                                                |
| `howToPlay.ts`                 | `modules.sort`, `modules.tower`; in `GATED_GAMES` and `LESSON_HOME_GAMES`                |
| `GameSceneIcons.tsx`           | `BrickCountSortIcon` from `brick-lab/components/BrickIcons.tsx`                          |
| `playlab.css`                  | kit `bricks.css` only                                                                    |
| `public/…`                     | audio only                                                                               |

## 3. File map

- `BrickCountSortGame.tsx` (45) — `MODULES` (`sort` → `ColorSort`, `tower` → `NumberTower`)
  and the `BrickShell` call.
- `components/ColorSort.tsx` (263) — the factory: belt, hopper, crates (`Crate`, memoised),
  drag with `useDragDrop`, idle hand. Does not use `BrickBoard`; bricks are `LooseBrick` art.
- `components/NumberTower.tsx` (183) — the tower on `BrickBoard`, number card, "− 1" and
  "That's it!" dock, `towerInset`.

## 4. Architecture

### 4.1 Screen flow

`BrickShell` with two modules: splash → play → done. No inner screens.

### 4.2 State

No store. `ColorSort`: `ri` (round), `bi` (belt index), `filled` (bricks per crate), `won`.
`NumberTower`: `round`, `bricks`, `won`, `tries` (re-animates the counter on a wrong check).

### 4.3 Data model

From `src/playlab/shared/kits/bricks/constants/models.ts`: `FACTORY_ROUNDS` (bins + belt built
by a fixed `belt()` shuffle), `TOWER_TARGETS = [3, 5, 4, 7, 6, 10]`, `TOWER_PLATE` 4×4,
`TOWER_SPOT`, `TOWER_RAINBOW`. `EXTRA = 2` and `MAX_COUNT = 10` live in `NumberTower.tsx`.
`checkFactory` (via `checkAll`, models.ts:268) checks every bin gets a brick — not called
anywhere; run it by hand after changing the rounds.

### 4.4 Component tree

`BrickCountSortGame` → `BrickShell` →

- `ColorSort` → `.bk-factory`: progress pips, `.bk-belt-wrap` (hopper, belt, the draggable
  brick button), `.bk-bins` of `Crate`, `TeachingHand`, `RoundDots`, `RoundWin`.
- `NumberTower` → `BrickBoard key={round}` (`snap` to `TOWER_SPOT` at `y = bricks.length`,
  `ok` while below the cap; `marks` on an empty plate; `handFrom={0}` while short) with
  `.bk-tower-card` (target, pips, live count), `.bk-tower-dock`, `RoundDots`, `RoundWin`.

### 4.5 Shared code used

Kit: `BrickShell`, `BrickBoard`, `LooseBrick`, `RoundWin`, `RoundDots`, `snapBuzz`, `COLORS`,
`shade`. Shared: `useDragDrop` (slop 28 px), `useIdleHand` + `TeachingHand`, `useIntro`,
`useAfterVoice().thenAfter`, `cheerFor`.

## 5. Round lifecycle

**Colour Sort.** On each `bi` an effect waits 700 ms (first brick) or 450 ms and plays
`brick-factory-drag` (first only) + the colour clip. `onDrop(item, bin)`: wrong bin → thud,
crate shake via `element.animate`, `friends-is-<colour>` (or `brick-factory-match` for colours
without one); right → snap sound, buzz, crate pulse, `filled` grows, `bi + 1`. Last brick →
`won`, `playStarPop`, `thenAfter([cheerFor(ri + 2), "instr-sort-done"])` → next round or
`api.finish()`.

**Number Tower.** `useIntro(["brick-tower-build", "number-N"], round, 500)` locks the board.
`onPlaced` says `number-<count>`; `onRejected` would say `brick-tower-enough` but never runs
(section 11); `takeOff` and `onRemoved` say the new count. `check()`: wrong → `tries + 1`, `playSequence([number-<count>,
"mouse-count-again"])`; right → `won`, `thenAfter([number-N, cheerFor(round + N)])` → next
tower or `api.finish()`.

## 6. Lessons (split games only)

`brick-count-sort-sort` / `-tower` open one module through `BrickShell` (see kit doc, section 6).

## 7. Audio

`brick-countsort-welcome`, `brick-factory-drag`, `brick-factory-match`, `friends-block-*`,
`friends-is-*`, `instr-sort-done`, `brick-tower-build`, `brick-tower-enough`, `number-1..10`,
`mouse-count-again` (borrowed from Find the Mouse), `count-done`, `cheerFor(...)`. All in the
manifest.

## 8. Styling and layout

`bricks.css`: Colour Sort factory section from line 740 (`.bk-factory`, `.bk-belt*`,
`.bk-hopper*`, `.bk-bins`, `.bk-crate*`, portrait block at 934); tower card and dock
(`.bk-tower-*`). `towerInset` keeps 70 px (short) or 110–118 px clear for the number card.

## 9. How to extend

- Add a sort round: append to `FACTORY_ROUNDS` (use `belt(bins, n, seed)`); colours without an
  `is` clip fall back to `brick-factory-match`. Run `checkAll()` by hand.
- Add a tower: append to `TOWER_TARGETS` (max 10, the highest `number-N` clip the tower counts
  to). `RoundDots` follows the array.
- Keep module ids `sort` / `tower` = lesson keys = `howToPlay.ts` module keys.

## 10. Gotchas

- Colour Sort is the only brick module not on `BrickBoard`; changes to the board do not reach
  it.
- `onRemoved` in `NumberTower` reads `bricks.length` from before the removal (comment at the
  callback).
- Number Tower's board is `editable` (the default), so the child can also lift the top brick
  off the plate; `onRemoved` covers that.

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

- `checkAll` (`src/playlab/shared/kits/bricks/constants/models.ts:268`, which covers the
  factory rounds) has no caller in the repo, so the data is never actually checked; run it from
  a shared check script or a test.

### Duplication

None found beyond the kit-level items.

### Oversized / mixed responsibilities

None; both modules are under 270 lines.

### Security

None found.

### Other issues noticed

- `components/NumberTower.tsx:61` (`snap`) with `:71–72` (`onRejected`) — medium bug. Past the cap `snap`
  returns `ok: false`, and `BrickBoard.commit` / `tapPlace` treat that as a plain thud without
  calling `onRejected`; there is no `accept`. So "That's enough bricks!" (`brick-tower-enough`)
  is never said and the child only hears a bump. Fix: return `ok: true` from `snap` and add
  `accept={(_b, all) => all.length < cap}`, which does call `onRejected`.
- `components/ColorSort.tsx:53–61` — the per-brick line is a raw `setTimeout` +
  `playSequence`, and the belt brick can be dragged while the colour is still being said, so a
  quick drop's feedback line (`playClip`) cuts the colour name off. Low. Use `useIntro` (as `NumberTower` does) and hold the
  brick until it ends.
