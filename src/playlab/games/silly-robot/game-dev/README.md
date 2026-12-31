# Fix the Silly Robot — developer notes

> Folder: `src/playlab/games/silly-robot/` · Root: `SillyRobotGame.tsx` (`export function SillyRobotGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

Subitising 1 to 5 — seeing how many dots at a glance, always laid out as a die face. A friendly
robot stands in the painted garage (`TotWorld scene="garage"`) on a white card of his own; his
tummy is a dark screen that shows glowing dots. The game uses the kit's guided layout: the small
teacher stands bottom-left and what he says is in the top bar, never in a bubble over the dot
cards or "Peek again".

Two modules on the title screen, each **4 rounds** (`ROUND_COUNT`):

- **Fix the Robot** (`fix`) — the tummy shows N dots and one part has fallen off; its place is a
  pulsing dashed yellow outline. Three spare parts of that kind lie on the ground, each holding a
  blue dot card. Drag the one whose dots match onto the gap, **or just tap it**: it clicks on, the
  number is said, the robot wiggles happily. A wrong part shakes, is crossed out and can't be used
  again; the voice says "Not that one. Look at his tummy again!". Rounds (`FIX_ROUNDS`): 2 dots /
  left arm (wrong cards 4, 5), 3 / right leg (1, 5), 4 / head (2, 5), 5 / right arm (1, 3).
- **Quick Look** (`peek`) — the tummy shows N dots for **2 s** (`FLASH_MS`), then a striped shutter
  with a "?" closes over it and the voice asks "How many dots did you see?". Three big numerals wait;
  tap the right one and the shutter opens again to show the dots, the number is said and the robot
  wiggles. A wrong numeral shakes and is crossed out (no voice line). A "Peek again" button reopens
  the tummy for **1 s** (`PEEK_MS`), as often as wanted. Rounds (`PEEK_ROUNDS`): 3 (wrong 1, 5),
  1 (2, 4), 4 (2, 5), 5 (3, 1).

After 4 rounds the kit's star card shows 1–3 stars from the misses (`starsFor`).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                       |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/constants/games.ts`                                 | `id: "silly-robot"` (line 422), title "Fix the Silly Robot", `category: "numbers"`, glyph 🤖. Hidden on the shelf because it is split (games.ts:1209); still plays at `/play/silly-robot`. |
| `src/constants/gameLessons.ts`                           | `split("silly-robot", …)` (line 187): `silly-robot-fix` "Fix the Robot" (key `fix`), `silly-robot-peek` "Robot Quick Look" (key `peek`).                                                   |
| `src/constants/shelfTitles.ts`                           | Shelf "Number Puzzles" (line 135) via `range("silly-robot", ["fix", "peek"])` (line 139).                                                                                                  |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"silly-robot"` (lines 506–507) → `import("@games/silly-robot/SillyRobotGame").then((m) => ({ default: m.SillyRobotGame }))`.                                                              |
| `src/playlab/shared/constants/howToPlay.ts`              | `"silly-robot"` (line 673): `default` plus `fix` and `peek` module lines. In `GATED_GAMES` (line 970) and `LESSON_HOME_GAMES` (line 1056).                                                 |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"silly-robot": SillyRobotIcon` (import line 137, map line 310).                                                                                                                           |
| `src/playlab/playlab.css`                                | `@import "./games/silly-robot/styles/silly-robot.css";` (line 109).                                                                                                                        |
| `public/audio/silly-robot/`                              | 11 MP3s, one per `srb-*` clip.                                                                                                                                                             |
| `public/audio/numbers/`, `public/audio/instructions/`    | `1.mp3`–`5.mp3`; `watch-carefully.mp3` (Fix's idle hand, from the kit).                                                                                                                    |
| `public/games/silly-robot/`                              | none (the robot and site are drawn in code).                                                                                                                                               |

## 3. File map

| File                                   | Purpose                                                                                                                                                                                   |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SillyRobotGame.tsx`                   | Root. `NgShell` with the store, `MODULES`, `VOICE`, `ROUNDS` (`fix: FixRound`, `peek: PeekRound`), `ModuleMini`, `<TotWorld scene="garage" />`, `guided`, inside `div.srb-game.tot-wood`. |
| `store/sillyRobotStore.ts`             | `useSillyRobotStore = createModuleStore("silly-robot-progress", MODULE_IDS)`.                                                                                                             |
| `constants/rounds.ts` (152 lines)      | `MODULES`, `VOICE`, `PartId`, `PART_ASK`, `FIX_ROUNDS`, `PEEK_ROUNDS`, `choicesFor`, `fixChoices`, `peekChoices`, `DOT_SCREEN`, `DOT_CARD`, `FLASH_MS`, `PEEK_MS`, `checkRounds()`.       |
| `components/FixRound.tsx` (229 lines)  | One Fix the Robot round: the kit's `useMatchDrag` with one target (the gap), plus its own tap-to-fix; the `Spare` button.                                                                 |
| `components/PeekRound.tsx` (229 lines) | One Quick Look round: the shutter timer, Peek again, the `NumButton`s, its own idle hand.                                                                                                 |
| `components/RobotArt.tsx` (201 lines)  | The robot drawn from parts: `BOX` (part boxes in robot units), `PartShape`, `Robot` (memo, motion wiggle, gap outline + drop-target span, tummy slot), `SparePart`, `ScreenDots`.         |
| `components/SrbMinis.tsx`              | `ModuleMini`: robot missing an arm + its spare (`fix`); robot with 3 dots + a "3" (`peek`).                                                                                               |
| `components/SillyRobotIcon.tsx`        | The Library card picture (inline SVG).                                                                                                                                                    |
| `styles/silly-robot.css` (350 lines)   | All `srb-` rules.                                                                                                                                                                         |
| `NEW-CLIPS.json`                       | Recording notes for the 11 `srb-*` clips (all recorded). Nothing reads it.                                                                                                                |

## 4. Architecture

### 4.1 Screen flow

NgShell's flow (kit doc): `home → play (4 rounds, remounted per round) → complete`.

```
home (Fix the Robot | Quick Look) → How to Play card → FixRound|PeekRound ×4 → complete
complete: Play again · Pick another · Back to Games
```

History buckets from NgShell's `useGameSession` (`home` → `"menu"`, `play`/`complete` →
`"play"`). `guided` is on (the line is in the top bar). No `beforeStart`, `single`, `guide` or
breaks.

### 4.2 State

Kit store (`createModuleStore`): `persist` key `silly-robot-progress`, ids `["fix", "peek"]`, 4
rounds; only `best` is saved and validated on load (`merge` → `numberMap(…, ids, 1, 3)`).

Local state:

- `FixRound`: `wrong` (crossed-out values), `tapped` (fixed by a tap rather than a drop),
  `press` ref (the value and pointer position of the last press — used to tell a tap from the
  click that ends a drag, and to know WHICH piece a wrong drop was, because the kit's `onMiss`
  passes no value).
- `PeekRound`: `open` (tummy visible), `peeked` (the first look has closed — prompt becomes "How
  many dots did you see?"), `wrong`, `hand`, `opening` ref (which opening a pending close belongs
  to, so a later peek wins).

### 4.3 Data model

`constants/rounds.ts`:

- `DotsRound { n, others: [number, number] }` — `n` is the answer (the tummy's dots), `others` the
  two wrong numbers. `FixRound` adds `part: PartId` (`"arm-l" | "arm-r" | "leg-r" | "head"`; the
  left leg never comes off).
- `FIX_ROUNDS` and `PEEK_ROUNDS`: 4 entries each (listed in section 1).
- Choices are derived: `choicesFor(r, seed) = shuffled([n, ...others], seed)` with seeds
  `41 + round` (`fixChoices`) and `67 + round` (`peekChoices`); the kit's `shuffled` guarantees the
  order is not `[n, ...others]`.
- `PART_ASK` maps a part to its ask clip (`srb-fix-arm` for both arms, `srb-fix-leg`,
  `srb-fix-head`).
- `DOT_SCREEN = "#7CF0C8"` (tummy dots), `DOT_CARD = "#2E7FD6"` (spare cards); `FLASH_MS = 2000`,
  `PEEK_MS = 1000`.
- Robot geometry (`RobotArt.tsx`): viewBox 100 × 124; `BOX[part]` is the part's box — the gap
  outline, the drop-target span (positioned in % via `--srb-x/y/w/h`) and the viewBox a spare part
  is drawn in; `SCREEN` is the tummy box the dots are laid over in HTML.

Self-check: `checkRounds()` (rounds.ts:109) proves 4 rounds per module, all numbers in 1–5 and
distinct, three choices with exactly one right, at least one wrong choice two or more away from the
answer, each module covering 1–5, no part falling off twice, no repeated round, and the flash/peek
times long enough (≥ 1500 / 800 ms). Its comment says "Run by the harness", but nothing in the repo
calls it — today it must be run by hand after any data change.

### 4.4 Component tree

```
SillyRobotGame
└─ div.srb-game.tot-wood
   NgShell title="Fix the Silly Robot" guided voice store modules rounds Mini=ModuleMini world=<TotWorld scene="garage"/>
   ├─ NgHome (ModuleMini)
   ├─ FixRound
   │   └─ NgStage playClass="srb-play--fix" world=<TotWorld scene="garage"/> overlay={celebration + drag.layer(SparePart, "srb-piece")}
   │       └─ div.srb-board
   │           ├─ div.srb-robot-slot (robotRef) → Robot missing belly=<ScreenDots/> happy gapRef
   │           └─ div.srb-ground → Spare ×3 {value,part,away,wrong,locked,onPick,onTap,register} (memo)
   ├─ PeekRound
   │   └─ NgStage playClass="srb-play--peek" overlay={celebration + TeachingHand}
   │       └─ div.srb-board
   │           ├─ div.srb-robot-slot → Robot belly={ScreenDots + span.srb-shutter} happy
   │           └─ div.srb-answers → div.srb-nums (NumButton ×3, memo) + button.srb-peek ("Peek again")
   └─ NgComplete
```

### 4.5 Shared code used

- **NgShell kit**: `NgShell` (props: `title`, `voice`, `store`, `modules`, `rounds`, `Mini`,
  `world`), `NgStage`, `useRoundCelebration`, `sayNumber`, `centreIn`, `RoundProps`,
  `createModuleStore`, `constants/kit.ts` (`ROUND_COUNT`, `distinct`, `inRange`, `roundChecker`,
  `shuffled`, `GameVoice`, `ModuleInfo`) and **the kit's `useMatchDrag`** (Fix: `answers = [n]`,
  one target and one seat — the gap). This is one of only three games that use `useMatchDrag`
  unchanged (with Count & Match and Number Hunt). Kit CSS: `.ng-piece`, `.ng-cross`, `.ng-cast`,
  `.ng-mini`, the flight/carried layer.
- `@shared/art/PondArt` `DotFace` (the die-face dots), `@shared/kits/tot-kit` `TotWorld` (the garage),
  `@shared/art/CrossMark`.
- `@shared/hooks/useSayOnEnter`, `useScheduler` (Peek's shutter), `useIdleHand` (Peek's hand),
  `@shared/components/game/TeachingHand`, `@shared/utils/shake`, `@shared/styles/cssVars`.
- SFX: `playIncorrectSound`, `playSnapSound`, `playStarPop`, `playClickSound` (Peek again), plus the
  kit's pick-up / snap / thud inside `useMatchDrag` and the celebration sounds.

## 5. Round lifecycle

**Fix the Robot** (`FixRound`)

1. Mount: `useRoundCelebration({ cheerSeed: round, cast: two spare parts with N dots })`;
   `useSayOnEnter([PART_ASK[r.part]])`.
2. `useMatchDrag({ answers: [r.n], locked: solved || tapped, onMiss: missed, onPlaced, onAllPlaced })`.
   The gap span registers as target 0 and seat 0 (`registerGap`); spares register as homes by
   value.
3. Press on a spare: `pickUp` stores `press = { v, x, y }` and starts the kit drag.
   - Dropped on the gap with the right dots → the kit judges it: snap sound, `sayNumber`, flight
     into the gap (220 ms), `onPlaced` → `burst(gap)`, `onAllPlaced` → `finish(robot)`.
   - Dropped on the gap with wrong dots → kit thud + glide home + `onMiss` → `missed()` →
     `markWrong(press.v)`: `playIncorrectSound()`, `playClip("srb-not-that")`, cross out,
     `onMiss()` (store). The spare shakes 260 ms later, once it is home.
   - Dropped on open ground → glides home silently.
4. Click on a spare (`tap`): counts only if the pointer moved ≤ 12 px (`TAP_SLOP`) since the press.
   Right → `tapped = true` (locks input, hides that spare), snap, `sayNumber`, `burst(gap)`,
   `finish(robot)`. Wrong → `markWrong`.
5. Once fixed (`tapped` or `placed[0]`), the robot is drawn whole and `happy` (0.9 s wiggle).
6. Idle hand: the kit's (inside `useMatchDrag`) — "Watch carefully!" and a hand dragging the right
   spare to the gap; first hint at once, later ones after 10 s idle.

**Quick Look** (`PeekRound`)

1. Mount: `cheerSeed: 4 + round`; `useSayOnEnter(["srb-look"])` ("Look at the robot's tummy.
   Quick!"); an effect calls `closeLater(FLASH_MS, true)`.
2. `closeLater(ms, ask)`: schedules (via `useScheduler`) a close tagged with a new `opening` id;
   when it fires (and is still the latest opening, round not solved) `open = false`,
   `peeked = true`, and for the first look `playClip("srb-what-see")`.
3. Peek again (`peekAgain`): only while shut and unsolved — click sound, `open = true`,
   `closeLater(PEEK_MS, false)`.
4. `tap(v)`: wrong → `playIncorrectSound()`, `shake()`, cross out, `onMiss()`. Right → bump
   `opening` (cancels any pending close), `open = true`, `burst(button)`, `playStarPop()`,
   `sayNumber(v)`, `finish(robot)`.
5. Idle hand: `useIdleHand(!open && !solved, wrong.length)` — only while the shutter is closed; the
   hand slides from 40/60 px below-right onto the right numeral. It is silent.
6. The kit's `finish` runs the cheer and calls `onDone` after ≥ 2.8 s and the cheer clip.

The run ends on NgShell's star card (`best[module]` saved).

## 6. Lessons (split games only)

Handled by NgShell: `silly-robot-fix` / `silly-robot-peek` open on a title screen with that
module's name and one Play button, then the How to Play card; the star card has no "Pick another".
Back returns to that title screen; Back to Games leaves. The game never calls `useGameLesson()`.

## 7. Audio

Game clips (manifest + `public/audio/silly-robot/`, all 11 recorded):

| Clip                                         | When                                                                              |
| -------------------------------------------- | --------------------------------------------------------------------------------- |
| `srb-welcome`, `srb-done`                    | title screen; star card                                                           |
| `srb-mode-fix`, `srb-mode-peek`              | module card tapped                                                                |
| `srb-fix-arm`, `srb-fix-leg`, `srb-fix-head` | Fix round asks (`PART_ASK`)                                                       |
| `srb-not-that`                               | wrong spare part                                                                  |
| `srb-look`                                   | Quick Look round opens                                                            |
| `srb-what-see`                               | the tummy first closes                                                            |
| `srb-peek-again`                             | **only its text** is used (the button label, `clipText`); the MP3 is never played |

Shared: `number-1` … `number-5` (`sayNumber`, in the kit drag and the taps),
`instr-watch-carefully` (kit idle hand in Fix), the kit's title-screen lines and cheers. Unrecorded
clips: none.

## 8. Styling and layout

- `styles/silly-robot.css`, prefix `srb-` (grepped clear). The garage is `TotWorld`'s own picture;
  dot faces are `DotFace`'s, restyled under `.srb-screen-dots` / `.srb-spare-card`.
- The robot stands on a white card (`.tot-wood .srb-robot-slot`, solid `#ffffff` with the painted
  look's rim and shadow): his greys and blues are the garage's too, and without it he sank into
  the painting.
- Sized in the kit's container units. Variables on `.srb-play--fix, .srb-play--peek`:
  `--srb-robot: min(64cqh, 40cqw)`, `--srb-p: min(12.5cqw, 25cqh)` (a spare part),
  `--srb-n: min(23cqh, 11cqw)` (a numeral button). Portrait
  (`@media (orientation: portrait)`, line 323): robot on top, parts/answers below,
  `--srb-robot: min(33cqh, 62cqw)`, `--srb-p: min(24cqw, 14cqh)`, `--srb-n: min(22cqw, 12cqh)`,
  and `.srb-game .ng-main { bottom: 20cqh }` (the guided teacher is small, so the board may come
  down to his head).
- Guided layout: the board is centred on the stage (`.ng-root--guided .ng-main { left: 3cqw }`),
  and the small teacher stands in the bottom-left corner, so on sideways screens
  `.srb-board { padding-left: 10cqw }` starts the robot's card to the right of him (0 upright,
  where he stands under the board).
- "Peek again" stays on one line (`white-space: nowrap`); upright its type is
  `max(15px, min(5cqh, 7cqw))`, because 5cqh on a tall phone was wider than the answers' card.
- Keyframes: `srb-gap-pulse` (the gap outline's opacity, 1.4 s alternate). The shutter fades by an
  opacity transition (0.25 s). The robot's wiggle is a Framer tween with 6 keyframes (not a spring).
- No z-index of its own.

## 9. How to extend

- **Change a round** — edit `FIX_ROUNDS` / `PEEK_ROUNDS`; keep each module covering 1–5, give each
  round one wrong number at least two away from the answer, and don't drop the same part twice in
  Fix. Choices reshuffle from the seed; the answer is always `n`.
- **A new removable part** (e.g. `leg-l`) — add it to `PartId`, `PART_ASK` (+ a recorded
  `srb-fix-<kind>` clip if it is a new kind), `BOX`, `PartShape`, the `missing !==` checks in
  `Robot`, and the `aria-label` naming in `Spare` (FixRound.tsx:207).
- **Flash times** — `FLASH_MS` / `PEEK_MS` in `constants/rounds.ts`; `checkRounds` refuses
  values under 1500 / 800 ms.
- **New voice line** — manifest + `public/audio/silly-robot/` + `NEW-CLIPS.json`; screen text from
  `clipText`.
- **More numbers (6+)** — `DotFace` layouts, `inRange`, `covers` and the number clips assume 1–5.
- Keep in sync: data ↔ `PART_ASK` clips ↔ `howToPlay.ts` module lines ↔ lesson keys (= module ids).
  Run `checkRounds()` by hand after any data change — nothing calls it.

## 10. Gotchas

- **Tap and drag on the same button.** `Spare` has both `onPointerDown` (start the kit drag) and
  `onClick` (tap-to-fix). The click after a real drag must be ignored — that is what `press` and
  `TAP_SLOP` (12 px) do. The kit's `useMatchDrag` ignores unmoved drops, so without `tap` a tap would
  do nothing.
- **Which piece missed?** `useMatchDrag`'s `onMiss` has no argument, so FixRound reads the value
  from `press.current`. If the kit's `onMiss` ever passes the value, use it instead.
- **A wrong drop makes two sounds**: the kit's thud (`useMatchDrag.tsx:143`) and
  `playIncorrectSound()` in `markWrong`.
- **The shutter's close is versioned.** `opening` makes a late close from an earlier look a no-op;
  keep bumping it on every open, or a Peek-again could be cut short by the first look's timer.
- **Peek's hand waits for the shutter**: `useIdleHand` is armed only while `open` is false, so the
  first instant hint appears after the 2 s flash, not at once.
- The wrong-spare shake is delayed 260 ms (FixRound.tsx:202) so it plays after the kit's 240 ms
  glide home; change both together.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/silly-robot/constants/rounds.ts:109` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `RobotArt.tsx:31 BOX`, `RobotArt.tsx:61 PartShape`, `rounds.ts:65 DotsRound`, `rounds.ts:72 FixRound`, `rounds.ts:92 choicesFor`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (1 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `components/RobotArt.tsx:115` — `Robot`'s `className` prop (default `""`) is never passed by any
  of its four call sites (`FixRound`, `PeekRound`, `SrbMinis` ×2). Remove it.
- `checkRounds` (`constants/rounds.ts:109`) has no caller in the repo, so the data is never actually
  checked; run it from a shared check script or a test. Its comment (line 108, "Run by the
  harness") is wrong today.
- `srb-peek-again` (`components/PeekRound.tsx:21`) is used only through `clipText`; the recorded
  `public/audio/silly-robot/peek-again.mp3` is never played. Either play it when Peek again is
  tapped or note it as text-only.

### Duplication

- `components/PeekRound.tsx:114-125` measures the idle hand by hand; the shared `useHandAt` /
  `useQuietHand` (`src/playlab/shared/hooks/`) do the same measuring (Peek's hand starts at a fixed
  offset rather than at an element, which is why it was written inline).
- `components/FixRound.tsx:17-18, 41-42, 92-117` — the tap-vs-drag bookkeeping (`TAP_SLOP`,
  `press`) exists because the kit's `useMatchDrag` has no tap-to-place and no value on `onMiss`.
  Number Train's `useTrainDrag` added tap-to-send in its own copy instead. Adding both to the kit
  would remove this code and that copy.

### Oversized / mixed responsibilities

None worth splitting: both round files are 229 lines; art, data and rounds are separate.

### Security

None found. Client-only; only the kit's validated `persist`.

### Other issues noticed

- `components/FixRound.tsx:63-71` with `src/playlab/shared/kits/ng/hooks/useMatchDrag.tsx:142-145`
  — a wrong part dropped on the gap plays the kit's thud and then `playIncorrectSound()`: two
  sounds for one miss (a tapped wrong part plays only the second). Pick one.
