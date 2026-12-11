# Magic Colours / Paint My Ride (series kit) — developer notes

> Folder: `src/playlab/shared/kits/magic-colours/` · Root: `series.tsx` (`ColoursRoadGame`, `ColoursSeaGame`, `ColoursSkyGame`, `ColoursSpaceGame`, `ColoursEmergencyGame`, `ColoursBuildGame` = `makeColours(theme, title, storeKey)`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

This is a colouring book that colours itself, for three-year-olds. The Library shows it as the
**Paint My Ride** series. The kit's own name in code is "Magic Colours" (`mgc-`).

A vehicle drawn in black lines rolls in (aircraft and spacecraft float in). Each blank part has
a lined-paper pattern. The voice says the vehicle's name and "Tap each part!". When the child
taps a blank part:

- its colour spreads out from the finger, clipped to the part;
- a small burst shows;
- the colour is named ("That one is red.").

A coloured part ignores further taps. When the last part is coloured:

- the vehicle's name is said again;
- it "comes alive": it drives, sails, flies or rises away (`Exit`);
- the round is won.

There are no wrong taps and no misses, so every run ends on 3 stars.

The kit is a set of themes, and each theme is its own Library card (`NgShell single`, no module
picker). One run plays every vehicle of the theme (`roundsOf(theme)`):

| Card id             | Title                       | Theme       | Vehicles (rounds)                                                              | World        |
| ------------------- | --------------------------- | ----------- | ------------------------------------------------------------------------------ | ------------ |
| `colours-road`      | Paint My Ride: On the Road  | `road`      | car, bus, taxi, school-bus, ice-cream-van, scooter (6)                         | `RoadWorld`  |
| `colours-sea`       | Paint My Ride: Sea          | `sea`       | boat, speedboat, fishing-boat, submarine, ship, ferry (6)                      | `SeaWorld`   |
| `colours-sky`       | Paint My Ride: Sky          | `sky`       | plane, helicopter, biplane, balloon, airship (5)                               | `SkyWorld`   |
| `colours-space`     | Paint My Ride: Space        | `space`     | rocket, shuttle, satellite, moon-buggy, ufo (5)                                | `SpaceWorld` |
| `colours-emergency` | Paint My Ride: Emergency    | `emergency` | fire-engine, police-car, ambulance, rescue-helicopter, lifeboat, tow-truck (6) | `RoadWorld`  |
| `colours-build`     | Paint My Ride: Construction | `build`     | digger, dump-truck, crane, cement-mixer, bulldozer, road-roller (6)            | `SiteWorld`  |

There are 34 vehicles in all. Each vehicle has 4–6 parts.

Other code that uses this kit:

- `src/playlab/shared/kits/paint-studio/components/PsWorlds.tsx:5` imports `SeaWorld` and
  `SkyWorld` from `components/McWorlds.tsx`. Magic Fill's "Bring It Alive" scenes use them.
- `src/playlab/games/paint-number/constants/mosaics.ts:86` uses this kit's clip `mgc-name-boat`.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                                     |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | lines 1018–1069: `colours-road`, `-sea`, `-sky`, `-space`, `-emergency`, `-build`; `category: "cognitive"`, shown                                                                                                                                        |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                                                                                                                                |
| `src/constants/shelfTitles.ts`                           | "Paint My Ride" (category `creativity`), lines 226–236. The admin Library also has it in `GAME_SERIES` (`src/features/super-admin/library/ContentLibraryAdmin.tsx:576`), and it is filtered out of `LESSON_SERIES` at line 781 so it is not listed twice |
| `src/features/super-admin/library/GamePlayer.tsx`        | `colours-road` at line 387, the other five at 399–415 → `Colours*Game` from `@shared/kits/magic-colours/series`                                                                                                                                          |
| `src/playlab/shared/constants/howToPlay.ts`              | lines 228–233 ("Tap each part to colour it." + "Then watch it drive away! / sail / fly / zoom / rush off to help!"); all six in `GATED_GAMES` (912, 916–920), none in `LESSON_HOME_GAMES`                                                                |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | imports at 110 and 123–128; map at 266 and 277–281 → `Colours*Icon` (`McSceneIcon`)                                                                                                                                                                      |
| `src/playlab/playlab.css`                                | line 58: `@import "./shared/kits/magic-colours/styles/magic-colours.css";`                                                                                                                                                                               |
| `public/audio/magic-colours/`                            | `mgc-*` clips (names, `tap-each`, `is-white/black/grey`, mode lines, `pmr-welcome`)                                                                                                                                                                      |
| `public/audio/friends/` (Color & Shape Friends)          | `friends-is-<colour>` (`is-red.mp3` …) for the 7 paint colours                                                                                                                                                                                           |

## 3. File map

- `series.tsx` (120 lines): the six card exports.
  - `makeColours` (lines 21–47) builds each game.
  - The `Colours*Icon` wrappers (61–120) call `McSceneIcon` with a vehicle, the parts drawn
    coloured, and a scene.
- `constants/rounds.ts` (181 lines): the theme data.
  - Header doc. `ModuleId` (39), `MODULE_IDS` (40), `MODULES` (51), `moduleOf` (103), `VOICE` (109).
  - `ROUNDS` (112), `roundsOf` (129), `nameClip` (132), `TAP_CLIP` (134), `PAINT` (136).
  - `colourClip` (147), `MIN_PART` (150), `checkRounds` (155).
- **`constants/vehicles.ts` (1,556 lines, the biggest file)**: the drawings, as data.
  - Types: `ART_W` 400, `ART_H` 250, `McColour`, `mcFill`, `Box`, `Shape`, `Part`, `Exit`,
    `Terrain`, `Vehicle`.
  - Helpers (126–192): `boxOf`, `path`, `circle`, `rect`, `union`, `hub`, `wheel`, `wheels`,
    `hubcaps`.
  - Shared shapes: `CAR_*`, `BUS_*`, `HELI_*`, `HULL`, `TRUCK_*`.
  - The 34 vehicles run from `CAR` (254) to `ROAD_ROLLER` (1499). The `VEHICLES` record is at 1521.
- `components/ColourRound.tsx` (225 lines): the round.
  - Timing and motion: `NAME_MS`, `ALIVE_MIN_MS`, `ALIVE_LATEST_MS`, `EXITS`.
  - `ColourRoundOf` (67–215).
  - `THEME_ROUNDS` (218).
- `components/VehiclePicture.tsx` (182 lines): the memoised SVG drawing.
  - It draws blank patterns, the clipped colour pops and the ink lines.
  - Every part is a button, with `data-part` and `data-at` targets.
- `components/McMinis.tsx` (24 lines): `ModuleMini`, the first vehicle with half its parts
  coloured (`HALF`).
- `components/McWorlds.tsx` (200 lines): the scenery.
  - Pieces: `Sky`, `Hills`, `Town`.
  - Worlds: `RoadWorld`, `SeaWorld`, `SkyWorld`, `SpaceWorld`, `SiteWorld`.
  - Lookups: `WORLDS` by terrain (184), `THEME_WORLD` by theme (193).
- `components/McSceneIcon.tsx` (118 lines): the Library card. Inline SVG, because the Library
  page does not load `playlab.css`.
- `styles/magic-colours.css` (333 lines): prefix `mgc-`.
- `HOW-TO-PLAY.json`: kit-level notes. They are stale: the module keys `roads` and `sky-sea` are
  no longer the theme ids.
- `NEW-CLIPS.json`: `mgc-tap-each`, `mgc-is-white`, `mgc-is-black`, `mgc-is-grey`. All are
  recorded now.
- `cards/colours-<theme>.how-to-play.json` and `cards/colours-<theme>.new-clips.json`: one pair
  for each card. The new-clips files list the vehicle name lines, and `build` also lists
  `mgc-mode-build`.

## 4. Architecture

### 4.1 Screen flow

`NgShell` (`src/playlab/shared/kits/ng/components/NgShell.tsx`) runs `guided` and `single`:

```
home (Play card, ModuleMini) --Play (How to Play gate)--> play: vehicle 0 … vehicle N-1 --> complete
```

- `useGameSession` buckets `menu` / `play`. `onHistoryPop` is the shell's `handlePop`, and
  `onEnter` is `toHome`.
- Each round is keyed `${theme}-${round}`, so each vehicle mounts a fresh `ColourRoundOf`.
- The home screen and the star card stand in `THEME_WORLD[theme]`.

### 4.2 State

- **Store.** Built in `makeColours` by `createModuleStore(storeKey, [theme], roundsOf(theme))`.
  - Store keys: `colours-road-progress`, `colours-sea-progress`, `colours-sky-progress`,
    `colours-space-progress`, `colours-emergency-progress`, `colours-build-progress`.
  - Fields: `screen`, `module`, `round`, `misses`, `best`.
  - Actions: `setScreen`, `toHome`, `start`, `advance`, `miss`, `restart`, `record`.
  - `partialize` keeps `best` only. `merge` uses `numberMap(..., 1, 3)`. There is no version.
- **`ColourRoundOf` local state:**
  - `coloured`: the set of part ids.
  - `pops`: part id → the tap point, in drawing units.
  - `line`: the clip ids shown in the guide bar. It starts as `[name, "mgc-tap-each"]`, then
    holds each colour line, then the name again.
  - `alive`: true once the exit animation runs.
  - `hand`.
  - `done` is derived: `coloured.size === parts.length`.

### 4.3 Data model

`vehicles.ts`:

- `Part = { id, name, colour: McColour, shape: Shape, at: [x, y] }`.
  - `at` is where the hand taps, and where a keyboard press starts the pop.
  - `Shape = { d, box }`, where `box` is worked out by `boxOf(d)`.
- `Vehicle = { id, name, parts, details, trims?, exit, terrain, grounded }`.
  - `details` and `trims` are extra ink and fixed fills drawn over the parts.
  - `exit` is `drive | fly | rise | sail`.
  - `terrain` (`road | sea | sky | space | site`) picks the world.
  - `grounded` picks the `--ground` or `--air` layout.
- The drawing space is `ART_W × ART_H` = 400 × 250.
- `McColour` is one of the 7 `PaintColorId` paints (`shared/art/paintColors`) or
  `white | black | grey`.

`rounds.ts`:

- `ROUNDS[theme]` lists the vehicle ids in play order.
- `colourClip(c)` returns `friends-is-<c>` for the 7 paints, and `mgc-is-<c>` for white, black
  and grey.
- `nameClip(v)` returns `mgc-name-<v>`.

`checkRounds(has)` (`rounds.ts:155`, built on the `ng` kit's `roundChecker`) checks:

- 4–6 vehicles in each theme, and no vehicle in two themes;
- 4–6 parts in each vehicle, with unique part ids;
- every part box at least `MIN_PART` (46) units on its short side, and inside the drawing;
- the hand point inside its part's box;
- a name line for every vehicle and a colour line for every part;
- the mode, welcome and done lines.

**It has no caller in the repo**, so the check must be run by hand today. It needs a `has`
function, such as `(id) => id in manifest.clips`.

### 4.4 Component tree

```
Colours<Theme>Game = makeColours(theme, title, storeKey) → ColoursGame
  <div class="apa-game mgc-game">
    <NgShell guided single roundCount voice={{...VOICE, welcome: "pmr-welcome"}} modules=[moduleOf(theme)]
             rounds={[theme]: THEME_ROUNDS[theme]} Mini=ModuleMini world=<THEME_WORLD[theme]/>>
      play: ThemeRound → ColourRoundOf(module, round, title, onDone, onHome, onExitPortal)
        NgStage playClass "mgc-play mgc-play--ground|--air" world=<WORLDS[vehicle.terrain]/>
          overlay: celebration overlay + TeachingHand (fx = tx: a tap, not a drag)
          .mgc-board > .mgc-frame (picRef) > motion.div.mgc-vehicle(--ground|--air)
              VehiclePicture(vehicle, coloured, pops, onTap = tap, className "mgc-svg")
Library card: Colours<Theme>Icon → McSceneIcon(vehicle, done[], scene, uid)
```

### 4.5 Shared code used

- **`ng` kit:**
  - `NgShell`, `NgStage`, `createModuleStore`, `RoundProps`.
  - `useRoundCelebration` (`ng/components/NgKit.tsx:108`), for `solved`, `isSolved`, `burst`,
    `finish`, `say` and `overlay`.
  - `roundChecker` and `distinct`.
  - See `../ng/game-dev/README.md`.
- **Hooks and helpers:**
  - `shared/hooks/useIdleHand`: the first hint comes at once, then every 10 s.
  - `centreIn` and `TeachingHand`, for the hand.
- **Audio:**
  - `shared/audio/voice`: `playClip`, `playSequence`, `sayAfter`, `clipText`.
  - `shared/audio/sfx`: `playStarPop`, `playFanfare`.
- **Art:** `shared/art/paintColors`, for `PaintColorId` and `OUTLINE_INK`.
- **Worlds:** `shared/worlds/RocketParts` (`SpaceWorld`, reused for the space theme).

## 5. Round lifecycle

These steps are in `ColourRoundOf` (`components/ColourRound.tsx:67–215`).

1. **Roll in.**
   - The vehicle mounts at `x: -120%`. A `rise` vehicle mounts at `y: 60%` instead.
   - It tweens to `0, 0` over 0.9 s.
   - The cheer `cast` is the finished vehicle, drawn twice.
2. **Intro (lines 102–105).** After 500 ms, `playSequence([nameClip(id), TAP_CLIP])` plays. The
   guide bar shows the same two lines. This page does not use `usePlayPage`, so a tap does not
   cancel the intro.
3. **Hand.**
   - `useIdleHand(!!next && !solved, coloured.size)` arms it.
   - On the next animation frame, the hand is placed on the next blank part's `[data-at=id]`
     circle, using `centreIn`.
   - The hand moves on after every new colour.
4. **Tap (`tap`, lines 142–153).** A solved page or an already coloured part ignores the tap.
   Otherwise it:
   - adds the part to `coloured`;
   - stores the pop point;
   - sets `line = [colourClip]`;
   - calls `playStarPop()` and `playClip(colourClip(colour))`;
   - calls `burst(el)`.

   `VehiclePicture` then grows a `motion.circle`, clipped to the part, from the tap point. Its
   radius comes from `reach()`.

5. **Done effect (lines 109–140).** When every part is coloured:
   - `sayAfter(name)` queues the name after the colour line.
   - At `NAME_MS` (900 ms) the bar shows the name.
   - The vehicle comes alive with `go()` once the name has been said and `ALIVE_MIN_MS`
     (1800 ms) has passed, or at the latest after `ALIVE_LATEST_MS` (4200 ms).
   - `go()` sets `alive`, calls `playFanfare()`, then `finish(picRef.current)`.
6. **Exit.** `animate` switches to `EXITS[vehicle.exit]`. These are three-keyframe tweens for
   drive, sail, fly and rise. `finish` runs the celebration (correct sound, then the cheer line).
   `onDone` fires after `ROUND_MS` and the cheer.
7. **Advance and end.**
   - `NgShell.advance()` mounts the next vehicle.
   - After the last vehicle, `NgComplete` shows 3 stars (there are never any misses) and plays
     `mgc-done`.
   - `record` saves `best`.

## 6. Lessons (split games only)

Not applicable. Each theme is its own card through `series.tsx`. None of the cards is in
`gameLessons.ts`.

## 7. Audio

- **Welcome.** `pmr-welcome`, set in `series.tsx:36`. It replaces `VOICE.welcome`, so the clip
  `mgc-welcome` is never played.
- **Done.** `mgc-done`.
- **Mode lines** (`MODULES[].clip`):
  - `mgc-mode-roads` (the legacy id for theme `road`);
  - `mgc-mode-sea`, `mgc-mode-sky`, `mgc-mode-space`, `mgc-mode-emergency`, `mgc-mode-build`.
- **Vehicle names.** `mgc-name-<vehicle>` for all 34. `paint-number` also uses `mgc-name-boat`.
- **Prompt.** `mgc-tap-each` ("Tap each part!").
- **Colours.**
  - `friends-is-red|yellow|green|blue|orange|pink|purple` (Color & Shape Friends' lines,
    "That one is red.");
  - `mgc-is-white|black|grey`.
- **Cheers.** From `useRoundCelebration` (`cheerSeed: round + 31 + themeIndex * 6`).
- **SFX.** `playStarPop` on each part, `playFanfare` when the vehicle comes alive, and the
  correct sound from the celebration.
- **Music.** None of its own.
- **Recording status.** All the clips above have MP3 files (checked against `public/`).
- **Orphan clips.** `manifest.json` still lists these old clips, and their files exist in
  `public/audio/magic-colours/`, but no code uses them:
  - `mgc-balloon`, `mgc-boat`, `mgc-bus`, `mgc-car`, `mgc-fire-engine`;
  - `mgc-helicopter`, `mgc-mode-sky-sea`, `mgc-plane`, `mgc-tractor`.

## 8. Styling and layout

The stylesheet is `styles/magic-colours.css` (333 lines). Its prefix is `mgc-`, which is unique.
`paint-studio` reuses the class `.mgc-game` on purpose to size the borrowed worlds
(`PsWorlds.tsx:27–31`).

- **Units.** Everything is in `ng` container units.
  - `.mgc-game` sets `--mgc-floor: 4cqh` (the board's bottom edge) and `--mgc-road: 14cqh` (the
    road or sea height).
  - The same two numbers place the scenery, so wheels stand on the road and hulls sit in the
    water.
- **Frame.** `.mgc-frame` is `width: min(100%, 92cqw, 150cqh)` and `height: min(100%, 64cqh)`.
  `.apa-game .mgc-play .ng-main` moves the board above the floor.
- **Layout.** `mgc-play--ground` and `mgc-play--air` pick the vertical placement.
- **Breakpoints.**
  - `@container ng (max-height: 520px)` (line 283) is for a phone on its side.
  - `@container ng (orientation: portrait)` (line 301) sets `top: 140px` on the board (line 308),
    to clear the guide bar.
- **Animation.**
  - Clouds drift with `mgc-drift`, a 70 s transform animation.
  - The vehicle's entrance and exit are framer-motion tweens on `x` and `y`.
  - The colour pop is a framer-motion `r` on an SVG circle.
- **Patterns.** `VehiclePicture` uses `useId()` for its pattern and clip ids, so two drawings on
  one page do not clash. `McSceneIcon` takes an explicit `uid` for the same reason.

## 9. How to extend

**Add a vehicle to a theme:**

1. In `constants/vehicles.ts`:
   - add the id to `VehicleId`;
   - draw it: 4–6 `Part`s with `id`, `name`, `colour`, `shape` and `at`, plus `details`,
     optional `trims`, `exit`, `terrain` and `grounded`;
   - add it to `VEHICLES`.
2. Use the helpers: `path`, `circle`, `rect`, `union`, `wheel`/`wheels` and `hubcaps`.
3. Add the id to `ROUNDS[theme]` in `rounds.ts`. A theme may have 4–6 vehicles, and
   `roundsOf` follows.
4. Add `mgc-name-<id>` to `manifest.json`, `public/audio/magic-colours/` and that card's
   `cards/colours-<theme>.new-clips.json`.
5. Run `checkRounds(has)` by hand. Nothing calls it today. Then look at the drawing at a phone
   size: the 46-unit check uses the path's bounding box (see section 10).

**Add a theme (a new Paint My Ride card):**

1. Add the id to `ModuleId` / `MODULE_IDS`, a `MODULES` entry (name, tag, accent, edge,
   `mgc-mode-<id>`) and a `ROUNDS` list.
2. If no existing terrain fits, add a world in `McWorlds.tsx` and add the theme to
   `THEME_WORLD`. `THEME_ROUNDS` is built from `MODULE_IDS` automatically.
3. In `series.tsx`, add `Colours<X>Game = makeColours("<id>", "Paint My Ride: …", "colours-<id>-progress")`
   and a `Colours<X>Icon` (pick a vehicle, the parts to show coloured, and a `scene`).
4. Wire the card: `games.ts`, `GamePlayer.tsx`, `GameSceneIcons.tsx`, `howToPlay.ts` (steps plus
   `GATED_GAMES`), `shelfTitles.ts` "Paint My Ride", and the `GAME_SERIES` "Paint My Ride" ids in
   `ContentLibraryAdmin.tsx`.
5. Add the `cards/colours-<id>.how-to-play.json` and `.new-clips.json` notes.

**Add a colour:** extend `McColour` / `mcFill` in `vehicles.ts`. Then either add it to the
`PAINT` set (if it is a `PaintColorId` with a `friends-is-*` line), or record `mgc-is-<colour>`.

**Change timings:** change `NAME_MS`, `ALIVE_MIN_MS`, `ALIVE_LATEST_MS` and the `EXITS`
durations at the top of `ColourRound.tsx`. Each exit has three keyframes, so it must stay a
tween (`GAME_DEV.md`: a spring takes exactly two).

Keep these in sync:

- `ROUNDS` ↔ `VEHICLES` ↔ the `mgc-name-*` clips;
- `MODULES` clips ↔ the manifest;
- the theme titles in `series.tsx` ↔ `games.ts`;
- the steps in `howToPlay.ts` ↔ `cards/*.how-to-play.json`.

## 10. Gotchas

- **The part-size check can pass a part that is too small.** `boxOf` (`vehicles.ts:126`) reads
  every number in the path, Bézier control points included. A curved part's box can therefore
  be larger than the part, and `checkRounds`' 46-unit rule can pass a part that is smaller on
  screen.
- **The welcome line is overridden.** `VOICE.welcome` (`mgc-welcome`) is always replaced by
  `pmr-welcome` in `series.tsx:36`. Change the welcome there.
- **The road theme's mode clip has a legacy id.** It is `mgc-mode-roads` (`rounds.ts:58`), not
  `mgc-mode-road`. Do not "fix" the id without also renaming the clip in `manifest.json`.
- **`EXITS` must stay tweens.** Its entries carry three keyframes and their own `transition`.
  A spring on them would break.
- **The drawing is memoised.** `VehiclePicture` is `memo`. Pass stable `coloured` and `pops`
  objects (new ones only on change), or every frame re-renders the SVG.
- **Keyboard taps start at the hand point.** `pointIn` returns `p.at` when `e.detail === 0`,
  so a keyboard press starts the pop at the hand point. Keep `at` inside the visible part.
- **The Library card draws its own copy.** `McSceneIcon` redraws the vehicle itself, scaled
  0.205, without `VehiclePicture` or CSS. A change to a vehicle's look shows on the card only
  through the shared `VEHICLES` data.
- **`PsWorlds.tsx` depends on this kit's CSS.** It wraps `SeaWorld` and `SkyWorld` in
  `.mgc-game` to get the `--mgc-*` variables. Renaming those variables breaks Magic Fill's
  "Bring It Alive" scenes.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/magic-colours/constants/rounds.ts:155` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `ColourRound.tsx:67 ColourRoundOf`, `McWorlds.tsx:89 RoadWorld`, `McWorlds.tsx:135 SpaceWorld`, `McWorlds.tsx:150 SiteWorld`, `rounds.ts:51 MODULES`, `vehicles.ts:44 Box`, `vehicles.ts:46 Shape`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (14 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `constants/rounds.ts:109`: `VOICE.welcome = "mgc-welcome"` is never used, because
  `series.tsx:36` always overrides it with `pmr-welcome`. Set `VOICE.welcome` to `pmr-welcome`
  and drop the override.
- `HOW-TO-PLAY.json`: its module keys `roads` and `sky-sea` do not match any theme id. The live
  steps are in `howToPlay.ts:228–233` and `cards/*.how-to-play.json`. Delete the file or
  update it.
- Nine `manifest.json` entries and their MP3s are no longer referenced by any code:
  - `mgc-balloon`, `mgc-boat`, `mgc-bus`, `mgc-car`, `mgc-fire-engine`;
  - `mgc-helicopter`, `mgc-mode-sky-sea`, `mgc-plane`, `mgc-tractor`.

  Remove them, or mark them as kept for later.

### Duplication

- `components/VehiclePicture.tsx:28–44`: `reach()` and `pointIn()` are copied line for line in
  `src/playlab/shared/kits/paint-studio/components/PaintPicture.tsx:39–54`. Move them into one
  shared module, for example `shared/art/svgPaint.ts`.
- `constants/vehicles.ts:126–160`: `boxOf`, `path`, `circle`, `rect` and `union` do the same job
  as `src/playlab/shared/kits/paint-studio/constants/shapes.ts` (`path`, `circle`, `rrect`,
  `merge`). Use one shape helper for both kits.
- `constants/rounds.ts:147`: `colourClip` duplicates paint-studio's `colourWordClip` (`friends-is-<c>`).
- `components/ColourRound.tsx:109–140`: the "name, then come alive" effect (`said`, `shown`,
  `go`, three timers) is copied in Magic Fill (`FillRound.tsx:121–152`), Paint by Number
  (`NumberRound.tsx`, `MosaicRound.tsx`) and Glow Studio (`TraceRound.tsx`, `MirrorRound.tsx`).
  The rAF hand-placement effect is copied in the same files. Turn them into shared hooks, for
  example `useNameThenAlive` and `useHandOn`.
- `components/McWorlds.tsx:169` and `:174`: the traffic-cone SVG is written out twice. Use a
  small `Cone` component.
- `checkRounds` (`constants/rounds.ts:155`) has no caller in the repo, so the data is never
  actually checked. Run it from a shared check script or a test.

### Oversized / mixed responsibilities

- `constants/vehicles.ts` is 1,556 lines. It is all drawing data, so it is long rather than
  tangled, but it is hard to review. Split it per theme (`vehicles/road.ts`, `vehicles/sea.ts`,
  …), with the helpers in one module and `VEHICLES` assembled in an index.
- `ColourRoundOf` (`components/ColourRound.tsx:67–215`, about 150 lines) holds several
  separate jobs in one component:
  - the intro timer;
  - the done/alive timer machine;
  - tap handling;
  - hand placement;
  - render.

  The shared hooks named above would leave it at roughly 70 lines.

### Security

None found. The game runs only in the browser and has no fetch, `innerHTML` or URL input.
Progress is persisted through `createModuleStore` with a validating `merge`.

### Other issues noticed

- `constants/vehicles.ts:126`: `boxOf` counts control points. The minimum-size check
  (`rounds.ts:170`) therefore measures a box that can be larger than the drawn part (see
  section 10). Low risk today; it matters when new curved parts are added.
