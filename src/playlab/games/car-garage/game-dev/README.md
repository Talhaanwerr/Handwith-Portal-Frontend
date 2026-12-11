# Build-a-Car Garage — developer notes

> Folder: `src/playlab/games/car-garage/` · Root: `CarGarageGame.tsx` (`export function CarGarageGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

A garage yard (sky, a tool shed, dirt, a tyre stack, a tool box, a cone) with a yellow scissor lift
in the middle. The child picks one of two modules on the title screen; each module is **4 rounds**
(`ROUND_COUNT` from `src/playlab/shared/kits/ng/constants/kit.ts`). Aimed at children from two.

- **Build the Car** (`build`) — a dashed "ghost" of a vehicle stands on the lift. The parts wait in
  a wooden tray (one body, four wheels, a roof, the windows). They must go on in a fixed order that a
  step strip above the car shows: body → 4 wheels → roof → windows. Only the current step's parts can
  be picked up; the rest are dimmed and disabled. Each wheel is counted aloud ("1" … "4") and a dot
  fills on the strip. Drag a part onto its glowing place, or just tap it and it flies there itself.
  Nothing can be wrong here: a part dropped anywhere else glides back. When the last part is on, the
  car opens its headlight eyes, smiles, "honks", says its name (car / van / bus) and drives down the
  ramp and off the stage. Rounds: red car, blue van, orange truck, green bus (`BUILD_ROUNDS`).
- **Missing Part** (`missing`) — a finished vehicle has lost one part; its place is outlined and
  glows. Three things sit in the tray: the right part and two things that could never go on a car
  (a square wheel, a train chimney, a sail, or a Twemoji hat / shoe / crown / flag / bone). Dragging
  or tapping the right part fixes the car (it smiles, honks, drives off). A wrong thing plays the
  wrong sound, the line "That does not go on a car!", glides home, shakes and is crossed out (it
  cannot be tried again); each wrong try is a miss. Rounds (`MISSING_ROUNDS`): purple car missing
  its near front wheel; yellow van missing its roof (the windows go with it); pink truck missing its
  windows; blue bus missing its headlights.

After 4 rounds the kit's star card shows 1–3 stars (`starsFor(misses)`: 0 misses → 3, 1–3 → 2,
more → 1). Build the Car never calls `onMiss`, so it always scores 3 stars.

## 2. How it is wired into the portal

| Where                                                                        | What                                                                                                                                                                                                                                                             |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                                     | `id: "car-garage"`, title "Build-a-Car Garage", `category: "cognitive"`, glyph 🚗. Hidden on the shelf automatically because it is split (`GAMES` sets `hidden: true` for any game in `GAME_LESSONS`); its code still plays at `/play/car-garage`.               |
| `src/constants/gameLessons.ts`                                               | `split("car-garage", …)`: `car-garage-build` "Build the Car" (key `build`), `car-garage-missing` "Missing Part" (key `missing`). Keys are the module ids.                                                                                                        |
| `src/constants/shelfTitles.ts`                                               | Shelf "Around Town" (`category: "world"`), via `range("car-garage", ["build", "missing"])`, next to feed-the-fish and sesame-activities lessons.                                                                                                                 |
| `src/features/super-admin/library/GamePlayer.tsx`                            | `"car-garage"` → `import("@games/car-garage/CarGarageGame").then((m) => ({ default: m.CarGarageGame }))`. Lessons resolve to this loader through `GAME_LESSON_BY_ID`.                                                                                            |
| `src/playlab/shared/constants/howToPlay.ts`                                  | `"car-garage"` entry with `default` lines and per-module lines for `build` and `missing`. In `GATED_GAMES` (the How to Play card opens from NgHome's `gate()` when a module card is tapped) and in `LESSON_HOME_GAMES` (a lesson opens on its own title screen). |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx`                     | `"car-garage": CarGarageIcon` (from `components/CarGarageIcon.tsx`); both lesson ids inherit it through `GAME_SCENE_ICONS`.                                                                                                                                      |
| `src/playlab/playlab.css`                                                    | `@import "./games/car-garage/styles/car-garage.css";`                                                                                                                                                                                                            |
| `public/audio/car-garage/`                                                   | 10 MP3s (welcome, done, mode-build, mode-missing, step-body, step-wheels, step-roof, step-windows, ask-missing, not-that).                                                                                                                                       |
| `public/audio/names/`, `public/audio/numbers/`, `public/audio/instructions/` | `car.mp3`, `van.mp3`, `bus.mp3`; `1.mp3`–`4.mp3`; `watch-carefully.mp3`.                                                                                                                                                                                         |
| `public/games/car-garage/`                                                   | none (all art is inline SVG or shared `Picture`).                                                                                                                                                                                                                |

## 3. File map

| File                                         | Purpose                                                                                                                                                                                                                                |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CarGarageGame.tsx`                          | Root. Renders `NgShell` (guided layout) with the store, `MODULES`, `VOICE`, the `ROUNDS` map (`build: BuildRound`, `missing: MissingRound`), `ModuleMini` and `<GarageWorld />`.                                                       |
| `store/carGarageStore.ts`                    | `useCarGarageStore = createModuleStore("car-garage-progress", MODULE_IDS)`.                                                                                                                                                            |
| `constants/rounds.ts` (287 lines)            | All round data and derived helpers: `MODULES`, `VOICE`, `NAME_CLIP`, `STEPS`, `PIECES`, `AXLES`, `BUILD_ROUNDS`, `MISSING_ROUNDS`, `missingChoices`, `missingOn`, `seatFor`, `currentStep`, and the self-check `checkRounds()`.        |
| `components/CarArt.tsx` (707 lines, largest) | The vehicle drawn from separate parts: geometry per body (`CAR_GEOM`), colours (`CAR_COLOURS`), spot boxes (`spotBox`, `boxVars`), `CarArt` (whole car, any parts on/off, ghosts, glow, face, driving) and `PartArt` (one loose part). |
| `components/BuildRound.tsx` (359 lines)      | One Build the Car round: placement logic, tray (`TrayPiece`), idle hand, finish and drive-off.                                                                                                                                         |
| `components/MissingRound.tsx` (343 lines)    | One Missing Part round: three choices (`ChoicePiece`, `ChoiceArt`), wrong marking, finish and drive-off.                                                                                                                               |
| `hooks/useCarDrag.tsx` (214 lines)           | The game's drag on `useDragDrop`: pick-up, the round's `judge` verdict per drop, flights to the car or home, tap-to-send, the carried/flying layer.                                                                                    |
| `components/CarBay.tsx`                      | `CarBay` (lift + animated car slot), `SpotBox` (a box laid over the car in car units), `useDriveOff` (the drive-down-the-ramp tween), `playHonk`, `DRIVE_MS`.                                                                          |
| `components/StepStrip.tsx`                   | `StepStrip` (the order body → wheels → roof → windows with wheel dots and ticks) and `PieceArt` (a part at its true aspect ratio; used by tray, strip, choices and minis).                                                             |
| `components/OddArt.tsx`                      | `OddArt` (square wheel, chimney, sail drawn here; hat/shoe/crown/flag/bone via `Picture`) and `ODD_NAME` (screen-reader names).                                                                                                        |
| `components/GarageWorld.tsx`                 | `GarageWorld` (the yard from the shared construction theme), `TyreStack`, `CarLift`.                                                                                                                                                   |
| `components/GarageMinis.tsx`                 | `ModuleMini` — each module in miniature for its home card and the star card.                                                                                                                                                           |
| `components/CarGarageIcon.tsx`               | Library card scene (inline SVG + `CarArt`, inline sizes only).                                                                                                                                                                         |
| `styles/car-garage.css` (506 lines)          | All `bcg-` rules: car motion, yard, board, step strip, tray, flights, minis, guided-layout and portrait overrides.                                                                                                                     |
| `NEW-CLIPS.json`                             | Recording notes for the 10 `bcg-*` clips (all now recorded and in the manifest). Nothing reads it.                                                                                                                                     |

There is no `HOW-TO-PLAY.json` in this folder; the How to Play text lives in `howToPlay.ts`.

## 4. Architecture

### 4.1 Screen flow

The screens are NgShell's, not the game's (see the kit doc):

```
home (title + 2 module cards) --tap card--> gate() How to Play --> play round 0..3 --> complete (stars)
   ^                                                                    |  Back pill      |  Pick another / Play again
   +--------------------------------------------------------------------+-----------------+
```

- `ModuleStore.screen`: `"home" | "play" | "complete"`; NgShell maps it to `useGameSession` buckets
  `home → "menu"`, otherwise `"play"`, with `onHistoryPop` = NgShell's `handlePop`, `onEnter: toHome`,
  `silentScreen: "home"`.
- A round calls `onDone` → `store.advance()`; after round 3 the store switches to `complete`.
- No break cards (`breakEvery` not set). `guided` is on: centred board, instruction in the top
  `GuideBar` next to the 4 stars, small guide in the corner.

### 4.2 State

Store: `store/carGarageStore.ts`, made by `createModuleStore` (`src/playlab/shared/kits/ng/store/createModuleStore.ts`).

| Field / action                                                                            | Meaning                                                                 |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `screen`                                                                                  | `"home" \| "play" \| "complete"`                                        |
| `module`                                                                                  | `"build" \| "missing" \| null`                                          |
| `round`                                                                                   | 0–3 within the run (4 → complete)                                       |
| `misses`                                                                                  | wrong drops/taps this run (only Missing Part adds any)                  |
| `best`                                                                                    | best stars per module (only persisted field)                            |
| `setScreen`, `toHome`, `start(m)`, `advance()`, `miss()`, `restart()`, `record(m, stars)` | see the kit doc; `advance`/`miss` ignore calls when `screen !== "play"` |

`persist` key `"car-garage-progress"`, no `version`, `partialize: { best }`, `merge` runs
`numberMap(asRecord(persisted)?.best, MODULE_IDS, 1, 3)` so unknown module ids or out-of-range stars
are dropped.

Local state that matters:

- `BuildRound`: `placed` (`Partial<Record<CarSpot, PieceId>>`, mirrored in `placedRef` so drops and
  taps read the latest value synchronously), `driving`, `hand`, `seats` (Map of seat elements).
  `filled`, `stepIx` (= `currentStep(filled)`), `step` and `built` are derived each render.
- `MissingRound`: `fixed` (+ `fixedRef`), `wrong` (indices crossed out), `driving`, `hand`, `gapRef`.
- `useCarDrag`: `flights` (parts in the air), `held` (size of the carried part), `slop` (drag start
  threshold, 20 % of the part's smaller side, at least 14 px), maps of targets and homes.
- `useSaidLine` (shared): the reaction line shown in the guide bar while it is said.

### 4.3 Data model

All in `constants/rounds.ts`, with the vehicle geometry in `components/CarArt.tsx`.

- `ModuleId = "build" | "missing"`, `MODULE_IDS`, `MODULES: ModuleInfo<ModuleId>[]` (name, tag,
  accent/edge colours, card clip `bcg-mode-*`). `VOICE = { welcome: "bcg-welcome", done: "bcg-done" }`.
- Vehicles: `CarBody = "car" | "van" | "truck" | "bus"` (`CAR_BODIES`), 7 colours `CAR_COLOURS`
  (`red orange yellow green blue purple pink`). The drawing is a 240 × 150 viewBox (`CAR_W`, `CAR_H`),
  wheels on y = 144 (`GROUND_Y`). Every part's place is a `Box` from `spotBox(body, spot)`;
  `CarSpot = "body" | "wheel-0".."wheel-3" | "roof" | "windows" | "lights"` (`ALL_SPOTS`, 8 places;
  wheel-0/1 near back/front, wheel-2/3 far back/front). `kindOf(spot)` → `PartKind`.
- `NAME_CLIP`: `car → name-car`, `van → name-van`, `bus → name-bus`; no truck (no recording exists).
- Build: `STEPS` (4: body, wheel, roof, windows, each with its clip), `PIECES` (7: body, wheel-a..d,
  roof, windows), `pieceKind`. Wheels go on through two axle targets, `AXLES` (`axle-back` →
  `[wheel-2, wheel-0]`, `axle-front` → `[wheel-3, wheel-1]`, far wheel first so a new wheel never
  hides behind one already on). `stepSpots`, `stepTargets`, `seatFor(target, filled)` (first free
  seat of a target) and `currentStep(filled)` (first unfinished step) are the whole rule set; the
  "answer" is derived from them, never stored. `BUILD_ROUNDS`: 4 entries `{ body, colour }`.
- Missing: `MISSING_ROUNDS`: 4 entries `{ body, colour, missing: CarSpot, odd: [OddThing, OddThing] }`.
  `missingOn(r)` = every spot except the gap (a missing roof also removes the windows).
  `missingChoices(round)` builds `[right, odd0, odd1]` and inserts the right one at
  `floor(unit(round * 17 + 5) * 3)` — for rounds 0–3 that is tray position 0, 2, 1, 2.
  `rightIndex(round)` reads it back. `Choice = { right: true, kind } | { right: false, odd }`.
- Self-check: `checkRounds()` (`constants/rounds.ts:320`) verifies 4 rounds per module, every spot box
  inside the drawing for every body, the step order and that the tray can finish every step in
  order, distinct bodies/colours, exactly one right choice per Missing round, no repeated odd thing,
  no repeated missing kind, and that the right answer does not always sit in the same tray slot.
  **Nothing in the repo calls it** (its comment says "Run by the harness", but no harness or script
  references it), so today it must be run by hand (for example from a scratch test that imports it and
  expects `[]`).

### 4.4 Component tree

```
CarGarageGame
└─ NgShell (title "Build-a-Car Garage", guided, voice=VOICE, store, modules=MODULES,
   │        rounds=ROUNDS, Mini=ModuleMini, world=<GarageWorld/>)
   ├─ NgHome (module cards with <ModuleMini id/>)           [kit]
   ├─ BuildRound / MissingRound (RoundProps: round, title, onDone, onMiss, onHome, onExitPortal)
   │  └─ NgStage (stageRef, playClass "bcg-play bcg-play--build|--missing", world=<GarageWorld/>,
   │     │         round, solved, say, overlay=[celebration, drag.layer(piece), TeachingHand])
   │     └─ .bcg-board
   │        ├─ .bcg-bay (boardRef — the star stamps here)
   │        │  ├─ StepStrip (body, colour, now=stepIx, wheelsOn)        [build only]
   │        │  └─ CarBay (slotRef, controls)
   │        │     ├─ CarArt (body, colour, on, ghost, glow, face, driving)
   │        │     ├─ SpotBox ×8 "bcg-seat" (where each part lands)       [build]
   │        │     └─ SpotBox "bcg-target" per eligible target / the gap
   │        └─ .bcg-tray
   │           ├─ build: 4 .bcg-bin (grid) → TrayPiece (memo) → PieceArt → PartArt
   │           └─ missing: ChoicePiece ×3 (memo) → ChoiceArt → PieceArt | OddArt (+ CrossMark when wrong)
   └─ NgComplete (stars, <ModuleMini/>)                       [kit]
```

### 4.5 Shared code used

- **NgShell kit** (`src/playlab/shared/kits/ng`): `NgShell` (screens, session, lesson handling),
  `NgStage` (chrome: world, guide, guide bar/stars, Back and Back to Games pills),
  `useRoundCelebration` (`burst`, `finish`, `say`, `overlay`, `solved`), `centreIn`, `sayNumber`,
  `createModuleStore`, `ROUND_COUNT`, `roundChecker`, `distinct`, `RoundProps`, `ModuleInfo`,
  `GameVoice`; CSS classes `ng-mini`, `ng-cast`, `ng-cross`, `.ng-root--guided`, `.ng-teacher-slot`.
- **Hooks**: `useDragDrop` (inside `useCarDrag`), `useIdleHand` (hint timing), `useSayOnEnter`
  (round's first line), `useScheduler` (all game timers), `useSaidLine` (reaction lines in the guide
  bar; also used by sock-case).
- **Components / art**: `TeachingHand`, `CrossMark`, `Picture` (Twemoji odd things),
  construction world pieces `SiteSky`, `ToolShed`, `DirtGround`, `ToolBox`, `TrafficCone` and palette
  `C` (`src/playlab/shared/worlds/construction`).
- **Utils**: `unit` (`@shared/utils/hash`, choice order), `shake` (`@shared/utils/shake`),
  `cssVars` (`@shared/styles/cssVars`).
- **Audio**: `clipText`, `sayAfter` (`@shared/audio/voice`); SFX `playSnapSound`,
  `playIncorrectSound`, `playPickUpSound`, `playThudSound`, `playClickSound` (`@shared/audio/sfx`).
- `GameLesson` is used only through NgShell (`useGameLesson`).

## 5. Round lifecycle

Both rounds are remounted per round (NgShell keys them `${module}-${round}`).

**Build the Car (`BuildRound`)**

1. Mount: `useSayOnEnter([STEPS[0].clip])` says "Put the body on the lift!" 450 ms after entry.
   The guide bar shows `saidLine ?? say(clipText(step.clip))`.
2. Idle hand: `useIdleHand(!built && !drag.busy, filled.size)` — instant for the game's first hint,
   10 s idle after that; the clock restarts after each placed part. An effect measures the next
   free piece (`homeOf(nextPiece)`) and the next target (`targetOf(nextTarget)`) with `centreIn` on
   a rAF and on resize, and mounts `TeachingHand`. For `round > 0` it also says
   `instr-watch-carefully` through `useSaidLine`.
3. Input: `TrayPiece` `onPointerDown` → `drag.pickUp` (only for the live step; blocked once
   `built`). On drop over an eligible target, `useCarDrag` calls `judge(piece, target)` → `place()`.
   A tap calls `tap(piece)` (ignored if `tookClick()` says it was a drag), which picks the first
   eligible target, runs `place()` and `send(piece, seat)` to fly the part there.
4. `place(piece, target)`: re-derives the current step from `placedRef`, rejects a wrong kind or
   target, takes `seatFor(target)`, updates `placed`, plays `playSnapSound`, `burst(seatEl)`; a wheel
   says `number-N` via `sayNumber(wheelsOn)`; a finished step queues the next step's clip
   (`sayAfter`); the last part calls `complete()`.
5. A drop anywhere else (or a judge refusal) glides the part home (`BACK_MS` 260 ms; a thud only if it
   was over a target). No miss is ever recorded.
6. `complete()`: `clearLine()`, `playHonk()` (two clicks 170 ms apart), `sayAfter(NAME_CLIP[body])`
   if there is one, `finish(boardRef.current)` (kit: cheer, confetti with two happy cars as the cast,
   star stamp), and at `DRIVE_AT` 1250 ms `setDriving(true)` + `drive()` (wheels spin, the car rolls
   down the ramp and off in `DRIVE_MS` 1500 ms).
7. The kit calls `onDone` when both its `ROUND_MS` (2800 ms) and the spoken cheer have finished →
   `store.advance()`.

**Missing Part (`MissingRound`)**

1. Mount: `useSayOnEnter([MISSING_ASK])` ("Oh no! Which part is missing?"); `choices =
missingChoices(round)`.
2. Idle hand: `useIdleHand(!fixed && !drag.busy, wrong.length)`; the hand goes from the right
   choice to the gap; `round > 0` adds "Watch carefully!".
3. Input: drag a choice onto the gap (`judge(i)`), or tap it (`tap(i)`).
4. Right: `fix()` — `setFixed`, `clearLine`, snap, `burst(gap)`, honk, name clip, `finish(boardRef)`,
   drive off at 1250 ms. The car is drawn whole (`on` undefined) once the part has landed
   (`!drag.flying(right)`).
5. Wrong: `markWrong(i)` — `playIncorrectSound`, `sayLine("bcg-not-that")`, add to `wrong`,
   `onMiss()`. A dragged wrong thing also gets `playThudSound` from `useCarDrag` and glides home; the
   `ChoicePiece` shakes 280 ms later (`shake`), dims and shows a `CrossMark`; it is disabled from then on.
6. Advance and end are the kit's, as above. At the end `NgComplete` records `starsFor(misses)` with
   `store.record` (only the best per module is saved).

## 6. Lessons (split games only)

The game itself never reads the lesson; NgShell does (`useGameLesson()` inside `NgShell`). With a
lesson key `build` or `missing`:

- `modules` is narrowed to that one module, the title screen shows the module name ("Build the Car" /
  "Missing Part") and one big Play card (`single` behaviour), and `NgHome` says
  `[bcg-welcome, bcg-mode-<key>, instr-tap-play]`.
- The star card has no "Pick another".
- The in-round Back pill goes to the lesson's own title screen (`toHome`); "Back to Games" leaves via
  `PORTAL_ROUTE`. Browser Back inside a lesson only returns to play if the store's module is the
  lesson's module (`handlePop`).
- How to Play: the game is in `LESSON_HOME_GAMES`, so the card opens from the lesson's Play button
  (`gate()`), using the module's lines from `howToPlay.ts`.

## 7. Audio

| Clip id                                                                 | Text                                       | Where used                                                                 |
| ----------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------- |
| `bcg-welcome`                                                           | "Welcome to the garage! Let's build cars." | `VOICE.welcome` (title screen)                                             |
| `bcg-done`                                                              | "All the cars are ready. Beep beep!"       | `VOICE.done` (star card)                                                   |
| `bcg-mode-build`, `bcg-mode-missing`                                    | module names + what to do                  | `MODULES[].clip` (card tap / lesson title)                                 |
| `bcg-step-body`, `bcg-step-wheels`, `bcg-step-roof`, `bcg-step-windows` | the step lines                             | `STEPS[].clip`                                                             |
| `bcg-ask-missing`                                                       | "Oh no! Which part is missing?"            | `MISSING_ASK`                                                              |
| `bcg-not-that`                                                          | "That does not go on a car!"               | `NOT_THAT` in `MissingRound.tsx`                                           |
| `name-car`, `name-van`, `name-bus`                                      | vehicle names                              | `NAME_CLIP` (no truck clip)                                                |
| `number-1` … `number-4`                                                 | wheel count                                | `sayNumber` (kit)                                                          |
| `instr-watch-carefully`                                                 | "Watch carefully!"                         | idle hand, rounds 1–3                                                      |
| `mouse-pick-one`, `instr-tap-play`                                      | kit lines                                  | `NgHome`                                                                   |
| cheers                                                                  | `cheerFor(seed)`                           | kit celebration; seeds `round` (build) and `ROUND_COUNT + round` (missing) |

All `bcg-*` entries are in `src/playlab/shared/audio/manifest.json` with files under
`public/audio/car-garage/`; all 10 MP3s exist, so nothing from `NEW-CLIPS.json` is still unrecorded.
Screen text always comes from `clipText(id)`. SFX: `playSnapSound` (part on), `playPickUpSound`
(pick-up), `playThudSound` (refused drop), `playIncorrectSound` (wrong thing), `playClickSound` ×2
(`playHonk`), `playCorrectSound` (kit). Music is `useGameSession`'s (through NgShell).

## 8. Styling and layout

- File: `src/playlab/games/car-garage/styles/car-garage.css`, prefix `bcg-` (grepped: no other file
  in `src/playlab` uses it). Kit classes come from `src/playlab/shared/kits/ng/styles/ng.css`.
- Units: container units of `.ng-root` (`cqw`, `cqh`). `--bcg-car: min(38cqw, 70cqh)` is the car's
  width; the tray unit `--bcg-u: max(50px, min(8.4cqw, 14.5cqh))` keeps a wheel a 48 px+ target
  (`.bcg-piece` also has `min-width/min-height: 48px`).
- The car and its drop targets share one coordinate system: `SpotBox` places `.bcg-at-box` by the
  `--bcg-x/y/w/h` percentages from `boxVars(spotBox(...))`. `PieceArt` sets `--bcg-r` (the part's
  aspect ratio) so a tray part, the carried part and the part on the car have one shape.
- `.bcg-rig` is `aspect-ratio: 240 / 178` (car 150 + lift 34 units, overlapping); `.bcg-car-slot`
  height `84.27%` (150/178) and `.bcg-lift` top `79.78%` / height `19.1%` put the wheels (y = 144)
  on the platform. The same numbers are repeated in `.bcg-mini-car` / `.bcg-mini-lift`.
- Layers: `.bcg-car-slot` `z-index: 1` over the lift; `.bcg-flight` `z-index: 40` (parts in the air);
  the drag ghost uses the shared `pl-drag-ghost`; flights use `pl-at` positioned by `--pl-x/--pl-y`.
- Landscape guided override: `.ng-root--guided .bcg-play--build` shrinks the car to
  `min(35cqw, 66cqh)` and the guide slot to `min(28cqh, 12cqw)` so the wide board clears the guide.
- Portrait (`@media (orientation: portrait)`): board becomes a column (car and strip on top, tray
  below), `--bcg-car: min(86cqw, 30cqh)`, `--bcg-u: max(50px, min(17cqw, 7cqh))`, the Missing tray
  turns into a row, the cone is hidden and the yard props resize.
- Animation: only `transform`/`opacity` — `bcg-bounce` (happy car, 3 times), `bcg-blink` (eye lid,
  4.6 s loop), `bcg-spin` (wheels while driving), `bcg-glow` (lit ghost place). The drive-off is a
  framer-motion keyframe tween on `.bcg-car-slot` (`useDriveOff`); flights are framer tweens with
  `ease: "easeOut"`.
- `CarArt` paints with SVG presentation attributes only, so it renders on the Library page (which
  does not load `playlab.css`); only the motion needs the CSS.

## 9. How to extend

- **Change a Build round**: edit `BUILD_ROUNDS` in `constants/rounds.ts` (`body`, `colour`). Bodies
  and colours must stay distinct across the four rounds. A truck says no name (no `name-truck` clip).
- **Change a Missing round**: edit `MISSING_ROUNDS` (`missing` may be any `CarSpot` except `body`;
  `odd` two different `OddThing`s not used in another round). Check where the right answer lands with
  `missingChoices`; change the `round * 17 + 5` seed only if positions repeat badly.
- **Add an odd thing**: add it to the `OddThing` union (a new drawing in `OddArt` or a `PictureId` from
  `@shared/art/PictureArt`), and to `ODD_NAME`.
- **Add a vehicle body**: add it to `CarBody`/`CAR_BODIES`, write its `CAR_GEOM` entry (paths and boxes
  in the 240 × 150 units), add a `NAME_CLIP` entry only if a `names/` recording exists.
- **Add a colour**: add a `CarPaint` to `CAR_COLOURS` (face, light, deep, line).
- **Add a build step / part kind**: extend `StepKind`, `STEPS` (with a new clip), `PIECES`,
  `CarSpot`/`ALL_SPOTS`, `CAR_GEOM` boxes and `spotBox`, `Ghost`/`PartArt` drawing, the
  `.bcg-tray--build` grid areas and a `.bcg-bin--<kind>` rule, `PIECE_NAME` (BuildRound) and
  `PART_NAME` (MissingRound), and the order string checked in `checkRounds`.
- **Add a module**: extend `ModuleId`, `MODULE_IDS`, `MODULES` (with a `bcg-mode-*` clip), the
  `ROUNDS` map in `CarGarageGame.tsx`, `ModuleMini`, a `split("car-garage", …)` entry in
  `gameLessons.ts`, the `range("car-garage", …)` in `shelfTitles.ts`, and a `modules` entry in the
  `"car-garage"` block of `howToPlay.ts`. The persisted `best` keeps working (merge accepts any id in
  `MODULE_IDS`).
- **More rounds per run**: pass a round count to `createModuleStore("car-garage-progress",
MODULE_IDS, n)` and the same `roundCount={n}` to `NgShell`, then make both round arrays `n` long
  (`checkRounds` compares with `ROUND_COUNT`; update it too).
- **Add a voice line**: add the id to `src/playlab/shared/audio/manifest.json` (`file`, `text`,
  `speak`), put the MP3 in `public/audio/car-garage/`, note it in `NEW-CLIPS.json`, and show its text
  with `clipText(id)`.
- **Timings**: `DRIVE_AT` (1250 ms, defined separately in both round files), `DRIVE_MS` (1500 ms,
  `CarBay.tsx`), `SNAP_MS` / `BACK_MS` (240 / 260 ms, `useCarDrag.tsx`), the shake delay (280 ms,
  `ChoicePiece`). `ROUND_MS` and `BURST_MS` belong to the kit and affect every NgShell game. Keep
  `DRIVE_AT + DRIVE_MS` under the kit's `ROUND_MS` (2800 ms) so the car is gone before the next round.
- **After any data change** run `checkRounds()` by hand and expect `[]` — nothing runs it automatically.
- Keep in sync: data (`rounds.ts`) ↔ geometry (`CarArt.tsx`) ↔ clips (`manifest.json`, MP3s,
  `NEW-CLIPS.json`) ↔ How to Play lines ↔ the minis (`GarageMinis.tsx`) and the Library icon
  (`CarGarageIcon.tsx`), which hard-code a red car and a yellow van.

## 10. Gotchas

- **`placedRef` is the truth during a gesture.** `place()` reads `placedRef.current`, not `placed`,
  because a drop and a tap can arrive before React re-renders; keep both updated together.
- **A part is drawn on the car only after it lands.** `on` filters out pieces for which
  `drag.flying(piece)` is true; otherwise the part would show on the car while its flight is still in
  the air. The same applies to the Missing gap (`landed`).
- **Burst and star positions are measured from DOM elements** (`seats` map, `gapRef`, `boardRef`)
  via `centreIn`; a seat must be registered (`SpotBox register`) or the confetti appears at (0, 0).
- **Axle order matters**: `AXLES` lists the far wheel first. Swapping it makes the second wheel land
  behind the first and look lost.
- **`spotBox` drives three things**: drop targets, ghost/glow places and the tray piece's viewBox
  (`PartArt`). Changing a box changes the tray picture too.
- **The rig percentages are coupled to the art**: `.bcg-rig` aspect ratio, `.bcg-car-slot` height and
  `.bcg-lift` top depend on `CAR_H`, `GROUND_Y` and `CarLift`'s viewBox (`0 -2 240 34`).
- **The "first hint" rule is approximated by `round > 0`.** The hand itself follows the shared
  rule (instant only for the session's first hint), but "Watch carefully!" is skipped on every round 0,
  not only on the first hint (see section 11).
- **`FirstPlayHand` no longer does anything** (`@shared/hooks/useIdleHand`); comments in the rounds
  that mention it describe the old behaviour.
- **Build has no misses by design**, so its stars are always 3; do not add `onMiss` calls there
  without deciding how stars should work.
- **Twemoji odd things** come through `Picture`; an `OddThing` that is not a valid `PictureId` and
  not one of the three drawn ones falls into the `Picture` branch and fails type-checking.
- `checkRounds()` is never executed; a data mistake will only show up while playing.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/car-garage/constants/rounds.ts:218` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `CarArt.tsx:28 GROUND_Y`, `CarArt.tsx:30 WHEEL_R`, `CarArt.tsx:32 WHEEL_Y`, `CarArt.tsx:34 FAR`, `CarArt.tsx:37 FAR_WHEEL`, `CarArt.tsx:44 CarPaint`, `CarArt.tsx:66 paintOf`, `CarArt.tsx:90 CarGeom`, `CarArt.tsx:113 CAR_GEOM`, `CarArt.tsx:207 wheelCentre`, `CarArt.tsx:459 CarFace`, `CarArt.tsx:461 CarArtProps`, `CarBay.tsx:12 DRIVE_MS`, `GarageWorld.tsx:37 TyreStack`, `rounds.ts:82 Step`, `rounds.ts:113 AxleId`, `rounds.ts:118 AXLE_IDS`, `rounds.ts:124 stepSpots`, `rounds.ts:146 BuildRound`, `rounds.ts:167 MissingRound`, `rounds.ts:213 rightIndex`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (1 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- 18 lines, 2 copies: `src/playlab/games/car-garage/components/CarArt.tsx:510-528,658-676`

<!-- /AUTO:DEAD-CODE -->

- `components/CarArt.tsx:473-476` — `CarArtProps.overlay` ("the car wash's mud") and `className` are
  never passed by any caller (`BuildRound`, `MissingRound`, `GarageMinis`, `CarGarageIcon`). They
  exist for "The Messy Car Wash", which is not in the repo. Remove them, or keep them only if that game
  is really planned.
- `components/CarBay.tsx:33,43` — `useDriveOff`'s `drive(then?)` callback is never given `then`
  (both callers call `drive()`); the `schedule(then, DRIVE_MS)` branch never runs. Drop the parameter.
- Stale comments naming a game that does not exist: `CarGarageGame.tsx:24-25`,
  `components/CarArt.tsx:6-8`, `styles/car-garage.css:5-7` ("The Messy Car Wash"). Grep finds no
  other user of `CarArt` or of `bcg-` classes.
- `constants/rounds.ts:320` — `checkRounds()` has no caller in the repo, so the data is never
  actually checked; run it from a shared check script or a test. (Its comment "Run by the harness"
  is not true today.)

### Duplication

- `hooks/useCarDrag.tsx` repeats the flight/glide skeleton (`Flight` list, `fly()`, `registerHome`,
  `registerTarget`, the `layer()` with `pl-drag-ghost` and framer flights, `SNAP_MS`/`BACK_MS`) that
  also lives in `src/playlab/shared/kits/ng/hooks/useMatchDrag.tsx`,
  `src/playlab/games/number-train/hooks/useTrainDrag.tsx`,
  `src/playlab/games/animal-repair/components/usePartDrag.tsx` and
  `src/playlab/games/sock-case/hooks/useSockDrag.tsx` (~210–250 lines each). This hook's
  `judge(piece, target)` API is the most general of them; move it to `src/playlab/shared/hooks` and
  let the others wrap it.
- `components/BuildRound.tsx:199-215` and `components/MissingRound.tsx:159-174` hand-write the
  idle-hand measurement (rAF + resize + `centreIn` + `setHand`) that `useHandAt`
  (`src/playlab/shared/hooks/useHandAt.ts`) already does; the only difference is the `round > 0`
  "Watch carefully!" condition. Use `useHandAt` (with an option for the line) instead.
- `BuildRound.tsx:107-117` (`complete`) and `MissingRound.tsx:100-116` (`fix`) repeat the same
  finish sequence (clear line, honk, name clip, `finish`, drive at `DRIVE_AT`), and both files define
  their own `DRIVE_AT = 1250` and the same two-car `cast` memo (`BuildRound.tsx:88-96`,
  `MissingRound.tsx:70-78`). A small `useCarFinish(body, colour)` hook in the folder would hold them.
- `BuildRound.tsx:316` `PIECE_NAME` and `MissingRound.tsx:279` `PART_NAME` are two lists of part
  names; `kindMatches` (`BuildRound.tsx:308`) restates `kindOf` from `CarArt.tsx:80`. Keep one name
  list next to `PartKind`.

### Oversized / mixed responsibilities

- `components/CarArt.tsx` (707 lines) mixes data (`CAR_GEOM`, `CAR_COLOURS`, `CAR_BODIES`, `spotBox`,
  `boxVars`) with SVG components. `constants/rounds.ts` and `checkRounds()` import that data from a
  `.tsx` component module. Split the geometry and spot maths into e.g. `constants/carGeometry.ts`.
- `BuildRound` (`components/BuildRound.tsx:71-306`, ~235 lines) and `MissingRound`
  (`components/MissingRound.tsx:56-249`, ~195 lines) each combine placement rules, drag wiring,
  hint-hand measurement, celebration/drive-off timing and rendering. The hand (`useHandAt`) and the
  finish (`useCarFinish`) are the natural pieces to pull out; the placement rule in `place()` could
  move to a pure function in `rounds.ts` beside `seatFor`.

### Security

None found. No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `window.open`, `postMessage`, fetches
or URL input. The only persisted state is the zustand `best` map, and its `merge` validates ids and
star range with `numberMap`.

### Other issues noticed

- `components/BuildRound.tsx:203`, `components/MissingRound.tsx:162` — "Watch carefully!" is keyed on
  `round > 0` as a stand-in for "the game's first hint". The hand itself uses `handDelay()`, so in the
  second module of a visit round 0's hint waits 10 s and is silent, and a repeat hint inside round 0
  is silent too. Use `handDelay() > 0` (or a "first hint" flag) instead. Low.
- `constants/rounds.ts:298-299,307` — the comment says the right part stands at "1, 2, 0, 2" and is
  "never first twice in a row"; the hash actually gives 0, 2, 1, 2, and `checkRounds` only requires
  two different positions. Fix the comment, or add the stated rule to `checkRounds`.
- `components/BuildRound.tsx:176-183` — the `on` memo depends on `drag`, a new object every render,
  so it recomputes each render and gives `CarArt` (memoised) a new array every time; depend on
  `placed` and the flights instead. Low.
- `components/CarGarageIcon.tsx:19,23` — fixed SVG ids `bcg-ic-sky` / `bcg-ic-dirt`; the two lesson
  cards render the icon twice on one page, so the ids are duplicated. Harmless while both copies are
  identical and visible; `useId()` (as `CarArt` does) would avoid it. Low.
