# Tracing kit — developer notes

> Folder: `src/playlab/shared/kits/tracing/` · Root: `components/TracingCanvas.tsx` (`export function TracingCanvas`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

This is a kit, not a game: it has no root `XGame` component. Its centre is `TracingCanvas`, a
canvas that shows a pencil demo of a letter and then lets the child trace it stroke by stroke.
Around it sit the letter shapes (A–Z, a–z), the anchor-word list and the anchor-word pictures.

## 1. What the child does

On any screen that uses the canvas: the board starts empty and a pencil writes the whole letter,
stroke by stroke, lifting and travelling between strokes. The finished letter holds for a
moment and crossfades into a soft guide. The child then traces the active stroke from its
pulsing start dot, following the arrows. Only movement along the path from the point already
reached counts; touching a far part of the letter does nothing. When a stroke is done mid-drag
the child must lift before the next stroke starts. After the last stroke the trail turns into
stars that fly away and the screen's `onComplete` runs. A long scribble that covers almost
nothing fades away and the screen gets `onOffPath` (it plays a soft "oops" and a wiggle).

Built on this kit:

| Game / lesson                                                                                                                                                                    | What it uses                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `letter-tracing` (ABC) — lessons `letter-tracing-uppercase` (Big Letters), `-lowercase` (Small Letters), `-numbers` (Numbers 1–10), `-sequencing` (Letter Order, does not trace) | `TracingCanvas`, `LETTER_DATA`, `LOWERCASE_LETTER_DATA`, `AnchorArt`, `getLetterWord`, all types |
| `ocean-abc` (Ocean ABC) — Trace stage (`components/TraceStage.tsx`); lessons `ocean-abc-five` / `-unlimited` are Pop only and never reach it                                     | `TracingCanvas` with `theme`, `LETTER_DATA`, `LOWERCASE_LETTER_DATA`                             |
| `pirate-match`, `space-letters` (via `src/playlab/shared/art/spaceVocab.ts`)                                                                                                     | `ANCHOR_ART`, `getLetterWord` only (no tracing)                                                  |

## 2. How it is wired into the portal

| Where                          | What                                                                                                                                                   |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/constants/games.ts`       | none (kit)                                                                                                                                             |
| `src/constants/gameLessons.ts` | none                                                                                                                                                   |
| `src/constants/shelfTitles.ts` | none                                                                                                                                                   |
| `GamePlayer.tsx`               | none                                                                                                                                                   |
| `howToPlay.ts`                 | none                                                                                                                                                   |
| `GameSceneIcons.tsx`           | none                                                                                                                                                   |
| `playlab.css`                  | none of its own. The canvas classes `.trace-canvas`, `--tracing`, `--idle` live in `src/playlab/games/letter-tracing/styles/letter-tracing.css:90–100` |
| `public/…`                     | none read by the kit. Anchor photos (`public/games/letter-tracing/objects/*.jpg`) are read by the games, not the kit                                   |

## 3. File map

- `components/TracingCanvas.tsx` (756) — the canvas component: props, refs for all live
  state, demo state machine, coverage rules, rAF render loop, pointer handlers.
- `components/constants.ts` (65) — `TracingPhase`, sizes (`CANVAS_SIZE` 460, `PADDING` 30,
  `LETTER_SCALE` = 2), coverage tuning (`TOLERANCE_PX` 44, `FRONTIER_WINDOW_PX` 40,
  `STROKE_THRESHOLD` 0.95), plum colours, `TracingTheme`, `DEFAULT_TRACING_THEME`.
- `components/geometry.ts` (60) — `StrokeGeom` and `buildGeometry(letter)`: canvas-space and
  letter-space points, path length, `windowPts` (how many points ≈ 40 px, clamped to ≤ 8).
- `components/draw.ts` (244) — pure canvas helpers: `drawBase`, `strokePath2D`,
  `drawPolyline`, `drawArrows`, `drawStartDot`, `drawMiniStar`, `drawPencil`, `TRAIL_COLORS`.
- `components/AnchorArt.tsx` (359) — 26 pastel SVG pictures, `ANCHOR_ART` keyed by capital
  (line 329); several reuse `AnimalArt`.
- `constants/letterData.ts` (415) — `LETTER_DATA` (line 217): 26 capitals, strokes built
  with `buildPath` in a 200×200 space.
- `constants/lowercaseLetterData.ts` (466) — `LOWERCASE_LETTER_DATA` (line 280): 26 small
  letters.
- `constants/phonics.ts` (35) — `LETTER_WORDS` (A apple … X box, Y yo-yo, Z zebra) and
  `getLetterWord`.
- `types.ts` (50) — `Point`, `LetterStroke`, `LetterDefinition`, plus letter-tracing's own
  `Module`, `PracticeMode`, `GameScreen`, `StickerTheme`, `StickerDefinition`, `GameProgress`.

Outside the folder but required: `src/playlab/shared/art/letter-tracing/pathUtils.ts`
(`buildPath`, `distance`, `scalePoint`).

## 4. Architecture

### 4.1 Screen flow

No screens. The canvas runs its own phase machine (`TracingPhase` in `constants.ts`):

```
demo-draw → demo-travel → demo-draw … → demo-hold → demo-fade → trace
trace → (stroke done mid-drag) await-lift → (lift) trace on the next stroke
trace → (last stroke) done
```

With `withDemo={false}` it starts straight in `trace`. While `holdDemo` is true the pencil
waits at the start dot in `demo-draw` (the parent's voice intro is still playing).
`onFirstTurn` fires once, when `demo-hold` ends (line 421), and `onPhaseChange` reports every
change.

### 4.2 State

Almost everything is in refs so that drawing never re-renders React: `geomRef`,
`coveredRef` (a `Set` per stroke), `coveredAgeRef`, `completedStrokesRef`, `fillTRef`,
`activeIndexRef`, `phaseRef`, the demo refs (`demoStrokeIdxRef`, `demoIdxRef`, `demoTRef`,
`demoInkStrokesRef`, `demoHandRef`, `demoTravelRef`, `demoHoldTimerRef`, `demoFadeTRef`,
`demoSpeedRef`), input refs (`isDrawingRef`, `inkRef`, `inkFadeRef`, `gainedThisDragRef`,
`pointsThisDragRef`) and `flyStarsRef`. The only React state is `cursorStage`
(`"demo" | "trace"`, switches the canvas class). `resetAttempt(demo)` (line 200) clears all of
it; the letter effect (line 236) rebuilds geometry and calls it on a `setTimeout(0)`.

### 4.3 Data model

`LetterDefinition { letter, strokes: LetterStroke[], phonetic }`; each `LetterStroke` has
`id`, `points` (sampled in a 200×200 box), `pathData` (SVG path) and an optional `hint`.
Strokes are written with `buildPath(start, segments)` (`L` line / `Q` quadratic). The canvas
maps letter space to canvas space with `PADDING + p * LETTER_SCALE`. Coverage is checked in
letter space with tolerance `TOLERANCE_PX / LETTER_SCALE`.

Coverage rule (`markCovered`, line 600): covered points are always a contiguous prefix. The
finger must be within tolerance of the frontier point; then every point up to the furthest one
reached inside `frontier + windowPts` is added. A stroke is done at 95% of its points
(`checkStrokeDone`). Progress reported to `onProgress` is finished strokes plus the active
stroke's share, over the stroke count.

There is no self-check function for the letter data in this kit; nothing proves that every
stroke has points or that `LETTER_WORDS` covers A–Z. Any check must be done by hand today.

### 4.4 Component tree

`TracingCanvas` → `div.relative.inline-block.touch-none` → `<canvas className="trace-canvas …">`
with pointer down, move, up, cancel and leave handlers (up, cancel and leave all run `handlePointerUp`). Everything else is drawn on the canvas each frame.
`AnchorArt` components are plain SVGs, each on a 100×100 viewBox.

### 4.5 Shared code used

`distance` and `buildPath` from `src/playlab/shared/art/letter-tracing/pathUtils.ts`;
`AnimalArt` pictures (`Cat`, `Dog`, `Fish`, `Lion`, `Nest`, `Octopus`, `Rabbit`, `Zebra`,
`ANIMAL_ART.penguin`) from `@shared/components/illustrations/AnimalArt`. No audio: the kit is
silent and leaves every sound to the caller through its callbacks.

## 5. Round lifecycle

One canvas mount = one attempt at one letter.

1. Mount (or new `letter`): `buildGeometry`, then `resetAttempt(withDemo)`. With a demo,
   `primeDemoStroke(0)` sets the pencil speed (`length / 115`, clamped 1.1–4.5) and
   `onDemoStart` fires.
2. Demo: each stroke is drawn as its own polyline; between strokes the pencil eases to the
   next start (`demo-travel`); after the last stroke it holds ~55 frames, then crossfades
   (`demo-fade`) into the guide and fires `onFirstTurn`.
3. Trace: `pointerdown` only works in `trace`. `pointermove` calls `markCovered`; when the
   stroke reaches 95% it is completed at once (`completeActiveStroke`: fill animation, end
   sparkle, `onStrokeComplete(i, total)`) and the phase becomes `await-lift`.
4. `pointerup`: in `await-lift` → `advanceStroke`. Otherwise, if the stroke is done →
   complete + advance; if the drag had more than 24 points but gained fewer than 3 →
   `onOffPath`; either way the loose ink fades.
5. `advanceStroke` past the last stroke: stars spawn along the letter, phase `done`,
   `onComplete()`.

The kit has no replay of its own: a parent replays a letter by remounting the canvas with a
new `key` (see Gotchas).

## 6. Lessons (split games only)

Not applicable (kit). See the letter-tracing and ocean-abc docs for their lessons.

## 7. Audio

None. The kit plays no sound. Callers hook `onDemoStart`, `onFirstTurn`, `onStrokeComplete`,
`onOffPath` and `onComplete` to their own clips.

## 8. Styling and layout

The canvas has a fixed 460×460 drawing buffer (`CANVAS_SIZE`); the element is sized by the
caller's CSS and `getCanvasPoint` rescales pointer coordinates with the bounding rect, so any
square display size works. Default colours are the plum set in `constants.ts`; a caller can
pass `theme` (a `Partial<TracingTheme>`, merged over `DEFAULT_TRACING_THEME`) — Ocean ABC does
this with `OCEAN_TRACE_THEME`. Pass a module-level constant: the merged palette is memoised on
the `theme` object's identity and the render effect depends on it. The cursor classes
`.trace-canvas--tracing` / `--idle` are defined in letter-tracing's CSS, so another game gets
no cursor styling unless it adds its own (Ocean ABC styles `.oab-trace-board canvas`).

## 9. How to extend

- **Use the canvas in a new game:** import `TracingCanvas` and a `LetterDefinition` from
  `LETTER_DATA` / `LOWERCASE_LETTER_DATA` (or your own data). Give it a square box in CSS,
  `key` it by letter (and attempt, if you replay), and hook `onComplete`. Add sounds through
  the callbacks. Pass `theme` for your world's colours.
- **Add a tracing shape (a digit, a symbol):** build strokes with `buildPath` in the 200×200
  box, one `LetterStroke` per pen stroke in writing order, and give it a `letter` and a
  `phonetic`. Letter-tracing's `constants/numberData.ts` is the example (digits 1–10 live in
  the game, not the kit). Check by hand that each stroke starts where a child starts writing:
  the demo and the start dot both follow point order.
- **Add a game to this kit's users:** add a row to section 1 of this file.
- **Tune difficulty:** `TOLERANCE_PX` (how far off the line still counts),
  `FRONTIER_WINDOW_PX` (how far ahead one move can reach), `STROKE_THRESHOLD`. These apply to
  every user of the kit.
- There is no data check to run; check new shapes by tracing them in the game.

## 10. Gotchas

- Replay works only by remounting. `replayToken` is accepted but renamed to `_replayToken`
  and never read (line 72); letter-tracing replays by putting `replayToken` in the canvas
  `key` (`TracingScreen.tsx:356`).
- The init effect depends on `letter` only (lint rule switched off). Changing `withDemo` on a
  mounted canvas does nothing until the letter changes or the canvas remounts.
- `holdDemo` is read through a ref inside the render loop, so it can change without a remount.
- A stroke can only advance after a physical lift (`await-lift`). Tests or bots that never send
  `pointerup` stall on the second stroke.
- `getLetterWord("Y")` is `"yo-yo"`, which callers turn into `yo-yo.jpg`; the photo on disk is
  `yoyo.jpg` (see section 11).
- `types.ts` is imported by `pathUtils.ts` in `shared/art`, and `pathUtils.ts` is imported back
  by the kit: the two folders depend on each other.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `constants.ts:34 COLOR_COMPLETED`, `constants.ts:35 COLOR_ACTIVE_GUIDE`, `constants.ts:36 COLOR_ACTIVE_GLOW`, `constants.ts:37 COLOR_FUTURE`, `constants.ts:38 COLOR_CHILD_INK`, `draw.ts:44 XY`, `draw.ts:45 gx`, `draw.ts:46 gy`, `phonics.ts:4 LETTER_WORDS`, `types.ts:18 LetterStroke`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `components/TracingCanvas.tsx:72` — the `replayToken` prop is destructured as
  `_replayToken` and never used; its doc comment (line 49) says bumping it replays the demo,
  which is not true. Low. Remove the prop (callers already remount with `key`) or make it
  call `resetAttempt(true)`.
- `components/TracingCanvas.tsx:129` — `offPathCountRef` is written at lines 214, 665 and 725
  but never read. Low. Remove it.
- `types.ts:32` — `LetterDefinition.phonetic` ("A — like in Apple") is required on every
  letter but nothing reads it, and its words do not always match `LETTER_WORDS` (the source
  the games speak and show). Low. Make it optional and stop filling it, or drop it.

### Duplication

- `objectPhotoPath` exists twice with the same body:
  `src/playlab/games/letter-tracing/components/ui/AnchorWordCard.tsx:13` and
  `src/playlab/shared/art/spaceVocab.ts:27`. Low. Move one copy next to `getLetterWord` in
  `constants/phonics.ts` and import it in both places.

### Oversized / mixed responsibilities

- `components/TracingCanvas.tsx` (756 lines) — the render effect alone is ~290 lines
  (287–578) and mixes the demo state machine, guide drawing, ink, stars and the pencil. Low.
  Move the demo stepping into a pure `stepDemo(state, dt)` next to `geometry.ts`, leaving the
  effect to draw.
- `types.ts` — holds letter-tracing-only types (`Module`, `PracticeMode`, `GameScreen`,
  `StickerTheme`, `StickerDefinition`, `GameProgress`). Low. Move them to
  `src/playlab/games/letter-tracing/types.ts`.
- The kit depends on `src/playlab/shared/art/letter-tracing/pathUtils.ts` and on CSS in
  `src/playlab/games/letter-tracing/styles/letter-tracing.css:90–100`. Low. Move
  `pathUtils.ts` into the kit and give the kit its own small stylesheet for `.trace-canvas`.

### Security

None found. The kit draws only to a canvas and renders static SVG; no HTML injection, no
storage, no network.

### Other issues noticed

- `constants/phonics.ts` (Y → `"yo-yo"`) with `AnchorWordCard.tsx:13` and `spaceVocab.ts:27`
  — the photo path becomes `/games/letter-tracing/objects/yo-yo.jpg`, but the file is
  `public/games/letter-tracing/objects/yoyo.jpg`, so Y always falls back to the SVG in letter
  tracing, Pirate Match and Space Letters. Low. Rename the file to `yo-yo.jpg` (the comment in
  `AnchorWordCard.tsx` already says `yo-yo.jpg`).
- `src/playlab/shared/art/spaceVocab.ts:1–11` — the comment says the game "cross-imports FROM
  letter-tracing"; it now imports from this kit. Low. Update the comment.
