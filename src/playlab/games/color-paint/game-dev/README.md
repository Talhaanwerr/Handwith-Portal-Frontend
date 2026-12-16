# Color & Paint — developer notes

> Folder: `src/playlab/games/color-paint/` · Root: `ColorPaintGame.tsx` (`export function ColorPaintGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

The card is **hidden** (`hidden: true`), so the Library does not show it. The route still works and
`GamePlayer` still maps it.

## 1. What the child does

The game is a colouring book with seven pictures, one colour each, in Candy Land (the same sky,
Bee and buttons as Candy ABC).

For each picture:

1. The narrator names the object ("apple!"), then asks for its colour ("Pick red.").
2. Three crayons stand under a white card with the object's outline. A wrong crayon shakes, the
   narrator says "Try again!", and that crayon is crossed out for the rest of the ask. The right
   crayon lifts, and the narrator says "Your turn!".
3. The child paints with a finger. Paint stays inside the part where the stroke started: a
   scribble past the edge of the apple lays nothing outside it and never spills into the leaf.
4. When about half of the main part is covered, a star pops and the narrator cheers. All seven
   crayons unlock, so the leaf can be green or blue. "Start over" wipes the picture, and "Next"
   moves on. Nothing hurries the child.

After the seventh picture, the finale shows a rainbow, the seven crayons in rainbow order and the
seven objects. It says "You did it!", with "Paint Again" and "Back to Games" buttons.

| #   | Object | Asked colour | Choices               | Other parts     |
| --- | ------ | ------------ | --------------------- | --------------- |
| 1   | Apple  | red          | red, blue, yellow     | leaf (green)    |
| 2   | Banana | yellow       | yellow, green, purple | —               |
| 3   | Leaf   | green        | green, orange, red    | —               |
| 4   | Cloud  | blue         | blue, pink, yellow    | sun (yellow)    |
| 5   | Orange | orange       | orange, purple, blue  | leaf (green)    |
| 6   | Flower | pink         | pink, green, orange   | middle (yellow) |
| 7   | Grape  | purple       | purple, red, blue     | leaf (green)    |

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                               |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/constants/games.ts:101-111`                         | id `color-paint`, title "Color & Paint", `category: "cognitive"`, glyph 🖍️, Candy Land card colours, **`hidden: true`**                                                                                            |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                                                                                          |
| `src/constants/shelfTitles.ts:190`                       | "Colours & Painting". This has no effect while the card is hidden.                                                                                                                                                 |
| `src/features/super-admin/library/GamePlayer.tsx:56-58`  | `"color-paint"` → `ColorPaintGame`                                                                                                                                                                                 |
| `src/playlab/shared/constants/howToPlay.ts:168-171`      | one flat two-line entry. In `GATED_GAMES` (line 910), not in `LESSON_HOME_GAMES`.                                                                                                                                  |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | **no entry**, so the card would fall back to the emoji glyph                                                                                                                                                       |
| `src/playlab/playlab.css:29`                             | `@import "./games/color-paint/styles/color-paint.css";`                                                                                                                                                            |
| `public/…`                                               | `public/audio/paint/` (intro, pick-red … pick-purple, word-cloud, word-grape). Object words come from `public/audio/words/apple.mp3` and `public/audio/treats/word-*.mp3` (see 7). No `public/games/color-paint/`. |

## 3. File map

| File                                | Purpose                                                                              |
| ----------------------------------- | ------------------------------------------------------------------------------------ |
| `ColorPaintGame.tsx` (109)          | Root: screen router, `toStep`, `handlePop`, `exitPortal`, `onObjectDone`             |
| `store/paintStore.ts` (38)          | `usePaintStore` (not persisted)                                                      |
| `constants/activities.ts` (184)     | `PaintRegion`, `PaintActivity`, `ART_BOX`, `OUTLINE_WIDTH`, `ACTIVITIES` (7)         |
| `hooks/usePaintEngine.ts` (299)     | The canvas engine: offscreen layer, clipped strokes, coverage count                  |
| `components/PaintLevel.tsx` (244)   | One object: ask → paint → free phases, crayon row, top bar, Start over / Next        |
| `components/PaintCanvas.tsx` (60)   | The easel: a `<canvas>` under the outline. It exposes `clear()` through `handleRef`. |
| `components/ObjectOutline.tsx` (47) | The SVG outline (regions and details), optionally filled with the suggested colours  |
| `components/Crayon.tsx` (60)        | One crayon button (idle / active / wrong / dim / crossed)                            |
| `components/PaintSplash.tsx` (98)   | Candy Land splash with the letter-by-letter "Color Paint" title                      |
| `components/PaintIntro.tsx` (96)    | "Let's paint!" and the Paint button                                                  |
| `components/PaintFinale.tsx` (181)  | Rainbow, crayon row, the seven objects, Paint Again / Back to Games                  |
| `styles/color-paint.css` (188)      | `cp-*`: the easel, crayons, top bar and finale                                       |

Shared colour data: `src/playlab/shared/art/paintColors.ts` (90) holds `PAINT_COLORS` (label,
fill, shade, `promptClip`), `RAINBOW_ORDER` and `OUTLINE_INK`. Paint by Number and the
`magic-colours` and `paint-studio` kits also use it.

There is no `NEW-CLIPS.json` or `HOW-TO-PLAY.json`.

## 4. Architecture

### 4.1 Screen flow

```
splash ──Play (gate)──► intro ──Paint──► level 0 … 6 ──last Next──► finale
  │                       │  ▲               │                        │  Paint Again ──► level 0 (skips intro)
  │                       │  └── Back pill ──┘                        │
  └─ Back to Games        └─ Back to Games                            └─ Back to Games
     (router.replace(PORTAL_ROUTE))
```

- `PaintScreen = "splash" | "intro" | "level" | "finale"`.
- `toStep`: `level` and `finale` → `"play"`. `splash` and `intro` keep their own names, so
  browser Back from the easel lands on the intro.
- `useGameSession({ screen, step: toStep(screen), onHistoryPop: handlePop, onEnter: () =>
setScreen("splash") })`. The default `silentScreen` (`"splash"`) keeps the splash quiet, and
  music starts at the intro.
- `handlePop` calls `stopVoice()`, then: `"intro"` → intro; `"play"` → `finale` when `index`
  has run past the list, else `level`; anything else → splash.
- Screens cross-fade with `SCREEN_TRANSITION` in one `AnimatePresence` (exit takes no taps).
  The level wrapper is keyed `level-${activity.id}`, so each object mounts fresh with no paint,
  phase or audio carried over.
- The level's Back pill goes to the **intro**. It does not reset `index`, so "Paint" resumes the
  same object.

### 4.2 State

`store/paintStore.ts`: `usePaintStore`, plain zustand, **not persisted**.

| Field / action | Meaning                                                                   |
| -------------- | ------------------------------------------------------------------------- |
| `screen`       | current screen, starts `"splash"`                                         |
| `index`        | which object is on the easel (index into `ACTIVITIES`)                    |
| `setScreen(s)` | plain setter                                                              |
| `advance()`    | `index + 1`. Returns `false` (and changes nothing) after the last object. |
| `restart()`    | `index: 0, screen: "level"`                                               |

The store lives for the page session, so leaving and coming back in the same tab resumes at the
same `index`. A reload starts at the apple.

Local state:

- **`PaintLevel`**: `phase` ("ask" | "paint" | "free"), `picked`, `wrongId`, `missed` (a `Set`
  of crossed-out crayons), and `canvasHandle`.
- **`usePaintEngine`**: no React state; everything is in refs.
  - `paintRef` and `layerCtxRef`: the offscreen layer.
  - `pathsRef`: one `Path2D` per region.
  - `mainPixelsRef`: the main part's pixel area.
  - `activeRef`: the clip for the current stroke.
  - `lastRef`, `movesRef`, `doneRef`.

### 4.3 Data model

`constants/activities.ts`:

- `PaintActivity { id, label, wordClip, target, choices, regions, details }`.
  - `regions[0]` is the **main** part. It is the part the prompt asks about, and its coverage
    ends the ask.
  - Each region is `{ id, path (closed, in ART_BOX units), suggested }`.
  - `details` are stroke-only lines drawn over the paint.
- `target` is stored separately from `regions[0].suggested`. The comment at line 32 says it is
  "always the first region's suggestion", but nothing enforces that.
- `choices` must include `target`. Otherwise the ask can never be answered: every wrong crayon
  ends up crossed out and the round is stuck.
- `ART_BOX = 200` (the square every path is drawn in), `OUTLINE_WIDTH = 9`.
- The colour prompt comes from `PAINT_COLORS[target].promptClip` (`paint-pick-<colour>`). The
  object's name comes from `wordClip`.
- **No self-check function exists.** Nothing proves that `target === regions[0].suggested`, that
  `target` is in `choices`, that the choices are distinct, or that `wordClip` is in the manifest.
  Today this must be checked by hand (see 9 and 11).

### 4.4 Component tree

```
ColorPaintGame
└─ GameStage
   └─ AnimatePresence
      ├─ PaintSplash { onPlay, onExitPortal }      → CandyScene, NavPillButton, Bee, title letters, Play
      ├─ PaintIntro { onStart, onExitPortal }      → CandyScene, NavPillButton, Bee, clipText("paint-intro"), Paint
      ├─ PaintLevel { activity, index, total, onDone, onBack }   (keyed level-<id>)
      │    ├─ CandyScene variant="calm"
      │    ├─ .cp-topbar: NavPillButton "Back" · object label pill · StarRow
      │    └─ .cp-stage
      │         ├─ headline (clipText of prompt / your-turn / cheer)
      │         ├─ PaintCanvas { activity, color, onMainComplete, handleRef }
      │         │    ├─ <canvas.cp-canvas>  ← usePaintEngine
      │         │    └─ ObjectOutline (.cp-outline, on top)
      │         ├─ .cp-crayons: Crayon × 3 (ask/paint) or × 7 (free)
      │         └─ (free) .cp-actions: Start over · Next
      └─ PaintFinale { onPlayAgain, onExitPortal }
           → CandyScene, CelebrationSparkles, rainbow SVG, Bee + crayon SVGs, ObjectOutline filled × 7, Button × 2
```

### 4.5 Shared code used

- Shell: `GameStage`, `useGameSession`, `useHowToPlay().gate` (splash Play only),
  `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `NavPillButton`, `StarRow`, `Button`, `useScheduler`,
  `useElementSize`.
- Candy Land:
  - `CandyScene`, `Bee` (`@shared/worlds/CandyScene`)
  - `Sparkle`, `CANDY` (`@shared/art/candy/CandyArt`)
  - the `lt-*` classes from `src/playlab/shared/styles/candy.css`
- `CelebrationSparkles` (finale).
- `@shared/art/paintColors`.
- Voice: `playClip`, `playSequence`, `preloadClips`, `clipText`, `stopVoice`; `cheerFor`.
- SFX: `playClickSound`, `playCorrectSound`, `playIncorrectSound`, `playStarPop`,
  `playCelebrationSound`.
- **Not used**: `useIdleHand` / `TeachingHand`. The game has no hint hand (see 11).

## 5. Round lifecycle

1. **Mount** (`PaintLevel`, keyed by object). `preloadClips([wordClip, promptClip, your-turn,
try-again, cheer])`. After 400 ms it calls
   `playSequence([wordClip, promptClip], PROMPT_GAP_MS = 260)`. The headline shows
   `clipText(promptClip)`. The canvas is idle (`.is-idle`, no crosshair) and paints nothing,
   because `color` is null.
2. **Ask.** `pick(id)`:
   - `id === target`: `playCorrectSound`, `stopVoice`, `playClip("instr-your-turn")`,
     `picked = id`, phase becomes `paint`.
   - Otherwise, unless already missed: `playIncorrectSound`, `stopVoice`,
     `playClip("instr-try-again")`. The crayon shakes for `WOBBLE_MS = 450`, then stays crossed
     out (`disabled`).
3. **Paint.** `usePaintEngine` handles the strokes:
   - **Pointer down.** It converts the point to art units and runs `regionAt`
     (`isPointInPath`, last region wins). A touch outside every part does nothing. Otherwise it
     captures the pointer, sets that region as the clip, and lays a dot.
   - **Pointer move.** It strokes `last → p` on the 512 × 512 offscreen layer (`BRUSH = 24`,
     clipped), then blits the layer to the visible canvas. Every `COUNT_EVERY = 10` moves it
     calls `measure()`.
   - **Pointer up or cancel.** It releases the capture and calls `measure()`.
   - **`measure()`.** It masks the layer to the main part and counts the inked pixels. At
     `COMPLETE_AT = 0.5` of the main part's area it fires `onMainComplete` exactly once
     (`doneRef`).
4. **Free.** `onMainComplete` sets phase `free`, then `playStarPop`, `stopVoice` and
   `playClip(cheerFor(index))`.
   - The star row counts this object.
   - All seven crayons show and every pick just works.
   - "Start over" calls `clear()`. It wipes the layer but keeps `doneRef`, so the win stands.
   - "Next" calls `stopVoice` then `onDone`.
5. **Next object.** `onObjectDone` calls `advance()`. After the last object it sets `finale`.
6. **Finale.** After 350 ms it plays `cheer-you-did-it`, then `playCelebrationSound` when that
   clip ends. "Paint Again" calls `restart()` (straight to object 1, no intro).
7. **Saved.** Nothing is saved.

## 6. Lessons (split games only)

Not applicable — the game is not split, and it does not read `useGameLesson()`.

## 7. Audio

| Clip                                                                             | File                  | When                                           |
| -------------------------------------------------------------------------------- | --------------------- | ---------------------------------------------- |
| `paint-intro` ("Let's paint!")                                                   | `paint/intro.mp3`     | intro, 500 ms after mount                      |
| `treat-word-apple`                                                               | **`words/apple.mp3`** | apple arrives                                  |
| `treat-word-banana`, `treat-word-leaf`, `treat-word-orange`, `treat-word-flower` | `treats/word-*.mp3`   | those objects arrive                           |
| `paint-word-cloud`, `paint-word-grape`                                           | `paint/word-*.mp3`    | cloud and grape arrive                         |
| `paint-pick-<colour>` (7)                                                        | `paint/pick-*.mp3`    | the ask, 260 ms after the word                 |
| `instr-try-again`                                                                | shared                | wrong crayon                                   |
| `instr-your-turn`                                                                | shared                | right crayon                                   |
| `cheer-*` via `cheerFor(index)`                                                  | shared                | main part done (a numeric seed, so it rotates) |
| `cheer-you-did-it`                                                               | shared                | finale                                         |

- **The object words break the repo rule** (`GAME_DEV.md:260`). Object words should be `name-*`
  clips from `public/audio/names/`, because Candy ABC's `treats/word-*` files are mis-cut and the
  alphabet `words/` files start with a letter sound. Five of the seven objects use exactly those
  files (see 11). Replacements:
  - `name-apple`, `name-banana` and `name-orange` exist with recordings.
  - `name-flower` exists, but its manifest entry is still flagged `speakUntilRecorded`.
  - There is no `name-leaf`, `name-cloud` or `name-grape`. Only `name-grapes` exists.
- All screen text is read with `clipText`, except the splash title ("Color Paint", spelled out
  letter by letter), the button labels and the object label pill (`activity.label`).
- SFX: `playClickSound` (buttons, free-play crayon), `playCorrectSound` / `playIncorrectSound`
  (ask), `playStarPop` (main part done), `playCelebrationSound` (finale).
- There is no `NEW-CLIPS.json`.

## 8. Styling and layout

- `styles/color-paint.css`, prefix `cp-`. No other game uses it. The world around the easel is
  the shared Candy Land classes (`lt-screen`, `lt-wash`, `lt-title`, `lt-go`, `lt-question`,
  `lt-primary`, `lt-secondary`, `lt-done-headline`) from `src/playlab/shared/styles/candy.css`,
  plus the `pl-screen-shell` / `pl-screen-scroll` / `pl-safe-center` helpers.
- **No container units.** Unlike the newer games, this game is sized with `vmin` and
  `clamp(px, vmin, px)` (crayon `clamp(72px, 15vmin, 116px)`, frame borders and gaps). There is
  no `container-type` and no `--u`.
- One layout breakpoint: `@media (orientation: landscape) and (max-height: 560px)` (line 177)
  shrinks the crayons. The easel column scrolls when the screen is short.
- **Layering on the easel.** `.cp-canvas` (absolute, `touch-action: none`, line 54) is under
  `.cp-outline` (absolute, `pointer-events: none`). Paint goes under the ink line, as in a real
  colouring book.
- **Canvas pixel size.** The visible canvas is sized by CSS. The engine sets its backing store
  to `size × devicePixelRatio` on every resize and re-blits the 512² layer, so a rotation keeps
  the painting.
- The top bar is `z-20` and the easel column is `z-10`. Nothing else sets a z-index.
- Colours come only from `PAINT_COLORS` (Candy Land's `PALETTE`) and the portal `--color-*`
  tokens.

## 9. How to extend

- **Add an object**: add a row to `ACTIVITIES`.
  - Draw `regions` and `details` in a 200 × 200 box. The main part goes first, and small parts
    that sit on top go later (the last region wins hit-tests).
  - Set `target` to `regions[0].suggested`, and include it in `choices` (3 distinct colours).
  - Use a `name-*` clip for `wordClip`, and add the recording if it is missing.

  No check function exists, so check all of this by hand. Better: add a `checkActivities()` and
  run it from a shared check script or a test.

- **Add a colour**:
  - add it to `PaintColorId`, `PAINT_COLORS` and `RAINBOW_ORDER` in
    `src/playlab/shared/art/paintColors.ts`
  - record `paint-pick-<colour>`
  - the change also reaches Paint by Number and the `magic-colours` / `paint-studio` kits, so
    check them
- **Tune the feel**:
  - `COMPLETE_AT`, `BRUSH`, `PAINT_PX`, `COUNT_EVERY` (`hooks/usePaintEngine.ts:11-24`)
  - `WOBBLE_MS`, `PROMPT_GAP_MS` (`components/PaintLevel.tsx:23-25`)
- **Un-hide the card**: drop `hidden: true` in `games.ts`, and add a Library icon to
  `GameSceneIcons.tsx` with inline styles. First fix the object-word clips (see 7).
- **Add a hint hand**: arm `useIdleHand(phase === "ask", activity.id)` and point it at the
  target crayon, then at the card in `paint` phase.

## 10. Gotchas

- **`isPointInPath` takes art units, unscaled** (`usePaintEngine.ts:157-177`). The layer
  context's transform is identity outside `stroke()`'s save/restore. An earlier build scaled the
  point to 0–512, so every hit-test missed and nothing painted.
- **The layer context is created once with `willReadFrequently: true`**
  (`usePaintEngine.ts:101-104`). The first `getContext` call fixes a canvas's options, so do not
  call `getContext("2d")` on the layer anywhere else first.
- **`clear()` keeps `doneRef`** on purpose. Wiping the picture does not take the win back, and
  Next stays.
- **In the `paint` phase a different crayon still counts as wrong.** The others are dimmed but
  tappable. A tap gives the try-again sound and crosses that crayon out until free play.
- **Each object remounts** (key `level-<id>`), and the engine rebuilds its layer when `regions`
  changes. Do not try to reuse one `PaintLevel` across objects.
- **The store is not persisted but lives for the tab**, so a child who leaves mid-set and comes
  back by client-side navigation resumes on the same object.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `usePaintEngine.ts:36 PaintEngine`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `ColorPaintGame.tsx:19`: an orphan comment ("Screens cross-fade… the leaving one takes no
  taps.") documents nothing. Low; delete it, or move it onto the `AnimatePresence`.
- `components/PaintFinale.tsx:30-31`: the comment says the finale shows "the seven pictures as
  they were painted". It shows `ObjectOutline filled` in the _suggested_ colours (line 149), not
  the child's painting. `ObjectOutline.tsx:10-11` also mentions "the celebration", which does not
  exist in this game. Low; fix the comments, or keep each level's layer (`toDataURL`) and show
  the real paintings.

### Duplication

- `components/PaintFinale.tsx:120-132` copies the crayon SVG from `components/Crayon.tsx:47-56`
  (tip, body, wrapper band). Low; export a `CrayonArt({ color })` from `Crayon.tsx` and use it in
  both.
- `constants/activities.ts:53, 73, 88, 107, 123, 143, 163`: `target` repeats
  `regions[0].suggested`, which goes against GAME_DEV "never store them twice". Low; derive
  `target` from `regions[0].suggested`, or assert they match in a check.

### Oversized / mixed responsibilities

- None. The largest file is `hooks/usePaintEngine.ts` (299 lines). It is one job, well
  commented.

### Security

None found. Nothing is persisted. There is no `innerHTML`, `eval`, `fetch`, URL input or
external link. The canvas reads back only its own offscreen pixels.

### Other issues noticed

- `constants/activities.ts:52, 72, 87, 122, 142`: the word clips break the `GAME_DEV.md:260`
  audio rule.
  - `treat-word-apple` plays `public/audio/words/apple.mp3`, an alphabet clip that starts with a
    letter sound.
  - `treat-word-banana`, `-leaf`, `-orange` and `-flower` play `public/audio/treats/word-*.mp3`,
    which GAME_DEV calls mis-cut.

  Medium. Switch to `name-apple`, `name-banana`, `name-orange` and `name-flower` (that one is
  still `speakUntilRecorded`), and record `name-leaf`. `paint-word-cloud` and `paint-word-grape`
  are this game's own recordings.

- `constants/activities.ts:48`: there is no self-check for `ACTIVITIES`, against GAME_DEV "Make
  level data check itself". If `target` is missing from `choices` the ask is unwinnable. Low. Add
  `checkActivities()` (`target === regions[0].suggested`, `target ∈ choices`, distinct choices,
  clips in the manifest) and run it from a shared check script or a test.
- `components/PaintIntro.tsx:41-51`: the intro's pill is "Back to Games" and leaves the game,
  although the intro is screen 2. GAME_DEV says Back goes to the game's home. Low; make it "Back"
  to the splash, or drop the splash/intro split.
- `hooks/usePaintEngine.ts:277-299`, called from `:211` and `:243`: each `measure()` allocates a
  new 512 × 512 canvas, draws the layer, masks it and runs `getImageData` over 262,144 pixels.
  This happens every 10 pointer moves and on every lift. Low; it is not seen to lag, but it could
  on slow tablets. Reuse one mask canvas held in a ref, or count on a smaller (e.g. 128²) copy.
- `components/PaintLevel.tsx` (whole file): there is no idle hint hand. A child who does not
  understand the ask gets no visual help. Low; see 9.
- `src/playlab/shared/components/icons/GameSceneIcons.tsx`: there is no icon for `color-paint`.
  Low while the card is hidden.
