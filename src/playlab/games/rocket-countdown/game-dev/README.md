# Rocket Countdown — developer notes

> Folder: `src/playlab/games/rocket-countdown/` · Root: `RocketCountdownGame.tsx` (`export function RocketCountdownGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the ng kit — read `../../../shared/kits/ng/game-dev/README.md` first for the shell, stage, store and celebration.

## 1. What the child does

A rocket on a launch pad in space. Maths: counting backwards and numeral to quantity, 1 to 5.
No teacher on the stage (the `.rkc-game` wrapper hides the kit's teacher slot); the instruction
is in the guided layout's top bar.

Two modules, four rounds each (`ROUND_COUNT` = 4 from the kit):

- **Count Down** (`count`, `COUNT_ROUNDS` at `constants/rounds.ts:60`). Numbered stars hang on the
  launch tower (2 columns × 3 rows, `TOWER_SLOTS` = 6) in mixed places. "Count down from five!"
  The child taps them from the biggest down to 1. A right star says its number, switches on one
  of the pad's lights, puffs smoke, and "What comes next?" is said. A wrong star shakes and the
  right one glows (`is-glow`); it is NOT crossed out because it is needed later (a deliberate
  exception to the cross-out rule). It counts as a miss. Tapping 1: "Blast off!", the rocket
  lifts off with a streak of stars and lands on the planet; that wins the round.
  The four towers start at 3, 4, 5 and 5.
- **Fuel the Rocket** (`fuel`, `FUEL_ROUNDS` at `constants/rounds.ts:90`). The rocket's fuel window
  shows a number (`.rkc-window`: 31% of the rocket's box, heavy yellow digits thickened with a
  text stroke). The rocket is the tallest thing on the board (`--rkc-r: min(72cqh, 40cqw)`,
  upright `min(96cqw, 40cqh)`); upright, this lesson's `.ng-main` runs down to `8cqh` from the
  bottom, as no teacher stands there. "Fill the tank with … three!" The child drags star cells from the crate into
  the tank (it fills from the bottom; each cell is counted aloud and lights a gauge bar); tapping
  the tank takes the top cell out. The Go! lever stands asleep until the first cell is in.
  Pulled with the right amount: an automatic "3, 2, 1, Blast off!" with a big number on screen,
  then the rocket flies off and the round is won. Pulled with the wrong amount: a miss, the tank
  glows twice, the cells in it are counted aloud, the number is said again, and the child fixes
  it. Rounds: need 2, 3, 4, 5 with 4, 5, 5, 6 cells in the crate; the tank has 6 places (`TANK`).

End of a run: the kit's star card (`NgComplete`) with 3/2/1 stars from the misses and
"You flew to the stars!".

## 2. How it is wired into the portal

| Where                                                            | What                                                                                                                                                                  |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts:1144`                                    | id `rocket-countdown`, title "Rocket Countdown", `category: "numbers"`. The whole-game card is hidden automatically because the game is split (`games.ts:1208-1210`). |
| `src/constants/gameLessons.ts:167`                               | `rocket-countdown-count` → module `count` ("Count Down"); `rocket-countdown-fuel` → module `fuel` ("Fuel the Rocket")                                                 |
| `src/constants/shelfTitles.ts:120`                               | both lessons in "Party Time Maths" (numbers)                                                                                                                          |
| `src/features/super-admin/library/GamePlayer.tsx:526`            | `"rocket-countdown"` → `RocketCountdownGame`                                                                                                                          |
| `src/playlab/shared/constants/howToPlay.ts:619`                  | per-module steps (`default`, `modules.count`, `modules.fuel`); in `GATED_GAMES` (line 961) and `LESSON_HOME_GAMES` (line 1054)                                        |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:135,308` | `RocketCountdownIcon` (`components/RocketCountdownIcon.tsx`); lesson ids get it through `GameSceneIcons.tsx:322`                                                      |
| `src/playlab/playlab.css:107`                                    | `@import "./games/rocket-countdown/styles/rocket-countdown.css";`                                                                                                     |
| `public/games/rocket-countdown/`                                 | none (folder does not exist). The icon uses `/games/blend-read/icons/planet.svg`.                                                                                     |
| `public/audio/rocket-countdown/`                                 | 7 MP3s, one per `rkc-*` clip                                                                                                                                          |

## 3. File map

- `RocketCountdownGame.tsx` (50) — root; `NgShell` inside `.rkc-game`, mounts `CandyDefs` as `NgShell` children (gradients for the rocket, astronaut and stars).
- `store/rocketCountdownStore.ts` (7) — `useRocketCountdownStore = createModuleStore("rocket-countdown-progress", MODULE_IDS)`.
- `constants/rounds.ts` (152) — module info, `VOICE`, `COUNT_ROUNDS`, `startOf`, `tapOrder`, `FUEL_ROUNDS`, `TANK`, `COUNTDOWN`, `checkRounds()`.
- `components/CountRound.tsx` (291) — Count Down round, plus `StarButton`; also exports `BLAST`, `flightTo` and `StarStreak`, which `FuelRound` imports.
- `components/FuelRound.tsx` (357, the biggest) — Fuel the Rocket round, plus `Gauge`, `CrateCell`.
- `components/RkcMinis.tsx` (40) — `ModuleMini` for the home cards and the star card.
- `components/RocketCountdownIcon.tsx` (80) — Library card scene, inline SVG.
- `styles/rocket-countdown.css` (849) — every `rkc-` rule, including the rules for the shared `RocketParts` world and props.
- `NEW-CLIPS.json` (33) — recording notes for the 7 `rkc-*` clips (all recorded now; nothing reads this file).

The world and props are NOT in this folder: `src/playlab/shared/worlds/RocketParts.tsx`
(`SpaceWorld`, `RocketOnPad`, `Destination`, `NumberStar`, `Tower`, `FuelCell`, `FuelBar`,
`Flight`, `FLIGHT_S` = 2.6 s). They were moved to `shared/worlds` because Magic Colours and the
paint-studio games also use `SpaceWorld`, but their CSS stayed in this game's stylesheet.

## 4. Architecture

### 4.1 Screen flow

The kit's `NgShell`: `home → play (4 rounds) → complete`, store field `screen`, history buckets
`menu`/`play` via `useGameSession` (see the kit doc). No extra screens.

```
NgHome (title + 2 module cards, or 1 Play card in a lesson)
   │ card → How to Play gate → store.start(module)
   ▼
CountRound / FuelRound × 4   (remounted per round)
   │ onDone → store.advance()
   ▼
NgComplete
```

### 4.2 State

- Store: `store/rocketCountdownStore.ts` via the kit's `createModuleStore`; `persist` key
  `rocket-countdown-progress`, ids `["count", "fuel"]`, 4 rounds; only `best` persisted, `merge`
  validated by the kit (unknown ids and stars outside 1–3 dropped).
- `CountRound` local state: `done` (stars tapped in order), `glow` (show the right star after a
  wrong tap), `trip` (`{ flight, streak }` measured at lift-off), `landed`; refs `rocketRef`,
  `planetRef`, `starRefs`.
- `FuelRound` local state: `phase` (`"fill" | "check" | "count" | "fly" | "won"`), `counting`
  (gauge bar being counted), `shown` (big countdown number), `flash` (bumped to replay the tank
  glow), `trip`; ref `run` (cancels stale voice callbacks; bumped on unmount).
- Drag state (`filled`, `count`, flights, `busy`) lives in the shared `useFillDrag`.

### 4.3 Data model

`constants/rounds.ts`:

- `ModuleId = "count" | "fuel"`, `MODULES` (accent `#2E7FD6` / `#F08A24`, clips `rkc-mode-count` /
  `rkc-mode-fuel`), `VOICE = { welcome: "rkc-welcome", done: "rkc-done" }`.
- `CountRound { tower: (number | null)[] }` — 6 places, `null` = no star. Derived: `startOf(r)` (the
  biggest number), `tapOrder(r)` (slot indices biggest first).
- `FuelRound { need: number; cells: number }`. Constants `TANK = 6`, `COUNTDOWN = [3, 2, 1]`.
- `checkRounds()` (`rounds.ts:103`) proves: 4 rounds each; 6 tower places; stars are exactly
  1..top and in mixed (not sorted) places; tops are 3,4,5,5; no two towers alike; need 2–5 with
  a spare cell, cells ≤ `TANK`; needs are 2,3,4,5; `COUNTDOWN` counts down. It has no caller in the
  repo (the comment says "Run by the harness"), so today it must be run by hand.

### 4.4 Component tree

```
RocketCountdownGame
└─ div.rkc-game
   └─ NgShell title="Rocket Countdown" guided voice=VOICE store modules=MODULES
              rounds={count: CountRound, fuel: FuelRound} Mini=ModuleMini world=<SpaceWorld/>
      ├─ CandyDefs                                  (children: mounted once)
      ├─ NgHome / NgComplete (SpaceWorld, ModuleMini)
      ├─ CountRound
      │  └─ NgStage playClass="rkc-play rkc-play--count" world=<SpaceWorld/>
      │     overlay = StarStreak + celebration overlay + TeachingHand
      │     └─ div.rkc-count-board
      │        ├─ div.rkc-pad-col > RocketOnPad lamps=top lit=done puff=done flight
      │        ├─ Tower > StarButton × stars (empty places are span.rkc-slot)
      │        └─ Destination planetRef landed
      └─ FuelRound
         └─ NgStage playClass="rkc-play rkc-play--fuel"
            overlay = StarStreak + celebration overlay + drag.layer(FuelCell) + TeachingHand
            ├─ div.rkc-fuel-board
            │  ├─ div.rkc-fuel-ship: RocketOnPad window=need + button.rkc-tank (Gauge × 6)
            │  └─ div.rkc-fuel-controls: div.rkc-crate (CrateCell × cells) + button.rkc-lever
            └─ motion.span.rkc-countdown (3, 2, 1)
```

### 4.5 Shared code used

- **ng kit** (`../../../shared/kits/ng/game-dev/README.md`): `NgShell` with `title`, `guided`,
  `voice`, `store`, `modules`, `rounds`, `Mini`, `world` and `children` (not `guide`, `single`,
  `roundCount`, `breakEvery`, `beforeStart`); `NgStage`; `useRoundCelebration`, `centreIn`,
  `sayNumber`; `createModuleStore`; `kit.ts` helpers `ROUND_COUNT`, `distinct`, `inRange`,
  `roundChecker`, `GameVoice`, `ModuleInfo`.
- `src/playlab/shared/worlds/RocketParts.tsx` — the world and every prop (see section 3).
- `useFillDrag` (`src/playlab/shared/hooks/useFillDrag.tsx`) — Fuel the Rocket's drag; the tank is
  one zone with 6 places filled lowest first (`lowestFree`). Same hook as Birthday Party.
- `useHandAt` from `src/playlab/shared/hooks/useHandBetween.ts` — idle hand (via `useIdleHand`).
- `TeachingHand`, `useSayOnEnter`, `useScheduler`, `shake`, `Picture` (`star` in the cheer),
  `CandyDefs`, `VOCAB_ART` (`rocket` in `ModuleMini`), `cssVars`.

## 5. Round lifecycle

**Count Down** (`CountRound`):

1. Mount: `useSayOnEnter(["rkc-count-from", "number-<top>"])`; the bar shows "Count down from N!".
2. Idle hand (`useHandAt`, key = `done`): taps the next star.
3. `tap(slot)`: already-counted stars are ignored; a smaller number than expected → wrong:
   `playIncorrectSound`, `shake`, `glow`, `onMiss()`. The expected number → `done + 1`, burst,
   `playStarPop`, `sayNumber(n)`; if not 1, `sayAfter("brick-pattern-next")` ("What comes next?").
4. At 1: after `LIFT_AFTER_MS` (700 ms) `sayAfter("rkc-blast")`, chime, `setTrip(flightTo(...,
planet, 0.42))` — the rocket animates with a transform tween (`RocketOnPad`); after
   `700 + FLIGHT_S*1000 + 100` ms `landed`, burst on the planet, `finish(planet)`.
5. The kit's `finish` cheers and calls `onDone` after both 2.8 s and the spoken cheer.

**Fuel the Rocket** (`FuelRound`):

1. Mount: `useSayOnEnter(["rkc-fill-with", "number-<need>"])`.
2. Drop a cell: `onPlaced` → `sayNumber(count)`. Tap the tank (`takeOut`): the top cell goes back,
   the new count is said.
3. `pull()` (lever enabled in `fill` with ≥ 1 cell):
   - right: phase `count`; `playSequence(["number-3","number-2","number-1","rkc-blast"], 320, …)`
     shows 3, 2, 1 big with a chime each; then phase `fly`, `flightTo(…, null, 0.8)` (straight
     up and off the stage), and after `FLIGHT_S` phase `won`, burst on the tank, `finish(tank)`.
   - wrong: `onMiss()`, phase `check`, tank flash, "count again" + numbers with gauge bars
     glowing, then phase `fill` and "Fill the tank with N" again.
4. Idle hand: drags the next crate cell to the tank; taps the lever when the count is right;
   taps the tank when there are too many.

Run end: `NgComplete` records the best stars under `rocket-countdown-progress`.

## 6. Lessons (split games only)

Handled by `NgShell` (`useGameLesson()`): a lesson key `count` or `fuel` gives a title screen with
that module's name and one Play card, no "Pick another" on the star card, and browser back stays
inside the lesson. In `LESSON_HOME_GAMES`, so the How to Play card opens from that Play button.
Back in a round returns to the title screen; Back to Games leaves through `PORTAL_ROUTE`.

## 7. Audio

Own clips (manifest + `public/audio/rocket-countdown/`): `rkc-welcome`, `rkc-done`,
`rkc-mode-count`, `rkc-mode-fuel`, `rkc-count-from`, `rkc-blast`, `rkc-fill-with`.
Borrowed: `brick-pattern-next` ("What comes next?", `/audio/bricks/pattern-next.mp3`),
`mouse-count-again`, `number-1` … `number-5`, the kit's lines and cheers (`cheerFor`).
Screen text: `clipText(...)` plus the number ("Count down from 5!", "Fill the tank with 3!").
SFX: `playStarPop`, `playIncorrectSound`, `playChime`, `playClickSound`, `useFillDrag`'s pick-up /
snap / thud. Unrecorded clips: none (all 7 in `NEW-CLIPS.json` exist).

## 8. Styling and layout

- `styles/rocket-countdown.css`, prefix `rkc-` (unique). Shell is the kit's `ng-`; the space scene
  under the world is Space ABC's (`spl-scene`, `space-letters.css`).
- Container units of `.ng-root`. Variables: Count Down `--rkc-r` (rocket), `--rkc-t` (tower star),
  `--rkc-pl` (planet) at line 236; Fuel `--rkc-r`, `--rkc-c` (cell), `--rkc-tk` (tank),
  `--rkc-cd` (countdown disc) at line 384.
- Sections: world 12-56 (incl. a moon behind the teacher, 21-35), pad and rocket 57-234, Count Down
  235-382, Fuel 383-640, minis 641-695, keyframes 696-759 (`rkc-burn`, `rkc-smoke`, `rkc-streak`,
  `rkc-glow`, `rkc-bob`, `rkc-flash`), portrait `@media (orientation: portrait)` at 761, the
  `.rkc-game` wrapper at 820 (hides `.ng-teacher-slot`, moves `.ng-main` to 3cqw), guided nudges
  836-849.
- z-index: pad column 5, streak 20, countdown number 8, tank parts 1–5.
- The countdown disc is centred with negative margins, not a translate (Framer animates its scale).
- `.rkc-play .bdc-carried` (lines 531-538) restates Birthday Party's carried-piece rules for the
  cell in the finger (the shared `useFillDrag` emits `bdc-carried`).

## 9. How to extend

- **Add or change a round:** edit `COUNT_ROUNDS` (6 places, stars exactly 1..top, mixed) or
  `FUEL_ROUNDS` (need < cells ≤ `TANK`). Then run `checkRounds()` by hand (nothing calls it today);
  note it pins the tops to 3,4,5,5 and the needs to 2,3,4,5 — update those lines if you mean to.
- **More rounds:** `createModuleStore("rocket-countdown-progress", MODULE_IDS, n)` plus
  `NgShell roundCount={n}`, and the `ROUND_COUNT` checks.
- **Add a module:** `ModuleId`/`MODULE_IDS`/`MODULES`, a `RoundProps` component in `ROUNDS`
  (`RocketCountdownGame.tsx:14`), a branch in `ModuleMini`, an `rkc-mode-<id>` clip, How to Play
  `modules.<id>`, `gameLessons.ts` and `shelfTitles.ts` entries.
- **Change the flight:** `FLIGHT_S` and `RocketOnPad` are in `shared/worlds/RocketParts.tsx`
  (shared with Magic Colours and paint-studio for `SpaceWorld` only); `flightTo` (target, scale)
  is in `CountRound.tsx:48`.
- **Timings:** `LIFT_AFTER_MS` (700), the countdown gap (320 ms in `pull`), the kit's `ROUND_MS`.
- Keep in sync: data ↔ `checkRounds` ↔ How to Play ↔ `ModuleMini` ↔ icon.

## 10. Gotchas

- `rocket-countdown.css` is also the stylesheet of `shared/worlds/RocketParts.tsx`; Magic Colours
  (`shared/kits/magic-colours/components/McWorlds.tsx:4`) and the paint-studio games
  (`shared/kits/paint-studio/components/PsWorlds.tsx:6`, used by glow-studio, magic-fill,
  paint-number) render `SpaceWorld` and depend on `.rkc-space` from here. Do not rename or remove
  `rkc-` world rules without moving them.
- The cell being dragged uses Birthday Party's `.bdc-carried` classes (from the shared
  `useFillDrag`); the lifted shadow `.bdc-carried--lifted::after` still comes from
  `birthday-party.css`.
- `FuelRound` imports `BLAST`, `flightTo` and `StarStreak` from `CountRound.tsx`; changing those
  exports breaks the other module.
- Count Down deliberately does not cross out a wrong star.
- `useHandAt` is imported from `@shared/hooks/useHandBetween` (another `useHandAt` with a different
  signature exists in `@shared/hooks/useHandAt.ts`).
- The kit's teacher slot is hidden by `.rkc-game`; the instruction is only in the guide bar.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/rocket-countdown/constants/rounds.ts:103` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:53 TOWER_SLOTS`, `rounds.ts:55 CountRound`, `rounds.ts:83 FuelRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (1 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkRounds` (`src/playlab/games/rocket-countdown/constants/rounds.ts:103`) has no caller in the repo, so the data is never actually checked; run it from a shared check script or a test. Its comment at line 102 ("Run by the harness") is not true today.
- `src/playlab/games/rocket-countdown/styles/rocket-countdown.css:21-35` — the moon drawn behind the teacher (`.ng-screen:has(.rkc-space) .ng-teacher-slot::before`) can never show: this game hides the slot (`.rkc-game .ng-teacher-slot`, line 825) and every other `SpaceWorld` user sits inside `.apa-game`, which also hides it (`src/playlab/shared/kits/ng/styles/sum-parts.css:17`). Delete it, or keep it only if a teacher-showing user of `SpaceWorld` appears.

### Duplication

- `src/playlab/games/rocket-countdown/components/FuelRound.tsx:145-161` — the "count again aloud" sequence is the same code as Birthday Party's `EachRound.tsx:122-134` and `CandlesRound.tsx:160-181`; extract one shared helper.
- `FuelRound.tsx:173-176` and `CountRound.tsx:188-189` — the "tap here" hand path (`{fx, fy, tx: fx, ty: fy}` from `centreIn`) is built inline again, as in Birthday Party; a `tapAt(root, el)` helper next to `useHandAt` would remove four copies.

### Oversized / mixed responsibilities

- `src/playlab/games/rocket-countdown/styles/rocket-countdown.css:12-234` (world, pad, rocket, lamps, smoke) and `:251-382` (tower, star, planet, astronaut) — these rules style the shared `src/playlab/shared/worlds/RocketParts.tsx`. Magic Colours and three paint-studio games render its `SpaceWorld`, so they depend on `.rkc-space` (lines 13-17) in this game's file; the other parts are only used here today. A shared component's CSS lives in one game's file; move at least the world rules to a stylesheet next to `RocketParts.tsx` (imported from `playlab.css`).
- `src/playlab/games/rocket-countdown/components/CountRound.tsx:30,48,75` — a round component file exports `BLAST`, `flightTo` and `StarStreak` for `FuelRound.tsx:23`; move them to a small `components/flight.tsx` (or into `RocketParts`).
- `src/playlab/games/rocket-countdown/components/FuelRound.tsx:114-162` — `pull()` holds the countdown sequence, the flight timer, the win and the wrong-amount recount (~50 lines) inside a 357-line component; split the phase logic into a hook.

### Security

None found. No HTML injection, `eval`, raw storage (the kit's `persist` with a validating `merge` is the only storage), URLs, messages or fetches.

### Other issues noticed

None found.
