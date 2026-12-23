# Tallest Tower — developer notes

> Folder: `src/playlab/games/burj-towers/` · Root: `TallestTowerGame.tsx` (`export function TallestTowerGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — read `../../../shared/kits/ng/game-dev/README.md` for the shell, store and celebration it uses.

Note the naming: the folder and game id are `burj-towers`, the title and code names are "Tallest Tower"
(`TallestTowerGame`, `TallestTowerIcon`, `useTallestTowerStore`), the CSS prefix is `bjt-`.

## 1. What the child does

A size game (tall and short, putting in order) with Burj Khalifa towers standing in Dubai. All input is
drag and drop. Heights are only drawn (number of floors); no number is ever shown or said.

Two modules, 4 rounds each (`ROUND_COUNT`):

- **`tallshort` — Tall or Short?** (sunny day). Two towers of clearly different heights (at least 2
  floors apart), one gold glass and one silver, and a gold star in a little holder on the sand between
  them. Each round asks 2 or 3 mixed questions ("Which tower is taller?" / "Which tower is shorter?");
  10 questions in the module. The child drags the star onto a tower (the tower lights while the star is
  over it). Right: the star glides onto that tower's spire and sticks, the tower glows, and 1.5 s later
  a new star pops into the holder with the next question. Wrong tower: the star glides home, that tower
  shakes, "Try again!", the right tower glows. Dropped on the sand: it only glides home (no miss).
- **`order` — Line Them Up** (evening). Three towers of different heights in a jumbled row, a stand
  of three places beside them (a gold ramp under it, thin to thick), and a tilted polaroid in the
  top-right corner showing the same three towers already lined up short to tall. "Put them in order,
  from short to tall!" The child drags whole towers onto the stand: shortest on place 1, then the
  middle, then the tallest; the next empty place glows. A wrong tower or a wrong (empty) place: it
  glides back, "Try again!", the right tower glows. Once all three stand, their spires light one after
  another, "Short, taller, tallest!", and the round is won.

Each won round gets the kit's celebration; after 4 rounds NgShell shows the star card (1–3 stars from
the miss count).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                  |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "burj-towers"`, title "Tallest Tower", `category: "cognitive"`, glyph 🏢. Hidden from the shelf automatically because it is split; the two lesson cards show instead                             |
| `src/constants/gameLessons.ts`                           | `split("burj-towers", …)`: `burj-towers-tallshort` → key `tallshort` ("Tall or Short?"), `burj-towers-order` → key `order` ("Line Them Up"). Keys are the module ids                                  |
| `src/constants/shelfTitles.ts`                           | "Up the Burj Khalifa" shelf (category `world`), after the `burj-lift` lessons                                                                                                                         |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"burj-towers"` → `import("@games/burj-towers/TallestTowerGame").then(m => m.TallestTowerGame)`                                                                                                       |
| `src/playlab/shared/constants/howToPlay.ts`              | `"burj-towers"` entry (lines 136–151), `default` + per-module steps. In `GATED_GAMES` (line 908) and `LESSON_HOME_GAMES` (line 1042). **The text says "tap"; the game is drag-only — see section 11** |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"burj-towers": TallestTowerIcon` (lessons wear the same icon)                                                                                                                                        |
| `src/playlab/playlab.css`                                | `@import "./games/burj-towers/styles/burj-towers.css";` (line 54); tower/world CSS is `shared/styles/dubai.css`                                                                                       |
| `public/audio/burj-towers/`                              | `welcome`, `done`, `mode-tallshort`, `mode-order`, `which-taller`, `which-shorter`, `order`, `in-order` (all `.mp3`, all used)                                                                        |
| `public/games/fluent3d/star.png`                         | the gold star (`Thing id="star"`)                                                                                                                                                                     |
| `public/games/burj-towers/`                              | none                                                                                                                                                                                                  |

## 3. File map

| File                              | What it is for                                                                                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TallestTowerGame.tsx`            | Root. `createModuleStore("burj-towers-progress", MODULE_IDS)`, the module → round map, `NgShell` (guided) in `.apa-game`                                      |
| `constants/rounds.ts`             | Data and rules: modules, voice, size limits, the 8 rounds, clip ids, `answerFor`, `shortToTall`, `checkRounds()` (181 lines)                                  |
| `components/TallShortRound.tsx`   | Tall or Short? round (283 lines)                                                                                                                              |
| `components/OrderRound.tsx`       | Line Them Up round, plus `footIn()` (331 lines)                                                                                                               |
| `components/Tower.tsx`            | One whole Burj tower from the shared pieces: drag piece, drop target or picture; hint/lit/shake/star/shine states                                             |
| `components/useFlights.tsx`       | `useFlights<T>()` — pieces gliding after a drop (landing on the clock), `SNAP_MS = 240`, `BACK_MS = 280`                                                      |
| `components/Polaroid.tsx`         | The "picture to copy" in Line Them Up (top-right, never takes a touch)                                                                                        |
| `components/TowerMinis.tsx`       | `LinedUpScene` (SVG of three towers in order; used by the polaroid and the mini) and `ModuleMini`                                                             |
| `components/starPoints.ts`        | Five-point star polygon points for the mini and the Library icon                                                                                              |
| `components/TallestTowerIcon.tsx` | Library card picture (inline SVG only)                                                                                                                        |
| `styles/burj-towers.css`          | **531 lines.** All `bjt-` rules: shared sizing variables, tower, star, holder, row, stand, ramp, polaroid, minis, portrait and narrow-stage container queries |
| `HOW-TO-PLAY.json`                | Notes for people (correct, drag-based wording). Nothing reads it                                                                                              |
| `NEW-CLIPS.json`                  | `[]` — nothing left to record. Nothing reads it                                                                                                               |

## 4. Architecture

### 4.1 Screen flow

NgShell owns the screens (see the kit doc): `home → play (4 rounds) → complete`.

```
home (NgHome: title, 2 module cards, TotWorld station)
  │ card → How to Play gate → store.start(module)
  ▼
play  rounds 0..3   TallShortRound | OrderRound   (keyed `${module}-${round}`)
  │ onDone → advance()
  ▼
complete (NgComplete: stars, Play again / Pick another / Back to Games)
```

History buckets from NgShell: `useGameSession({ step: "menu" | "play", onHistoryPop, onEnter: toHome, silentScreen: "home" })`.
Back pill in a round → `toHome`; Back to Games → `PORTAL_ROUTE`. No `beforeStart`, `single`,
`breakEvery` or custom `guide`.

Inside a round:

- Tall or Short?: `q` (question index) moves 0 → `ask.length - 1`; `busy` blocks drags until the first
  question is asked and between a right drop and the next question.
- Line Them Up: `placed` grows 0 → 3; at 3 the light show runs, then `finish()`.

### 4.2 State

Store: `createModuleStore("burj-towers-progress", MODULE_IDS)` (`TallestTowerGame.tsx:13`), 4 rounds.
Fields `screen`, `module`, `round`, `misses`, `best`; actions `setScreen`, `toHome`, `start`, `advance`,
`miss`, `restart`, `record`. Persist key `burj-towers-progress`; only `best` is saved; `merge` keeps
known module ids with stars 1–3. No version field. Details in the kit doc.

Local state, `TallShortRound`:

- `q` — current question; `ask = r.ask[q]`, `answer = answerFor(r, ask)`.
- `miss: { side, n } | null` — the last wrong drop (drives the hint glow and the idle-hand key).
- `shakes: { left, right }` — counters; `Tower` shakes once per change.
- `right: Side | null` — the tower holding the star until the next question.
- `retry: number | null` — the bar shows "Try again!" for `RETRY_MS = 2200`.
- `busy` ref — true until the first question (400 ms), and from a right drop to the next question.
- `ready`, `slop` (20% of a tower's width), `flights` (`useFlights<"star">`).

Local state, `OrderRound`:

- `placed` (state) and `placedRef` (set the moment a drop is judged right, before the tower lands).
- `miss: { at, n } | null`, `retry`, `lights` (0–3 spires lit), `ready` + `readyRef`, `slop` (15% of a place's width).
- `flights` (`useFlights<number>`, the row index of the tower).

### 4.3 Data model

`constants/rounds.ts`:

- `ModuleId = "tallshort" | "order"`, `MODULE_IDS`, `MODULES` (card clips `bjt-mode-tallshort`,
  `bjt-mode-order`), `VOICE = { welcome: "bjt-welcome", done: "bjt-done" }`.
- Limits: `MIN_FLOORS = 2`, `MAX_FLOORS = 6`, `MAX_ORDER_FLOORS = 5` (three towers + spires + stand must
  fit under the pills on a 568 × 320 phone), `MIN_GAP = 2`.
- `TallShortRound = { left, right, gold: Side, ask: Ask[] }` — `TALLSHORT_ROUNDS` (4 rounds: 5|2, 2|4, 3|6, 6|3; 2, 2, 3, 3 questions).
- `OrderRound = { row: [n, n, n], gold: 0|1|2 }` — `ORDER_ROUNDS` (4 rounds: 5,2,3 · 2,5,4 · 3,5,2 · 4,2,3).
- Answers are derived, never stored: `answerFor(r, ask)` (which side), `shortToTall(r)` (row indices in order).
- Clip ids: `askClip(ask)` → `bjt-which-taller` / `bjt-which-shorter`, `ORDER_CLIP = "bjt-order"`,
  `TRY_AGAIN_CLIP = "instr-try-again"`, `LINED_CLIP = "bjt-in-order"`.
- `checkRounds(has)` (`rounds.ts:135`): 4 different rounds per module; sizes in range; tall/short pairs
  at least `MIN_GAP` apart; 2–3 questions, both kinds in each round; answers on both sides and in both
  colours; first questions not all the same; order rows distinct heights, never already in order, and
  the shortest found in every row position; every clip present. **It has no caller in the repo, so the
  data is never actually checked** — run it by hand (e.g. `has = (id) => id in manifest.clips`).

### 4.4 Component tree

```
TallestTowerGame
└─ div.apa-game
   └─ NgShell guided title="Tallest Tower" voice store modules rounds Mini=ModuleMini
        world=<TotWorld scene="station"/>
      ├─ NgHome / NgComplete (ModuleMini id)
      ├─ TallShortRound (RoundProps)
      │  └─ NgStage playClass="bjt-play bjt-play--tallshort" world=<TotWorld scene="station"/>
      │       overlay={celebration, div.bjt-carry[flights.layer star, drag ghost], TeachingHand}
      │     └─ div.bjt-board (--bjt-n = tallest)
      │        ├─ div.bjt-col--left|right → Tower floors shape variant time="day" hint happy over
      │        │     star shake towerRef floorsRef starRef label
      │        └─ div.bjt-holder → span.bjt-holder-spot → motion.button.bjt-star-piece (key=q)
      └─ OrderRound (RoundProps)
         └─ NgStage playClass="bjt-play bjt-play--order" world=<TotWorld scene="station"/>
              overlay={Polaroid row gold, celebration, div.bjt-carry[flights, ghost .bjt-grab-at], TeachingHand}
            └─ div.bjt-board
               ├─ div.bjt-row → 3 × div.bjt-place → tower(i, "row")  (Tower grab away hint)
               └─ div.bjt-stand → div.bjt-stand-places → 3 × div.bjt-place--stand
                    (span.bjt-pad, tower(placed[k], "stand", k) shine glow) + span.bjt-ramp
```

`Tower` (`components/Tower.tsx:37`) renders `BurjGlow` (non-day), `BurjSpire` + `.bjt-star-spot` +
optional `.bjt-star`/`.bjt-shine`, `floors` × `BurjFloor` drawn to `shape` (the tallest, so a short tower
is the bottom of a tall one), and `BurjPodium`.

### 4.5 Shared code used

- **NgShell kit**: `NgShell`, `createModuleStore`, `RoundProps`, `NgStage`, `useRoundCelebration`
  (`finish`, `say`, overlay; `burst` is not used here), `centreIn`, `Thing` (the star), `kit.ts`
  (`ROUND_COUNT`, `distinct`, `roundChecker`). See `../../../shared/kits/ng/game-dev/README.md`.
- **Dubai world**: `BurjFloor`, `BurjGlow`, `BurjPodium`, `BurjSpire`, `BurjTowerArt`
  (minis, polaroid, icon); CSS in `shared/styles/dubai.css`, sized by `--bjk-f` / `--bjk-u` set in
  `burj-towers.css`.
- Hooks: `useDragDrop` (star onto towers; towers onto places, with `isEligible`), `useIdleHand`,
  `useScheduler`. `toRootPoint` (`@shared/utils/pointer`) for `footIn`.
- `TeachingHand`, `cssVars`, `.apa-game` (sum-parts.css, hides the teacher).

## 5. Round lifecycle

**Tall or Short?** (`TallShortRound`)

1. Mount: `busy = true`. After 400 ms `busy = false`, `ready = true`, `playSequence([askClip(r.ask[0])])`.
2. Idle hand: `useIdleHand(waiting, "${q}-${missN}")`; it draws a drag from the holder to the answer
   tower's floors. `hint` (answer tower glows) shows while the hand is up or after a miss.
3. Pick-up (`pickUp`): refused while `busy` or solved; slop from the left tower's width; pick-up SFX.
4. Drop (`onDrop`): not moved / no tower / busy / solved → glide home (`BACK_MS`). Wrong side →
   incorrect SFX, `playClip(TRY_AGAIN_CLIP)`, `miss`, shake counter, `retry` for 2.2 s, `onMiss()`, glide
   home. Right side → `busy = true`, snap SFX, the star flies to that spire's `.bjt-star-spot` scaled
   to it (`SNAP_MS`); on landing `playStarPop`, `right = side`; if it was the last question
   `finish(floorsRef)`, else after `NEXT_MS = 1500` clear `right`, `q + 1`, `busy = false`, ask the
   next question.
5. `finish()` (kit): star stamp, cheer `cheerFor(round + 43)`, correct SFX, `onDone()` after both the
   2.8 s animation and the spoken cheer.

**Line Them Up** (`OrderRound`)

1. Mount: the polaroid drops in (spring, 0.25 s delay). After 400 ms `ready`, `playSequence([ORDER_CLIP])`.
2. Idle hand: from the next tower's floors (`order[placed.length]`) to the next pad.
3. Pick-up: refused before `ready`, when done, for a placed tower, or when solved. The grab offset
   (`gx`, `gy` = finger to the tower's foot) is kept so the tower does not jump to the finger.
4. Drop: `isEligible` lets only empty places (`k >= placed.length`) count, so a drop on a full place is
   no drop. Not moved / no place / solved → glide back. Wrong place or wrong tower → incorrect SFX,
   "Try again!", `miss`, `retry`, `onMiss()`, glide back. Right → `placedRef` updated at once, the tower
   glides to the place's foot (`SNAP_MS`); on landing snap SFX and `setPlaced`; at 3 → `lightShow()`.
5. `lightShow()`: at 650, 1070, 1490 ms a spire lights (`lights = k`, `playStarPop`), with
   `sayAfter(LINED_CLIP)` on the first; at 1910 ms `finish(standRef)` (cheer seed `round + 47`).

Both rounds: misses go to the store via `onMiss`; the star card scores `starsFor(misses)` (0 → 3,
≤ 3 → 2, else 1) and saves `best`.

## 6. Lessons (split games only)

`burj-towers-tallshort` and `burj-towers-order`. NgShell reads the key with `useGameLesson()`: the
title screen shows that module alone as one Play card under the module's name, and the star card has no
"Pick another". Back in a round returns to that title screen; Back to Games leaves. Nothing in this
folder reads the lesson key. In `LESSON_HOME_GAMES`, so the How to Play card opens from that Play
button with the module's steps from `howToPlay.ts`.

## 7. Audio

All `bjt-` clips are in `src/playlab/shared/audio/manifest.json` (lines 8225–8264) with MP3s in
`public/audio/burj-towers/`; `NEW-CLIPS.json` is empty.

| Id                                      | Where                                                      |
| --------------------------------------- | ---------------------------------------------------------- |
| `bjt-welcome`, `bjt-done`               | `VOICE` (title screen, star card)                          |
| `bjt-mode-tallshort`, `bjt-mode-order`  | module cards                                               |
| `bjt-which-taller`, `bjt-which-shorter` | `askClip()` — each question                                |
| `bjt-order`                             | `ORDER_CLIP` — Line Them Up's prompt                       |
| `bjt-in-order`                          | `LINED_CLIP` — light show, and the polaroid's `aria-label` |
| `instr-try-again`                       | `TRY_AGAIN_CLIP` — wrong drop                              |

Screen text always comes from `clipText()`; the cheer from `cheerFor(seed)` inside the kit.
SFX: `playPickUpSound`, `playSnapSound`, `playStarPop`, `playIncorrectSound`; `playCorrectSound` from
the kit's `finish`. Music: NgShell's `useGameSession`.

## 8. Styling and layout

- File: `styles/burj-towers.css`, prefix `bjt-` (unique). Towers are `bjk-` pieces from
  `shared/styles/dubai.css`; frame is `ng-` and `.apa-game`.
- Sizing (on `.bjt-board` **and** `.bjt-carry`, so a carried tower or star is exactly its board size):
  `--bjt-n` (floors of the tallest tower, set inline by the round), `--bjt-top: 68px`, `--bjt-h`,
  `--bjt-x` (room under a tower on the stand), `--bjk-f = min(h / (n + 1.7), 20cqh, 11cqw)`, `--bjk-u`,
  `--bjt-s` (one spire height for every tower on the stage, so only the floors differ; factor
  `--bjt-sk`, default 2.4), `--bjt-piece: clamp(48px, min(15cqh, 11cqw), 120px)` (the star).
- Line Them Up: `--bjt-pol-top: 72px`, `--bjt-pol-h: clamp(56px, 20cqh, 170px)`; towers stand under the
  polaroid; row is `left: 1cqw; width: 48cqw`, stand `left: 51cqw; right: 3cqw`; `--bjk-u` capped at `5cqw`.
- z-index: `.bjt-carry` 40 (over the bar and pills, `pointer-events: none`), `.bjt-polaroid` 11,
  holder 2, star spot 3, shine 2, halo/glow −1 inside each tower (`isolation: isolate`).
- Container queries: `@container ng (orientation: portrait)` — `.ng-main` inset 124 px from the top,
  Tall or Short? towers at 26% / 74% with the holder in front, Line Them Up slim towers
  (`--bjk-u ≤ 4.9cqw`, shorter spire `--bjt-sk: 1.6`), polaroid under the guide bar;
  `@container ng (max-width: 480px)` — polaroid top 124 px.
- Animations: `bjt-pulse` (hint halo, live star), `bjt-twinkle` (lit spire), `bjt-pad` (next place).
  The tower shake is a Framer tween (`SHAKE` in `Tower.tsx:16`, five keyframes — a spring would throw).
  `.bjt-carried--lifted` has a `filter: drop-shadow` (line 208) — see section 11.

## 9. How to extend

- **Add or change a round**: edit `TALLSHORT_ROUNDS` / `ORDER_ROUNDS` in `constants/rounds.ts`. Keep 4
  per module (or pass `roundCount` to both NgShell and `createModuleStore`). Respect `MIN_FLOORS`,
  `MAX_FLOORS` (`MAX_ORDER_FLOORS` for rows), `MIN_GAP`, mixed questions, and rows not already in order.
  Then run `checkRounds()` by hand — nothing runs it today.
- **Taller towers**: raising `MAX_FLOORS` / `MAX_ORDER_FLOORS` changes the layout math (`--bjt-n + 1.7`,
  `+ 2.2`, `+ 2.4`); check 568 × 320 and 320 × 568 before shipping.
- **A new question kind** (e.g. "same"): extend `Ask`, `answerFor`, `askClip` + manifest clips, and the
  checks in `checkRounds`.
- **Add a module**: `ModuleId` / `MODULE_IDS` / `MODULES` (+ card clip), a round component taking
  `RoundProps` and rendering inside `NgStage`, the `ROUNDS` map in `TallestTowerGame.tsx`, a branch in
  `ModuleMini`, steps in `howToPlay.ts`, a lesson in `gameLessons.ts`, the shelf `range("burj-towers", …)`.
- **Add a voice line**: add it to `manifest.json` (`/audio/burj-towers/…`, `speakUntilRecorded: true`
  until recorded), list it in `NEW-CLIPS.json`, use `clipText()` for its text, add it to `checkRounds`.
- **Timings**: `NEXT_MS`, `RETRY_MS` (TallShortRound), `SHOW_AT`, `SHOW_STEP`, `RETRY_MS` (OrderRound),
  `SNAP_MS`, `BACK_MS` (useFlights), the 400 ms first-line delay in both rounds.
- **Keep in sync**: data ↔ `checkRounds` ↔ manifest ↔ `howToPlay.ts` (the text the child sees;
  `HOW-TO-PLAY.json` is only notes) ↔ `ModuleMini` ↔ `TallestTowerIcon`.

## 10. Gotchas

- **One floor height and one spire height per stage.** `--bjt-n` must be the round's tallest tower and
  `Tower`'s `shape` the same number, or towers of equal floors look different.
- **Sizes live on two elements.** `.bjt-board` and `.bjt-carry` must keep the same variables (and the
  portrait overrides on both), or the carried piece changes size under the finger.
- **`placedRef` before `placed`.** A right drop is recorded in the ref at once; the state only updates
  when the tower lands. Read the ref in drag logic.
- **Only empty places are drop targets** (`isEligible`); a drop on a full place is "no drop" (no miss).
- **Shake is a counter.** `Tower` remembers the last value in a ref so a remounted tower does not shake;
  increment, never reset.
- **Landing is on the clock** (`useFlights` uses `schedule`, never Framer callbacks).
- **SVG ids**: `LinedUpScene` takes `skyId`; give every copy on a page its own id (`bjt-mini-sky-order`,
  `bjt-mini-sky-pol`, `bjt-polaroid-sky`, `bjt-mini-sky-tallshort`, `bjt-ic-sky`).
- The polaroid is in the overlay, `pointer-events: none`, so it can sit over the board's corner.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/burj-towers/constants/rounds.ts:135` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:63 MIN_FLOORS`, `rounds.ts:64 MAX_FLOORS`, `rounds.ts:67 MAX_ORDER_FLOORS`, `rounds.ts:69 MIN_GAP`, `rounds.ts:73 Ask`, `rounds.ts:75 TallShortRound`, `rounds.ts:86 OrderRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (2 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `constants/rounds.ts:135` — `checkRounds` has no caller in the repo, so the data is never actually checked; run it from a shared check script or a test. (Do not delete it.)
- `components/useFlights.tsx:35` — `useFlights` returns `flying`, used only by `OrderRound`; fine, but `s0` is never passed by either round (always 1).

### Duplication

- `components/Polaroid.tsx:18` — re-sorts the row (`[0, 1, 2].sort(...)`) instead of calling `shortToTall()` from `constants/rounds.ts:125`. Pass the round, or call `shortToTall`, so the order rule lives in one place.
- `components/TallShortRound.tsx:120-128` and `components/OrderRound.tsx:151-160` — the same wrong-drop block (incorrect SFX, `TRY_AGAIN_CLIP`, `miss` counter, `retry` with `RETRY_MS = 2200` defined in both files, `onMiss`, glide back). A small `useRetry()` hook in this folder would hold it.
- `components/useFlights.tsx` — a generic glide layer that `burj-lift/components/LiftRound.tsx:83-91,226-240`, `car-garage/hooks/useCarDrag.tsx:15` and the shared `useFillDrag` / `useMatchDrag` each re-implement. Move it to `src/playlab/shared/hooks/` and reuse it.
- `components/TowerMinis.tsx:35-37,97-99,104` — sky stops and skyline path copied from/into `burj-lift/components/LiftMinis.tsx` and both Library icons; a shared `DubaiMiniBackdrop` in `shared/worlds/dubai` would remove four copies.

### Oversized / mixed responsibilities

- `components/OrderRound.tsx:68-331` (~260 lines) and `components/TallShortRound.tsx:52-283` (~230 lines) each hold drag judging, timers, idle-hand measuring, audio and JSX in one function. Move the judging + timers into hooks (`useOrderDrops`, `useStarDrops`) and keep the components presentational. Not urgent.

### Security

None found. Client-only; no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, fetches, `window.open` or URL input. Saved progress is validated by the kit's `merge`.

### Other issues noticed

- **medium** `src/playlab/shared/constants/howToPlay.ts:136-151` — the How to Play card the child sees says "tap the tower", "Tap that tower to give it a gold star", "Find the shortest tower and tap it first"; the game is drag-only (tapping does nothing). Use the drag wording from `HOW-TO-PLAY.json`.
- **low** `styles/burj-towers.css:208` — `.bjt-carried--lifted { filter: drop-shadow(...) }` is on the drag ghost, which moves every frame; GAME_DEV says no `filter` on moving things. Use a static shadow element.
