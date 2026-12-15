# Plane Seats — developer notes

> Folder: `src/playlab/games/plane-seats/` · Root: `PlaneSeatsGame.tsx` (`export function PlaneSeatsGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on two kits: the NgShell kit ([`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md))
> and the plane kit ([`../../../shared/kits/plane/game-dev/README.md`](../../../shared/kits/plane/game-dev/README.md)),
> which holds this game's art **and its round data**.

## 1. What the child does

Inside an aeroplane cabin, one row of five big blue seats numbered **1 2 3 4 5** from left to
right stands on the carpet. Animal passengers walk up the aisle one at a time holding a boarding
pass. The child taps the seat the pass shows; the passenger slides into it, the pass gets a green
tick, and the seat's number is said. Three passengers a round; when the third is seated the round
is won (confetti, cheer, a star on the trail).

Two modules (`MODULES` in `src/playlab/shared/kits/plane/constants/rounds.ts`), each **4 rounds ×
3 passengers** (`ROUND_COUNT` = 4 from the ng kit):

- **Seat Numbers** (`number`): the pass shows a big numeral. Rounds (`TICKET_ROUNDS.number`):
  bear 2, rabbit 4, panda 1 · fox 3, lion 5, monkey 2 · tiger 1, bear 5, dog 3 · panda 4, fox 1,
  rabbit 5 (every seat 1–5 is used).
- **Ticket Sums** (`sums`): the pass shows a dot sum with the numbers under each side and `= ?`;
  the child adds and taps that seat, and the `?` turns into the answer. Rounds
  (`TICKET_ROUNDS.sums`): 1+1, 2+1, 1+3 · 2+2, 1+1, 3+2 · 1+2, 4+1, 1+1 · 3+1, 2+3, 2+1.

Right: the passenger sits, pass stamped, number said. Wrong: that seat shakes, "Try again!", the
right seat glows gold; each wrong tap is a miss. A seat that is taken cannot be tapped. After 4
rounds the star card gives 1–3 stars (`starsFor(misses)`: 0 → 3, 1–3 → 2, more → 1).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                                    |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "plane-seats"`, title "Plane Seats", `category: "numbers"`, glyph ✈️, "Find each passenger's seat number". Hidden on the shelf because it is split (`GAMES` marks every split game `hidden`); `/play/plane-seats` still plays.                     |
| `src/constants/gameLessons.ts`                           | `split("plane-seats", …)`: `plane-seats-number` "Seat Numbers" (key `number`), `plane-seats-sums` "Ticket Sums" (key `sums`). Keys are the module ids.                                                                                                  |
| `src/constants/shelfTitles.ts`                           | shelf "Plane Adventure" (`category: "world"`), `range("plane-seats", ["number", "sums"])`, between plane-trip and plane-snacks                                                                                                                          |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"plane-seats"` → `import("@games/plane-seats/PlaneSeatsGame").then((m) => ({ default: m.PlaneSeatsGame }))`; the lesson ids reach it through `GAME_LESSON_BY_ID`                                                                                       |
| `src/playlab/shared/constants/howToPlay.ts`              | `"plane-seats"`: default "Look at the number on the ticket." / "Tap the seat with that number."; `sums` "Count the dots on the ticket." / "Tap the seat with that number.". In `GATED_GAMES` and `LESSON_HOME_GAMES`. Same lines as `HOW-TO-PLAY.json`. |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"plane-seats": PlaneSeatsIcon` (`components/PlaneSeatsIcon.tsx`); both lesson ids wear it                                                                                                                                                              |
| `src/playlab/playlab.css`                                | `@import "./games/plane-seats/styles/plane-seats.css";` (line 55)                                                                                                                                                                                       |
| `public/audio/plane-seats/`                              | `welcome`, `done`, `mode-number`, `mode-sums`, `find`, `add` (.mp3)                                                                                                                                                                                     |
| `public/audio/…` (shared)                                | `number-1` … `number-5`, `instr-try-again`, the cheers                                                                                                                                                                                                  |
| `public/games/fluent3d/`                                 | the 8 animal faces, through `fluentSrc()`; the icon loads `bear.png` directly                                                                                                                                                                           |

## 3. File map

| File                                     | Purpose                                                                                                                                                                                                                                                     |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PlaneSeatsGame.tsx`                     | Root. Creates `usePlaneSeatsStore = createModuleStore("plane-seats-progress", MODULE_IDS)`, maps `number → NumberRound`, `sums → SumsRound`, renders `<NgShell title="Plane Seats" guided …>` inside `div.apa-game.pls-game` with `world={<CabinWorld />}`. |
| `components/TicketRound.tsx` (250 lines) | `TicketRoundOf` (one round of either module), `NumberRound`, `SumsRound`.                                                                                                                                                                                   |
| `components/SeatMinis.tsx`               | `ModuleMini` (home-card / star-card picture) and its `MiniSeat`.                                                                                                                                                                                            |
| `components/PlaneSeatsIcon.tsx`          | Library card scene (inline SVG + the Fluent bear).                                                                                                                                                                                                          |
| `styles/plane-seats.css` (479 lines)     | The `pls-` rules: the **plane kit's** cabin, seat, passenger and ticket, plus this game's board, minis and the sideways / upright layouts.                                                                                                                  |
| `HOW-TO-PLAY.json`                       | Notes copy of the How to Play lines (nothing reads it).                                                                                                                                                                                                     |
| `NEW-CLIPS.json`                         | Notes list of the 6 `pls-*` clips (all now recorded).                                                                                                                                                                                                       |
| `game-dev/README.md`                     | this file                                                                                                                                                                                                                                                   |

The data (`MODULES`, `VOICE`, `TICKET_ROUNDS`, `findClip`, `checkRounds`) is **not** in this
folder: it is in `src/playlab/shared/kits/plane/constants/rounds.ts`.

## 4. Architecture

### 4.1 Screen flow

All NgShell (see the ng kit doc):

```
home ──tap module card (gate: How to Play)──► play: round 0 … 3 ──► complete
  ▲                         Back pill ◄──────────┘   Play again / Pick another ┘
```

`useGameSession` buckets: `menu` (home) and `play` (play and complete). A lesson opens on its own
title screen with one Play card. No `single`, no `breakEvery`, `roundCount` 4.

### 4.2 State

- Store: `usePlaneSeatsStore` (in `PlaneSeatsGame.tsx`), from `createModuleStore`. Fields `screen`,
  `module`, `round`, `misses`, `best`; actions `setScreen`, `toHome`, `start`, `advance`, `miss`,
  `restart`, `record`. Persist key `plane-seats-progress`; `partialize` keeps only `best`; `merge`
  keeps only `number` / `sums` with 1–3 stars (`numberMap`). No version.
- `TicketRoundOf` local state:
  - `step` (0–2) the passenger in the aisle; `sat` how many are seated; `arrived` the passenger who
    has finished walking (-1 none); `heard` the passenger whose question has been said to its end.
  - `miss` `{ seat, step }` the last wrong seat; `shakes` per-seat shake counters.
  - Refs: `stageRef`, `rowRef` (the stamp lands on the row), `seatRefs`, `alive`.
  - Derived: `seatedIn` (seat → passenger index), `live = arrived === step && sat === step && !solved`.

### 4.3 Data model

In `src/playlab/shared/kits/plane/constants/rounds.ts`:

- `ModuleId = "number" | "sums"`, `MODULE_IDS`, `MODULES` (name, tag, accent, edge, clip).
- `Trip { who: Passenger; seat: number; sum?: readonly [number, number] }`;
  `TicketRound = readonly [Trip, Trip, Trip]`; `TICKET_ROUNDS: Record<TicketModule, TicketRound[]>`
  (4 + 4 rounds). The answer is `trip.seat`; for sums the shown numbers are `sum[0]`, `sum[1]`.
- `findClip(m)` → `pls-find` (number) or `pls-add` (sums).
- `checkRounds()` (line 130) proves: 4 rounds a module, rounds differ, 3 different seats and
  animals a round, seats 1–5, sums add up with both sides ≥ 1 and seat ≥ 2, Seat Numbers uses every
  seat. **It has no caller in the repo**; run it by hand after changing the data.

### 4.4 Component tree

```
PlaneSeatsGame
└─ div.apa-game.pls-game
   └─ NgShell (guided) ── world: CabinWorld, Mini: ModuleMini
      └─ NumberRound | SumsRound → TicketRoundOf { module, round, title, onDone, onMiss, onHome, onExitPortal }
         └─ NgStage { playClass "pls-play pls-play--<module>", world CabinWorld, say, overlay }
            └─ LayoutGroup
               └─ div.pls-board
                  ├─ div.pls-row (rowRef)
                  │   └─ Seat ×5 { n, live, hint, taken, shake, onTap=pick, seatRef }
                  │        └─ motion.div.pls-pax--seated layoutId=pls-pax-<module>-<round>-<i> ─ PaxFigure
                  └─ div.pls-aisle ─ AnimatePresence
                      └─ motion.div.pls-boarding key=step
                          ├─ div.pls-pax-slot ─ motion.div.pls-pax layoutId=… ─ span.pls-pax-step ─ PaxFigure
                          └─ Ticket { seat, sum, used = sat > step }
```

The same `layoutId` on the aisle figure and the seated figure makes framer slide the passenger
into the seat (`SLIDE`: spring 200 / 22).

### 4.5 Shared code used

- ng kit: `NgShell`, `createModuleStore`, `NgStage`, `useRoundCelebration` and `centreIn`
  (`NgKit.tsx`), `Thing` (`SumParts.tsx`), `RoundProps`, `.apa-game` (`sum-parts.css`, hides the
  teacher).
- plane kit: `CabinWorld`, `Seat`, `SeatBack`, `SeatFront`, `PaxFigure`, `Ticket`, the data.
- `useIdleHand` + `TeachingHand` (the hint hand), `wait` (`@shared/utils/wait`),
  `playIncorrectSound` / `playStarPop` (`sfx`), `clipText` / `playClip` / `playSequence` /
  `sayAfter` (`voice`).

## 5. Round lifecycle

In `TicketRoundOf` (`components/TicketRound.tsx`):

1. Mount (NgShell keys it `${module}-${round}`). `useRoundCelebration` with
   `cheerSeed: round + 41` (number) or `+ 47` (sums) and a `cast` of the first two passengers.
2. **Walk up.** The boarding block slides in from `x: 70%` over `WALK_S` (0.9 s) while the
   passenger bobs (`.pls-pax-step--walk`). After `WALK_MS` (950 ms; +250 ms for the first
   passenger) an effect sets `arrived = step` and queues the question with
   `sayAfter(findClip(module))`, so on round one it waits for the module's name instead of cutting
   it off. When that line ends, `heard = step`.
3. **Live.** Seats are buttons only while `live`; taken seats are always disabled.
4. **Hint hand.** `useIdleHand(live && heard === step, "<step>-<sat>")`: the first hint of the
   visit shows at once, later ones after 10 s without a touch. An effect measures the right seat
   with `centreIn` on the next frame and NgStage's overlay draws a tap `TeachingHand` there. While
   the hand is up, or after a miss for this passenger, the right seat gets `pls-seat--hint`.
5. **Wrong seat** (`pick`, line 118): `playIncorrectSound()`, `playClip("instr-try-again")`,
   `setMiss`, that seat's `shakes` +1 (framer `SHAKE`), `onMiss()`. The guide bar shows "Try
   again!" until the right seat is tapped.
6. **Right seat:** `playStarPop()`, `burst(seat)`, `sat + 1` (the passenger slides in, the
   ticket's `used` turns on: tick stamp, sum answer). Then
   `Promise.all([playSequence(["number-<n>"], 150), wait(SIT_MS = 1100)])`; if the round is still
   mounted, either `setStep(next)` (the old boarding block exits left) or, after the third,
   `finish(rowRef.current)`.
7. **Win.** `finish` (ng kit) stamps the star, plays the correct sound and `cheerFor(seed)`, and
   calls `onDone` once both the 2.8 s celebration and the cheer are over → `advance()`. After
   round 4 the store goes to `complete` and `NgComplete` records `starsFor(misses)` in `best`.

Timers: the walk timeout is cleared on step change/unmount; the post-answer promise checks the
`alive` ref. Leaving mid-line: `useRoundCelebration` stops the voice on leave.

## 6. Lessons (split games only)

`NgShell` reads `useGameLesson()`. For `plane-seats-number` / `plane-seats-sums` the key is the
module id: the title screen shows the module's name ("Seat Numbers" / "Ticket Sums") and one big
Play card, the star card has no "Pick another", and browser Back inside the lesson only returns to
that module. Back pill → the lesson's title screen; Back to Games → `PORTAL_ROUTE`.

## 7. Audio

| Clip                                | Text                                                                                        | Where it plays                                           |
| ----------------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `pls-welcome`                       | "Welcome aboard Plane Seats!"                                                               | title screen (`VOICE.welcome`)                           |
| `pls-mode-number` / `pls-mode-sums` | "Seat numbers! Find the seat on the ticket." / "Ticket sums! Add them up to find the seat." | module card tap, or the lesson's title screen            |
| `pls-find` / `pls-add`              | "Find the seat with this number!" / "Add up the ticket. Find the seat!"                     | each passenger's question (`findClip`) and the guide bar |
| `number-1` … `number-5`             | the digit                                                                                   | a passenger sits down                                    |
| `instr-try-again`                   | "Try again!"                                                                                | a wrong seat                                             |
| `pls-done`                          | "Everyone is in their seat!"                                                                | star card (`VOICE.done`)                                 |

All `pls-*` clips are in `src/playlab/shared/audio/manifest.json` and recorded in
`public/audio/plane-seats/`; nothing in `NEW-CLIPS.json` is still missing. Praise is `cheerFor()`
inside the ng kit. SFX: `playStarPop`, `playIncorrectSound`, the kit's `playCorrectSound`. Music
and the welcome are NgShell's. A sum is deliberately not read out ("2 plus 1 is 3" kept the next
passenger waiting); only the seat number is.

## 8. Styling and layout

- `styles/plane-seats.css`, prefix `pls-` (only the plane games use it). The first ~400 lines are
  the plane kit's pieces, which Snack Time and Plane Trip also rely on; see the kit doc.
- Sizes are custom properties on `.pls-cabin, .pls-play` in the `ng` container's units:
  `--pls-s: min(15cqw, 28cqh)` seat width, `--pls-p` passenger (0.9 × seat), `--pls-t` ticket
  (0.78 × seat), `--pls-aisle`, `--pls-g: 4cqh`, `--pls-gap: 2.2cqw`, `--pls-base`, `--pls-floor`
  (carpet top) and `--pls-win-bottom` (windows just behind the headrests).
- `.pls-board` is a bottom-aligned column: the seat row (`z-index: 2`) over the aisle.
- Sideways phone `@container ng (max-height: 520px)`: bigger seats (`min(16cqw, 31cqh)`), smaller
  gap. Upright `@container ng (orientation: portrait)`: seats `min(17.6cqw, 11cqh)`, the passenger
  stands over the ticket (`.pls-boarding` column), the board lifted `6cqh`, only 3 cabin windows.
  `@media (orientation: portrait)` drops `.pls-game .ng-main` to `bottom: 4cqh` (the teacher is
  hidden, so the board may use the bottom).
- Minis: `.pls-mini` sets `--pls-s: 46cqh; --pls-t: 32cqh` (sums: `--pls-t: 40cqh`) in the card
  picture's own container.
- Animations: hint pulse (`pls-hint`, `scale`), walk bob (`pls-walk`, `translate`), framer shake
  (`x`), stamp and answer springs (two keyframes). No filters.

## 9. How to extend

- **Change or add a round:** edit `TICKET_ROUNDS` in
  `src/playlab/shared/kits/plane/constants/rounds.ts` (three trips a round). Keep `ROUND_COUNT`
  rounds per module or pass `roundCount` to NgShell _and_ `createModuleStore`. Then run
  `checkRounds()` by hand (it has no caller) and expect `[]`.
- **Use another animal:** add it to `Passenger` and `COAT` in the kit, with a Fluent picture.
- **Add a module** (e.g. "Take away"): add the id to `ModuleId` / `MODULE_IDS` / `MODULES` /
  `TICKET_ROUNDS` (and `TicketModule`), give `findClip` its question clip, add a round component in
  `TicketRound.tsx` and the `ROUNDS` map in `PlaneSeatsGame.tsx`, a picture in `SeatMinis.tsx`, a
  How to Play `modules` entry in `howToPlay.ts`, a lesson in `gameLessons.ts`, the lesson id in
  `shelfTitles.ts`, and record `pls-mode-<id>` (manifest + `public/audio/plane-seats/`).
- **Add a voice line:** add `{ id, file, text, speak }` to `manifest.json`, the MP3 under
  `public/audio/plane-seats/`, and list it in `NEW-CLIPS.json` until recorded. Show it with
  `clipText(id)`.
- **Timing:** `WALK_S` / `WALK_MS` must change together (one is the framer walk, the other the
  timer that ends it); `SIT_MS` is the least gap before the next passenger.
- **More seats:** `SEATS` drives the row, `inRange` in the ng kit stops at 5, and `--pls-s` is
  sized for five seats across (`15cqw`); all three must change.

## 10. Gotchas

- The data and the art are in `src/playlab/shared/kits/plane/`, the CSS for them is here. Editing a
  `pls-` rule changes Snack Time (seats, cabin) and Plane Trip (passengers) too.
- The question uses `sayAfter`, not `playClip`, so it never cuts off the module name on round one.
  Plane Trip and Snack Time use `playSequence` and do cut it off (see their docs).
- `shakes[n]` is a counter: a seat shakes once per increment.
- `seatedIn` is rebuilt from `trips.slice(0, sat)`, so passengers are always seated in data order;
  the data must never send two passengers of one round to the same seat (`checkRounds` checks it).
- The two `layoutId`s must match exactly (`pls-pax-<module>-<round>-<i>`), and both live inside one
  `LayoutGroup`, or the passenger jumps instead of sliding.
- The game title in `NgShell` is "Plane Seats"; in a lesson NgShell uses the module's `name`.
- `PlaneSeatsIcon` uses fixed SVG ids (`pls-ic-wall`, `pls-ic-sky`) and is drawn twice on the
  shelf (both lessons); this works only because both copies are identical.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `TicketRound.tsx:42 TicketRoundOf`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (2 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/plane-seats/PlaneSeatsGame.tsx:27` and `styles/plane-seats.css:4` — the
  comments say Apple Basket's `.apa-game` hides the teacher. Apple Basket was removed on
  2026-10-29; the wrapper is now the ng kit's (`src/playlab/shared/kits/ng/styles/sum-parts.css`).
  Reword.
- `checkRounds` (`src/playlab/shared/kits/plane/constants/rounds.ts:130`) has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test.

### Duplication

- `src/playlab/games/plane-seats/components/TicketRound.tsx:67` — the `alive` ref + effect is the
  same as `useAlive()` in `src/playlab/shared/kits/shape-lesson/components/lessonKit.ts:111` and is
  copied in all five plane rounds. Move `useAlive` to `src/playlab/shared/hooks/`.
- `src/playlab/games/plane-seats/components/TicketRound.tsx:149` — the hand-measuring effect
  (`requestAnimationFrame` + `centreIn` + `setHand`) re-implements `useHandAt`
  (`src/playlab/shared/hooks/useHandAt.ts`), without its resize re-measure. `useHandAt` also says
  "Watch carefully!", which this game does not want; give it a silent option and use it.
- The framer `SHAKE` counter pattern (plane kit `SeatParts.tsx:16`) re-renders the round per wrong
  tap; `shake(el)` in `src/playlab/shared/utils/shake.ts` needs no render. See the kit doc.

### Oversized / mixed responsibilities

- `src/playlab/games/plane-seats/components/TicketRound.tsx:42` — `TicketRoundOf` is about 200
  lines: walk timers, the voice queue, the answer rule, the hint hand and the JSX. Split a
  `useBoarding(trips)` hook (step/sat/arrived/heard, `pick`) from the board JSX.
- The game's round data lives in the plane kit (`src/playlab/shared/kits/plane/constants/rounds.ts`)
  and the kit's CSS lives in this game (`styles/plane-seats.css:36–412`); see the kit doc.

### Security

None found. Client-only; the only saved data is `best` stars, validated by the ng kit store's
`merge`. No `innerHTML`, `eval`, URL input or network.

### Other issues noticed

- `src/playlab/games/plane-seats/components/TicketRound.tsx:121` — a wrong seat stays tappable and
  every tap on it calls `onMiss()`. GAME_DEV asks that a wrong choice stay crossed out and not be
  tappable again; here a child who taps the same wrong seat four times drops to one star. Keep a
  per-passenger set of wrong seats and disable (or cross out) them.
- `src/playlab/games/plane-seats/components/PlaneSeatsIcon.tsx:57` — loads
  `/games/fluent3d/bear.png` by path instead of `fluentSrc("bear")`; it breaks silently if the
  Fluent file is renamed.
