# Plane kit (seats, passengers, cabin) — developer notes

> Folder: `src/playlab/shared/kits/plane/` · Root: none (a kit, no `<PascalCase>Game.tsx`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the kit. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Every game on this kit also runs on the NgShell kit: [`../../ng/game-dev/README.md`](../../ng/game-dev/README.md).

## 1. What the child does

The kit is not a game. It holds the aeroplane pieces that the three "Plane Adventure" games share:

- **A seat** (`Seat`, `SeatBack`, `SeatFront`): a chunky blue aeroplane seat with a number printed on
  its white headrest cloth. A passenger sits _between_ the back and the cushion, so they sink into it.
- **A passenger** (`PaxFigure`): one of 8 Fluent animal faces (`bear`, `panda`, `fox`, `lion`,
  `rabbit`, `monkey`, `tiger`, `dog`) on a little drawn body in that animal's own jumper colour
  (`COAT`).
- **A boarding pass** (`Ticket`): a red stub with a little plane and barcode, and on the pass either a
  big numeral or a dot sum (`●● + ● = ?`) whose `?` fills in green once it has been used, with a
  green tick stamped on the corner.
- **The cabin** (`CabinWorld`): the backdrop. Overhead bins along the top, a curved cream wall with a
  row of six round windows (sky, a cloud each, the sun in the second), a skirting rail and a blue
  patterned carpet. Nothing moves.
- **Plane Seats' round data** (`constants/rounds.ts`): this file also holds the whole data set of
  the Plane Seats game, not just shared types. See 4.3 and section 11.

Games and lessons built on the kit (from `src/playlab/games`, `gameLessons.ts`, `shelfTitles.ts`;
there is no `series.tsx` in this kit, so no series cards):

| Game (folder)                      | Lesson ids (shelf "Plane Adventure")                                      | What it takes from the kit                                                                                                    |
| ---------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `plane-seats` (`PlaneSeatsGame`)   | `plane-seats-number` "Seat Numbers", `plane-seats-sums` "Ticket Sums"     | everything: `CabinWorld`, `Seat`, `SeatBack`, `SeatFront`, `PaxFigure`, `Ticket`, and all of `constants/rounds.ts`            |
| `plane-trip` (`PlaneTripGame`)     | `plane-trip-bags` "Bag Match", `plane-trip-pack` "Pack for the Trip"      | only `PaxFigure` (in `components/BagRound.tsx`) and the `Passenger` type. It has its own airport world.                       |
| `plane-snacks` (`PlaneSnacksGame`) | `plane-snacks-snacks` "Snack Trolley", `plane-snacks-window` "Window Spy" | `CabinWorld` (root, both rounds), `SeatBack`, `SeatFront`, `PaxFigure` (in `components/SnackParts.tsx`), the `Passenger` type |

Their own docs: `../../../games/plane-seats/game-dev/README.md`,
`../../../games/plane-trip/game-dev/README.md`, `../../../games/plane-snacks/game-dev/README.md`.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                  |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | no entry for the kit. Cards `plane-seats` (category `numbers`), `plane-trip` and `plane-snacks` (category `cognitive`); all three are hidden whole-game cards because they are split. |
| `src/constants/gameLessons.ts`                           | `split("plane-trip" …)`, `split("plane-seats" …)`, `split("plane-snacks" …)`, two lessons each (lines 220–231)                                                                        |
| `src/constants/shelfTitles.ts`                           | shelf "Plane Adventure" (`category: "world"`), in the order trip, seats, snacks                                                                                                       |
| `src/features/super-admin/library/GamePlayer.tsx`        | nothing for the kit; one loader per game (lines 106–114)                                                                                                                              |
| `src/playlab/shared/constants/howToPlay.ts`              | nothing for the kit; all three games are in `GATED_GAMES` and `LESSON_HOME_GAMES`                                                                                                     |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | nothing for the kit; each game has its own icon component                                                                                                                             |
| `src/playlab/playlab.css`                                | **none for the kit.** Its `pls-` rules live in `src/playlab/games/plane-seats/styles/plane-seats.css` (imported at line 55)                                                           |
| `public/games/…`, `public/audio/…`                       | none of its own. Pictures come from `public/games/fluent3d/` through `fluentSrc()`                                                                                                    |

## 3. File map

| File                                    | Purpose                                                                                                                                                                                                                                                                             |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `components/SeatParts.tsx` (240 lines)  | `Seat` (the tappable seat), `SeatBack` and `SeatFront` (memoised SVG halves), `PaxFigure` (memoised passenger), `PlaneGlyph` (stub icon; exported but only used in this file), `Stamp` and `Dots` (private), `Ticket` (memoised boarding pass). The `SHAKE` tween for a wrong seat. |
| `components/CabinWorld.tsx` (131 lines) | `CabinWorld` (memoised backdrop), `WINDOWS` (cloud position and sun per window), `CabinWindow`, `Bins`.                                                                                                                                                                             |
| `constants/rounds.ts` (160 lines)       | Shared: `Passenger`, `COAT`. Plane Seats only: `ModuleId`, `MODULE_IDS`, `TicketModule`, `MODULES`, `VOICE`, `SEATS`, `Trip`, `TicketRound`, `TICKET_ROUNDS`, `findClip`, `checkRounds`.                                                                                            |
| `game-dev/README.md`                    | this file                                                                                                                                                                                                                                                                           |

No styles, hooks, store or notes files. The CSS is in the plane-seats game (see 8).

## 4. Architecture

### 4.1 Screen flow

The kit has no screens. Each plane game is an `NgShell` from the ng kit in its guided layout
(`<NgShell guided>`), wrapped in `<div className="apa-game <prefix>-game">`:

```
home (NgHome: title + 2 module cards, or 1 Play card in a lesson)
  └─ pick ─► play (4 rounds of the module, each a fresh mount keyed `${module}-${round}`)
               └─ 4th round won ─► complete (NgComplete: 1–3 stars, Play again / Pick another)
```

The history buckets (`menu` for home, `play` for play/complete), the How to Play gate and lessons
are all NgShell's. See the ng kit doc.

### 4.2 State

None in the kit. Each game makes its own store in its root file with
`createModuleStore("<game>-progress", MODULE_IDS)` (keys `plane-seats-progress`,
`plane-trip-progress`, `plane-snacks-progress`). Only `best` stars are persisted; the ng kit's
`merge` validates them.

Component state inside the kit:

- `Seat` keeps `useAnimationControls()` and replays `SHAKE` each time its `shake` counter goes up.
- `Ticket` keys its answer box on `used` so the green answer springs in once.

### 4.3 Data model

`constants/rounds.ts`:

- `Passenger` (line 53): `"bear" | "panda" | "fox" | "lion" | "rabbit" | "monkey" | "tiger" | "dog"`.
  Each id must also be a `fluentSrc()` id in `src/playlab/shared/constants/fluent3d.ts`, or
  `Thing` renders `null` and the passenger has no face.
- `COAT` (line 56): jumper colour per passenger, read by `PaxFigure`.
- Plane Seats' data (lines 23–47, 50, 67–126): two modules `number` "Seat Numbers" and `sums`
  "Ticket Sums"; `SEATS = [1,2,3,4,5]`; `TICKET_ROUNDS[module]` is 4 rounds × 3 `Trip`s
  (`{ who, seat, sum? }`). In `sums` every trip has `sum: [a, b]` with `a + b === seat`.
  `findClip(m)` gives the question clip (`pls-find` / `pls-add`). Details in the plane-seats doc.
- `checkRounds()` (line 130) checks: 4 rounds a module, no two rounds identical, 3 passengers with 3
  different seats and 3 different animals a round, seats in 1–5, `number` trips have no sum, `sums`
  add up with no empty side and no seat 1, and every seat 1–5 is used somewhere in `number`.
  **It has no caller in the repo**, so today it must be run by hand (for example from a scratch
  test that imports it and expects `[]`).

### 4.4 Component tree

```
CabinWorld (memo)                       .pls-cabin
├─ span.pls-cabin-curve
├─ Bins                                 svg.pls-cabin-bins (2400×220, slice)
├─ div.pls-cabin-windows
│   └─ span.pls-cabin-window ×6 ─ CabinWindow { cloud, sun, id }
├─ span.pls-cabin-rail
└─ span.pls-cabin-floor

Seat { n, live, hint, taken, shake, onTap, seatRef, label, children }   motion.button.pls-seat
├─ span.pls-seat-ring                   (gold glow when hint)
├─ SeatBack (memo)                      svg.pls-seat-art
├─ span.pls-seat-num                    (the number)
├─ span.pls-seat-spot ─ children        (a seated PaxFigure)
└─ SeatFront (memo)                     svg.pls-seat-art.pls-seat-front (z-index 2)

PaxFigure { who } (memo)                span.pls-pax-fig
├─ svg.pls-pax-body                     (COAT[who])
└─ span.pls-pax-head ─ Thing id=who

Ticket { seat, sum?, used } (memo)      div.pls-ticket(.pls-ticket--sum)
├─ span.pls-ticket-stub ─ PlaneGlyph, span.pls-ticket-code
├─ span.pls-ticket-body ─ numeral  |  span.pls-tsum (Dots + number, "+", Dots + number, "=", answer)
└─ Stamp                                (when used)
```

`Seat` is a `motion.button` with `disabled={!live}`; the games that only _draw_ a seat
(Plane Seats' home-card mini, Snack Trolley's `SnackSeat`) use `SeatBack` / `SeatFront` inside
their own `span.pls-seat` instead.

### 4.5 Shared code used

- `Thing` from `@shared/kits/ng/components/SumParts` — the Fluent `<img class="apa-thing">` for the
  passenger faces (`.apa-thing` is in `src/playlab/shared/kits/ng/styles/sum-parts.css`).
- `ROUND_COUNT`, `roundChecker`, `distinct`, `inRange`, `GameVoice`, `ModuleInfo` from
  `@shared/kits/ng/constants/kit` (Plane Seats' data and check).
- `framer-motion` (`motion.button`, `useAnimationControls`) for the seat shake and the ticket stamp.

## 5. Round lifecycle

The kit has no rounds of its own, but all five plane rounds (`TicketRound`, `BagRound`,
`PackRound`, `SnackRound`, `WindowRound`) follow the same "one after another" pattern, and a new
plane game should too:

1. The round mounts (NgShell keys it on module and round). It reads its data by `round`.
2. `useRoundCelebration({ cheerSeed, stageRef, cast, onDone })` from the ng kit gives `burst`,
   `finish`, `say`, `overlay`, `solved`, `isSolved`.
3. A step enters (a passenger walks up, a bag rides in, a thing pops up, the trolley rolls in):
   a `setTimeout` / `useScheduler` matching the CSS or framer duration, then the question clip.
4. The board is `live` only when the step has arrived and nothing is moving.
5. A tap goes to `pick`. Wrong: `playIncorrectSound()`, `playClip("instr-try-again")`, a `shake`
   counter goes up for that piece, the right piece glows (`hint`), `onMiss()` (one star lost per
   few misses, see `starsFor`). Right: `playStarPop()`, `burst(el)`, the piece moves by a shared
   framer `layoutId`, then `Promise.all([playSequence([...]), wait(MS)])` → next step, or after the
   last step `finish(rowRef.current)`.
6. `useIdleHand(live, "<step>-<count>")` arms the teaching hand; an effect measures the target with
   `centreIn` and renders `<TeachingHand>` in NgStage's `overlay`.
7. `finish` plays the correct sound and the cheer; NgShell's `advance()` moves on after both the
   2.8 s celebration and the spoken cheer have ended.

## 6. Lessons (split games only)

Not applicable to the kit. Each plane game is split into two lessons (keys = module ids), and
NgShell handles them (`useGameLesson()` → one module, one Play card, the lesson's name as title).

## 7. Audio

The kit plays nothing itself. `findClip()` in `constants/rounds.ts` names Plane Seats' two
question clips (`pls-find`, `pls-add`); `VOICE` is `{ welcome: "pls-welcome", done: "pls-done" }`
and the module clips are `pls-mode-number` / `pls-mode-sums`. All are in
`src/playlab/shared/audio/manifest.json` and recorded in `public/audio/plane-seats/`.

## 8. Styling and layout

- **There is no kit stylesheet.** Every `pls-` rule the kit's components need (`pls-cabin*`,
  `pls-seat*`, `pls-pax*`, `pls-ticket*`, `pls-tsum*`, `pls-dot*`, `pls-stamp`, `pls-plane-glyph`)
  is in `src/playlab/games/plane-seats/styles/plane-seats.css`. Plane Trip and Snack Time depend on
  that file being imported (`playlab.css` line 55).
- Prefix `pls-` is used only by the plane games (grep of `src/playlab`, Dec 4).
- Everything is sized from custom properties set on `.pls-cabin, .pls-play` (plane-seats.css
  lines 18–34), in the ng stage's container units (`cqh` / `cqw` of the `ng` container):
  `--pls-s` seat width (height 1.2×), `--pls-p` standing passenger, `--pls-t` ticket height,
  `--pls-aisle`, `--pls-g` (row to aisle), `--pls-gap` (between seats), `--pls-lift`, `--pls-base`,
  `--pls-bins`, `--pls-win`, and the derived `--pls-floor` (carpet top) and `--pls-win-bottom`.
  The cabin and the board read the same variables, which is what keeps the seats' feet on the
  carpet. Overrides: `@container ng (max-height: 520px)` (sideways phone) and
  `@container ng (orientation: portrait)` (only 3 windows, passenger over ticket). Home-card minis
  set their own `--pls-s` / `--pls-t` (`.pls-mini`, and `.psn-mini` in plane-snacks.css).
- Plane Snacks re-sets the `--pls-*` values from its own `--psn-*` under `.psn-play` and
  `.psn-play .pls-cabin`, and hides the small windows in Window Spy.
- Layers: `SeatFront` is `z-index: 2` over the passenger; `.pls-seat-num` and `.pls-seat-spot`
  `z-index: 1`; `.pls-row` `z-index: 2` over the aisle.
- Animation: the seat hint pulses `scale` (`@keyframes pls-hint`), the walking bob is `translate`
  (`pls-walk`); the shake is a framer `x` tween. No `filter` on moving things.

## 9. How to extend

- **Add a passenger:** add the id to `Passenger` and a colour to `COAT` in `constants/rounds.ts`;
  make sure `fluentSrc(id)` returns a picture (`src/playlab/shared/constants/fluent3d.ts`).
  Plane Trip's and Snack Time's own `checkRounds` only see the ids they use.
- **Add a new plane game on the kit:**
  1. Create `src/playlab/games/<id>/` with a root that renders `<div className="apa-game <x>-game"><NgShell guided … world={<CabinWorld />} /></div>`
     and a store from `createModuleStore("<id>-progress", MODULE_IDS)` (copy `PlaneSnacksGame.tsx`).
  2. Write the rounds with the pattern in section 5; draw seats with `SeatBack`/`SeatFront` (or
     `Seat` for a tappable one) and passengers with `PaxFigure`.
  3. Give the game its own CSS prefix. To resize the kit pieces, set `--pls-*` under your
     `.<x>-play` (as plane-snacks.css does), never by editing plane-seats.css.
  4. Wire it like any NgShell game: `games.ts`, `GamePlayer.tsx`, `GameSceneIcons.tsx`,
     `howToPlay.ts` (+ `GATED_GAMES`, `LESSON_HOME_GAMES`), `gameLessons.ts` if split,
     `shelfTitles.ts` ("Plane Adventure"), `playlab.css`, clips in `manifest.json`.
- **Change a kit piece's look:** edit `SeatParts.tsx` / `CabinWorld.tsx` and the matching rules in
  `plane-seats.css`, then check Plane Seats _and_ Snack Time (both draw seats and the cabin) and
  Plane Trip (passengers) at the five GAME_DEV screen sizes.
- **Keep in sync:** `Passenger` ↔ `COAT` ↔ Fluent pictures; the `--pls-*` sizes ↔ every game that
  overrides them; Plane Seats' data ↔ its `checkRounds` (run by hand, see 4.3).

## 10. Gotchas

- The kit's look lives in a game's stylesheet (`plane-seats.css`). Renaming or deleting a `pls-`
  rule there silently breaks Snack Time's seats and cabin and Plane Trip's passengers.
- `constants/rounds.ts` is mostly Plane Seats' own data. Plane Trip and Snack Time import only the
  `Passenger` type from it; do not add another game's rounds here.
- `CabinWorld` uses fixed SVG ids (`pls-bin`, `pls-win-clip-<i>`, `pls-win-sky-<i>`). Two copies are
  on the page during a screen cross-fade (home world and round world). It works because both copies
  define the same thing; a variant with other colours would need `useId()`.
- `Seat`'s `shake` is a counter, not a flag: pass the number of wrong taps for that seat. Passing
  `true`/`false` would only shake once.
- `PaxFigure` fills its box; the box (`.pls-pax`, `.pls-seat-spot`, `.ptr-owner-fig`) sets the size.
- `Thing` returns `null` for an id with no Fluent picture: a typo shows an empty passenger, not an
  error.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/plane/constants/rounds.ts:130` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `SeatParts.tsx:140 PlaneGlyph`, `rounds.ts:69 Trip`, `rounds.ts:76 TicketRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/shared/kits/plane/constants/rounds.ts:26` — `TicketModule` is the same union as
  `ModuleId` (line 23); only `games/plane-seats/components/TicketRound.tsx` uses it. Use `ModuleId`.
- `src/playlab/shared/kits/plane/constants/rounds.ts:130` — `checkRounds` has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test.
- `PlaneGlyph` (`components/SeatParts.tsx:140`) is exported but only used in the same file.

### Duplication

- `src/playlab/shared/kits/plane/components/SeatParts.tsx:16` — the `SHAKE` tween plus a
  `useAnimationControls` effect driven by a `shake` counter is copied in four more places:
  `plane-trip/components/BagRound.tsx:26`, `plane-trip/components/PackRound.tsx:27`,
  `plane-snacks/components/SnackParts.tsx:18`, `plane-snacks/components/WindowParts.tsx:15`.
  Each wrong tap also re-renders the whole round through `setShakes`. `shake(el)` in
  `src/playlab/shared/utils/shake.ts` does the same with no React render. Use it (from `pick`, with
  the element ref the round already holds).
- The five plane rounds repeat one skeleton (an `alive` ref, the `cast` memo, `step`/`arrived`
  state, the wrong/right `pick` branches, the idle-hand measuring effect, the `NgStage` overlay).
  A `usePlaneStepRound` hook in this kit would remove about 60 lines from each round. See the
  three game docs for line numbers.

### Oversized / mixed responsibilities

- `src/playlab/shared/kits/plane/constants/rounds.ts:23` — the kit's constants file is Plane Seats'
  data (`MODULES`, `VOICE`, `SEATS`, `TICKET_ROUNDS`, `findClip`, `checkRounds`); only `Passenger`
  and `COAT` are shared. Keep those two here (for example `constants/passengers.ts`) and move the
  rest back to `src/playlab/games/plane-seats/constants/rounds.ts`.
- `src/playlab/games/plane-seats/styles/plane-seats.css:36` — the kit's styles (cabin lines
  36–108; seat, passenger and ticket lines 147–412) live in one game's CSS, and two other games
  depend on them.
  Move them to `src/playlab/shared/kits/plane/styles/plane.css` with its own `@import` in
  `playlab.css`, leaving only the Plane Seats board and layout rules in the game.

### Security

None found. The kit is client-only drawing code: no `innerHTML`, `eval`, URL input, storage or
network.

### Other issues noticed

None found.
