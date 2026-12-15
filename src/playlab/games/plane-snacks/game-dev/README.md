# Snack Time in the Sky — developer notes

> Folder: `src/playlab/games/plane-snacks/` · Root: `PlaneSnacksGame.tsx` (`export function PlaneSnacksGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit ([`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md))
> and the plane kit ([`../../../shared/kits/plane/game-dev/README.md`](../../../shared/kits/plane/game-dev/README.md):
> the cabin, the seats, the passengers).

## 1. What the child does

A thinking game for three-year-olds (no numbers) inside the aeroplane cabin. Two modules
(`MODULES` in `constants/rounds.ts`), each **4 rounds × 3 turns** (`ROUND_COUNT` from the ng kit):

- **Snack Trolley** (`snacks`, "Give each friend the snack they want"): three animal passengers sit
  in a row of seats; the silver trolley rolls down the aisle with 3 snacks (rounds 1–2) or 4
  (rounds 3–4) on top. A thought bubble over one passenger at a time shows the snack they want;
  "What does this friend want?" The child taps that snack on the trolley: it flies into the
  passenger's hands, its name is said, they hop with two hearts and say "Yum! Thank you!", and a
  fresh copy pops back onto the trolley. Rounds 3–4 put look-alikes side by side.
- **Window Spy** (`window`, "Spot what flies past the window"): one big plane window with the sky,
  drifting clouds and the wing outside. "Watch carefully!" Something flies past right to left
  (bird, butterfly, kite, rocket, jet, owl, duck); then "Which one now?" and three picture cards pop
  up under the window. The right card makes it fly past again slowly, waving. A "Look again!" pill
  on the window frame replays the fly-past at no cost. Rounds 1–2 fly past in 3.4 s, rounds 3–4
  in 1.9 s with closer look-alikes.

Wrong: the tapped snack or card shakes, "Try again!", the right one glows gold; each wrong tap is a
miss. After 4 rounds the star card gives 1–3 stars (`starsFor(misses)`).

Round data:

| Round | Snack Trolley: trolley (left → right); passengers → snack                  | Window Spy: flyer [choices]                                                                      |
| ----- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| 1     | apple, juice, pizza; bear → pizza, rabbit → apple, panda → juice           | bird [bird, rocket, butterfly] · kite [owl, kite, jet] · rocket [duck, butterfly, rocket] (slow) |
| 2     | banana, cake, milk; fox → milk, lion → banana, monkey → cake               | butterfly [jet, butterfly, duck] · owl [owl, kite, rocket] · jet [bird, kite, jet] (slow)        |
| 3     | apple, orange, juice, milk; tiger → orange, dog → milk, bear → apple       | duck [jet, duck, owl] · rocket [rocket, jet, kite] · butterfly [kite, bird, butterfly] (fast)    |
| 4     | lemon, orange, banana, apple; panda → lemon, fox → banana, rabbit → orange | owl [duck, owl, bird] · jet [jet, rocket, kite] · bird [owl, duck, bird] (fast)                  |

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                                                                                                                      |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "plane-snacks"`, title "Snack Time in the Sky", `category: "cognitive"`, glyph 🥤, "Serve the snacks and spy out of the window". Hidden on the shelf because it is split; `/play/plane-snacks` still plays.                                                                                                                          |
| `src/constants/gameLessons.ts`                           | `split("plane-snacks", …)`: `plane-snacks-snacks` "Snack Trolley" (key `snacks`), `plane-snacks-window` "Window Spy" (key `window`)                                                                                                                                                                                                       |
| `src/constants/shelfTitles.ts`                           | shelf "Plane Adventure" (`category: "world"`), last: `range("plane-snacks", ["snacks", "window"])`                                                                                                                                                                                                                                        |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"plane-snacks"` → `import("@games/plane-snacks/PlaneSnacksGame").then((m) => ({ default: m.PlaneSnacksGame }))`                                                                                                                                                                                                                          |
| `src/playlab/shared/constants/howToPlay.ts`              | `"plane-snacks"`: default "Help the friends on the plane." / "Tap the picture they need."; `snacks` "Look at the snack in the bubble." / "Tap that snack on the trolley."; `window` "Watch the window. Something flies past!" / "Tap the picture of what you saw.". In `GATED_GAMES` and `LESSON_HOME_GAMES`. Same as `HOW-TO-PLAY.json`. |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"plane-snacks": PlaneSnacksIcon` (`components/PlaneSnacksIcon.tsx`); both lessons wear it                                                                                                                                                                                                                                                |
| `src/playlab/playlab.css`                                | `@import "./games/plane-snacks/styles/plane-snacks.css";` (line 57). Also needs `plane-seats.css` (line 55) for the cabin, seats and passengers.                                                                                                                                                                                          |
| `public/audio/plane-snacks/`                             | `welcome`, `done`, `mode-snacks`, `mode-window`, `what-want` (.mp3)                                                                                                                                                                                                                                                                       |
| `public/audio/…` (borrowed)                              | `treats/word-*.mp3` and `words/apple.mp3` (snack names), `street/yum-bo.mp3`, `street/yum-ruby.mp3`, `instructions/watch-carefully.mp3`, `leo/home-again.mp3`, `pond/look-again.mp3`, `instructions/try-again.mp3`                                                                                                                        |
| `public/games/fluent3d/`                                 | animal faces, snacks and flyers through `fluentSrc()`; the icon loads `bird.png`, `beverage_box.png`, `red_apple.png` by path                                                                                                                                                                                                             |

## 3. File map

| File                                     | Purpose                                                                                                                                                                                                                                                                                                                                                        |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PlaneSnacksGame.tsx`                    | Root. `usePlaneSnacksStore = createModuleStore("plane-snacks-progress", MODULE_IDS)`, `ROUNDS = { snacks: SnackRound, window: WindowRound }`, `<NgShell title="Snack Time in the Sky" guided …>` in `div.apa-game.psn-game` with `world={<CabinWorld />}`.                                                                                                     |
| `constants/rounds.ts` (276 lines)        | `ModuleId`, `MODULE_IDS`, `MODULES`, `VOICE`; Snack Trolley: `SNACKS`, `Snack`, `Order`, `SnackRound` (type), `SNACK_ROUNDS`, `snackName`, `yumClip`, `ASK_SNACK`; Window Spy: `FLYERS`, `Flyer`, `FACES_RIGHT`, `Sighting`, `WindowRound` (type), `WINDOW_ROUNDS`, `LOOK_CLIP`, `ASK_FLYER`, `AGAIN_CLIP`; private `VOICE_IDS`; `checkRounds(has?, hasPic?)`. |
| `components/SnackRound.tsx` (228 lines)  | `SnackRound`, one Snack Trolley round.                                                                                                                                                                                                                                                                                                                         |
| `components/SnackParts.tsx` (213 lines)  | `SnackSeat` (plane-kit seat + passenger, not a button), `Hearts`, `ThoughtBubble`, `Trolley` + memoised `TrolleyBody`, `SnackItem` (the snack button), `StillSnack` (for the mini).                                                                                                                                                                            |
| `components/WindowRound.tsx` (251 lines) | `WindowRound`, one Window Spy round.                                                                                                                                                                                                                                                                                                                           |
| `components/WindowParts.tsx` (210 lines) | `BigWindow`, `SkyView` (sun, 3 drifting clouds, `Wing`), `FlyPast`, `ChoiceCard`, `EyeGlyph`.                                                                                                                                                                                                                                                                  |
| `components/SnackMinis.tsx`              | `ModuleMini` (a passenger thinking of juice by the trolley; the window with a bird).                                                                                                                                                                                                                                                                           |
| `components/PlaneSnacksIcon.tsx`         | Library card scene (inline SVG + three Fluent PNGs).                                                                                                                                                                                                                                                                                                           |
| `styles/plane-snacks.css` (779 lines)    | All `psn-` rules, plus the `--pls-*` overrides that size the plane kit's pieces in this game.                                                                                                                                                                                                                                                                  |
| `HOW-TO-PLAY.json`, `NEW-CLIPS.json`     | Notes only (the 5 `psn-*` clips are all recorded).                                                                                                                                                                                                                                                                                                             |
| `game-dev/README.md`                     | this file                                                                                                                                                                                                                                                                                                                                                      |

Name clash to know: `SnackRound` and `WindowRound` are both a **type** in `constants/rounds.ts`
and a **component** in `components/`. No file imports both today.

## 4. Architecture

### 4.1 Screen flow

NgShell's (see the ng kit doc): `home → play (4 rounds) → complete`, buckets `menu` / `play`,
guided layout, How to Play gate on the module card (or the lesson's Play card). No `single`, no
`breakEvery`.

Inside a round:

```
SnackRound:   roll ──(1.45 s)──► ask ──right snack──► serve ──(name + thanks, ≥1.5 s)──► ask … ► finish
WindowRound:  wait ──"Watch carefully!" 1.5 s──► fly ──(fly time + 0.2 s)──► ask
                 ask ──Look again──► fly ──► ask
                 ask ──right card──► happy ──(2.85 s)──► wait (next sighting) … ► finish
```

### 4.2 State

- Store `usePlaneSnacksStore` (root file), `createModuleStore`: `screen`, `module`, `round`,
  `misses`, `best` + actions. Persist key `plane-snacks-progress`, `partialize` → `best`, `merge`
  keeps `snacks` / `window` with 1–3 stars.
- `SnackRound` local: `order` (0–2, who is asking), `phase` (`"roll" | "ask" | "serve"`), `given`
  (per served passenger `{ slot, copy }`), `stock` (per trolley place, how many have left it — the
  next copy's `layoutId`), `misses` (for this passenger), `shakes` per place; refs `busyRef` (set
  the moment a snack is given, so two quick taps never give two), `alive`, `itemRefs`, `rowRef`,
  `stageRef`.
- `WindowRound` local: `sight` (0–2), `phase` (`"wait" | "fly" | "ask" | "happy"`), `flight`
  (bumped for every fly-past; a new key replays it), `shown` (cards are out), `misses`, `shakes`;
  refs `busyRef` (starts `true`), `winRef` (the stamp lands on the window), `cardRefs`, `stageRef`.

### 4.3 Data model

`constants/rounds.ts`:

- `SNACKS` (10 Fluent ids, the `Snack` type), `Order { who: Passenger; want: Snack }`,
  `SnackRound { tray: Snack[]; orders: [Order, Order, Order] }`, `SNACK_ROUNDS` (4). The right
  place is derived: `tray.indexOf(order.want)`. A given snack is restocked at once, so every
  question has the whole trolley to choose from. `icecream` and `grapes` are in `SNACKS` but no
  round uses them.
- `FLYERS` (7 Fluent ids), `FACES_RIGHT` (`rocket`, `jet`: drawn facing right, so mirrored and
  made to climb), `Sighting { flyer; choices: [3] }`, `WindowRound { fast; sightings: [3] }`,
  `WINDOW_ROUNDS` (4). The right card is `choices.indexOf(flyer)`.
- Clip helpers: `snackName(s)` → `treat-word-<s>`, `yumClip(k)` → `street-yum-bo` (odd) /
  `street-yum-ruby` (even), `ASK_SNACK = "psn-what-want"`, `LOOK_CLIP = "instr-watch-carefully"`,
  `ASK_FLYER = "leo-home-again"` ("Which one now?"), `AGAIN_CLIP = "pond-look-again"`.
- `checkRounds(has = () => true, hasPic = () => true)` (line 216) proves: every line said has a
  clip and every id a Fluent picture (only if you pass real `has` / `hasPic` predicates, e.g. a
  manifest lookup and `fluentSrc`); 4 different rounds a module; Snack Trolley trays of 3, 3, 4, 4
  with no repeats, three different passengers wanting three different snacks that are on the
  trolley, not all in one place; Window Spy two slow then two fast rounds, three different
  flyers a round, three different choices including the flyer, the right card not always in the
  same place. **It has no caller in the repo**; run it by hand after changing the data.

### 4.4 Component tree

```
PlaneSnacksGame
└─ div.apa-game.psn-game
   └─ NgShell (guided) ── world: CabinWorld (plane kit), Mini: ModuleMini
      ├─ SnackRound
      │  └─ NgStage { playClass "psn-play psn-play--snacks", world <CabinWorld/> }
      │     └─ LayoutGroup ─ div.psn-board
      │        ├─ div.psn-row (rowRef)
      │        │   └─ SnackSeat ×3 { who, happy }  (SeatBack · PaxFigure · SeatFront · Hearts)
      │        │        ├─ ThoughtBubble { want }   (the asking passenger, phase "ask")
      │        │        └─ motion.span.psn-lap layoutId=psn-snack-<round>-<slot>-<copy> ─ Thing
      │        └─ div.psn-aisle ─ div.psn-cart (CSS roll-in)
      │            └─ Trolley { rolling } ─ SnackItem ×3–4 { id, layoutId, fresh, live, hint, shake, onTap, itemRef }
      └─ WindowRound
         └─ NgStage { playClass "psn-play psn-play--window", world <CabinWorld/> }
            └─ div.psn-spy
               ├─ BigWindow { winRef, below: "Look again!" button }
               │   └─ FlyPast { id, flightKey, ms, mirror, climb, happy }
               └─ div.psn-choices ─ ChoiceCard ×3 { id, index, live, hint, right, shake, onTap, cardRef }
```

### 4.5 Shared code used

- ng kit: `NgShell`, `createModuleStore`, `NgStage`, `useRoundCelebration` + `centreIn`,
  `Thing`, `RoundProps`, `roundChecker` / `distinct` / `ROUND_COUNT`, `.apa-game`.
- plane kit: `CabinWorld`, `SeatBack`, `SeatFront`, `PaxFigure`, `Passenger`; and their CSS in
  `plane-seats.css`.
- `useIdleHand` + `TeachingHand`, `useScheduler` (cancels its timers on unmount), `wait`,
  `sfx` (`playClickSound`, `playIncorrectSound`, `playStarPop`), `voice` (`clipText`, `playClip`,
  `playSequence`).

## 5. Round lifecycle

**Snack Trolley** (`SnackRound`, line 50):

1. `useRoundCelebration({ cheerSeed: round + 53, cast: the tray's snacks })`.
2. The trolley rolls in (CSS `psn-roll-in` 1.3 s on `.psn-cart`; the wheels spin while
   `phase === "roll"`). `schedule(…, ROLL_MS + 150)` → `phase = "ask"`,
   `playSequence(["psn-what-want"])`. The asking passenger's thought bubble springs in.
3. Idle hand: `useIdleHand(asking, "<order>-<misses>")`, measured onto the wanted snack. The
   snack glows while the hand is up or after one miss for this passenger.
4. Wrong snack (`pick`, line 104): incorrect sound, "Try again!", that place shakes, `misses + 1`,
   `onMiss()`.
5. Right snack: `busyRef = true`, star pop, `burst(snack)`, `given` gets `{ slot, copy }`, `stock`
   +1 for that place (a fresh copy pops in after 0.55 s), `phase = "serve"`. The snack flies to the
   passenger's lap (shared `layoutId`, `FLY` spring 170/21); the passenger hops and two hearts
   float up. `Promise.all([playSequence([snackName(want), yumClip(k)], 150), wait(SERVE_MS = 1500)])`
   → after the third, `finish(rowRef.current)`; otherwise unlock, next `order`, `phase = "ask"`,
   ask again.

**Window Spy** (`WindowRound`, line 53):

1. `useRoundCelebration({ cheerSeed: round + 59, cast: the round's three flyers })`.
2. Each sighting: after 500 ms (first) or at once, `playSequence(["instr-watch-carefully"])`, then
   `schedule(flyThenAsk, LOOK_MS = 1500)`.
3. `flyThenAsk`: `flight + 1` (FlyPast re-keyed: `x: 78% → -78%` linear over `SLOW_MS` 3400 or
   `FAST_MS` 1900; rocket and jet mirrored and climbing), `phase = "fly"`; after the fly time +
   200 ms: cards shown (staggered spring pop), `phase = "ask"`, `playSequence(["leo-home-again"])`.
4. "Look again!" (`lookAgain`): click sound, `playClip("pond-look-again")`, `flyThenAsk()`; no
   miss.
5. Idle hand: `useIdleHand(asking, "<sight>-<misses>")` onto the right card.
6. Wrong card: incorrect sound, "Try again!", shake, `misses + 1`, `onMiss()`.
7. Right card: `busyRef = true`, star pop, `burst(card)`, `flight + 1`, `phase = "happy"` (the
   flyer crosses again over `HAPPY_MS` 2600 ms, waving; the card turns green). After
   `HAPPY_MS + 250`: next sighting (misses, shakes and cards reset) or `finish(winRef.current)`.

Both: `finish` (ng kit) stamps the star, plays the correct sound and `cheerFor(seed)`, then
`onDone` → `advance()` once the 2.8 s celebration and the cheer are both over. After round 4
`NgComplete` records `starsFor(misses)`. Timers run through `useScheduler`, so leaving a round
cancels them; the snack serve promise checks `alive`.

## 6. Lessons (split games only)

NgShell reads `useGameLesson()`; keys are the module ids. `plane-snacks-snacks` /
`plane-snacks-window` open on a title screen named "Snack Trolley" / "Window Spy" with one Play
card; the star card has no "Pick another". Back pill → that title screen; Back to Games →
`PORTAL_ROUTE`.

## 7. Audio

| Clip                                  | Text                                                                                                     | Where                                                                         |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `psn-welcome`                         | "Welcome aboard! It's snack time in the sky!"                                                            | title screen                                                                  |
| `psn-mode-snacks` / `psn-mode-window` | "Snack Trolley! Give each friend the snack they want." / "Window Spy! Watch what flies past the window." | module card / lesson title                                                    |
| `psn-what-want`                       | "What does this friend want?"                                                                            | each passenger (`ASK_SNACK`)                                                  |
| `treat-word-<snack>`                  | the snack's name                                                                                         | a snack is given (`snackName`) — borrowed from Candy ABC's treat set          |
| `street-yum-bo` / `street-yum-ruby`   | "Yum yum! Thank you!" / "Yum! Thank you!"                                                                | after the name (`yumClip`) — borrowed from Street Pals                        |
| `instr-watch-carefully`               | "Watch carefully!"                                                                                       | before each fly-past (`LOOK_CLIP`)                                            |
| `leo-home-again`                      | "Which one now?"                                                                                         | when the cards are out (`ASK_FLYER`) — borrowed from Leo's Puzzles            |
| `pond-look-again`                     | "Look again!"                                                                                            | the Look again pill and its label (`AGAIN_CLIP`) — borrowed from Pond Numbers |
| `instr-try-again`                     | "Try again!"                                                                                             | wrong tap                                                                     |
| `psn-done`                            | "What a happy flight!"                                                                                   | star card                                                                     |

The five `psn-*` clips are in `src/playlab/shared/audio/manifest.json` and recorded in
`public/audio/plane-snacks/`; `NEW-CLIPS.json` has nothing left to record. The guide bar text is
always `clipText(line)` and the pill's label is `clipText(AGAIN_CLIP)`. SFX: `playStarPop`,
`playIncorrectSound`, `playClickSound` (Look again), the kit's correct sound.

## 8. Styling and layout

- `styles/plane-snacks.css`, prefix `psn-` (only this game uses it). The cabin, seats and
  passengers are the plane kit's `pls-` rules from `plane-seats.css`.
- Sizes are `--psn-*` on `.psn-play` in the `ng` container's units: `--psn-s` seat width,
  `--psn-p` one snack button, `--psn-aisle` trolley height, `--psn-g`, `--psn-gap`, `--psn-lift`,
  `--psn-main-b`, `--psn-base`, `--psn-wh` / `--psn-wa` window height and aspect, `--psn-c` one
  card, `--psn-cg`, `--psn-spy-pad`, `--psn-again` (the pill, at least 44 px).
- The plane kit's pieces are resized from these, **only under `.psn-play`**: `--pls-s` on
  `.psn-play`; `--pls-s`, `--pls-aisle`, `--pls-g`, `--pls-lift`, `--pls-base` on
  `.psn-play .pls-cabin` (so the carpet meets the seats' feet). Window Spy hides the small cabin
  windows (`.psn-play--window .pls-cabin-windows { display: none }`) and sets its own
  `--pls-floor`. The title and star screens use the plane kit's default cabin sizes.
- Sideways phone `@container ng (max-height: 520px)` (line 722): Window Spy puts the window on the
  left and the cards in a column on the right. Upright `@container ng (orientation: portrait)`
  (line 755): seats `min(27cqw, 14cqh)`, board lifted `14cqh`, cards in a row under the window.
  `@media (orientation: portrait)` (line 774) drops `.psn-game .ng-main` to `bottom: 4cqh`. Minis:
  `.psn-mini`, larger inside a wide card picture (`@container (min-aspect-ratio: 2 / 1)`).
- Layers: `.psn-row` 3 over `.psn-aisle` 2; bubble and hearts 4; in the window: flight 2, wing 3,
  blind 4, glint 5, the pill 6.
- Animations (transform/opacity only): trolley roll-in (`translate`), wheel spin (`rotate`),
  hearts float, hint pulse (`scale`), cloud drift (`translate`, infinite), flyer bob / wave, pill
  pop-in (`scale`). No filters.

## 9. How to extend

- **Change a Snack Trolley round:** edit `SNACK_ROUNDS` (trays of 3 for rounds 1–2 and 4 for
  rounds 3–4, or change the rule in `checkRounds`). A snack must be in `SNACKS`, have a Fluent
  picture and a name clip. Run `checkRounds()` by hand (no caller), ideally with real `has` /
  `hasPic` predicates.
- **Add a snack:** add it to `SNACKS`; make sure `fluentSrc(id)` returns a picture and that its
  name clip exists (today `treat-word-<id>`; see section 11 about moving to `name-<id>`).
- **Change a Window Spy round or add a flyer:** edit `WINDOW_ROUNDS` / `FLYERS`; a flyer whose
  Fluent picture faces right goes in `FACES_RIGHT`. Speeds: `SLOW_MS`, `FAST_MS`, `HAPPY_MS`,
  `LOOK_MS` at the top of `WindowRound.tsx`; the `fast` flag must stay false, false, true, true or
  `checkRounds` complains.
- **Add a module:** `ModuleId` / `MODULE_IDS` / `MODULES`, a round component, the `ROUNDS` map, a
  `ModuleMini` branch, `howToPlay.ts` `modules`, `gameLessons.ts`, `shelfTitles.ts`, a
  `psn-mode-<id>` clip.
- **Add a voice line:** manifest entry + MP3 in `public/audio/plane-snacks/` (+ `NEW-CLIPS.json`
  until recorded). If it is said in `checkRounds`' list, add it to `VOICE_IDS`.
- **Timings to keep in step:** `ROLL_MS` (1300) and the `psn-roll-in` animation (1.3 s);
  `SERVE_MS` and the `FLY` spring; the 0.55 s restock delay in `SnackItem`.
- **Resize the seats:** change `--psn-s` (and the matching `--pls-*` lines) in plane-snacks.css,
  never plane-seats.css.

## 10. Gotchas

- Four of the lines are other games' recordings (`street-yum-*`, `leo-home-again`,
  `pond-look-again`, the `treat-word-*` set). Renaming them there silences this game;
  `checkRounds` only notices if it is given a real `has` predicate.
- The first line of each step uses `playSequence`, which stops whatever is playing; on the whole
  game that cuts off the module name NgHome says on a module tap (see section 11).
- `stock[slot]` is part of every snack's `layoutId`. A snack that has flown keeps its id in the
  passenger's lap, and the trolley gets a new id for the copy that pops back. Reusing one id for
  both would make framer fly the lap snack back.
- `busyRef` starts `true` in `WindowRound`: nothing can be tapped until the first fly-past is over.
- `FlyPast` stays mounted (off the glass) during `ask`; a new `flightKey` replays it.
- The wing gradient (`psn-wing-top`) and the Library icon (`psn-ic-*`) use fixed SVG ids. Both are
  drawn more than once on some screens (the window mini on the star card, the icon on two lesson
  cards); identical copies, so it works.
- This game sets `--pls-*` values; if plane-seats.css changes how they combine (for example
  `--pls-floor`), Snack Time's carpet line moves too.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/plane-snacks/constants/rounds.ts:216` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:58 SNACKS`, `rounds.ts:70 Snack`, `rounds.ts:73 Order`, `rounds.ts:82 SnackRound`, `rounds.ts:134 FLYERS`, `rounds.ts:135 Flyer`, `rounds.ts:142 Sighting`, `rounds.ts:147 WindowRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (2 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/plane-snacks/constants/rounds.ts:216` — `checkRounds` has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test.
- `src/playlab/games/plane-snacks/components/SnackParts.tsx:31` — `SnackSeat`'s `seatRef` prop is
  never passed (not by `SnackRound`, not by `ModuleMini`). Remove it.
- `src/playlab/games/plane-snacks/constants/rounds.ts:58` — `SNACKS` lists `icecream` and `grapes`,
  which no round uses; `checkRounds` still demands a picture and a name clip for them. Drop them
  or use them in a round.

### Duplication

- `src/playlab/games/plane-snacks/components/SnackRound.tsx:72` — the `alive` ref + effect
  duplicates `useAlive()` in `src/playlab/shared/kits/shape-lesson/components/lessonKit.ts:111`;
  move it to `src/playlab/shared/hooks/`.
- `src/playlab/games/plane-snacks/components/SnackRound.tsx:145` and `WindowRound.tsx:159` — the
  hand-measuring effect re-implements `useHandAt` (`src/playlab/shared/hooks/useHandAt.ts`)
  without its resize re-measure; give it a silent option and use it.
- `src/playlab/games/plane-snacks/components/SnackParts.tsx:18` and `WindowParts.tsx:15` — the
  framer `SHAKE` counter pattern re-renders the round per wrong tap; use `shake(el)` from
  `src/playlab/shared/utils/shake.ts`. Same in the plane kit and plane-trip.
- `src/playlab/games/plane-snacks/styles/plane-snacks.css:387` — `@keyframes psn-hint` is the same
  pulse as `pls-hint` (plane-seats.css:221) and `ptr-glow` (plane-trip.css:236), and the
  `@media (orientation: portrait) … .ng-main { bottom: 4cqh }` rule (line 774) is repeated in all
  three plane games. Move both into the plane kit's stylesheet once it has one.

### Oversized / mixed responsibilities

- `src/playlab/games/plane-snacks/components/WindowRound.tsx:53` — `WindowRound` is about 200 lines
  and `SnackRound` (`SnackRound.tsx:50`) about 180: phase machine, timers, voice, answer rule, hand
  and JSX together. Move each phase machine into a hook (`useSpyRound`, `useTrolleyRound`) and keep
  the components to JSX.
- `src/playlab/games/plane-snacks/styles/plane-snacks.css` is 779 lines; splitting it into a
  trolley file and a window file would make each module easier to change.

### Security

None found. Client-only; the only saved data is `best` stars, validated by the ng kit store's
`merge`. No `innerHTML`, `eval`, URL input or network.

### Other issues noticed

- `src/playlab/games/plane-snacks/constants/rounds.ts:125` — snack names come from `treat-word-*`
  (`public/audio/treats/word-*.mp3`, and `/audio/words/apple.mp3` for apple). GAME_DEV says object
  words must come from `name-*` because the treats set is mis-cut and the alphabet `words/` files
  start with a letter sound. `name-*` clips exist for all 8 snacks the rounds use. Not listened
  to. Switch `snackName` to `name-${s}`.
- `src/playlab/games/plane-snacks/components/SnackRound.tsx:100` and `WindowRound.tsx:108` — the
  first line of a round is started with `playSequence` (→ `stopVoice`), so on the whole game the
  module name NgHome is saying (about 4–4.5 s) is cut off after 1.45 s / 0.5 s. Lessons are not
  affected. Queue it with `sayAfter`, as Plane Seats does.
- `src/playlab/games/plane-snacks/components/SnackRound.tsx:107` and `WindowRound.tsx:126` — a
  wrong snack or card stays tappable and every tap calls `onMiss()`; GAME_DEV wants a wrong choice
  crossed out and not tappable again. Disable it until the next passenger / sighting.
- `src/playlab/games/plane-snacks/components/PlaneSnacksIcon.tsx:9` — the three pictures are
  loaded by path (`/games/fluent3d/bird.png`, `beverage_box.png`, `red_apple.png`) instead of
  `fluentSrc()`; they break silently if the Fluent files are renamed.
