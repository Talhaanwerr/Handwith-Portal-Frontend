# Paint Studio (painting kit) — developer notes

> Folder: `src/playlab/shared/kits/paint-studio/` · Root: none (kit). Main exports: `PaintPicture`, `PaintPots`, `PICTURES`, `PATTERNS` / `potClip` / `paintFill`, `StudioWorld` / `SCENE_WORLD` / `NightWorld`, `svgPointIn`, `lineText`, `IconFrame`
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

This folder is not a game. It is the kit shared by the three painting games (built Nov 27, 2026).
It gives them a painting surface and the pieces around it:

- **Eight colouring-book animals** (`constants/pictures.ts`). Each is drawn in one 400 × 300 box
  as a short list of tappable parts. Every part has a "real" colour and a hand point `at`.
- **`PaintPicture`**, which draws one animal:
  - blank parts get a lined-paper pattern and a thick ink line;
  - a part that has just been painted has its paint spread out from the finger as a circle
    clipped to the part;
  - a wrong tap flashes red;
  - parts can carry dot or number labels (for Paint by Number).
- **`PaintPots`**, a grid of paint jars:
  - it works as a radiogroup (`data-pot`);
  - it can show a number on each jar and a custom colour per pot;
  - it has a `hint` counter that wiggles the pots.
- **The paints** (`constants/paints.ts`):
  - the 7 Color & Paint colours (`COLOUR_POTS = RAINBOW_ORDER`);
  - 7 pattern pots (`PATTERN_POTS`: stripes, dots, stars, hearts, zigzag, glitter, rainbow);
  - their clips, labels and SVG fills.
- **`PatternDefs`**, the SVG `<pattern>` definitions for the pattern pots, the blank lined
  paper and a gold gradient.
- **Worlds** (`components/PsWorlds.tsx`), all reused from elsewhere in the portal:
  - `StudioWorld`: Jigsaw Fun's playroom.
  - `NightWorld`: Rocket Countdown's space.
  - `SCENE_WORLD`: for "Bring It Alive". `sea` and `sky` come from the magic-colours kit, and
    `park` is Count & Match's `ParkWorld`.
- **Shape helpers** (`constants/shapes.ts`): `circle`, `ellipse`, `rrect`, `path`, `merge`,
  `bumpy`, `star`.
- **Small helpers** (`components/psKit.ts`):
  - `svgPointIn(root, svg, at)`: an SVG point, converted to stage coordinates for the teaching
    hand.
  - `lineText(ids, text)`: the guide-bar text. It capitalises the text and adds "!" to a bare
    name.
- **`IconFrame`**: the frame for the Library card pictures. It uses only inline styles and
  Tailwind.

Games and lessons built on the kit (nine Library lessons in all):

| Game folder                      | Lessons (lesson id → title)                                                                                     | Uses from the kit                                                                                                                                   |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/playlab/games/magic-fill`   | `magic-fill-splash` Colour Splash, `magic-fill-patterns` Patterns & Glitter, `magic-fill-alive` Bring It Alive  | pictures, `PaintPicture`, `PaintPots`, paints, `StudioWorld`, `SCENE_WORLD`, `svgPointIn`, `lineText`, `IconFrame`                                  |
| `src/playlab/games/paint-number` | `paint-number-dots` Match the Dot, `paint-number-numbers` Numbers 1 to 5, `paint-number-mosaic` Numbers 1 to 10 | pictures, `PaintPicture` (labels, wrong flash), `PaintPots` (numbers, custom colours), paints, `StudioWorld`, `svgPointIn`, `lineText`, `IconFrame` |
| `src/playlab/games/glow-studio`  | `glow-studio-trace` Trace & Glow, `glow-studio-mirror` Mirror Magic, `glow-studio-stamp` Stamp the Night        | `NightWorld`, `shapes.ts` (its trace shapes), `svgPointIn`, `lineText`, `IconFrame` (no pictures and no pots)                                       |

The game docs are `../../../games/magic-fill/game-dev/README.md`,
`../../../games/paint-number/game-dev/README.md` and `../../../games/glow-studio/game-dev/README.md`.

## 2. How it is wired into the portal

The kit has no Library card of its own.

| Where                                             | What                                                                                                       |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                          | none for the kit (the three games are at 1172, 1181, 1190)                                                 |
| `src/constants/gameLessons.ts`                    | none for the kit (the games' splits are at 254–268)                                                        |
| `src/constants/shelfTitles.ts`                    | none for the kit ("Magic Fill", "Paint by Number", "Glow Studio" sections at 192–206)                      |
| `src/features/super-admin/library/GamePlayer.tsx` | none for the kit                                                                                           |
| `src/playlab/playlab.css`                         | line 59: `@import "./shared/kits/paint-studio/styles/paint-studio.css";` (after `magic-colours.css` at 58) |
| `public/audio/names/`                             | `name-<animal>` for the eight pictures                                                                     |
| `public/audio/magic-fill/`                        | `mf-pat-*` (pattern pot names; the clips are owned by Magic Fill but defined in `PATTERNS`)                |
| `public/audio/friends/`                           | `friends-is-<colour>` (plain pot names)                                                                    |

## 3. File map

- `components/PaintPicture.tsx` (243 lines): the memoised picture.
  - Helpers: `reach`, `pointIn`.
  - Types: `Pop`, `PartLabel`.
  - The per-part rainbow gradients, the wrong-flash `motion.path`, and the labels drawn last
    (class `ps-label`).
- `components/PaintPots.tsx` (124 lines): `Pot` (one SVG jar, with its own `PatternDefs`) and
  the generic `PaintPots<P>`.
- `components/PatternDefs.tsx` (100 lines): the `${uid}-pat-*` patterns, `${uid}-gold`,
  `${uid}-pat-rainbow` and `${uid}-blank`.
- `components/PsWorlds.tsx` (42 lines): `StudioWorld`, `NightWorld`, `inMgc`, `SCENE_WORLD`.
- `components/psKit.ts` (31 lines): `svgPointIn`, `lineText`.
- `components/IconFrame.tsx` (19 lines): the Library card frame.
- `constants/pictures.ts` (502 lines, the biggest file):
  - the canvas size `PIC_W` / `PIC_H`;
  - the types `PicPart`, `Trim`, `Motion`, `Scene`, `PicId`, `Picture`;
  - the helpers `eye` and `dotEye`;
  - the data: `PICTURES` (line 84);
  - the check: `MIN_PART` (481), `checkPictures` (485).
- `constants/paints.ts` (104 lines):
  - the types `PatternId`, `PaintId`, `PatternInfo`;
  - the pot lists `PATTERNS`, `PATTERN_POTS`, `COLOUR_POTS`;
  - the helpers `isPattern`, `colourWordClip`, `potClip`, `potLabel`, `paintFill`.
- `constants/shapes.ts` (85 lines): `Box`, `Shape` and the shape helpers.
- `styles/paint-studio.css` (195 lines): prefix `ps-`.
- `NEW-CLIPS.json`: `name-fish`, `-butterfly`, `-turtle`, `-owl`, `-duck`, `-heart`, `-tree`,
  `-star`, `-moon`, `-flower`. All are now recorded in `public/audio/names/`.

## 4. Architecture

### 4.1 Screen flow

Not applicable. The kit has no screens. Each game runs `NgShell` (`guided`) and renders the
kit's pieces inside its rounds. See the game docs.

### 4.2 State

The kit owns no store and no persisted state. Its components are controlled, and the game round
holds the state:

- `PaintPicture` takes:
  - `paint` (part id → `PaintId`);
  - `pops` (part id → `{ at, key, prev }`; `key` re-runs the pop and `prev` is the paint
    underneath);
  - `labels`;
  - `wrong` (`{ id, key }`);
  - `onTap`.
- `PaintPots` takes `pots`, `selected`, `numbers`, `colours`, `hint` (a counter) and `onPick`.
  Its wiggle runs with `el.animate` on the DOM, so it causes no re-render.
- `PICTURES` is module data, built once at import.

### 4.3 Data model

- **`Picture`:**
  - fields: `{ id, name, clip, parts, details, trims, motion, scene }`;
  - `parts` are painted in order, so a later part sits on top (a belly over a body);
  - `details` are ink lines that are never coloured;
  - `trims` are fixed fills that are never tapped (eyes, through `eye` / `dotEye`).
- **`PicPart`:** `{ id, name, colour: PaintColorId, shape: Shape, at }`.
  - `colour` is the "real" colour, used by Paint by Number and the finished cheer.
  - `at` is the hand point and the place where the label sits.
- **The eight pictures** (`clip` = `name-<id>`):

| Id        | Motion | Scene | Parts (colour)                                                        |
| --------- | ------ | ----- | --------------------------------------------------------------------- |
| fish      | swim   | sea   | tail orange, fins red, body yellow, stripe blue                       |
| butterfly | fly    | sky   | wing-tl pink, wing-tr pink, wing-bl purple, wing-br purple, body blue |
| turtle    | walk   | park  | legs green, head green, shell orange, panel yellow, rim red           |
| owl       | fly    | sky   | wings purple, body blue, belly yellow, eyes orange, beak red          |
| frog      | hop    | park  | legs green, body green, eyes yellow, belly yellow                     |
| whale     | swim   | sea   | tail blue, body blue, belly yellow, fin purple, spout green           |
| duck      | swim   | sea   | body yellow, head yellow, beak orange, wing green                     |
| lion      | walk   | park  | mane orange, ears yellow, face yellow, muzzle pink                    |

- **`checkPictures(has)`** (`pictures.ts:485`) checks:
  - each picture has a name line and unique part ids;
  - each part is at least `MIN_PART` (40) units on its short side;
  - each part is on the page;
  - each hand point is inside its part's box.

  **It has no caller in the repo**, so the check must be run by hand today. It does not catch
  an `at` point that is covered by a later part (see section 10).

- **Paints.** `PaintId = PaintColorId | PatternId`.
  - `potClip(p)` returns the pattern's `mf-pat-*` clip, or `friends-is-<colour>`.
  - `paintFill(p, uid)` returns `url(#<uid>-pat-<p>)` or the colour's fill.
  - The `"rainbow"` pattern is special: `PaintPicture` gives each part its own gradient
    (`url(#<uid>-rb-<partId>)`), so the rainbow runs across that part alone.

### 4.4 Component tree

```
(round of a painting game)
  NgStage world=<StudioWorld/> | <SCENE_WORLD[scene]/> | <NightWorld/>
    .ps-board
      .ps-frame (.ps-frame--mosaic) > .ps-easel > .ps-pic
          PaintPicture(pic, paint, pops, labels?, wrong?, onTap, className "ps-svg")
            <defs> PatternDefs(uid) + rainbow gradients + clipPaths </defs>
            per part: path (blank or paint, data-part, role=button, tabIndex) + pop motion.circle + ink
            details, trims, then labels (g.ps-label)
            data-at circles (hand targets)
      PaintPots(pots, selected, numbers?, colours?, hint, onPick)
        div.ps-pots(--many|--few)[role=radiogroup] > button.ps-pot(.is-on)[data-pot] > Pot (svg.ps-pot-svg)
Library card: IconFrame(bg) > PaintPicture (still) / the game's own drawing
```

### 4.5 Shared code used

- `shared/art/paintColors`: `PAINT_COLORS`, `RAINBOW_ORDER`, `PaintColorId`, `OUTLINE_INK`.
  Pots and words match Color & Paint.
- `shared/worlds/NgWorlds` (`PlayroomWorld`, `ParkWorld`) and `shared/worlds/RocketParts`
  (`SpaceWorld`).
- The magic-colours kit: `SeaWorld` and `SkyWorld` from `components/McWorlds.tsx`. Through
  `inMgc` they are wrapped in `.mgc-game`, so the `--mgc-*` units apply. See
  `../magic-colours/game-dev/README.md`.
- `shared/utils/pointer` (`toRootPoint`) in `svgPointIn`.
- framer-motion: the pop circle and the wrong flash.

## 5. Round lifecycle

Not applicable to the kit itself. A painting round follows these steps:

1. **Intro.** The intro plays after about 450 ms.
2. **Hand.** `useIdleHand` arms the hand. The hand goes from the pot (`[data-pot]`) to the next
   part, through `svgPointIn(stage, svg, part.at)`.
3. **Pick a pot.** `onPick(p)` runs. The game plays `potClip(p)`.
4. **Tap a part.**
   1. `PaintPicture` calls `onTap(part, at, el)`. `at` is in drawing units. On a keyboard press
      it is the part's `at`.
   2. The game sets `paint[part.id]` and `pops[part.id] = { at, key, prev }`.
   3. `PaintPicture` grows the clipped circle from `at` to `reach(part, at)` over `prev`.
5. **Finish.** When every part is painted, the game runs its "name, then come alive" effect and
   `finish`.

The game docs describe each round in detail.

## 6. Lessons (split games only)

Not applicable to the kit. Each of the three games is split into three lessons; see their docs.

## 7. Audio

The kit defines clip ids but plays nothing itself.

- **Picture names:** `name-fish`, `name-butterfly`, `name-turtle`, `name-owl`, `name-frog`,
  `name-whale`, `name-duck`, `name-lion` (`public/audio/names/`). All eight files exist.
- **Pattern pots:**
  - `mf-pat-stripes`, `-dots`, `-stars`, `-hearts`, `-zigzag`, `-glitter`, `-rainbow`;
  - they are listed in Magic Fill's `NEW-CLIPS.json`;
  - the files are in `public/audio/magic-fill/`.
- **Colour pots:** `friends-is-<colour>` through `colourWordClip` (`public/audio/friends/`).
- **`NEW-CLIPS.json`** lists 10 `name-*` lines, and every file now exists. In
  `src/playlab/shared/audio/manifest.json`, these entries still carry `speakUntilRecorded: true`:
  - `name-fish`, `name-butterfly`, `name-turtle`, `name-owl`, `name-duck`;
  - `name-heart`, `name-tree`, `name-star`, `name-moon`, `name-flower`.

  The MP3 plays, because the flag only matters when the file fails. `voice.ts:28–29` says to
  remove the flag once the recording is installed.

## 8. Styling and layout

- **File:** `styles/paint-studio.css` (195 lines).
- **Prefix:** `ps-` (unique). Glow Studio also sets `ps-game` on its root.
- **Units:**
  - `--ps-pot: min(15.5cqh, 9cqw)` on `.ps-game`;
  - everything else is in `ng` container units.
- **Layout:**
  - `.ps-board` is a flex row: the picture, then the pots.
  - `.ps-frame` has a 4/3 aspect ratio. `.ps-frame--mosaic` uses 372/292.
  - `.ps-easel` draws the taped paper (`::before` / `::after` are the tape).
  - `.ps-svg [data-at]:focus-visible` shows a focus ring.
- **Pots:**
  - `.ps-pots` is a grid. `--few` is used for 4 pots or fewer.
  - `.ps-pot.is-on` lifts the picked pot and draws a ring.
- **Card miniature:** `.ps-mini` and `.ps-mini-pic`.
- **Breakpoints:**
  - `@container ng (max-height: 520px)` (line 163): a phone on its side, with smaller gaps and
    `--ps-pot: min(17cqh, 9cqw)`.
  - `@container ng (orientation: portrait)` (line 177): the picture on top and the pots in
    rows of 4 (or 3 for `--few`). The board stands lower here (`.ps-game .ng-main` starts at
    `124px + 5.6cqh`): the instruction bar is under the pills on an upright screen and the
    paper's tape reaches above its frame. `.ps-board` is `justify-content: safe center`, so
    pots that are taller than the room left spill down into the floor, never up under the bar.
- **Motion:**
  - The pattern fills are static (comment in `PatternDefs.tsx`): a moving fill would repaint
    the whole part.
  - The pot wiggle uses the Web Animations API on `transform`.

## 9. How to extend

- **Add a picture:**
  1. In `constants/pictures.ts`, add the id to `PicId` and a `PICTURES` entry.
     - List the parts from back to front.
     - Give each part an `id`, `name`, `colour` (a `PaintColorId`), `shape` (built with the
       `shapes.ts` helpers) and an `at` point that stays visible.
     - Also give the picture `details`, `trims`, `motion` and `scene`.
  2. Add the `name-<id>` clip to `manifest.json` and `public/audio/names/`.
  3. Run `checkPictures(has)` by hand (nothing calls it today).
  4. Open the picture and tap every part. The check cannot see a hand point hidden under a
     later part.
  5. Use the picture in a game's `ROUNDS` (Magic Fill) or `DOT_ROUNDS` / `NUMBER_ROUNDS`
     (Paint by Number).
- **Add a pattern pot:**
  1. Add the id to `PatternId`, `PATTERNS` (label, `mf-pat-*` clip, base and motif colours) and
     `PATTERN_POTS`.
  2. Add a `<pattern id={`${uid}-pat-<id>`}>` in `PatternDefs.tsx`.
  3. Record the clip and add it to Magic Fill's `NEW-CLIPS.json`.
- **Add a scene for "Bring It Alive":** extend `Scene` and `SCENE_WORLD`. If the world comes from
  magic-colours, wrap it with `inMgc`. Then add the exit motion in Magic Fill's `EXITS`.
- **Add a game on the kit:**
  1. Render `PaintPicture` and `PaintPots` inside an `NgStage` round.
  2. Use `svgPointIn` for the hand and `lineText` for the guide bar.
  3. Put the root `div` in `apa-game ps-game` so `--ps-pot` applies.

Keep these in sync:

- `PICTURES` ↔ `name-*` clips ↔ the games' round lists ↔ the self-checks;
- `PATTERNS` ↔ `PatternDefs` ↔ `mf-pat-*` clips.

## 10. Gotchas

- **SVG ids must be unique per drawing.** Every `PaintPicture` and every `Pot` builds its own
  `uid` from `useId()`, because SVG ids are document-wide. Do not hard-code pattern ids.
- **Every pot repeats all the pattern defs.** Each `Pot` renders a full `PatternDefs`, so seven
  pots carry seven copies of every pattern.
- **`checkPictures` cannot see covered hand points.** It checks only that `at` is inside the
  part's own bounding box. A later part drawn on top (a belly over a body) can hide that point.
  The hand would then tap the wrong part, and a keyboard press would start the pop under the
  top part.
- **`boxOf` measures loosely.** `shapes.ts` `path()` takes the box from every number in the
  path, control points included (the same as magic-colours `boxOf`). The size check therefore
  measures a box that can be larger than the drawn part.
- **Keyboard taps have no real point.** `pointIn` returns `p.at` when `e.detail === 0`
  (a keyboard press).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/paint-studio/constants/pictures.ts:485` — `checkPictures()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `paints.ts:10 PatternId`, `paints.ts:14 PatternInfo`, `paints.ts:89 isPattern`, `pictures.ts:40 Trim`, `pictures.ts:481 MIN_PART`, `shapes.ts:11 Box`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (1 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `components/PaintPicture.tsx:205`: labels are drawn in `<g className="ps-label">`, but no CSS
  rule uses `ps-label`. Harmless. Drop the class, or keep it as a hook.
- `src/playlab/shared/audio/manifest.json`: the 10 `name-*` clips from this kit's
  `NEW-CLIPS.json` still carry `speakUntilRecorded: true` although their MP3s exist. Remove the
  flag, as `voice.ts:28–29` says.

### Duplication

- `components/PaintPicture.tsx:39–54`: `reach()` and `pointIn()` are copied line for line from
  `src/playlab/shared/kits/magic-colours/components/VehiclePicture.tsx:28–44`. Move both into
  one shared module.
- `constants/shapes.ts:20–60` (`circle`, `rrect`, `path`, `merge`) do the same job as the
  shape helpers in `src/playlab/shared/kits/magic-colours/constants/vehicles.ts:126–160`. Share
  one shape module.
- `constants/paints.ts:92`: `colourWordClip` (`friends-is-<c>`) duplicates magic-colours'
  `colourClip` (`rounds.ts:147`) for the paint colours.
- The kit lacks the round logic all its games share. This is the biggest duplication in the
  group, and it is copied in five rounds:
  - the intro timer;
  - the "name, then come alive" effect (`said` / `shown` / `go` with three timers);
  - the `JOY` tween;
  - the rAF hand placement.

  The copies are in `FillRound.tsx`, `NumberRound.tsx`, `MosaicRound.tsx`, `TraceRound.tsx`
  and `MirrorRound.tsx`, plus `ColourRound.tsx` in magic-colours. Add `useNameThenAlive` and
  `useHandBetween` hooks here (see the game docs).

- `checkPictures` (`constants/pictures.ts:485`) has no caller in the repo, so the data is never
  actually checked. Run it from a shared check script or a test.

### Oversized / mixed responsibilities

- `constants/pictures.ts` is 502 lines of drawing data. That is acceptable for data. If more
  animals are added, split it into one file per picture.
- `PaintPicture` (`components/PaintPicture.tsx:64–243`, about 180 lines) is one memoised SVG
  render with several layers: paint, pops, wrong flash, ink, labels, hand targets. It is
  readable. Split the layers into small sub-components if it grows.

### Security

None found. The kit is client-only and has no `innerHTML`, fetch or storage.

### Other issues noticed

- `components/PaintPots.tsx:21–25`: every `Pot` renders a full `PatternDefs` (seven patterns, a
  gradient and the blank), even for a plain colour pot. That is 7 × 10 defs in the pot grid.
  Render one `PatternDefs` per `PaintPots` and pass its `uid` down. Low, a DOM-size cost.
- `components/PsWorlds.tsx:5`: one kit imports another kit's component file (magic-colours
  `McWorlds`). It works, but it ties the two kits' CSS together (see section 10). Moving
  `SeaWorld` / `SkyWorld` to `shared/worlds/` would remove the coupling.
- `constants/pictures.ts:485`: `checkPictures` does not detect a hand point `at` that is
  covered by a later part (section 10).
