# Plane Trip — developer notes

> Folder: `src/playlab/games/plane-trip/` · Root: `PlaneTripGame.tsx` (`export function PlaneTripGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit ([`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md));
> borrows the passenger figure from the plane kit ([`../../../shared/kits/plane/game-dev/README.md`](../../../shared/kits/plane/game-dev/README.md)).

## 1. What the child does

At the airport: a glass wall onto the apron with a plane parked outside, and a shiny terminal floor.
No numbers anywhere; this is matching and sorting. Two modules (`MODULES` in
`constants/rounds.ts`), each **4 rounds** (`ROUND_COUNT` from the ng kit):

- **Bag Match** (`bags`, "Find whose bag it is"): three animal passengers stand on the floor, each
  holding a luggage tag with a picture of their suitcase. Suitcases ride in on the baggage belt one
  at a time; "Whose bag is this?" The child taps the passenger whose tag matches. Right: the
  suitcase slides over to stand at their feet, they hop, "Here's your bag!". Three bags a round.
  Rounds 1–2: the bags differ in colour **and** pattern; round 3 only in colour (all stars);
  round 4 only in pattern (all purple).
- **Pack for the Trip** (`pack`, "Sunny or snowy?"): a sunny-trip case (sun sticker) and a
  snowy-trip case (snowflake sticker) stand open. Four things pop up on a plate one at a time,
  two for each trip; "Where does it go?" Tap the right case and the thing flies in ("The sunny
  suitcase!"). After the fourth, the lids shut, "All packed! Off we go!", and the plane outside
  rolls off and climbs away.

Wrong: the tapped passenger or case shakes, "Try again!", and the right one glows gold; each wrong
tap is a miss. After 4 rounds the star card gives 1–3 stars (`starsFor(misses)`).

Round data:

| Round | Bag Match owners (left → right) and belt order                                     | Pack for the Trip (in order)                |
| ----- | ---------------------------------------------------------------------------------- | ------------------------------------------- |
| 1     | bear red stripes, rabbit blue dots, fox yellow stars; belt rabbit, fox, bear       | ice cream, mittens, shell, woolly hat       |
| 2     | panda green hearts, lion purple stripes, monkey red dots; belt monkey, panda, lion | warm coat, sunglasses, scarf, crab          |
| 3     | tiger blue stars, dog red stars, rabbit green stars; belt dog, tiger, rabbit       | flip-flops, snow boots, beach ball, mittens |
| 4     | fox purple dots, bear purple hearts, panda purple stripes; belt panda, bear, fox   | scarf, beach ball, shell, warm coat         |

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                                   |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/constants/games.ts`                                 | `id: "plane-trip"`, title "Plane Trip", `category: "cognitive"`, glyph 🧳, "Match the bags and pack for the trip". Hidden on the shelf because it is split; `/play/plane-trip` still plays.                                                            |
| `src/constants/gameLessons.ts`                           | `split("plane-trip", …)`: `plane-trip-bags` "Bag Match" (key `bags`), `plane-trip-pack` "Pack for the Trip" (key `pack`)                                                                                                                               |
| `src/constants/shelfTitles.ts`                           | shelf "Plane Adventure" (`category: "world"`), first: `range("plane-trip", ["bags", "pack"])`                                                                                                                                                          |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"plane-trip"` → `import("@games/plane-trip/PlaneTripGame").then((m) => ({ default: m.PlaneTripGame }))`                                                                                                                                               |
| `src/playlab/shared/constants/howToPlay.ts`              | `"plane-trip"`: default / `bags` "Look at the bag on the belt." / "Tap the friend with the same bag."; `pack` "Look at the thing to pack." / "Tap the sunny or snowy suitcase.". In `GATED_GAMES` and `LESSON_HOME_GAMES`. Same as `HOW-TO-PLAY.json`. |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"plane-trip": PlaneTripIcon` (`components/PlaneTripIcon.tsx`); both lessons wear it                                                                                                                                                                   |
| `src/playlab/playlab.css`                                | `@import "./games/plane-trip/styles/plane-trip.css";` (line 56). Also needs `plane-seats.css` (line 55) for the passengers.                                                                                                                            |
| `public/audio/plane-trip/`                               | `welcome`, `done`, `mode-bags`, `mode-pack`, `whose`, `yours`, `where`, `sunny`, `snowy`, `takeoff` (.mp3)                                                                                                                                             |
| `public/games/fluent3d/`                                 | animal faces, `sun`, `icecream`, `shell`, `crab`, `jacket` (through `fluentSrc()`)                                                                                                                                                                     |

## 3. File map

| File                                   | Purpose                                                                                                                                                                                                                               |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PlaneTripGame.tsx`                    | Root. `usePlaneTripStore = createModuleStore("plane-trip-progress", MODULE_IDS)`, `ROUNDS = { bags: BagRound, pack: PackRound }`, `<NgShell title="Plane Trip" guided …>` in `div.apa-game.ptr-game` with `world={<AirportWorld />}`. |
| `constants/rounds.ts` (213 lines)      | `ModuleId`, `MODULE_IDS`, `MODULES`, `VOICE`; Bag Match: `BagColour`, `BagPattern`, `Bag`, `BAG_PAINT`, `BagRound`, `BAG_ROUNDS`; Pack: `Trip`, `TRIPS`, `Item`, `ITEM_TRIP`, `ITEM_NAME`, `PACK_ROUNDS`; `checkRounds`.              |
| `components/BagRound.tsx` (261 lines)  | `BagRound` (one Bag Match round) and `Owner` (a passenger button with tag and bag).                                                                                                                                                   |
| `components/PackRound.tsx` (295 lines) | `PackRound` (one packing round) and `TripCase` (an open case button with lid, load and shut top).                                                                                                                                     |
| `components/TripArt.tsx` (397 lines)   | `AirportWorld`, `PlaneArt`, `Cloud`, `Suitcase` (+ `Motif`), `LuggageTag`, `ItemPicture` (Fluent or `DRAWN`), `Snowflake`, private `useSvgId`.                                                                                        |
| `components/TripMinis.tsx`             | `ModuleMini` for the home and star cards.                                                                                                                                                                                             |
| `components/PlaneTripIcon.tsx`         | Library card scene (inline SVG only).                                                                                                                                                                                                 |
| `styles/plane-trip.css` (627 lines)    | All `ptr-` rules.                                                                                                                                                                                                                     |
| `HOW-TO-PLAY.json`, `NEW-CLIPS.json`   | Notes only (all 10 clips are recorded).                                                                                                                                                                                               |
| `game-dev/README.md`                   | this file                                                                                                                                                                                                                             |

## 4. Architecture

### 4.1 Screen flow

NgShell's (see the ng kit doc): `home → play (4 rounds) → complete`, buckets `menu` / `play`,
guided layout, How to Play gate on the module card (or on the lesson's Play card). No `single`,
no `breakEvery`.

### 4.2 State

- Store `usePlaneTripStore` (root file), `createModuleStore`: `screen`, `module`, `round`,
  `misses`, `best`, and the actions `setScreen`, `toHome`, `start`, `advance`, `miss`, `restart`,
  `record`. Persist key `plane-trip-progress`, `partialize` → `best` only, `merge` keeps `bags` /
  `pack` with 1–3 stars.
- `BagRound` local: `step` (0–2, index into `r.order`), `given` (bags handed over), `arrived`
  (-1 until the bag has ridden in), `miss` `{ at, step }`, `shakes` per owner; refs `stageRef`,
  `rowRef`, `ownerRefs`, `alive`. Derived `owner = r.order[step]`, `done` (owners with their bag),
  `live = arrived === step && given === step && !solved`, `riding`.
- `PackRound` local: `step` (0–3), `packed`, `shown` (-1 until the thing has popped up), `miss`,
  `shakes` per trip, `closed` (lids shut), `takeoff`; refs `stageRef`, `rowRef`, `caseRefs`,
  `alive`. Derived `item`, `trip = ITEM_TRIP[item]`,
  `live = shown === step && packed === step && !solved && !closed`.

### 4.3 Data model

`constants/rounds.ts`:

- `Bag { colour: BagColour; pattern: BagPattern }`; 5 colours (`BAG_PAINT` gives body, edge and
  motif colour), 4 patterns (stripes, dots, stars, hearts).
- `BagRound { owners: [3 × { who: Passenger; bag: Bag }]; order: [3 owner indexes] }`;
  `BAG_ROUNDS` has 4. The answer for step `s` is `order[s]`.
- `Item` (11 things), `ITEM_TRIP` (item → `"sunny" | "snowy"`, the answer), `ITEM_NAME`
  (screen-reader names), `PACK_ROUNDS` (4 × 4 items). The case a thing goes in is derived from
  `ITEM_TRIP`, never stored twice.
- `checkRounds()` (line 178) proves: 4 rounds a module; per Bag Match round three different
  passengers and bags, an `order` that is a jumble of 0–2 (never 0,1,2), rounds 1–2 differ in
  colour and pattern, round 3 only in colour, round 4 only in pattern; per pack round no thing
  twice and exactly two sunny and two snowy. **It has no caller in the repo**; run it by hand
  after changing the data. It does not check that every `Item` has a picture (see 10).

### 4.4 Component tree

```
PlaneTripGame
└─ div.apa-game.ptr-game
   └─ NgShell (guided) ── world: AirportWorld, Mini: ModuleMini
      ├─ BagRound
      │  └─ NgStage { playClass "ptr-play ptr-play--bags", world <AirportWorld/> }
      │     └─ LayoutGroup ─ div.ptr-board
      │        ├─ div.ptr-owners (rowRef)
      │        │   └─ Owner ×3 { i, who, bag, live, hint, happy, shake, onTap, ownerRef }
      │        │        ├─ PaxFigure (plane kit) · LuggageTag { bag }
      │        │        └─ motion.span.ptr-bag layoutId=ptr-bag-<round>-<i> ─ Suitcase   (once given)
      │        └─ div.ptr-belt(.ptr-belt--moving) ─ AnimatePresence
      │            └─ motion.div.ptr-belt-spot key=step ─ motion.span.ptr-bag layoutId=… ─ Suitcase
      └─ PackRound
         └─ NgStage { playClass "ptr-play ptr-play--pack", world <AirportWorld takeoff/> }
            └─ LayoutGroup ─ div.ptr-board.ptr-board--pack
               ├─ div.ptr-plate ─ motion.span.ptr-item--big layoutId=ptr-item-<round>-<step> ─ ItemPicture
               └─ div.ptr-cases (rowRef)
                   └─ TripCase ×2 { trip, live, hint, closed, shake, onTap, caseRef }
                        ├─ motion lid with sticker (Thing "sun" | Snowflake)
                        └─ load: motion.span.ptr-item layoutId=… ─ ItemPicture (packed things)
```

Both rounds move a thing by giving its old and new place the same framer `layoutId` inside one
`LayoutGroup` (`SLIDE`: spring 200/22 for bags, 210/22 for items).

### 4.5 Shared code used

- ng kit: `NgShell`, `createModuleStore`, `NgStage`, `useRoundCelebration` + `centreIn`,
  `Thing`, `RoundProps`, `roundChecker` / `distinct` / `ROUND_COUNT`, `.apa-game`.
- plane kit: `PaxFigure` and the `Passenger` type (and, through them, `plane-seats.css`).
- `useIdleHand` + `TeachingHand`, `wait`, `sfx` (`playIncorrectSound`, `playStarPop`), `voice`
  (`clipText`, `playClip`, `playSequence`).

## 5. Round lifecycle

**Bag Match** (`BagRound`, line 37):

1. `useRoundCelebration({ cheerSeed: round + 61, cast: first two owners' faces })`.
2. The bag rides in on the belt (`x: 260% → 0` over `RIDE_S` 1.1 s; the belt slats run while
   `riding`). After `RIDE_MS` (1150 ms, +250 ms on the first bag) `arrived = step` and
   `playSequence(["ptr-whose"])`.
3. `useIdleHand(live, "<step>-<given>")`; the effect at line 121 measures the owner with
   `centreIn` and draws a tap hand; the owner glows while the hand is up or after a miss.
4. Wrong owner (`pick`, line 92): incorrect sound, "Try again!", `miss`, that owner's shake,
   `onMiss()`.
5. Right owner: star pop, `burst(owner)`, `given + 1` (the bag slides to the owner's feet, the
   owner hops), then `Promise.all([playSequence(["ptr-yours"], 150), wait(GIVE_MS = 1100)])` →
   next bag or, after the third, `finish(rowRef.current)`.

**Pack for the Trip** (`PackRound`, line 39):

1. `useRoundCelebration({ cheerSeed: round + 67, cast: sun and jacket })`.
2. The thing pops up on the plate; after 700 ms (first) or 450 ms `shown = step` and
   `playSequence(["ptr-where"])`.
3. Idle hand on the right case (`useIdleHand(live, "<step>-<packed>")`, effect at line 135).
4. Wrong case: as above. Right case: star pop, `burst(case)`, `packed + 1` (the thing flies into
   the case), `playSequence(["ptr-sunny" | "ptr-snowy"], 150)` with `wait(PACKED_MS = 1100)`.
5. After the fourth (lines 119–125): `closed` (lids fold, the shut top fades in after 0.3 s),
   `playSequence(["ptr-takeoff"])`, `wait(700)` → `takeoff` (the plane in `AirportWorld` flies off
   over 2.2 s), `wait(1500)` → `finish(rowRef.current)`. Every await checks the `alive` ref.

Both: `finish` (ng kit) stamps the round's star, plays the cheer, and `onDone` → `advance()` once
the 2.8 s celebration and the spoken cheer are over. After round 4 `NgComplete` records the stars.

## 6. Lessons (split games only)

NgShell reads `useGameLesson()`; keys are the module ids. `plane-trip-bags` / `plane-trip-pack`
open on a title screen named "Bag Match" / "Pack for the Trip" with one Play card; the star card
has no "Pick another". Back pill → that title screen; Back to Games → `PORTAL_ROUTE`.

## 7. Audio

| Clip                              | Text                                                                            | Where                                      |
| --------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------ |
| `ptr-welcome`                     | "Welcome to Plane Trip!"                                                        | title screen                               |
| `ptr-mode-bags` / `ptr-mode-pack` | "Bag match! Give each bag to its owner." / "Pack for the trip! Sunny or snowy?" | module card / lesson title                 |
| `ptr-whose`                       | "Whose bag is this?"                                                            | each bag; guide bar                        |
| `ptr-yours`                       | "Here's your bag!"                                                              | right owner; guide bar while the bag moves |
| `ptr-where`                       | "Where does it go?"                                                             | each thing; guide bar                      |
| `ptr-sunny` / `ptr-snowy`         | "The sunny suitcase!" / "The snowy suitcase!"                                   | right case (`ptr-${trip}`)                 |
| `ptr-takeoff`                     | "All packed! Off we go!"                                                        | end of a pack round                        |
| `ptr-done`                        | "Have a happy trip!"                                                            | star card                                  |
| `instr-try-again`                 | "Try again!"                                                                    | wrong tap                                  |

All are in `src/playlab/shared/audio/manifest.json` and recorded in `public/audio/plane-trip/`;
`NEW-CLIPS.json` has nothing left to record. Praise: `cheerFor()` in the ng kit. SFX:
`playStarPop`, `playIncorrectSound`, the kit's correct sound. The guide bar text is always
`clipText(line)`.

## 8. Styling and layout

- `styles/plane-trip.css`, prefix `ptr-` (only this game uses it). Passengers use the plane kit's
  `pls-pax-*` rules from `plane-seats.css`.
- Units: the `ng` container's `cqh` / `cqw`. `--ptr-floor` (the terminal floor's height) is set to
  `34cqh` on `.ptr-game` for the title and star screens and recomputed per module on
  `.ptr-play--bags` / `.ptr-play--pack`, so the airport inside a round inherits the round's floor
  and everything stands on it. Other sizes: `--ptr-lift`, `--ptr-base`, `--ptr-plane-w`;
  Bag Match `--ptr-u` (owner column), `--ptr-b` (bag), `--ptr-belt-h`, `--ptr-g`,
  `--ptr-owners-gap`; Pack `--ptr-w` (case width), `--ptr-i` (thing), `--ptr-cases-gap`.
- Sideways phone `@container ng (max-height: 520px)` (line 578): slightly larger pieces, smaller
  gaps. Upright `@container ng (orientation: portrait)` (line 593): the board lifted `8cqh`,
  wider plane and clouds, bigger owners and cases. `@media (orientation: portrait)` (line 622)
  drops `.ptr-game .ng-main` to `bottom: 4cqh`.
- Layers: `.ptr-owners` and `.ptr-cases` `z-index: 2`.
- Animations: belt slats (`ptr-belt`, transform), owner hop (`ptr-hop`, translate), hint glow
  (`ptr-glow`, scale), framer shake (`x`), lid `scaleY`, plane `x`/`y`/`rotate`. No filters.

## 9. How to extend

- **Add or change a Bag Match round:** edit `BAG_ROUNDS` (three owners, an `order` that is not
  0,1,2). Keep rounds 3 and 4 as "only colour" / "only pattern" or change `checkRounds` to match.
  Run `checkRounds()` by hand (it has no caller) and expect `[]`.
- **Add a colour or pattern:** extend `BagColour` + `BAG_PAINT`, or `BagPattern` + a branch in
  `Motif` (`TripArt.tsx`). Update `PlaneTripIcon` only if the card picture should change.
- **Add a thing to pack:** add it to `Item`, `ITEM_TRIP`, `ITEM_NAME`, and either `FLUENT_ITEM`
  (if `fluentSrc` has a clear picture) or `DRAWN` (an SVG group on a 100×100 box) in `TripArt.tsx`;
  then use it in `PACK_ROUNDS` (two sunny, two snowy a round).
- **A third trip (e.g. "rainy"):** `Trip`, `TRIPS`, `ITEM_TRIP`, a sticker in `TripCase`, a
  `ptr-<trip>` clip, `.ptr-case--<trip>` CSS, the `--ptr-w` / `--ptr-cases-gap` sizes for three
  cases, and `checkRounds`' two-and-two rule.
- **Add a module:** `ModuleId` / `MODULE_IDS` / `MODULES`, a round component, the `ROUNDS` map, a
  `ModuleMini` branch, `howToPlay.ts` `modules`, `gameLessons.ts`, `shelfTitles.ts`, and a
  `ptr-mode-<id>` clip.
- **Add a voice line:** manifest entry + MP3 in `public/audio/plane-trip/` (+ `NEW-CLIPS.json`
  until recorded); read it on screen with `clipText`.
- **Timing:** `RIDE_S` / `RIDE_MS` change together; `GIVE_MS`, `PACKED_MS` are the least gaps
  between steps; the takeoff waits (700 ms, 1500 ms) are inline in `PackRound`.

## 10. Gotchas

- The first question of each step uses `playSequence`, which stops whatever is playing. On the
  whole game (`/play/plane-trip`) that cuts off the module name NgHome says when a module card is
  tapped. Plane Seats queues with `sayAfter` instead.
- `ItemPicture` falls back to `DRAWN[item]`, a `Partial` record: an `Item` in neither
  `FLUENT_ITEM` nor `DRAWN` renders an empty box, and `checkRounds` will not catch it.
- The belt spot's `exit` is 0.01 s on purpose: the bag must leave the belt instantly so the
  shared-layout slide to the owner is the only movement seen.
- The bag's `layoutId` is keyed by owner index (`ptr-bag-<round>-<i>`), the packed thing's by its
  position in the round (`ptr-item-<round>-<k>`). Change one side and the slide becomes a jump.
- `--ptr-floor` is declared on the wrapper on purpose (see the comment at the top of the CSS);
  moving it onto `.ptr-airport` would reset it inside rounds.
- `Suitcase` makes a unique clip id per instance (`useSvgId`), so many suitcases on one screen are
  safe; the Library icon (`PlaneTripIcon`) uses fixed ids `ptr-ic-sky` / `ptr-ic-bag` and is drawn
  twice on the shelf (identical copies, so it works).
- Passengers have no size of their own: `.ptr-owner-fig` sizes the plane kit's `PaxFigure`.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/plane-trip/constants/rounds.ts:178` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `TripArt.tsx:71 PlaneArt`, `rounds.ts:50 BagColour`, `rounds.ts:68 BagRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (2 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/plane-trip/constants/rounds.ts:178` — `checkRounds` has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test.
- `PlaneArt` (`components/TripArt.tsx:71`) is exported but only used inside `TripArt.tsx`.

### Duplication

- `src/playlab/games/plane-trip/components/BagRound.tsx:52` (and `PackRound.tsx:58`) — the `alive`
  ref + effect duplicates `useAlive()` in `src/playlab/shared/kits/shape-lesson/components/lessonKit.ts:111`;
  move that hook to `src/playlab/shared/hooks/` and use it.
- `src/playlab/games/plane-trip/components/BagRound.tsx:121` (and `PackRound.tsx:135`) — the
  hand-measuring effect re-implements `useHandAt` (`src/playlab/shared/hooks/useHandAt.ts`) without
  its resize re-measure; give `useHandAt` a silent option and use it.
- `src/playlab/games/plane-trip/components/BagRound.tsx:26` (and `PackRound.tsx:27`) — the framer
  `SHAKE` counter pattern in `Owner` and `TripCase` re-renders the round per wrong tap; use
  `shake(el)` from `src/playlab/shared/utils/shake.ts`. Same pattern in the plane kit and
  plane-snacks.
- `src/playlab/games/plane-trip/components/TripArt.tsx:22` — `useSvgId` is the same
  `useId().replace(…)` trick as in car-garage `CarArt.tsx:494`, sock-case `SockArt.tsx:129`,
  whats-inside `Chest.tsx:74` and glow-studio `StampRound.tsx:36`; add one `useSvgId` to
  `src/playlab/shared/utils` (or hooks) and use it everywhere.
- `src/playlab/games/plane-trip/styles/plane-trip.css:342` — `.ptr-plate-disc` has two rule
  blocks (lines 342 and 353); merge the `transition` into the first.

### Oversized / mixed responsibilities

- `src/playlab/games/plane-trip/components/PackRound.tsx:39` — `PackRound` is about 190 lines and
  `BagRound` (`BagRound.tsx:37`) about 170: step timers, the voice, the answer rule, the takeoff
  script, the hand and the JSX in one function each. Pull the step machine into a hook (shared
  with the other plane rounds, see the plane kit doc) and keep the components to JSX.
- `src/playlab/games/plane-trip/components/TripArt.tsx` (397 lines) mixes the world, the plane, the
  suitcase and the item drawings; fine for now, but `DRAWN` (line 250) would sit better in its own
  `ItemArt.tsx` if more things are added.

### Security

None found. Client-only; the only saved data is `best` stars, validated by the ng kit store's
`merge`. No `innerHTML`, `eval`, URL input or network.

### Other issues noticed

- `src/playlab/games/plane-trip/components/BagRound.tsx:81` and `PackRound.tsx:87` — the first
  question is started with `playSequence` (→ `playClip` → `stopVoice`), so on the whole game the
  module name NgHome is saying (about 3.8 s) is cut off after 1.4 s / 0.7 s. NgHome expects the
  round's prompt to queue after it. Lessons are not affected (their Play button says no module
  name). Use `sayAfter` for the first step, as `plane-seats/components/TicketRound.tsx:100` does.
- `src/playlab/games/plane-trip/components/BagRound.tsx:95` — a wrong owner stays tappable and
  every tap calls `onMiss()`; GAME_DEV wants a wrong choice crossed out and not tappable again.
  Disable the wrong owner for the rest of that bag. (Pack for the Trip has only two cases, so
  crossing one out would give the answer away; leave it.)
