# Number Train — developer notes

> Folder: `src/playlab/games/number-train/` · Root: `NumberTrainGame.tsx` (`export function NumberTrainGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

Number order 1 to 5 on a little train in a still meadow (sky, one hill, grass). A railway runs
across the board; the engine stands at the right end facing right, with one carriage place per
number to its left. Coloured box carriages (1 red, 2 orange, 3 green, 4 blue, 5 purple) wait in
a "yard" below. The shared teacher is hidden (`.ntr-game`), so the train has the whole width.

Two modules on the title screen, each **4 rounds** (`ROUND_COUNT`):

- **Build the Train** (`build`) — the engine waits with empty dashed places; the carriages wait
  shuffled in the yard. Drag them on in order, 1 first. Only the NEXT number clicks on (into the
  next place from the left); the number is said and confetti bursts. A later number, or the right
  number dropped on the wrong place, glides home with a thud, shakes, the voice asks "Which number
  comes next?" and it counts as a miss. A **tap** on the next carriage rolls it on by itself; a tap
  on another carriage is a miss. Trains are 3, 4, 5 and 5 carriages long (`BUILD_ROUNDS`). When the
  train is whole it toots and chugs off the right edge, and the round is won.
- **Missing Carriage** (`missing`) — a whole train with one gap (drawn with a "?"). Three
  carriages wait below: drag (or tap) the missing number into the gap. A wrong one glides home,
  shakes, is crossed out (can't be tried again), the voice says "Not that one. Count along the
  train." and it counts as a miss. The right one rolls in, its number is said and the train chugs
  away. Rounds (`MISSING_ROUNDS`): 1-2-?-4 (choices 5, 3, 1), 1-?-3-4-5 (2, 4, 5), 1-2-3-?-5
  (3, 1, 4), ?-2-3 (4, 2, 1).

After 4 rounds the kit's star card shows 1–3 stars from the misses (`starsFor`: 0 → 3, 1–3 → 2,
more → 1).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                  |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "number-train"` (line 413), title "Number Train", `category: "numbers"`, glyph 🚂. Hidden on the shelf because it is split (games.ts:1209); still plays at `/play/number-train`. |
| `src/constants/gameLessons.ts`                           | `split("number-train", …)` (line 183): `number-train-build` "Build the Train" (key `build`), `number-train-missing` "Missing Carriage" (key `missing`).                               |
| `src/constants/shelfTitles.ts`                           | Shelf "Number Puzzles" (`category: "numbers"`, line 135) via `range("number-train", ["build", "missing"])` (line 138), with silly-robot and shadow-match.                             |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"number-train"` (lines 503–504) → `import("@games/number-train/NumberTrainGame").then((m) => ({ default: m.NumberTrainGame }))`.                                                     |
| `src/playlab/shared/constants/howToPlay.ts`              | `"number-train"` (line 498): `default` lines plus `build` and `missing` module lines. In `GATED_GAMES` (line 944) and `LESSON_HOME_GAMES` (line 1049).                                |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"number-train": NumberTrainIcon` (import line 138, map line 311).                                                                                                                    |
| `src/playlab/playlab.css`                                | `@import "./games/number-train/styles/number-train.css";` (line 110).                                                                                                                 |
| `public/audio/number-train/`                             | 8 MP3s, one per `ntr-*` clip.                                                                                                                                                         |
| `public/audio/numbers/`, `public/audio/instructions/`    | `1.mp3`–`5.mp3`; `watch-carefully.mp3` (the idle hand).                                                                                                                               |
| `public/games/number-train/`                             | none (all art is inline SVG / CSS).                                                                                                                                                   |

## 3. File map

| File                                               | Purpose                                                                                                                                                              |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NumberTrainGame.tsx`                              | Root. `.ntr-game` wrapper and `NgShell` with the store, `MODULES`, `VOICE`, `ROUNDS` (`build: BuildRound`, `missing: MissingRound`), `ModuleMini`, `<TrainWorld />`. |
| `store/numberTrainStore.ts`                        | `useNumberTrainStore = createModuleStore("number-train-progress", MODULE_IDS)`.                                                                                      |
| `constants/rounds.ts` (139 lines)                  | `MODULES`, `VOICE`, `PAINT` (carriage colours), `trainOf`, `BUILD_ROUNDS`, `buildYard`, `MISSING_ROUNDS`, `checkRounds()`.                                           |
| `hooks/useTrainDrag.tsx` (219 lines, largest .tsx) | The game's drag on `useDragDrop`: one right move (`want`), tap-to-send, flights home/into the train, idle teaching hand, the carried/flying layer.                   |
| `components/BuildRound.tsx` (144 lines)            | One Build the Train round.                                                                                                                                           |
| `components/MissingRound.tsx` (140 lines)          | One Missing Carriage round.                                                                                                                                          |
| `components/Train.tsx` (134 lines)                 | `useChugAway` (toot + tween off the right edge), `Train` (rail, places, engine; `forwardRef`, memo), `YardCar` (a loose carriage button, memo).                      |
| `components/TrainArt.tsx` (101 lines)              | `TrainWorld` (meadow), `Engine` (SVG), `Carriage` (CSS box + numeral), `ModuleMini`.                                                                                 |
| `components/NumberTrainIcon.tsx`                   | The Library card picture (inline SVG).                                                                                                                               |
| `styles/number-train.css` (254 lines)              | All `ntr-` rules.                                                                                                                                                    |
| `NEW-CLIPS.json`                                   | Recording notes for the 8 `ntr-*` clips (all recorded). Nothing reads it.                                                                                            |

## 4. Architecture

### 4.1 Screen flow

NgShell owns the screens: `home → play (4 rounds) → complete` (see the kit doc).

```
home (Build the Train | Missing Carriage) → How to Play card (gate, with the module id)
   → play: <Module>Round ×4 (keyed `<module>-<round>`, remounted per round) → complete
complete: Play again · Pick another · Back to Games
```

History buckets come from NgShell's `useGameSession` call (`home` → `"menu"`, `play`/`complete`
→ `"play"`); `onEnter` resets to `home`; music stays silent on `home`. No `beforeStart`, no
`guided`, no `single`, no breaks.

### 4.2 State

`store/numberTrainStore.ts` — kit `createModuleStore`: `persist` key `number-train-progress`, ids
`["build", "missing"]`, 4 rounds a run; `partialize` keeps only `best`; `merge` validates it
(`numberMap(…, ids, 1, 3)`). Fields and actions are the kit's (`screen`, `module`, `round`,
`misses`, `best`; `setScreen`, `toHome`, `start`, `advance`, `miss`, `restart`, `record`).

Local state:

- `BuildRound`: `count` (carriages on so far — also defines `want`), `leaving` (train complete,
  locks input), `nudge` (prompt switched to "Which number comes next?"), `shakes` (per-value
  counters that retrigger `shake()`).
- `MissingRound`: `wrong` (crossed-out values), `shakes`, `leaving`.
- `useTrainDrag`: `placed` (slot → value, set when a flight lands), `flights`, `slop`, refs
  `targets` (slot → element), `homes` (value → yard element), `taken` (values judged right).

### 4.3 Data model

`constants/rounds.ts`:

- `BUILD_ROUNDS = [3, 4, 5, 5]` — train length per round. The yard is derived:
  `buildYard(r) = shuffled(trainOf(n), 41 + r)` (the kit's deterministic shuffle, never in answer
  order). The answer is derived: carriage `k + 1` into place `k`.
- `MISSING_ROUNDS` — 4 entries `{ length, missing, choices[3] }`; the gap index is `missing - 1`.
- `PAINT` — face/edge colour per number 1–5 (the Library icon repeats three of them by hand).
- `MODULES` (`ntr-mode-build`, `ntr-mode-missing`) and `VOICE` (`ntr-welcome`, `ntr-done`).

Self-check: `checkRounds()` (rounds.ts:94) proves 4 rounds per module, build lengths 3–5 and never
shrinking, every yard is a non-identical shuffle of its train (`trayOk`), each module covers 1–5,
no two identical rounds, the gap is on the train, three distinct in-range choices with the answer
exactly once, no gap repeated, and the answer in at least three different positions. Nothing in the
repo calls it — today it must be run by hand after any data change.

### 4.4 Component tree

```
NumberTrainGame                      div.ntr-game
└─ NgShell title="Number Train" voice store modules rounds Mini=ModuleMini world=<TrainWorld/>
   ├─ NgHome (ModuleMini: carriages 1-2 + engine | 1-gap-3 + engine)
   ├─ BuildRound / MissingRound {round,title,onDone,onMiss,onHome,onExitPortal}
   │   └─ NgStage playClass="ntr-play" world=<TrainWorld/> overlay={celebration + drag.layer(piece)}
   │       └─ div.ntr-board (boardRef)
   │           ├─ Train ref=trainRef cars lit=drag.over gap? controls register
   │           │   └─ div.ntr-rail → motion.div.ntr-train → span.ntr-slot ×n (Carriage | "?") + Engine
   │           └─ div.ntr-yard(--choices) → YardCar ×n {value,away,locked,wrong?,shakeKey,onPick,register}
   └─ NgComplete
```

### 4.5 Shared code used

- **NgShell kit**: `NgShell` (props: `title`, `voice`, `store`, `modules`, `rounds`, `Mini`,
  `world`), `NgStage`, `useRoundCelebration`, `sayNumber`, `centreIn`, `RoundProps`,
  `createModuleStore`, and `ROUND_COUNT`, `distinct`, `inRange`, `roundChecker`, `shuffled`,
  `GameVoice`, `ModuleInfo` from `constants/kit.ts`. Kit CSS used: `.ng-piece`, `.ng-flight`,
  `.ng-carried`, `.ng-carried--lifted`, `.ng-cross`, `.ng-cast`, `.ng-mini`.
- **Not** the kit's `useMatchDrag`: `hooks/useTrainDrag.tsx` is a local adaptation of it (see 11).
- `@shared/hooks/useDragDrop` (drag without a render per move, `pl-drag-ghost`),
  `@shared/hooks/useIdleHand`, `@shared/hooks/useScheduler` (all timers),
  `@shared/hooks/useSayOnEnter`, `@shared/components/game/TeachingHand`,
  `@shared/utils/shake`, `@shared/art/CrossMark`, `@shared/styles/cssVars`.
- `@shared/audio/sfx`: `playPickUpSound`, `playSnapSound`, `playThudSound`,
  `playIncorrectSound`, `playCelebrationSound` (the chug's toot).

## 5. Round lifecycle

**Build the Train** (`BuildRound`)

1. Mount: `useRoundCelebration({ cheerSeed: round, cast: carriages 1 and 2 })`;
   `useSayOnEnter(["ntr-build"])` ("Build the train! Start with one.").
2. `want = { value: count + 1, slot: count }` (null once all are on). `useTrainDrag` gets
   `locked: leaving || solved`.
3. Input (`useTrainDrag` `onDrop`):
   - pointer up without moving (a tap) on `want.value` → `take()`: fly from the yard to the place
     (240 ms), snap sound, `onPlaced`; a tap on any other carriage → `onWrongTap` = thud +
     `missed`.
   - dropped on `want.slot` carrying `want.value` → `take()`.
   - dropped on another place, or the wrong carriage on a place → thud, `onMiss` = `missed`, glide
     home (260 ms).
   - dropped on open ground → glide home silently.
4. `missed(value)`: `onMiss()` (store miss), `nudge = true` (prompt text "Which number comes
   next?"), bump `shakes[value]` (the yard carriage shakes), `playClip("ntr-which-next")`.
5. `onPlaced(value, slot, el)`: `burst(el)`, `sayNumber(value)`, `count = value`, `nudge = false`.
   When `value >= length`: `leaving = true`, then after 700 ms `chug(() => finish(board))` — the
   celebration toot, the train tweens off the right edge in 1.9 s (`CHUG_MS`), then the kit's
   `finish` (cheer, star stamp, next round after ≥ 2.8 s and the cheer clip).
6. Idle hand (`useTrainDrag`): `useIdleHand(waiting, placedCount)` where waiting = not locked,
   nothing carried or flying, and a `want` exists. When it fires, "Watch carefully!" is said and a
   `TeachingHand` drags from `want.value`'s yard spot to `want.slot`, re-measured on resize.

**Missing Carriage** (`MissingRound`)

1. Mount: `cheerSeed: ROUND_COUNT + round`; `useSayOnEnter(["ntr-missing"])`. Only the gap place
   is registered as a drop target (`registerGap`).
2. `want = { value: r.missing, slot: gap }` until `leaving`.
3. Wrong (drop on the gap or tap on a wrong carriage) → `missed(value)`: `playIncorrectSound()`,
   `playClip("ntr-missing-wrong")`, add to `wrong` (crossed out, disabled), shake, `onMiss()`. A
   wrong drop also gets the drag hook's thud.
4. Right → `onPlaced`: `burst`, `sayNumber`, `leaving = true`, after 800 ms chug → `finish`.

From the last right move to the next round is therefore about 0.7–0.8 s + 1.9 s chug + the kit's
2.8 s (or the cheer clip, whichever is longer). The run ends on NgShell's star card, which records
`best[module]`.

## 6. Lessons (split games only)

Handled by NgShell: opened as `number-train-build` or `number-train-missing`, the title screen
shows that module's name and one Play button (through the How to Play card), and the star card has
no "Pick another". `useGameSession` restarts a lesson from its title screen. Back returns there;
Back to Games leaves through `PORTAL_ROUTE`. The game itself never calls `useGameLesson()`.

## 7. Audio

Game clips (manifest + `public/audio/number-train/`, all 8 recorded):

| Clip                                  | Text                                         | When                |
| ------------------------------------- | -------------------------------------------- | ------------------- |
| `ntr-welcome`                         | "All aboard the Number Train!"               | title screen        |
| `ntr-done`                            | "Choo choo! You know your numbers in order!" | star card           |
| `ntr-mode-build` / `ntr-mode-missing` | module name + task                           | card tapped         |
| `ntr-build`                           | "Build the train! Start with one."           | Build round opens   |
| `ntr-which-next`                      | "Which number comes next?"                   | any Build miss      |
| `ntr-missing`                         | "Which carriage is missing?"                 | Missing round opens |
| `ntr-missing-wrong`                   | "Not that one. Count along the train."       | Missing miss        |

Shared: `number-1` … `number-5` (`sayNumber`), `instr-watch-carefully` (idle hand), the kit's
title-screen lines and cheers. SFX: pick-up, snap, thud, incorrect, celebration (toot), plus the
kit's correct sound. Unrecorded clips: none.

## 8. Styling and layout

- `styles/number-train.css`, prefix `ntr-` (grepped: used nowhere else).
- Sized from one variable on `.ntr-play`: `--ntr-c: min(10.4cqw, 22cqh)` — one carriage, chosen so
  five carriages plus the engine fit across the board. A place is `--ntr-c` wide and `0.9 ×` tall;
  the numeral is `0.5 × --ntr-c`.
- Portrait / narrow: `@container (max-aspect-ratio: 1/1)` (line 231, nearest size container = the
  kit's `.ng-root`) sets `--ntr-c: max(min(14cqw, 12cqh), 56px)` — never under a 48 px tap target.
- `.ntr-game` (line 239 on) hides the teacher, moves `.ng-main` to `left: 3cqw`, widens the title
  and star columns — the same idea as the kit's `.apa-game`.
- The train's box (`.tot-wood .ntr-rail`): a wide solid white box, as wide as the longest train
  (`--ntr-c × 7.9`, never wider than the board), with the track (`.ntr-track`) inside it, so the
  train never blends into the painted station. The yard under it is solid white too.
- Empty place: dashed outline (`.ntr-slot.is-empty`), blue in the white box (white on white would
  not show) and never thinner than 2.5px; lit while a carriage is over it (`.is-lit`); crossed-out
  yard carriage `.ntr-piece.is-wrong .ntr-car`.
- No z-index of its own and no CSS keyframes; the train moves by Framer `x` (keyframes
  `[0, -10, dx]`, a tween), carried pieces by the kit's `.ng-flight` layer.

## 9. How to extend

- **Change Build rounds** — edit `BUILD_ROUNDS` (lengths 3–5, never shorter than the round before);
  the yard shuffle seed is `41 + r`. If two rounds share a length, `checkRounds` makes sure their
  shuffles differ.
- **Change Missing rounds** — edit `MISSING_ROUNDS`; put the answer once in `choices`, vary its
  position, never repeat a gap.
- **Longer trains (6+)** — `inRange`, `covers`, `PAINT`, the number clips (`number-6` …) and
  `--ntr-c` (5 + engine across the board) all assume 1–5. Change all of them together.
- **New voice line** — add to `manifest.json`, record into `public/audio/number-train/`, note it in
  `NEW-CLIPS.json`, then `playClip("<id>")`; screen text comes from `clipText(id)`.
- **Timings** — `SNAP_MS` 240 / `BACK_MS` 260 (`useTrainDrag.tsx`), 700 / 800 ms before the chug
  (`BuildRound` / `MissingRound`), `CHUG_MS` 1900 (`Train.tsx`). The round pace after `finish` is
  the kit's.
- **A third module** — add the id to `ModuleId`/`MODULE_IDS`/`MODULES`, a round component in
  `ROUNDS`, a branch in `ModuleMini`, a `howToPlay.ts` module entry, and (if split) a lesson in
  `gameLessons.ts` + `shelfTitles.ts`. Old saves stay valid (the store's `merge` filters ids).
- Run `checkRounds()` by hand after any data change — nothing calls it.

## 10. Gotchas

- **A tap is a move here.** `useTrainDrag` treats a pointer-up without movement as "send this
  carriage" (motor-friendly), unlike the kit's `useMatchDrag`, which ignores taps. A tap on the
  wrong carriage is a miss.
- **Only the next number is ever right in Build.** A correct-looking drop (carriage 3 onto place 3)
  before 2 is on is a miss, and so is carriage 1 on place 2.
- **Only the gap is a target in Missing** (`registerGap`); dropping on a full place is "open
  ground" and glides home silently.
- **`finish` waits for the chug.** The star stamps and the cheer starts only after the 1.9 s tween,
  so the round feels long; shortening `CHUG_MS` changes the pace of every round.
- **The prompt is not on screen.** The teacher is hidden and the game is not guided, so the
  `say` text ("Which number comes next?") reaches only the screen-reader line; the child hears it.
- The Library icon (`NumberTrainIcon.tsx`) repeats `PAINT[1..3]` by hand (it must not import game
  CSS); keep it in step if the colours change.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/number-train/constants/rounds.ts:94` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:75 MissingRound`, `useTrainDrag.tsx:29 TrainWant`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (1 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- 10 lines, 2 copies: `src/playlab/games/animal-repair/components/usePartDrag.tsx:155-165` · `src/playlab/games/number-train/hooks/useTrainDrag.tsx:162-172`

<!-- /AUTO:DEAD-CODE -->

- `checkRounds` (`constants/rounds.ts:94`) has no caller in the repo, so the data is never actually
  checked; run it from a shared check script or a test.
- Stale comments: `hooks/useTrainDrag.tsx:46` says the hand comes "after 7 s without a touch" — the
  rule is now `useIdleHand`'s (first hint at once, then 10 s); `styles/number-train.css:7` calls the
  backdrop "Which Way?'s GardenScene", but `TrainWorld` is a plain meadow and imports no scene.

### Duplication

- `hooks/useTrainDrag.tsx` (219 lines) is an adapted copy of the kit's
  `src/playlab/shared/kits/ng/hooks/useMatchDrag.tsx` (252 lines). The flight-landing-on-the-clock
  code, the `pickUp` slop measurement (15 % of the first target), the idle-hand measure effect
  (with "Watch carefully" and resize), the three `register*` callbacks, `away()` and the `layer()`
  renderer are near line-for-line the same — roughly two thirds of the file. The real differences:
  one right move (`want`) instead of an answers array, tap-to-send on an unmoved pointer-up,
  `onWrongTap`/`onMiss(value)`, no seats and no scale on flights. Sock Case (`useSockDrag`),
  Animal Repair (`usePartDrag`) and Car Garage (`useCarDrag`) carry similar copies. Extend
  `useMatchDrag` with a `judge(value, target)` callback, an optional `tapSends` and a value on
  `onMiss`, then delete the copies.
- `.ntr-game` (`styles/number-train.css:239-254`) repeats the kit's `.apa-game`
  (`src/playlab/shared/kits/ng/styles/sum-parts.css:12-22`) and Tiny Toy Shop's `.tys-game`.
- `BuildRound` and `MissingRound` share their skeleton (stage, chug, cast, shakes); small enough to
  leave.

### Oversized / mixed responsibilities

None worth splitting: every file is under 220 lines, data and checks are in `constants/rounds.ts`,
the drag in its own hook, art in `TrainArt.tsx`.

### Security

None found. Client-only; the only storage is the kit's validated `persist` (`merge` checks ids and
star counts).

### Other issues noticed

- `components/MissingRound.tsx:54-63` with `hooks/useTrainDrag.tsx:130-133` — a wrong carriage
  dropped on the gap plays the drag hook's thud and then `missed()`'s incorrect sound: two sounds
  for one mistake (Build plays only the thud). Drop one of them.
