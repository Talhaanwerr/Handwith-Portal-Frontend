# Build Steps — developer notes

> Folder: `src/playlab/games/brick-build-steps/` · Root: `BrickBuildStepsGame.tsx` (`export function BrickBuildStepsGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the bricks kit: read `../../../shared/kits/bricks/game-dev/README.md` first.

## 1. What the child does

A building booklet, one brick at a time. The finished model is always shown in a small card
with a pip per step; a see-through "shadow" brick on the plate shows exactly where the next
brick goes. The tray offers three bricks, each labelled ("Big red", "Small blue"): the right
one, the right size in another colour, and the right colour in another size. The voice says
the size and colour of the brick needed. Held near the shadow (within 2.2 studs) the brick
pulls itself in. A wrong brick or a wrong place bumps back and "Look for the shadow. It goes
there." + the brick's size and colour are said again. 6 models (`STEP_MODELS`): tower (3
steps), duck (5), car (5), house (6), tree (5), robot (6). Nothing is timed.

## 2. How it is wired into the portal

| Where                          | What                                                             |
| ------------------------------ | ---------------------------------------------------------------- |
| `src/constants/games.ts`       | `brick-build-steps`, "Build Steps", `cognitive` (line 341)       |
| `src/constants/gameLessons.ts` | not split                                                        |
| `src/constants/shelfTitles.ts` | "Build with Bricks"                                              |
| `GamePlayer.tsx`               | `brick-build-steps` → `BrickBuildStepsGame`                      |
| `howToPlay.ts`                 | two steps; in `GATED_GAMES`                                      |
| `GameSceneIcons.tsx`           | `BrickBuildStepsIcon` from `brick-lab/components/BrickIcons.tsx` |
| `playlab.css`                  | kit `bricks.css` only                                            |

## 3. File map

- `BrickBuildStepsGame.tsx` (225) — `BrickBuildStepsGame`, `SAME_SIZE_COLORS`, `SIZES`,
  `isTarget`, `stepChoices`, `isSmall`, `brickClips`, `brickName`, `PULL`, and the `Steps`
  round component.

## 4. Architecture

### 4.1 Screen flow

`BrickShell` with one `play`: splash → play → done.

### 4.2 State

`Steps`: `mi` (model), `step`, `bricks`, `won`.

### 4.3 Data model

`STEP_MODELS` in `src/playlab/shared/kits/bricks/constants/models.ts:69` (`{ id, name, plate,
steps: Brick[] }`, steps in build order). The target is `model.steps[step]`.
`stepChoices(target, mi * 7 + step)` builds the three choices and rotates them. "Small" and
"big" are relative to the tray (`isSmall`). `checkStepModel` (inside `checkAll`,
models.ts:268) proves each model is buildable in order — nothing calls it; run it by hand.

### 4.4 Component tree

`BrickBuildStepsGame` → `BrickShell` → `Steps` → `BrickBoard key={mi}` (`editable={false}`,
`levels={6}`, `snap` with the pull radius, `accept={isTarget}`, `hints=[target]`,
`trayLabel={brickName}`, `handFrom={answer}`, `plateColor="#8FC9EA"`) with `.bk-booklet`
(`ModelView` 150 px + step pips), `RoundDots`, `RoundWin`.

### 4.5 Shared code used

Kit pieces, `ModelView`, `useIntro`, `useAfterVoice().thenAfter`, `playSequence`,
`playStarPop`.

## 5. Round lifecycle

Per step: `useIntro(["brick-steps-look" (step 0 only), word-small|word-big, friends-block-<c>],
`${mi}-${step}`, 600 or 350)`. `snap(via "drag")`: within `PULL` of the target → target spot,
`ok`; otherwise the free spot with `ok: false`. Right brick → `onPlaced` → `step + 1`; last
step → `won`, `playStarPop`, `thenAfter(["brick-steps-done", "brick-model-<id>"])` → next model
or `api.finish(steps, plate)`. Wrong → `onRejected` → `brick-steps-shadow` + size + colour.

## 6. Lessons (split games only)

Not applicable.

## 7. Audio

`brick-steps-welcome`, `brick-steps-look`, `brick-steps-shadow`, `brick-steps-done`,
`brick-steps-all`, `brick-model-<id>` (tower, duck, car, house, tree, robot), `word-small`,
`word-big`, `friends-block-*`.

## 8. Styling and layout

`.bk-booklet`, `.bk-booklet-steps`, `.bk-tray-name`, `.bk-pip--now` in `bricks.css`; hint
bricks drawn with `BrickArt` tone `hint`.

## 9. How to extend

- Add a model: append to `STEP_MODELS` (each step must be placeable in order); add its
  `brick-model-<id>` clip. Run `checkAll()` by hand. Duck and house also feed Brick Lab's
  `DESIGNS`, so changing them changes that game too.
- Tune the pull: `PULL` (studs, centre to centre).

## 10. Gotchas

- `accept` and `trayLabel` are inline arrow functions, so the memoised board re-renders on
  every parent render.
- A dropped brick of the right kind but far from the shadow returns `ok: false`, which is a
  plain thud: `onRejected` (and its voice line) only runs for a wrong brick that reached the
  shadow.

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

None found.

### Oversized / mixed responsibilities

None found.

### Security

None found.

### Other issues noticed

- `BrickBuildStepsGame.tsx:184–190` — no `trayOff`, so a wrong brick is not crossed out and can
  be tried again and again (GAME_DEV: "a wrong choice stays crossed out"; the four other guided
  brick games do it). Low. Reuse the crossed-out pattern keyed `${mi}-${step}`.
