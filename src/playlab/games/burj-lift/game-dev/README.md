# Burj Lift — developer notes

> Folder: `src/playlab/games/burj-lift/` · Root: `BurjLiftGame.tsx` (`export function BurjLiftGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — read `../../../shared/kits/ng/game-dev/README.md` for the shell, store and celebration it uses.

## 1. What the child does

A glass lift runs up the outside of the Burj Khalifa (a short ground floor, then floors 1–4, each with a
sign beside it: a big number plus a picture or a colour). Two children, a girl and a boy, take turns.
Every round is three rides, and every ride is the same three steps:

1. **Drag** the waiting child from the sand into the open lift (dropped anywhere else they glide back).
2. Press **up** once per floor. Each press rides one floor and says that floor's number. At the
   child's floor the lift stops by itself and the child hops out cheering; their face then stays in
   that floor's window.
3. Press **down** once per floor to bring the empty lift back to the ground (skipped after the third
   ride — the round is won instead).

A wrong button (down while a child rides up, up while the empty lift should come down) shakes, says
"Try again!", the right button glows, and the round's miss count goes up. A press of the right button
while the car is still moving is remembered (one press, never more).

Two modules, 4 rounds each (`ROUND_COUNT`), 3 rides a round, so 12 rides per module:

| Module id | Name          | Look                                   | What the child sees                                                                                                                                          |
| --------- | ------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `updown`  | Up or Down?   | `TotWorld scene="station"`             | Floor signs show a picture (`tree`, `ball`, `pizza`, `moon` for floors 1–4) and the number; the child's speech bubble shows their floor's picture and number |
| `match`   | Colour Floors | `TotWorld scene="station"`, tower glow | Floor signs show a colour (`red`, `yellow`, `green`, `blue` for floors 1–4) and the number; the child holds a balloon of their floor's colour                |

At the end of a module NgShell shows the star card (1–3 stars from the miss count).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                                                                    |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "burj-lift"`, title "Burj Lift", `category: "cognitive"`, glyph 🛗. Hidden from the shelf automatically because it is split (the `WHOLE_GAMES.map(... hidden: true)` rule at the end of the file); the two lesson cards show instead                                               |
| `src/constants/gameLessons.ts`                           | `split("burj-lift", …)`: `burj-lift-updown` → key `updown` ("Up or Down?"), `burj-lift-match` → key `match` ("Colour Floors"). The keys are the module ids                                                                                                                              |
| `src/constants/shelfTitles.ts`                           | "Up the Burj Khalifa" shelf (category `world`), with the `burj-towers` lessons                                                                                                                                                                                                          |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"burj-lift"` → `import("@games/burj-lift/BurjLiftGame").then(m => m.BurjLiftGame)`                                                                                                                                                                                                     |
| `src/playlab/shared/constants/howToPlay.ts`              | `"burj-lift"` entry (lines 120–135) with `default` and per-module steps. In `GATED_GAMES` (line 907) and `LESSON_HOME_GAMES` (line 1041): NgHome's module card / Play card opens the How to Play card through `useHowToPlay().gate`. **The text there is out of date — see section 11** |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"burj-lift": BurjLiftIcon` (lessons wear the same icon through `GAME_SCENE_ICONS`)                                                                                                                                                                                                     |
| `src/playlab/playlab.css`                                | `@import "./games/burj-lift/styles/burj-lift.css";` (line 53). The tower and world CSS is `shared/styles/dubai.css` (imported at line 13)                                                                                                                                               |
| `public/audio/burj-lift/`                                | `welcome.mp3`, `done.mp3`, `mode-updown.mp3`, `mode-colour.mp3` (used); `mode-match.mp3`, `up-or-down.mp3`, `going-up.mp3`, `going-down.mp3` (recorded, never played)                                                                                                                   |
| `public/games/fluent3d/`                                 | the Fluent pictures behind `Thing` / `fluentSrc` (`deciduous_tree`, `soccer_ball`, `pizza`, `crescent_moon`, `star`)                                                                                                                                                                    |
| `public/games/burj-lift/`                                | none                                                                                                                                                                                                                                                                                    |

## 3. File map

| File                          | What it is for                                                                                                                                                                               |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BurjLiftGame.tsx`            | Root. Makes the store (`createModuleStore("burj-lift-progress", MODULE_IDS)`), maps module ids to round components, renders `NgShell` (guided) inside the `.apa-game` wrapper                |
| `constants/rounds.ts`         | All game data: modules, voice ids, floor pictures/colours/paint, the 8 rounds, clip-id helpers, `checkRounds()` self-check (170 lines)                                                       |
| `components/LiftRound.tsx`    | **588 lines.** The round: `LiftRoundOf` (drag, ride state machine, idle hand, audio, render), `Passenger`, and the two thin wrappers `UpDownRound` / `MatchRound`                            |
| `components/LiftArt.tsx`      | Game pieces: `LiftArrow`, `Balloon`, `Swatch`, `FloorNumber`, `FloorSign` (memo), `Wish`, `LiftCar` (217 lines)                                                                              |
| `components/KidArt.tsx`       | The girl and the boy as flat SVG, poses `stand` / `cheer`, `head` crop for the window, `x/y/w/h` for use inside another SVG (273 lines)                                                      |
| `components/LiftMinis.tsx`    | `ModuleMini` — the module card / star card picture (one SVG), `MiniButton` (220 lines)                                                                                                       |
| `components/BurjLiftIcon.tsx` | Library card picture (inline SVG only, no `playlab.css`)                                                                                                                                     |
| `styles/burj-lift.css`        | **699 lines.** All `bjl-` rules: sizing variables, signs, tower box, shaft, car, doors, wish bubble/balloon, waiting child, call station, minis, portrait and narrow-stage container queries |
| `HOW-TO-PLAY.json`            | Notes for people: correct How to Play wording (drag, then press up). Nothing reads it                                                                                                        |
| `NEW-CLIPS.json`              | Notes for recording: `bjl-mode-colour`, `bjl-drag-her`, `bjl-drag-him`, `bjl-up-her`, `bjl-up-his`, `bjl-bring-down`. Nothing reads it                                                       |

## 4. Architecture

### 4.1 Screen flow

NgShell owns the screens (see the kit doc): `home → play (4 rounds) → complete`.

```
home (NgHome: title, 2 module cards, TotWorld station)
  │ tap card → gate (How to Play card) → store.start(module)
  ▼
play  round 0 → 1 → 2 → 3      (each round = LiftRoundOf keyed `${module}-${round}`)
  │ onDone → store.advance()   (after round 3: screen = "complete")
  ▼
complete (NgComplete: stars, Play again / Pick another / Back to Games)
```

History buckets come from NgShell: `useGameSession({ step: "menu" | "play", onHistoryPop, onEnter: toHome, silentScreen: "home" })`.
Back pill in a round → `onHome` (store `toHome`); Back to Games → `router.replace(PORTAL_ROUTE)`.
No `beforeStart`, `single`, `breakEvery` or custom `guide` is passed.

Inside one round there is a second, local state machine (`Phase` in `LiftRound.tsx:81`):

```
walk ──(WALK_MS, +350 ms on ride 0)──► board ──drop on cabin──► up ──(level === to)──► out
  ▲                                                                                   │
  │                                         last ride? ── yes ──► finish() (round won)│
  └──── groundFloor() ◄──(level === 0)── down ◄──────────────── no ◄──(HOP_MS)────────┘
```

### 4.2 State

Store: `createModuleStore("burj-lift-progress", MODULE_IDS)` (`BurjLiftGame.tsx:12`), 4 rounds a run.
Fields `screen`, `module`, `round`, `misses`, `best`; actions `setScreen`, `toHome`, `start`, `advance`,
`miss`, `restart`, `record`. Persist key `burj-lift-progress`; only `best` is saved (`partialize`), and
`merge` keeps only known module ids with stars 1–3 (`numberMap` from `@shared/utils/persisted`).
No version field. Details: the ng kit doc.

Local state in `LiftRoundOf` (`LiftRound.tsx:163-176`):

- `trip` (0–2): which ride of the round.
- `phase`: `walk | board | up | out | down`.
- `level` (0–4): the stop the car is at or riding to (0 = ground). Drives `--bjl-level` on `.bjl-car`.
- `moving`: the car is between stops.
- `missed`: a wrong button was pressed in this step (bar says "Try again!", right button gets `bjl-go--hint`).
- `home`: how many children have arrived (their heads appear in the windows).
- `flight`: one gliding copy of the child (drop into the cabin, or glide back to the sand).
- `slop`: drag slop in px, set from the cabin size on pick-up.
- `live` ref `{ trip, phase, level, moving, pending }`: the same truth, read by button presses and
  timers before React re-renders. Every phase change goes through `toPhase()`, which writes both.
  `pending` holds one remembered press of the right button while the car moves.

### 4.3 Data model

All in `constants/rounds.ts`:

- `ModuleId = "updown" | "match"`, `MODULE_IDS`, `MODULES: ModuleInfo[]` (name, tag, accent, edge,
  card clip `bjl-mode-updown` / `bjl-mode-colour`).
- `VOICE = { welcome: "bjl-welcome", done: "bjl-done" }`.
- `FLOORS = 4`, `TRIPS = 3`.
- `FLOOR_PICS = ["tree", "ball", "pizza", "moon"]` (Fluent ids), `FLOOR_COLOURS = ["red", "yellow", "green", "blue"]`,
  `COLOUR_PAINT` (face and edge hex per colour).
- `Trip = { who: "girl" | "boy", to: 1..4 }`, `LiftRound = [Trip, Trip, Trip]`.
- `ROUNDS: Record<ModuleId, LiftRound[]>` — 4 rounds per module, written with `g(n)` / `b(n)` helpers.
  The answer is the trip's `to`; nothing is stored twice.
- Clip helpers: `dragClip(kid)`, `upClip(kid)`, `DOWN_CLIP`, `numberClip(n)`.
- `checkRounds(has, hasPic)` (`rounds.ts:123`): pictures/colours distinct and 4 of each, every Fluent
  picture exists, every line has a clip, 4 different rounds per module, 3 rides each to 3 different
  floors, girl and boy alternate, every floor 1–4 visited in each module, each module card has its clip.
  **It has no caller anywhere in the repo, so the data is never actually checked** — run it by hand
  (e.g. with `has = (id) => id in manifest.clips` and `hasPic = (id) => !!fluentSrc(id)`). Run today, it
  would fail on the five ride lines that are not in the manifest (section 11).

### 4.4 Component tree

```
BurjLiftGame
└─ div.apa-game                         (hides the ng teacher; shared sum-parts.css)
   └─ NgShell guided title="Burj Lift" voice=VOICE store modules=MODULES rounds=ROUNDS
        Mini=ModuleMini world=<TotWorld scene="station"/>
      ├─ NgHome / NgComplete            (cards draw <ModuleMini id/>)
      └─ UpDownRound | MatchRound       (RoundProps) → LiftRoundOf module=…
         └─ NgStage playClass="bjl-play bjl-play--<module>" world=<TotWorld scene="station"/>
              say=… overlay={celebration overlay, flight copy, drag ghost, TeachingHand}
            └─ div.bjl-board[data-phase] > div.bjl-row
               ├─ div.bjl-signs  → FloorSign n pic|colour here reached signRef   (×4)
               ├─ div.bjl-towerbox
               │   ├─ BurjGlow (match only), BurjSpire time
               │   ├─ div.bjk-floors → BurjFloor index floors=5 time lit (×5, tier 0 = .bjl-lobby)
               │   │     └─ motion.span.bjl-window-kid → KidArt head   (children who arrived)
               │   └─ BurjPodium time
               ├─ div.bjl-shaft → rails, 4 × span.bjl-arm (--bjl-reach), LiftCar rider riderKey
               │     riderPhase open glow wish cabinRef seatRef level
               └─ div.bjl-side
                   ├─ div.bjl-yard → motion.button.bjl-pax-btn (key=trip, onPointerDown=pickUp)
                   │     └─ Passenger who floor updown pose → KidArt + Wish
                   └─ div.bjl-station → 2 × button.bjl-go (up, down) → LiftArrow
```

### 4.5 Shared code used

- **NgShell kit** (`@shared/kits/ng`): `NgShell` (screens, lessons, history), `createModuleStore`,
  `RoundProps`, `NgStage` (round frame, guide bar, Back pills), `useRoundCelebration` (burst, cheer,
  `finish`, `say`, overlay), `centreIn`, `sayNumber` (plays `number-1`…`number-4`), `Thing` (Fluent
  picture), `kit.ts` (`ROUND_COUNT`, `distinct`, `roundChecker`, `ModuleInfo`, `GameVoice`). See
  `../../../shared/kits/ng/game-dev/README.md`.
- **Dubai world** (`@shared/worlds/dubai`): `BurjFloor`, `BurjGlow`,
  `BurjPodium`, `BurjSpire`, `floorShape` (used to compute each bracket's reach), `BurjTowerArt` (minis
  and icon). CSS in `shared/styles/dubai.css` (`bjk-` classes, sized by `--bjk-f` / `--bjk-u`, which
  `burj-lift.css` sets). Only the two Burj games use this world.
- Hooks: `useDragDrop` (child into cabin), `useIdleHand` (hint timing), `useScheduler` (all timers that
  must die with the round).
- `TeachingHand` (drag path or a press on a button), `shake` (`@shared/utils/shake`, wrong button),
  `cssVars`.
- `.apa-game` wrapper from `shared/kits/ng/styles/sum-parts.css` (hides the teacher, so the board takes the room).

## 5. Round lifecycle

All in `LiftRoundOf` (`components/LiftRound.tsx`).

1. **Mount.** NgShell mounts a fresh round (keyed by module and round). `trip = 0`, `phase = "walk"`,
   `level = 0`. The child button slides in from the right (`WALK_MS = 850`, a bob animation while walking).
2. **Walk → board** (effect at line 207): after `WALK_MS` (+350 ms on the first ride) `phase = "board"`
   and `sayAfter(dragClip(who))` ("Drag her/him into the lift!").
3. **Idle hand** (lines 348–378): `useIdleHand(waiting, handKey)` with `handKey = trip-phase-level`.
   In `board` it draws a drag from the child to the cabin; in `up`/`down` a tap on the button to press.
   First hint of the game at once, later ones after 10 s without a touch (shared rule). The `guided`
   NgShell wraps round 0 in `FirstPlayHand`.
4. **Drag** (`pickUp`, line 266 → `useDragDrop.onDrop`, line 259). Pick-up only in `board` with no
   flight and the round not solved; slop = 45% of the cabin's smaller side. A tap is not a drop
   (`info.moved`). Dropped on the cabin (target `0`) → `boardIn()`: snap sound, the copy flies into
   `seatRef` scaled to the seat (`SNAP_MS = 220`), then `phase = "up"` and `sayAfter(upClip(who))`.
   Dropped elsewhere → the copy glides back to the sand (`BACK_MS = 260`), no miss.
5. **Riding** (`press`, line 328). Only in `up`/`down`. Wrong direction (car stopped) → incorrect SFX,
   `playClip("instr-try-again")`, `shake()` the button, `missed = true`, `onMiss()`. Right direction →
   `ride()`: `level ± 1`, click SFX, `sayNumber(level)` when level ≥ 1, `arrive()` after `MOVE_MS = 560`
   (must equal the CSS `transition: translate 560ms` on `.bjl-car`). A right press while moving sets
   `pending`, and `arrive()` rides again.
6. **Arrive** (line 300). In `up` at the child's floor → `stepOut()`: `phase = "out"`, chime, confetti
   burst on that floor's sign, the rider hops out (LiftCar's keyframe tween), after `HOME_AT = 650` the
   child's head appears in the window, after `HOP_MS = 1100` either `finish(floorsRef)` (last ride) or
   `phase = "down"` + `sayAfter(DOWN_CLIP)`. In `down` at level 0 → `groundFloor()`: door-open SFX,
   `trip + 1`, `phase = "walk"` (next child walks in).
7. **Round won.** `finish()` from `useRoundCelebration`: the star stamps on the tower, the cheer
   (`cheerFor(round + 31)` for updown, `round + 37` for match) is said and shown in the bar, correct
   SFX, and `onDone()` fires only after both the 2.8 s animation and the spoken cheer end.
8. **Advance / end.** NgShell's `advance()` moves to the next round; after round 4 the star card
   records `best` stars (`starsFor(misses)`: 0 → 3, ≤3 → 2, else 1). Only `best` is saved.

The guide bar line (line 381) is `instr-try-again` after a miss, `dragClip` in walk/board, `DOWN_CLIP`
in down, else `upClip` — passed through `say(clipText(line))` so it turns into the cheer when solved.

## 6. Lessons (split games only)

Split into `burj-lift-updown` and `burj-lift-match` (`gameLessons.ts`). GamePlayer passes the key
through `GameLessonProvider`; NgShell reads it with `useGameLesson()` and, when it names a module,
shows only that module as a one-card title screen (title = the module's name) and no "Pick another" on
the star card. Back in a round goes to that one-card title screen; Back to Games leaves. Browser Back
is handled by NgShell's `handlePop` (only this lesson's module can resume). Nothing in this folder
reads the lesson key itself. Because the game is in `LESSON_HOME_GAMES`, the How to Play card comes
from the title screen's Play button, using the module's steps from `howToPlay.ts`.

## 7. Audio

Clip ids (all `bjl-`, in `src/playlab/shared/audio/manifest.json`, files in `public/audio/burj-lift/`):

| Id                                                                   | Used by                        | In manifest?                               | MP3                   |
| -------------------------------------------------------------------- | ------------------------------ | ------------------------------------------ | --------------------- |
| `bjl-welcome`                                                        | `VOICE.welcome` (title screen) | yes (line 8190)                            | yes                   |
| `bjl-done`                                                           | `VOICE.done` (star card)       | yes                                        | yes                   |
| `bjl-mode-updown`                                                    | module card                    | yes                                        | yes                   |
| `bjl-mode-colour`                                                    | module card                    | yes (line 113, `speakUntilRecorded: true`) | yes (the flag can go) |
| `bjl-drag-her` / `bjl-drag-him`                                      | `dragClip()`                   | **no**                                     | no                    |
| `bjl-up-her` / `bjl-up-his`                                          | `upClip()`                     | **no**                                     | no                    |
| `bjl-bring-down`                                                     | `DOWN_CLIP`                    | **no**                                     | no                    |
| `bjl-mode-match`, `bjl-up-or-down`, `bjl-going-up`, `bjl-going-down` | nothing                        | yes                                        | yes (unused)          |

Shared clips: `number-1`…`number-4` (via `sayNumber`), `instr-try-again`, `instr-tap-play` (NgHome),
the cheer from `cheerFor(seed)`. The five missing ride lines are listed with their wording in
`NEW-CLIPS.json`; until they are added to the manifest (and recorded, or flagged `speakUntilRecorded`)
`clipText()` returns `""`, so the guide bar is empty and the prompts are silent.

SFX (`@shared/audio/sfx`): `playPickUpSound`, `playSnapSound` (boarding), `playClickSound` (each floor),
`playChime` (arrival), `playDoorOpenSound` (back at the ground), `playIncorrectSound` (wrong button);
`playCorrectSound` comes from the kit's `finish`. Music: NgShell's `useGameSession`.

## 8. Styling and layout

- File: `styles/burj-lift.css`, prefix `bjl-` (unique: only this file defines `.bjl-*`). Tower and world
  classes are `bjk-` from `shared/styles/dubai.css`; the frame is `ng-` (kit) and `.apa-game` (sum-parts.css).
- Units: everything is in the `ng` container's units (`cqh`/`cqw`). Variables are set on `.bjl-play` so
  the overlay (flight copy, drag ghost) shares them: `--bjl-top: 64px` (under pills and guide bar),
  `--bjl-h`, `--bjk-f` (one floor: `min(h/5.7, max(44px, h/6.5), 13cqw)`), `--bjk-u`, `--bjl-pod`,
  `--bjl-lobby` (the ground tier is a floor minus the podium, so every stop is one floor apart),
  `--bjl-cw`/`--bjl-ch` (car), `--bjl-plate` (sign), `--bjl-kid`, `--bjl-wish`, `--bjl-yard`,
  `--bjl-btn: max(56px, …)` (buttons never below 56 px).
- Layout: one flex row, bottom-aligned and centred: signs · tower · shaft · waiting child · station.
  Signs and shaft tuck over the podium with negative margins; `.bjl-arm` length is `--bjl-reach` from
  `floorShape()` so each bracket meets its tier.
- The ride is the car's CSS `translate` from `--bjl-level` (`.bjl-car`, 560 ms), never a Framer
  transform, so the rider's own hop animation is free.
- z-index (inside the board): towerbox 1, signs 2, station 2, shaft 3, yard 4, window kid 5; inside the
  car: seat 1, doors 2, glass 3, drop ring 4.
- Container queries: `@container ng (orientation: portrait)` — width-based floor size (`--bjl-uw`),
  the station stacks over the child (`column-reverse`), the riding bubble moves above the car, the post
  hides, and `--bjl-top: 120px` (on every upright screen the guide bar sits under the pills; it
  used to drop only on a phone).
- Animations: `bjl-pulse` (drop ring, hint ring), `bjl-bob` (balloon), `bjl-walk` (walking child).
  The drag ghost has a `filter: drop-shadow` (line 538) — see section 11.

## 9. How to extend

- **Add or change a round**: edit `ROUNDS[module]` in `constants/rounds.ts` with `g(n)` / `b(n)`. Keep
  3 trips, 3 different floors, girl/boy alternating, all floors 1–4 used per module. The round count
  must stay `ROUND_COUNT` (4) unless you also pass `roundCount` to NgShell and the store. Then run
  `checkRounds()` by hand — nothing runs it for you today.
- **Add a floor**: `FLOORS`, `FLOOR_PICS`, `FLOOR_COLOURS` (+ `COLOUR_PAINT`) together; `TIERS` and
  `REACH` follow in `LiftRound.tsx`. The CSS assumes 5 tiers (`--bjk-f` divides by 5.7, `.bjl-signs`
  height is `--bjk-f * 4`, `.bjl-shaft` `* 5.3`, portrait `/ 6.2`) and `LiftMinis.tsx` draws 4 floors with
  a hard-coded "3" in the boy's bubble — update all of them. A new floor number needs `number-N`.
- **Add a module**: add the id to `ModuleId` / `MODULE_IDS` / `MODULES` (with a recorded card clip),
  its rounds in `ROUNDS`, a wrapper like `UpDownRound` in `LiftRound.tsx`, the entry in `ROUNDS` of
  `BurjLiftGame.tsx`, a branch in `ModuleMini`, module steps in `howToPlay.ts`, a lesson in
  `gameLessons.ts` and the shelf `range("burj-lift", [...])` in `shelfTitles.ts`. `LiftRoundOf` decides
  picture-vs-colour with `module === "updown"`, so a third module needs that test widened.
- **Add a voice line**: add the id to `manifest.json` (file under `/audio/burj-lift/`, `text`, `speak`;
  `speakUntilRecorded: true` until the MP3 lands), list it in `NEW-CLIPS.json`, and read screen text with
  `clipText(id)`. Add it to `checkRounds`' `lines` list.
- **Timings**: constants at the top of `LiftRound.tsx`. `MOVE_MS` must match the `.bjl-car`
  transition in the CSS. Round-to-round timing is the kit's (`ROUND_MS` in `NgKit`).
- **Keep in sync**: `rounds.ts` data ↔ `checkRounds` ↔ manifest clips ↔ `howToPlay.ts` steps (the real
  How to Play text; `HOW-TO-PLAY.json` is only notes) ↔ `ModuleMini` ↔ `BurjLiftIcon`.

## 10. Gotchas

- **`live` ref vs state.** Presses and timers read `live.current`; state is only for rendering. Change
  phase only through `toPhase()` (or set both, as the walk effect does), or a press can act on a stale phase.
- **Landing is on the clock.** `fly()` removes the copy with `schedule(…, ms)`, never on Framer's
  `onAnimationComplete` — keep it that way (kit rule).
- **The car's ride time lives in two places**: `MOVE_MS` and `.bjl-car { transition: translate 560ms }`.
- **The lobby tier is shorter** (`.bjl-lobby` overrides `--bjk-f`), so stops are evenly a floor apart.
- **`floors={TIERS}` (5) on every `BurjFloor`**: the tower is drawn as 5 tiers, but the data's floors are
  1–4 (tier 0 is the ground).
- **No text without a manifest entry**: `clipText()` of an unknown id is `""`, so a forgotten clip means
  an empty guide bar, not an error.
- `KidArt` uses presentation attributes and no SVG ids, so it is safe in the Library icon (no `playlab.css`).
- `LiftMinis.tsx` gives its sky gradient an id per module (`bjl-mini-sky-<id>`) so two minis can share a page.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/burj-lift/constants/rounds.ts:123` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `KidArt.tsx:19 KidPose`, `LiftArt.tsx:39 Balloon`, `LiftArt.tsx:136 RiderPhase`, `LiftRound.tsx:142 LiftRoundOf`, `rounds.ts:84 Trip`, `rounds.ts:91 LiftRound`, `rounds.ts:118 numberClip`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (2 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `components/LiftArt.tsx:156` — `LiftCar`'s `carRef` prop is never passed (`LiftRound.tsx:510-528`). Drop it or use it.
- `src/playlab/shared/audio/manifest.json:8205,8210,8215,8220` — `bjl-mode-match` (text still says "Picture Floors!"), `bjl-up-or-down`, `bjl-going-up`, `bjl-going-down` are recorded but nothing plays them. Remove them (and their MP3s) or use them.
- `src/playlab/shared/audio/manifest.json:113` — `bjl-mode-colour` still has `speakUntilRecorded: true` although `public/audio/burj-lift/mode-colour.mp3` exists; `NEW-CLIPS.json` still lists it. Drop the flag and the note once the recording is checked.
- `constants/rounds.ts:123` — `checkRounds` has no caller in the repo, so the data is never actually checked; run it from a shared check script or a test. (Do not delete it.)

### Duplication

- `components/LiftRound.tsx:83-91,226-240` — its own `Flight` type and `fly()` glide layer, the same pattern as `burj-towers/components/useFlights.tsx` (generic `useFlights<T>`), `car-garage/hooks/useCarDrag.tsx:15`, and the shared `useFillDrag` / `useMatchDrag`. Move `useFlights` into `src/playlab/shared/hooks/` and use it here.
- `components/LiftRound.tsx:118-122` and `:517-523` — the "picture bubble or colour balloon" choice is written twice; let `Wish` take `updown` + `floor`, or add a `wishFor(floor, updown)` helper.
- `components/LiftMinis.tsx:63-71,77-78` — the day/dusk sky stops and the skyline path are copied in `burj-towers/components/TowerMinis.tsx:35-37,97-99,104` and the two icons. A small `DubaiMiniBackdrop` in `shared/worlds/dubai` would hold them.

### Oversized / mixed responsibilities

- `components/LiftRound.tsx:142-581` — `LiftRoundOf` is ~440 lines: the ride state machine (`live` ref, `ride`/`arrive`/`press`/`stepOut`/`groundFloor`), the drag, the idle-hand measuring, audio and the whole board JSX. Split into a `useLiftRide` hook (phase/level/pending logic + timers), a small `useLiftHand` (measure effect), and a presentational `LiftBoard` (signs, tower, shaft, side).
- `styles/burj-lift.css` is 699 lines; acceptable for one board, but the portrait block (lines 652-694) and the car/door rules could move to a second file if it grows.

### Security

None found. Client-only; no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, fetches, `window.open` or URL input. Persisted progress goes through the kit's `merge` (`numberMap`, ids and 1–3 checked).

### Other issues noticed

- **medium** `constants/rounds.ts:112-116` — `bjl-drag-her`, `bjl-drag-him`, `bjl-up-her`, `bjl-up-his`, `bjl-bring-down` are not in `manifest.json`. `clipText()` returns `""`, so the guide bar is empty for every step of every round and the prompts are silent (only "Try again!", the numbers and the cheer are heard). Add the five entries (wording in `NEW-CLIPS.json`) with `speakUntilRecorded: true` until recorded.
- **medium** `src/playlab/shared/constants/howToPlay.ts:120-135` — the How to Play steps the child actually sees are out of date: "Look at the friend waiting in the glass lift" (they wait on the sand) and, for `match`, "Tap the floor that has the same colour" (there is nothing to tap on a floor; the child drags and presses up). Copy the wording from `HOW-TO-PLAY.json`.
- **low** `styles/burj-lift.css:538` — `.pl-drag-ghost .bjl-carried { filter: drop-shadow(...) }` puts a filter on the thing under the finger; GAME_DEV says no `filter` on moving things (lag on slow phones). Use a static shadow element instead.
