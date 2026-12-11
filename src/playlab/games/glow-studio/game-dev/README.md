# Glow Studio — developer notes

> Folder: `src/playlab/games/glow-studio/` · Root: `GlowStudioGame.tsx` (`export function GlowStudioGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Glow Studio is built on the painting kit, but it uses only a few of its pieces: `NightWorld`, the
`shapes.ts` helpers, `svgPointIn`, `lineText` and `IconFrame`. See
`../../../shared/kits/paint-studio/game-dev/README.md`. The shell and store come from the `ng`
kit (`../../../shared/kits/ng/game-dev/README.md`). It does not use the paint pots or the animal
pictures. It draws neon light on a `<canvas>`.

## 1. What the child does

The child paints with neon light on a dark board, under Rocket Countdown's night sky. Every line
glows and nothing can go wrong. There are no misses, so a run always ends with 3 stars. There
are three lessons (modules), each with 4 rounds (`ROUND_TOTAL = 4`):

| Lesson id            | Module   | Title           | What the child does                                                                                                                                                                                                                                                                      | Rounds (`constants/game.ts`)                                                                           |
| -------------------- | -------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `glow-studio-trace`  | `trace`  | Trace & Glow    | Follow a dotted shape with a finger. Each dot lights (with a chime) when the finger passes within `TRACE_REACH` (24 board units). At 90 % of the 40 dots (`TRACE_DONE`), the shape fills with light and is named.                                                                        | `TRACE_SHAPES`: star, heart, moon, fish                                                                |
| `glow-studio-mirror` | `mirror` | Mirror Magic    | Draw anywhere. The line's colour runs through the rainbow, and every stroke is copied round the centre. An Undo button removes the last line. After `MIRROR_INK` (700 units of line) a pulsing tick appears; tapping it spins the picture (or flaps it, for the butterfly) and names it. | `MIRRORS`: butterfly (1 fold, mirrored), flower (6 folds), snowflake (6, mirrored), star (8, mirrored) |
| `glow-studio-stamp`  | `stamp`  | Stamp the Night | The child hears "Stamp three stars in the sky!", picks a stamp from the tray (the asked one is marked) and taps the sky. Each asked stamp is counted aloud ("one", "two" …) and fills a pip. Other stamps can be placed for fun.                                                         | `STAMP_ROUNDS`: 3 stars, 4 moons, 5 fireflies, 6 planets                                               |

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                        |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `glow-studio` (line 1190), "Glow Studio", `category: "cognitive"`; hidden automatically because it is split (`games.ts:1209`)               |
| `src/constants/gameLessons.ts`                           | lines 264–268: `glow-studio-trace` → `trace`, `glow-studio-mirror` → `mirror`, `glow-studio-stamp` → `stamp`                                |
| `src/constants/shelfTitles.ts`                           | "Glow Studio" (category `creativity`), lines 202–206                                                                                        |
| `src/features/super-admin/library/GamePlayer.tsx`        | line 396: `glow-studio` → `GlowStudioGame`                                                                                                  |
| `src/playlab/shared/constants/howToPlay.ts`              | lines 217–227: `default` plus `trace`, `mirror`, `stamp` steps; in `GATED_GAMES` (915) and `LESSON_HOME_GAMES` (1045)                       |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | import line 121; map 274–276 → `GlowTraceIcon`, `GlowMirrorIcon`, `GlowStampIcon` (`components/GsMini.tsx`)                                 |
| `src/playlab/playlab.css`                                | line 61: `@import "./games/glow-studio/styles/glow-studio.css";` (it also relies on `paint-studio.css`, line 59, for `ps-game` / `ps-mini`) |
| `public/audio/glow-studio/`                              | `gs-*` lines (all recorded)                                                                                                                 |
| `public/audio/` other                                    | `name-star`, `name-heart`, `name-moon`, `name-fish`, `name-butterfly`, `name-flower` (`names/`), `number-1` … `number-6`                    |

## 3. File map

- `GlowStudioGame.tsx` (55 lines): `useGlowStudioStore`, the `ROUNDS` map (`trace` →
  `TraceRound`, `mirror` → `MirrorRound`, `stamp` → `StampRound`) and `GlowStudioGame`.
- `constants/game.ts` (160 lines):
  - Game setup: `GsModule`, `TITLE`, `STORE_KEY` (`glow-studio-progress`), `ROUND_TOTAL`,
    `MODULES`, and `BOX` (300, the board's units).
  - Trace & Glow data: `TraceShape`, `TRACE_SHAPES`, `TRACE_DOTS`, `TRACE_REACH`, `TRACE_DONE`.
  - Mirror Magic data: `MirrorSpec`, `MIRRORS`, `MIRROR_INK`.
  - Stamp the Night data: `StampKind`, `STAMP_KINDS`, `StampSpec`, `STAMP_ROUNDS`, `STAMP_MAX`
    (30), `STAMP_ART`.
  - Voice: `PROMPT`, `TAP_DONE`, `VOICE`.
- `components/neon.ts` (106 lines): `Pt`, `Stroke` (unused), `boardPoint`, `neonLine`,
  `useNeonCanvas`, `wipe`.
- `components/TraceRound.tsx` (273 lines):
  - Timing constants `NAME_MS`, `DONE_MIN_MS`, `DONE_LATEST_MS`.
  - `LitShape` draws the shape filled, for the cheer.
  - `TraceRound` (60–273).
- `components/MirrorRound.tsx` (360 lines, the biggest file):
  - Constants: `NAME_MS`, `DONE_MIN_MS`, `DONE_LATEST_MS`, `HUE_PER_UNIT`, and `hsl`.
  - Helpers: `drawMirrored` (44) and `finale` (69).
  - `MirrorRound` (90–360).
- `components/StampRound.tsx` (237 lines): `StampArt` (34, exported and also used by the Library
  icons), `StampRound` (86–237).
- `components/GsMini.tsx` (121 lines): `TraceMini`, `MirrorMini`, `StampMini`, `GsMini`,
  `GsIcon`, and the three icon exports.
- `styles/glow-studio.css` (295 lines): prefix `gs-`.
- `NEW-CLIPS.json`: 13 `gs-*` lines, all recorded.

## 4. Architecture

### 4.1 Screen flow

`NgShell` runs `guided` with three modules, inside `<div class="apa-game ps-game gs-game">`, with
`NightWorld` as its world:

```
home --Play (How to Play gate)--> play: 4 rounds of the module --> complete (3 stars)
```

- In a lesson, `useGameLesson()` reduces the game to that lesson's module (see section 6).
- `useGameSession` buckets: `menu` / `play`. `onHistoryPop` = `handlePop`, `onEnter` = `toHome`.

### 4.2 State

- **Store.** `createModuleStore("glow-studio-progress", ["trace", "mirror", "stamp"], 4)`.
  - Fields: `screen`, `module`, `round`, `misses`, `best`.
  - Actions: `setScreen`, `toHome`, `start`, `advance`, `miss`, `restart`, `record`.
  - `partialize` keeps only `best`. `merge` validates it through `numberMap`. No version.
- **`TraceRound` local state.**
  - `dots`: 40 points along the path, measured in `useLayoutEffect` with `getPointAtLength`.
  - `lit` (state, plus `litRef` for synchronous reads).
  - `strokes` (ref): every line drawn, kept so a resize can redraw them.
  - `last` (ref).
  - `line`, `shining`.
  - `done` (derived): `lit.size >= ceil(40 * 0.9)`, which is 36.
- **`MirrorRound` local state.**
  - `lines` (ref): each line's `{ pts, hues }`.
  - `last` (ref), `hue` (ref, starts at `round * 80`).
  - `inkRef`: total line length, kept in a ref so a finger move causes no render.
  - `ready`: the tick is shown.
  - `count`: the number of lines, which drives Undo.
  - `line`.
  - `over`: the tick was tapped.
  - `snap`: the board as a PNG data URL, for the cheer.
- **`StampRound` local state.**
  - `kind`: the selected stamp, which starts as the asked kind.
  - `placed`: `{ id, kind, x, y }` with `x` and `y` as fractions.
  - `nextId` (ref), `line`.
  - `counted` (derived): placed stamps of the asked kind.
  - `done` (derived): `counted >= spec.count`.
- **No round state survives a remount.** The canvas content lives only in refs.

### 4.3 Data model

- **The board.** Everything on the board is in `BOX` units (300 × 300).
  - `boardPoint(el, x, y)` maps a pointer to board units, separately on each axis.
  - The canvas has `setTransform(w / BOX, 0, 0, h / BOX)`, and its buffer is sized at up to 2×
    DPR.
- **`TraceShape`.** `{ id, name, clip, d, glow }`. The paths are built with the paint-studio
  shape helpers: `star`, `path` and `circle`.
- **`MirrorSpec`.** `{ id, name, clip, folds, mirror }`.
  - `drawMirrored` draws each segment `folds` times round the centre.
  - When `mirror` is set, each copy is also flipped left-to-right.
- **`StampSpec`.** `{ kind, count, clip }`.
  - `STAMP_ART` gives each kind its path, fill and glow.
  - Moon art comes from `circle`/`path`. The moon line is not shown above because it is
    multi-line in the source.
- **No self-check exists.** Nothing checks that each list has `ROUND_TOTAL` entries, that
  every clip is in the manifest, or that the stamp counts stay within `number-1` … `number-10`.
  A list shorter than 4 would crash on `TRACE_SHAPES[round]` and the other lookups.

### 4.4 Component tree

```
GlowStudioGame
  <div class="apa-game ps-game gs-game">
    NgShell(title "Glow Studio", guided, roundCount 4, voice, store, modules, rounds, Mini = GsMini, world <NightWorld/>)
      TraceRound
        NgStage playClass "ps-play gs-play gs-play--trace" world <NightWorld/>
          .gs-wrap > motion.div.gs-board (pointer down/move/up/cancel, role="img")
              canvas.gs-canvas (useNeonCanvas)
              svg.gs-guide > path (guide, invisible) + circle.gs-dot(.is-lit) × 40 + circle.gs-next | motion.path (shining)
      MirrorRound
        NgStage playClass "ps-play gs-play gs-play--mirror"
          .gs-wrap > motion.div.gs-board (animate = finale when over)
              svg.gs-guide > line.gs-fold × … + circle.gs-centre
              canvas.gs-canvas
            .gs-tools > button.gs-tool.gs-undo + button.gs-tool.gs-tick (once ready)
      StampRound
        NgStage playClass "ps-play gs-play gs-play--stamp"
          .gs-wrap.gs-wrap--stamp > div.gs-sky(.is-done) (onClick = stamp, role="button")
              span.gs-placed.gs-placed--<kind> × n > StampArt
            .gs-count > span.gs-count-pip(.is-on) × count
            .gs-tray[role=radiogroup] > button.gs-tray-btn(.is-on, .is-asked)[data-stamp] > StampArt
Library: Glow{Trace,Mirror,Stamp}Icon → GsIcon → IconFrame > TraceMini | MirrorMini | StampMini
```

### 4.5 Shared code used

- **paint-studio kit:** `NightWorld`, which is Rocket Countdown's `SpaceWorld`; the `circle`,
  `path` and `star` shape helpers; `svgPointIn`, `lineText` and `IconFrame`.
- **ng kit:** `NgShell`, `NgStage`, `createModuleStore`, `useRoundCelebration` (for `solved`,
  `isSolved`, `finish`, `say` and `overlay`) and `centreIn`.
- **Shared hooks and components:** `shared/hooks/useIdleHand` and
  `shared/components/game/TeachingHand`.
- **Audio:**
  - `shared/audio/voice`: `playClip`, `playSequence`, `sayAfter`, `clipText`.
  - `shared/audio/sfx`: `playChime`, `playFanfare`, `playClickSound`, `playPlaceSound`.

## 5. Round lifecycle

**Trace & Glow (`TraceRound`, `components/TraceRound.tsx:60–273`)**

1. **Open.** `useLayoutEffect` measures the 40 dots along the invisible guide path. The intro
   plays at 450 ms: `playSequence([shape.clip, "gs-tap-trace"])`, for example "Star! Trace the
   dots with your finger!".
2. **Hand.** `useIdleHand(nextDot >= 0 && !solved && !done, lit.size)` arms it. The hand drags
   from the first dark dot to the dot five places on (`svgPointIn`). A `.gs-next` ring pulses on
   that first dark dot.
3. **Down / move.**
   - `down` captures the pointer and starts a stroke.
   - `move` ignores moves under 1.5 units. Otherwise it adds the point, draws `neonLine`
     straight onto the canvas and calls `reach(p)`.
   - `reach(p)` lights every dot within 24 units. When any dot lights, it updates `lit` and
     plays `playChime()`.
4. **Done** (effect at lines 114–145).
   - At `NAME_MS` (500 ms): `shining` turns on, the shape fills with light and the board scales
     to 1.05, and `sayAfter(shape.clip)` is called.
   - `go()` runs when the name has been said and `DONE_MIN_MS` (1500 ms) has passed, or at
     `DONE_LATEST_MS` (3600 ms) at the latest.
   - `go()` = `playFanfare()` then `finish(board)`.

**Mirror Magic (`MirrorRound`, `components/MirrorRound.tsx:90–360`)**

1. **Open.** The intro plays at 450 ms: `playSequence(["gs-tap-mirror"])`. The guide shows the
   fold lines from the centre.
2. **Hand.** It strokes across the board until the first line. Once the tick is up, it taps the
   tick.
3. **Drawing.**
   - `down` starts a line, which updates `count`.
   - `move` adds points and advances `hue` by `d * 0.7`. It draws `drawMirrored` (every fold
     copy, and the flip when `mirror` is set) and adds `d` to `inkRef`.
   - When `inkRef >= 700`, `ready` is set once. That shows the tick, plays `playChime()` and
     says `TAP_DONE`.
4. **Undo.**
   - It pops the last line, subtracts its length from `inkRef`, then wipes and redraws all
     lines.
   - If the ink drops under 700, the tick hides again and the prompt comes back.
5. **Tick.**
   - `doneTap` saves `snap = canvas.toDataURL()` (used for the cheer rain), sets `over` and
     plays `playClickSound()`.
   - The board animates `finale(spec)`: a scaleX flap for the butterfly, a 360° spin for the
     others.
6. **Done** (effect at lines 210–240): the same "name, then finish" machine. Timings:
   `NAME_MS` 300, `DONE_MIN_MS` 1800, `DONE_LATEST_MS` 3800.

**Stamp the Night (`StampRound`, `components/StampRound.tsx:86–237`)**

1. **Open.** `kind` starts as the asked kind. The intro plays at 450 ms: `playSequence([spec.clip])`.
2. **Hand.** It goes from the asked stamp in the tray (`[data-stamp=kind]`) to an empty spot
   in the sky.
3. **Pick.** `pick(k)` sets `kind` and plays `playClickSound()`.
4. **Stamp.** `stamp(e)` is the sky's `onClick`.
   - It clamps x to 0.06–0.94 and y to 0.08–0.92, adds the stamp and plays `playPlaceSound()`.
   - For the asked kind it also says `number-<n>` and lights a pip.
   - Once `STAMP_MAX` (30) stamps are placed, only the asked kind is still accepted, so the
     round can always be won.
5. **Done.** When `counted >= count`, a 900 ms timer runs, then `playFanfare()` and
   `finish(sky)`. Placed stamps then twinkle (`.gs-sky.is-done`). This lesson does not say the
   name again.

**End.** After round 4, `NgComplete` shows 3 stars (no round calls `onMiss`), plays `gs-done`
and records `best[module]`.

## 6. Lessons (split games only)

- **Lesson ids.** `gameLessons.ts:264–268` maps `glow-studio-trace`, `-mirror` and `-stamp` to
  the module keys.
- **Opening a lesson.**
  - `GamePlayer` wraps the game in `GameLessonProvider lesson={key}`.
  - `glow-studio` is in `LESSON_HOME_GAMES`, so the lesson opens on the game's home screen.
  - Its Play button shows the How to Play card with `howToPlayFor("glow-studio", key)`.
- **Inside a lesson.** `NgShell` keeps only that module, titles it, and shows one Play card
  (`NgShell.tsx:88–92`).
- **Store.** All three lessons share one store (`glow-studio-progress`). `handlePop` resumes a
  run only for the lesson's own module.

## 7. Audio

| Clip                                                       | Text                                                                      |
| ---------------------------------------------------------- | ------------------------------------------------------------------------- |
| `gs-welcome`                                               | Welcome to Glow Studio!                                                   |
| `gs-done`                                                  | Your glowing pictures are amazing!                                        |
| `gs-mode-trace`                                            | Trace and glow! Follow the dots with your finger.                         |
| `gs-mode-mirror`                                           | Mirror magic! Draw, and watch the magic.                                  |
| `gs-mode-stamp`                                            | Stamp the night! Fill the sky with glowing stamps.                        |
| `gs-tap-trace`                                             | Trace the dots with your finger!                                          |
| `gs-tap-mirror`                                            | Draw anywhere, and watch it mirror!                                       |
| `gs-tap-done`                                              | Tap the tick when you are done!                                           |
| `gs-name-snowflake`                                        | Snowflake!                                                                |
| `gs-stamp-star-3` / `-moon-4` / `-firefly-5` / `-planet-6` | Stamp three stars / four moons / five fireflies / six planets in the sky! |

- **Other clips:**
  - `name-star`, `name-heart`, `name-moon`, `name-fish` (trace);
  - `name-butterfly`, `name-flower`, `name-star` (mirror);
  - `number-1` … `number-6` (stamp counting).
- **Recording status:** all `gs-*` files exist in `public/audio/glow-studio/`.
- **Cheers:** `cheerSeed` is `round + 23` (trace), `round + 41` (mirror) and `round + 53` (stamp).
- **SFX:**
  - `playChime` (dot lit, tick ready);
  - `playClickSound` (undo, tick, pick);
  - `playPlaceSound` (stamp);
  - `playFanfare` (done);
  - plus the correct sound.

## 8. Styling and layout

- **File and prefix.** `styles/glow-studio.css` (295 lines) uses the prefix `gs-`, which is
  unique. The root also has `ps-game`, and the minis use `ps-mini` / `ps-mini-pic` from
  paint-studio.
- **Board sizing.**
  - `--gs-tool: min(15cqh, 9cqw)` (`.gs-game`).
  - `.gs-board` is square (`aspect-ratio: 1`). It is `height: 100%`, with `max-width` leaving
    room for the tools.
  - The canvas and guide fill the board (`inset: 0`, 100 % × 100 %). The guide has
    `pointer-events: none`.
- **Effects.**
  - `.gs-dot.is-lit` uses `var(--gs-glow)`, set inline from the shape's glow.
  - `.gs-next` pulses with `gs-ring`, a transform animation.
  - `.gs-tick` pulses with `gs-beat`, which animates `box-shadow` (see section 11).
  - Placed stamps twinkle with `gs-twinkle` once the sky is done.
- **Breakpoints.**
  - `@container ng (max-height: 520px)` (line 261): `--gs-tool` changes.
  - `@container ng (orientation: portrait)` (line 269): the board goes on top and the tools in
    a row below. `.gs-board` becomes `width: 100%; height: auto; max-height: calc(100% - var(--gs-tool) - 4cqh)`.
- **Canvas.** `useNeonCanvas` sizes the buffer from the canvas's layout size, not its on-screen
  box, so the board's grow-in scale does not leave it blurry. It redraws through a
  `ResizeObserver`. There is no animation loop.

## 9. How to extend

- **Add or swap a trace shape.**
  - Edit `TRACE_SHAPES`. Build the path with the paint-studio helpers inside the 300 box, and
    give it a name clip and a `glow` colour.
  - Keep exactly `ROUND_TOTAL` entries.
  - The dots spread evenly along the whole path, so a closed path works best.
- **Add a mirror picture.** Add a `MIRRORS` entry with `folds` and `mirror`, and a name clip.
  `finale` flaps when `folds === 1` and spins otherwise.
- **Add a stamp kind or round.**
  - A new kind needs:
    - an entry in `StampKind`, `STAMP_KINDS` and `STAMP_ART`;
    - any extra decoration in `StampArt`;
    - `.gs-placed--<kind>` styling, if needed.
  - A round needs a `STAMP_ROUNDS` entry and a recorded `gs-stamp-<kind>-<n>` line.
  - Counts above 10 have no `number-*` clip.
- **Tune difficulty.**
  - `TRACE_REACH` sets how close the finger must pass a dot.
  - `TRACE_DONE` sets the share of dots needed to finish.
  - `TRACE_DOTS`, `MIRROR_INK` and `STAMP_MAX` are the other limits.
- **Add a lesson.** Add a `GsModule` id, a `MODULES` entry (with `gs-mode-<id>`), a round in
  `GlowStudioGame.tsx`'s `ROUNDS`, a mini and an icon in `GsMini.tsx`, and wire it in
  `gameLessons.ts`, `shelfTitles.ts`, `howToPlay.ts` and `GameSceneIcons.tsx`.
- **Checks.** There is no self-check to run today. If you add one (list lengths, clips), call it
  from a shared check script or a test.

Keep in sync:

- round lists ↔ `ROUND_TOTAL`;
- clips ↔ `manifest.json` ↔ `NEW-CLIPS.json`;
- lesson keys ↔ `gameLessons.ts` ↔ `howToPlay.ts` ↔ icons.

## 10. Gotchas

- **Do not move the drawing into React state.** The canvas draws in pointer handlers, straight
  to the 2D context, and its content lives in refs. React never re-renders per finger move, and
  `MirrorRound` sets `ready` only once when the ink threshold is crossed.
- **The canvas maps x and y separately.** `boardPoint` and the canvas transform scale the x and
  y axes independently, but the SVG guide uses a square `viewBox` with the default
  `preserveAspectRatio` ("meet").
  - If the board is ever not square, the finger and the canvas stay aligned with each other,
    but the dots and fold lines are letterboxed and no longer line up.
  - The portrait rule sets `width: 100%` together with a `max-height`. With an explicit width,
    `aspect-ratio` does not shrink the width when `max-height` clamps. On a nearly square
    portrait stage the board can therefore become non-square. Not verified in a browser.
- **The tick is a one-shot.** `toldReady` makes the tick announcement play once. Undo below the
  threshold resets it.
- **`doneTap` snapshots the canvas.** It calls `canvas.toDataURL()` on the main thread, which is
  a one-off cost at the end of the round.
- **The Library icons import a round file.** `StampArt` is exported from the round file
  `components/StampRound.tsx`, and `GsMini.tsx` imports it. So the Library icon bundle pulls in
  the whole Stamp round module.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- `src/playlab/games/glow-studio/components/neon.ts:7` — `Stroke` (interface). Safe to delete after a last grep.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `game.ts:128 StampSpec`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (1 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- 10 lines, 3 copies: `src/playlab/games/glow-studio/components/MirrorRound.tsx:267-277` · `src/playlab/games/glow-studio/components/StampRound.tsx:171-181` · `src/playlab/games/glow-studio/components/TraceRound.tsx:211-221`
- 12 lines, 2 copies: `src/playlab/games/glow-studio/components/MirrorRound.tsx:268-283` · `src/playlab/games/glow-studio/components/TraceRound.tsx:212-227`

<!-- /AUTO:DEAD-CODE -->

- `components/neon.ts:7`: the exported `Stroke` interface is not used anywhere. `TraceRound`
  keeps `Pt[][]` and `MirrorRound` keeps its own `Line` type. Remove it.
- `styles/glow-studio.css:249–257`: the `.gs-mini-sky` and `.gs-mini-stamp` rules are not used
  by any component (grep over `src`). Remove them, or use them in `StampMini`, which uses inline
  styles today.

### Duplication

- `components/TraceRound.tsx:114–145` and `components/MirrorRound.tsx:210–240`: the "name, then
  finish" effect (`said`, `shown`, `go`, three timers) is copied in both files.
  - It is also copied in `src/playlab/games/magic-fill/components/FillRound.tsx:121–152`,
    `src/playlab/games/paint-number/components/NumberRound.tsx:118–149`, `MosaicRound.tsx:190–221`
    and `src/playlab/shared/kits/magic-colours/components/ColourRound.tsx:109–140`.
  - The rAF hand effect is copied too (`TraceRound.tsx:194`, `MirrorRound.tsx:245`,
    `StampRound.tsx:156`).
  - Fix: share a `useNameThenAlive` / `useHandBetween` in the paint-studio kit.
- `components/MirrorRound.tsx` repeats its redraw loop. `undo` (around lines 196–202)
  re-implements the full redraw that is already passed to `useNeonCanvas` (lines 126–131). Keep
  the redraw in one `redrawAll(g, px)` function and call it from both places.
- `components/TraceRound.tsx` and `components/MirrorRound.tsx` share the same pointer plumbing:
  `down`/`move`/`up` with `setPointerCapture`, `boardPoint`, the 1.5-unit move filter, and
  `last` and `ctx()`. A `useNeonStrokes(onSegment)` hook in `neon.ts` would hold it once.

### Oversized / mixed responsibilities

- `MirrorRound` (`components/MirrorRound.tsx:90–360`, about 270 lines) mixes several jobs in one
  component:
  - canvas drawing and undo;
  - the ink threshold;
  - the tick voice;
  - the done timers;
  - hand measuring;
  - the guide SVG;
  - the tools and the render.

  Split it into `useMirrorInk` (lines, ink, undo, ready), the shared done and hand hooks, and a
  `MirrorBoard` render component.

- `TraceRound` (`components/TraceRound.tsx:60–273`, about 210 lines) and `StampRound`
  (`components/StampRound.tsx:86–237`, about 150 lines) have the same mix on a smaller scale.
- There is no self-check. `constants/game.ts` has no `checkRounds`. Add one that checks the
  list lengths against `ROUND_TOTAL`, the clips, and stamp counts of 10 or less. Run it from a
  shared check script or a test.

### Security

None found. The game runs only in the browser. `toDataURL` only produces an image used inside
the page. Progress is persisted through the validating `createModuleStore` merge.

### Other issues noticed

- **`styles/glow-studio.css:132–146`:** `.gs-tick` animates `box-shadow` forever (`gs-beat`).
  `GAME_DEV.md` and this file's own header ("Only opacity and transform ever animate") say
  otherwise. Pulse a pseudo-element's `transform`/`opacity` instead.
- **`components/GsMini.tsx:5`:** it imports `StampArt` from the round file `StampRound.tsx`, so
  the Library card code pulls in the round. Move `StampArt` to its own file, for example
  `components/StampArt.tsx`.
- **`styles/glow-studio.css:277–282`:** the portrait `.gs-board` can become non-square (see
  section 10). The trace dots and fold lines would then no longer line up with the finger. Not
  verified in a browser. Possible fixes:
  - size the board by `min(width, available height)`;
  - set `preserveAspectRatio="none"` on the guide SVG.
