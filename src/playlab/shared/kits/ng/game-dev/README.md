# NgShell kit (`ng`) — developer notes

> Folder: `src/playlab/shared/kits/ng/` · Root: `components/NgShell.tsx` (`export function NgShell`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included; the whole `shared/kits/ng/` folder is still untracked in git).
> Keep this file current when you change the kit. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

The kit is not a game. It is the frame that 30 game folders and 14 lesson-kit series run in,
so the child sees the same flow in every one of them:

1. **Title screen** (`NgHome`): the game's name on a white plate, the teacher (or the
   game's own guide) in the bottom-left corner with a speech bubble, and one big picture
   card per module, each with its best stars (0–3). A game with one module, or a game opened
   as a single lesson, shows one big green **Play** button instead of cards.
   A lesson with a painted start menu (`PlaceMenu`, places in
   `shared/constants/menuPlaces.ts`) shows that instead, with the same lines and the same Play.
2. Tapping a card or Play opens the portal's **How to Play** card (`useHowToPlay().gate`).
   Pressing Play there starts the run.
3. **Rounds** (`NgStage` around each round): the module's world fills the screen, the board
   sits in the middle, a trail of stars (one per round) runs along the top, a **Back** pill
   (to the title screen) is pinned top-left and **Back to Games** top-right. A right answer
   throws confetti from the piece. The last right move of a round stamps a star, rains the
   round's own things with confetti, has the teacher jump and say a cheer, and moves on
   after 2.8 s _and_ the end of the spoken cheer. Wrong moves never punish; the game decides
   what they look like and reports them as misses.
4. Long runs can stop for a **break card** (`NgCheckpoint`) every N rounds: confetti, a cheer,
   one star per finished part, and two big buttons: Back or Continue.
5. **The end** (`NgComplete`): the game's world with god rays, confetti and raining stars, the
   cheer and then the game's own closing line. There is no card and nothing to press: the
   Library's report (Home, Replay, Next lesson) opens over it. The run still earns 1–3 stars
   (0 misses = 3, 1–3 misses = 2, more = 1).

Default run: `ROUND_COUNT = 4` rounds of one module (`constants/kit.ts:30`). A game can ask
for more (`roundCount`) and for breaks (`breakEvery`).

### What the kit gives a game

| Piece                                                                                                   | File                                                     | What it is                                                                                                          |
| ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `NgShell`                                                                                               | `components/NgShell.tsx`                                 | screen router (home → play → complete), history, lessons, breaks, guided layout, guide character                    |
| `NgStage`                                                                                               | `components/NgStage.tsx`                                 | the frame of one round: world, guide corner, board slot (`.ng-main`), star trail or guide bar, Back / Back to Games |
| `useRoundCelebration`, `sayNumber`, `centreIn`                                                          | `components/NgKit.tsx`                                   | confetti bursts, the round win (stamp, cheer, timed advance); say `number-<n>`; an element's centre in stage pixels |
| `NgHome`                                                                                                | `components/NgHome.tsx`                                  | title screen (module cards, or one Play button)                                                                     |
| `NgComplete`                                                                                            | `components/NgComplete.tsx`                              | the end: records the stars, then the shared `GameEnd`                                                               |
| `NgCheckpoint`                                                                                          | `components/NgCheckpoint.tsx`                            | break card for long runs                                                                                            |
| `GuideProvider`, `NgGuide`, `NoGuide`, `GuideProps`                                                     | `components/NgGuide.tsx`                                 | who stands in the guide corner (default the shared `Teacher`; `NoGuide` = nobody)                                   |
| `GuidedContext`, `RoundCountContext`, `useGuided`, `useRoundCount`                                      | `components/NgGuided.ts`                                 | the guided-layout flag and the run length, read by `NgStage`                                                        |
| `RoundProps`                                                                                            | `components/roundProps.ts`                               | the props every round component receives                                                                            |
| `usePlayPage`                                                                                           | `components/usePlayPage.ts`                              | celebration + misses + a once-said opening for "lesson page" rounds (the lesson kits)                               |
| `useMatchDrag`                                                                                          | `hooks/useMatchDrag.tsx`                                 | drag a numbered piece onto the place that wants it (one finger, timed flights, idle hand)                           |
| `GroupFace`                                                                                             | `components/GroupFace.tsx`                               | 1–5 copies of a picture in a dice pattern                                                                           |
| `Thing`, `SumStrip`                                                                                     | `components/SumParts.tsx`                                | a Fluent 3D picture; the picture sum "🍎🍎 + 🍎 = ?"                                                                |
| `createModuleStore`, `ModuleStore`, `ModuleScreen`                                                      | `store/createModuleStore.ts`                             | one persisted zustand store per game                                                                                |
| `ModuleInfo`, `GameVoice`, `ROUND_COUNT`, `starsFor`, `shuffled`, `inRange`, `distinct`, `roundChecker` | `constants/kit.ts`                                       | module card data, the game's welcome/done clips, scoring, tray shuffle, data-check helpers                          |
| CSS                                                                                                     | `styles/ng.css` (`ng-`), `styles/sum-parts.css` (`apa-`) | all kit styles                                                                                                      |

### Everything built on it (grep of `@shared/kits/ng/`, Dec 4 2026)

**Game folders (30), all with `NgShell` + `NgStage` + `createModuleStore`:**

| Game folder        | Card title               | NgShell options                                    | Run                | Lessons (`gameLessons.ts` keys) | Other kit pieces                                                                              |
| ------------------ | ------------------------ | -------------------------------------------------- | ------------------ | ------------------------------- | --------------------------------------------------------------------------------------------- |
| `number-groups`    | Count & Match            | none                                               | 4                  | `plates`, `cards`               | `GroupFace`, `useMatchDrag`, `shuffled`; the kit's origin (its boards still live in `ng.css`) |
| `number-hunt`      | Number Hunt              | none                                               | 4                  | `find`, `boxes`                 | `GroupFace`, `useMatchDrag`, `shuffled`                                                       |
| `number-train`     | Number Train             | none                                               | 4                  | `build`, `missing`              | `sayNumber`, `shuffled`; own copy of `useMatchDrag` (`useTrainDrag`)                          |
| `silly-robot`      | Fix the Silly Robot      | none                                               | 4                  | `fix`, `peek`                   | `useMatchDrag`, `sayNumber`, `shuffled`                                                       |
| `shadow-match`     | Shadow Match Mystery     | none                                               | 4                  | `find`, `size`                  | —                                                                                             |
| `tiny-toy-shop`    | Tiny Toy Shop            | `beforeStart` (level picker)                       | 4                  | `pick`, `add`                   | `sayNumber`; data in `shared/art/tiny-toy-shop/rounds.ts`                                     |
| `animal-repair`    | Silly Animal Repair Shop | `children` (`CandyDefs`)                           | 4                  | `missing`, `silly`              | `shuffled`; own copy of `useMatchDrag` (`usePartDrag`)                                        |
| `sock-case`        | The Missing Sock Case    | `guided`                                           | 4                  | `pair`, `odd`                   | `shuffled`; own copy of `useMatchDrag` (`useSockDrag`)                                        |
| `whats-inside`     | What's Inside?           | `guided`                                           | 4                  | `peek`, `where`                 | `shuffled`                                                                                    |
| `birthday-party`   | Birthday Party           | `guided`, `guide` (`BoGuide`)                      | 4                  | `each`, `candles`               | `GuideProvider` in a round, `sayNumber`                                                       |
| `rocket-countdown` | Rocket Countdown         | `guided`, `children` (`CandyDefs`)                 | 4                  | `count`, `fuel`                 | `sayNumber`                                                                                   |
| `drum-beats`       | Drum Beats               | `guided`                                           | 4                  | `little`, `big`                 | `SumStrip`, `Thing`, `sayNumber`                                                              |
| `car-garage`       | Build-a-Car Garage       | `guided`                                           | 4                  | `build`, `missing`              | `sayNumber`; own copy of `useMatchDrag` (`useCarDrag`)                                        |
| `burj-lift`        | Burj Lift                | `guided`                                           | 4                  | `updown`, `match`               | `Thing`, `sayNumber`                                                                          |
| `burj-towers`      | Tallest Tower            | `guided`                                           | 4                  | `tallshort`, `order`            | `Thing`                                                                                       |
| `plane-seats`      | Plane Seats              | `guided`                                           | 4                  | `number`, `sums`                | `Thing` (plus `shared/kits/plane`)                                                            |
| `plane-snacks`     | Snack Time in the Sky    | `guided`                                           | 4                  | `snacks`, `window`              | `Thing`                                                                                       |
| `plane-trip`       | Plane Trip               | `guided`                                           | 4                  | `bags`, `pack`                  | `Thing`                                                                                       |
| `glow-studio`      | Glow Studio              | `guided`, `roundCount`                             | 4 (`ROUND_TOTAL`)  | `trace`, `mirror`, `stamp`      | —                                                                                             |
| `magic-fill`       | Magic Fill               | `guided`, `roundCount`                             | 4                  | `splash`, `patterns`, `alive`   | —                                                                                             |
| `paint-number`     | Paint by Number          | `guided`, `roundCount`                             | 4                  | `dots`, `numbers`, `mosaic`     | —                                                                                             |
| `finish-song`      | Finish My Song           | `guided`, `single`, `roundCount`, `breakEvery={3}` | 6                  | not split                       | —                                                                                             |
| `magic-hat`        | Magic Hat Swap           | `guided`, `single`, `roundCount`, `breakEvery={3}` | 6                  | not split                       | —                                                                                             |
| `silly-sandwich`   | Silly Sandwich           | `guided`, `single`, `roundCount`                   | 6                  | not split                       | —                                                                                             |
| `rhyme-detective`  | Rhyme Detective          | `guided`, `single`, `roundCount`, `breakEvery={3}` | 6                  | not split                       | data from `shared/art/rhyme/rounds.ts`                                                        |
| `rhyme-families`   | Rhyme Houses             | `guided`, `single`, `roundCount`, `breakEvery={1}` | 6                  | not split                       |                                                                                               |
| `rhyme-match`      | Rhyme Match              | `guided`, `single`, `roundCount`, `breakEvery={1}` | 5                  | not split                       |                                                                                               |
| `rhyme-or-not`     | Rhyme Time               | `guided`, `single`, `roundCount`, `breakEvery={1}` | 5 (`RHYME_ROUNDS`) | not split                       |                                                                                               |
| `rhyme-rocket`     | Rhyme Rocket             | `guided`, `single`, `roundCount`, `breakEvery={2}` | 6                  | not split                       |                                                                                               |
| `rhyme-train`      | Rhyme Train Station      | `guided`, `single`, `roundCount`, `breakEvery={2}` | 6                  | not split                       |                                                                                               |

Every one of them uses `useRoundCelebration` and `RoundProps`; the "Other kit pieces" column
lists the rest. Store keys are `<game-id>-progress` in every game (e.g. `drum-beats-progress`);
the three paint games keep theirs in `constants/game.ts` as `STORE_KEY`.

**Lesson kits (series cards, no game folder) on `NgShell`, each always `guided` + `single`:**

| Kit                                  | Series card ids (from `GamePlayer.tsx`)                                                             | Run                                        | Kit pieces                                                        |
| ------------------------------------ | --------------------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------- |
| `fruit-puzzles`                      | `fruit-easy`, `fruit-tricky`                                                                        | `GAME_ROUNDS` 6                            | `NgStage`, `useRoundCelebration`, `Thing`, `shuffled`             |
| `magic-colours`                      | `colours-road`, `colours-sea`, `colours-sky`, `colours-space`, `colours-emergency`, `colours-build` | per theme                                  | `NgStage`, `useRoundCelebration`, `centreIn`                      |
| `shape-lesson`                       | `shape-circle`, `shape-square`, `shape-triangle`, `shape-rectangle`, `shape-star`                   | `LESSON_PAGES` 6                           | `NgStage`, `useRoundCelebration`, `ModuleStore` type              |
| `word-lesson`                        | `words-animals`, `words-food`, `words-home`, `words-out`, `words-body`                              | `lessonRounds()`, breaks of `SET_ROUNDS` 9 | `NgStage`, `useRoundCelebration`, `centreIn`, `RoundCountContext` |
| `word-builder`                       | `word-builder-a` … `-u` (5)                                                                         | `ROUNDS`, `breakEvery={3}`                 | `NgStage`, `usePlayPage`                                          |
| `rainbow-words`                      | `rainbow-words-red` … `-violet` (7)                                                                 | `ROUNDS`, `breakEvery={3}`                 | `NgStage`, `usePlayPage`                                          |
| `our-world`                          | `our-world-animals`, `-sea`, `-road`, `-food`, `-play`, `-body`                                     | 6, `breakEvery={3}`                        | `NgStage`, `usePlayPage`                                          |
| `sticker-studio`                     | `sticker-studio-garden`, `-space`, `-farm`, `-park`, `-street`, `-party`                            | `ROUNDS`                                   | `NgStage`, `usePlayPage`                                          |
| `try-it`                             | `try-it-float`, `try-it-roll`                                                                       | `ROUNDS`, `breakEvery={BREAK_AFTER}`       | `usePlayPage`                                                     |
| `tot-kit` (shell for the five below) | —                                                                                                   | per series                                 | `NgShell`, `usePlayPage` in each round                            |
| `big-small`                          | `big-small-animals`, `-food`, `-toys`                                                               | `ROUNDS`                                   | via `tot-kit`; `usePlayPage`                                      |
| `feed-me`                            | `feed-me-farm`, `-jungle`, `-wild`                                                                  | `ROUNDS`                                   | via `tot-kit`; `usePlayPage`                                      |
| `goes-together`                      | `goes-together-weather`, `-homes`, `-things`                                                        | `ROUNDS`                                   | via `tot-kit`; `usePlayPage`                                      |
| `peek-a-boo`                         | `peek-a-boo-garden`, `-home`, `-farm`                                                               | `ROUNDS`                                   | via `tot-kit`; `usePlayPage`                                      |
| `make-it`                            | `make-it-garden`, `-sky`, `-party`                                                                  | `ROUNDS`                                   | via `tot-kit`; `usePlayPage`                                      |

Their stores are made per card by a factory (`createModuleStore(\`our-world-${id}-progress\`, [id], ROUNDS)` and the like).

**Other shared code that imports the kit:**

- `centreIn` from `NgKit`: `shared/hooks/useFillDrag.tsx` (Birthday Party / Rocket Countdown
  drag), `shared/hooks/useHandAt.ts`, `useHandPath.ts`, `useQuietHand.ts`, `useQuietHandPair.ts`,
  `shared/utils/slideBack.ts`.
- `constants/kit.ts` helpers: `shared/art/rhyme/rounds.ts`, `shared/art/tiny-toy-shop/rounds.ts`,
  `shared/kits/plane/constants/rounds.ts`; `Thing` from `SumParts`: `shared/kits/plane/components/SeatParts.tsx`.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                       |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | no card of its own; each game above has its card                                                                                                                                                           |
| `src/constants/gameLessons.ts`                           | no entries of its own; the 19 split kit games (table above) — `NgShell` turns a lesson key into "this module only"                                                                                         |
| `src/constants/shelfTitles.ts`                           | none for the kit                                                                                                                                                                                           |
| `src/features/super-admin/library/GamePlayer.tsx`        | no loader of its own. `GamePlayer` wraps every game in `HowToPlayProvider` + `GameLessonProvider` (`:590-603`); the kit reads both                                                                         |
| `src/playlab/shared/constants/howToPlay.ts`              | every kit game and series card is in `GATED_GAMES` (`:895`), because `NgHome` opens the card itself; the 19 split kit games are also in `LESSON_HOME_GAMES` (`:1037`, "NgShell" group)                     |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | none for the kit; series cards take their picture from their kit's `series.tsx`                                                                                                                            |
| `src/playlab/playlab.css`                                | `:51` `@import "./shared/kits/ng/styles/sum-parts.css";` and `:113` `@import "./shared/kits/ng/styles/ng.css";` (note the order, section 10)                                                               |
| `public/…`                                               | none of its own. It plays shared clips (`number-1`…, `cheer-*`, `instr-tap-play`, `mouse-pick-one`, `instr-watch-carefully`), the shared `Teacher` photo, and Fluent PNGs (`/games/fluent3d/`) via `Thing` |

## 3. File map

- `components/NgShell.tsx` (215, the biggest TSX) — the game around the modules: screen router, history, lessons, break
  cards, guided / round-count contexts, guide provider.
- `components/NgKit.tsx` (199) — `useRoundCelebration` (bursts, win, advance), its private
  `createFx` store and `NgCheers` layer; `sayNumber`, `centreIn`. Constants `BURST_MS` 900, `ROUND_MS` 2800.
- `components/NgStage.tsx` (162) — round frame; memoised parts `StageTeacher`, `StageTrail`,
  `StageGuideBar`, and the exported `StageNav` (the two corner pills, also used by Count & Match's
  own screens); helper `trailStars`.
- `components/NgHome.tsx` (156) — title screen; `PLAY_CLIP = "instr-tap-play"`.
- `components/NgComplete.tsx` (36) — the end (`onRecord` + `GameEnd`).
- `components/NgCheckpoint.tsx` (91) — break card.
- `components/usePlayPage.ts` (87) — lesson-page round helper; module-level `introSerial` / `introOwner`.
- `components/SumParts.tsx` (82) — `Thing`, private `Group`, `SumStrip`.
- `components/GroupFace.tsx` (55) — `GroupFace` and its `LAYOUT` table for 1–5.
- `components/NgGuide.tsx` (49) — `GuideProps`, `GuideProvider`, `NgGuide`, `NoGuide` (an empty guide: Look & Compare,
  Measure It! and Sort & Spot pass it while their characters are still to come).
- `components/NgGuided.ts` (22) — `GuidedContext`, `useGuided`, `RoundCountContext`, `useRoundCount`.
- `components/roundProps.ts` (11) — `RoundProps`.
- `hooks/useMatchDrag.tsx` (252) — the numbered-piece drag.
- `store/createModuleStore.ts` (80) — the store factory.
- `constants/kit.ts` (80) — types, scoring, shuffle, check helpers.
- `styles/ng.css` (1041, the biggest file) — every `ng-` rule (see section 8).
- `styles/sum-parts.css` (170) — the `apa-` rules.
- No `NEW-CLIPS.json`, `HOW-TO-PLAY.json` or `cards/` folder.

## 4. Architecture

### 4.1 Screen flow

```
             onEnter (useGameSession) ─▶ toHome()
                                            │
         ┌──────────────── home (NgHome) ◀──┘◀──────────── Back pill / browser back
         │  card or Play tap → beforeStart? → gate(How to Play) → start(module)
         ▼
   play: round 0 … roundCount-1   (each round mounted with key `${module}-${round}`)
         │   round's onDone → roundDone() → store.advance()
         │   every breakEvery rounds (not after the last) → paused = true → NgCheckpoint
         │        Continue → paused = false · Back → backHome()
         ▼   advance() past the last round sets screen = "complete"
   complete (NgComplete → GameEnd) ── no buttons; the Library's report opens over it
```

- State lives in the game's store (`screen`, `module`, `round`); `NgShell` only adds `paused`.
- `useGameSession` (`NgShell.tsx:129-135`): `screen`, `step: toBucket(screen)` (`"menu"` for
  `home`, `"play"` for `play` and `complete`), `onHistoryPop: handlePop`, `onEnter: toHome`,
  `silentScreen: "home"` (music starts once the child has left the title screen). `onEnter`
  also leaves the end screen, so a Replay opens the game fresh.
- `handlePop` (`:118-127`): a pop to `"play"` restores `play` (or `complete` when
  `round >= roundCount`) only if a module is set and, in a lesson, it is this lesson's module;
  anything else goes `home`.
- The break card is not a history step; `startRun` and `backHome` both clear `paused`.
- Screens cross-fade in one `<AnimatePresence>` without `mode="wait"`, using
  `SCREEN_TRANSITION` (exit has `pointerEvents: "none"`), as GAME_DEV requires.

### 4.2 State

`createModuleStore<Id>(key, ids, rounds = ROUND_COUNT)` (`store/createModuleStore.ts:39-80`)
returns a zustand hook with `persist`:

| Field / action                           | Meaning                                                                                                                                                    |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `screen: "home" \| "play" \| "complete"` | which screen                                                                                                                                               |
| `module: Id \| null`                     | the module being played (kept after a run ends)                                                                                                            |
| `round: number`                          | 0-based round; equals `rounds` at the end                                                                                                                  |
| `misses: number`                         | wrong taps/drops this run (only counted while `screen === "play"`)                                                                                         |
| `best: Partial<Record<Id, number>>`      | best stars per module, the only thing saved                                                                                                                |
| `setScreen(s)`                           | used by `handlePop`                                                                                                                                        |
| `toHome()`                               | `screen: "home"`, `round: 0`, `misses: 0`                                                                                                                  |
| `start(m)`                               | new run of `m`: `round 0`, `misses 0`, `screen: "play"`                                                                                                    |
| `advance()`                              | ignored unless `screen === "play"` (a late timer after Back must not move the home screen); `round + 1`, and `screen: "complete"` when it reaches `rounds` |
| `miss()`                                 | `misses + 1`, only while playing                                                                                                                           |
| `record(m, stars)`                       | `best[m] = max(best[m], stars)` (called by `NgComplete`'s effect)                                                                                          |

- `persist` name = `key` (every game uses `<game-id>-progress`), no `version`,
  `partialize: (s) => ({ best: s.best })`, and `merge` rebuilds `best` with
  `numberMap(asRecord(persisted)?.best, ids, 1, 3)` (`src/playlab/shared/utils/persisted.ts:41`):
  unknown module ids and values outside 1–3 are dropped, everything else comes from the fresh state.
- `NgShell` local state: `paused` (break card up). Contexts it provides: `GuidedContext`
  (`guided`), `RoundCountContext` (`roundCount`), `GuideContext` (via `GuideProvider`, only
  when `guide` is passed).
- `useRoundCelebration` keeps its effects outside React state in `createFx()` (`NgKit.tsx:58-77`,
  `bursts` and `stamp`) and reads it with `useSyncExternalStore` in `NgCheers`, so a burst
  re-renders only the overlay. Its own React state is just `solved`; `solvedRef` makes `finish` one-shot.
- `useMatchDrag` state: `placed` (target → value), `flights` (pieces gliding), `slop`
  (15% of a target's smaller side), refs `targets`, `homes`, `seats`, `takenRef`.

### 4.3 Data model

The kit holds no level data. What it asks of a game:

- `ModuleInfo<Id>` (`constants/kit.ts:10-20`): `id`, `name` (card and lesson title), `tag`
  (screen-reader text on the card), `accent` and `edge` colours (card border and shadow,
  passed as `--ng-accent` / `--ng-edge`), `clip` (said when the card is tapped, and on a
  lesson's title screen).
- `GameVoice` (`:24-27`): `welcome` (said on the title screen before "Pick one!" /
  "Tap Play to start.") and `done` (said at the end after the cheer).
- `rounds: Record<Id, ComponentType<RoundProps>>` — one round component per module; it
  reads its own data by `round`.
- `RoundProps` (`components/roundProps.ts`): `round`, `title`, `onDone`, `onMiss`, `onHome`, `onExitPortal`.
- Scoring: `starsFor(misses)` (`kit.ts:34-38`): 0 → 3, 1–3 → 2, 4+ → 1, whatever the run length.
- `shuffled(items, seed)` (`:45-49`): a deterministic tray order (hash `unit()`), rotated by
  one if it came out in target order. `inRange` (1–5 integer) and `distinct`.
- `roundChecker()` (`:60-80`) gives a game's `checkRounds()` its `need`, `covers` (every
  number 1–5 used), `noRepeats` and `trayOk` helpers. **No game's `checkRounds` has a caller
  anywhere in `src` or `scripts`**, so today every kit game's data check must be run by hand.
- `GroupFace` `LAYOUT` (`GroupFace.tsx:9-33`): dice positions (% of the face) for 1–5; any
  other count draws nothing.

### 4.4 Component tree

```
<Game root>  (e.g. DrumBeatsGame: optional wrapper div such as .apa-game)
└─ NgShell  title voice store modules rounds Mini world [children] [beforeStart] [guide]
            [guided] [single] [roundCount] [breakEvery]
   └─ GameStage (rotate prompt, full screen)
      └─ GuidedContext / RoundCountContext / GuideProvider
         └─ div.ng-root(.ng-root--guided)
            ├─ {children}                       (mounted once, e.g. SVG defs)
            └─ AnimatePresence
               ├─ NgHome        title welcomeClip modules Mini world best onPick beforeStart onExitPortal single
               ├─ NgCheckpoint  info world cheerSeed part parts onContinue onBack       (paused)
               ├─ FirstPlayHand (pass-through) → <Round round title onDone onMiss onHome onExitPortal/>
               │     └─ (inside the round) NgStage stageRef playClass world round solved say title onHome onExitPortal overlay
               │          ├─ {world}
               │          ├─ StageTeacher → NgGuide (Teacher or the game's guide)
               │          ├─ div.ng-main → the board (children)
               │          ├─ {overlay} (NgCheers from useRoundCelebration, drags, hands)
               │          ├─ StageGuideBar (guided) | StageTrail + p.ng-sr
               │          └─ StageNav: NavPillButton "Back" + button.ng-leave "Back to Games"
               └─ NgComplete    module world cheerSeed doneClip misses onRecord
                     └─ GameEnd     world stars cheerId thenId
```

`NgShell` decides `solo = (single || lesson) && modules.length === 1` and passes it as
`single` to `NgHome`.

### 4.5 Shared code used

- `GameStage` (stage + rotate prompt), `useGameSession` (audio init, music, history, entry),
  `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `useGameLesson` (lessons), `useHowToPlay` (`NgHome`'s gate).
- `NavPillButton` (Back pills), `StarRow` (module-card and break-card stars), `GuideBar` (guided top bar),
  `Picture id="star"` (trail and cast), `Teacher` (default guide), `cssVars`.
- From the puzzles kit (`shared/kits/puzzles/components/Cheer.tsx`): `PieceBurst` and
  `RoundCheer` (round celebration), `FinaleRain` and `useFinaleCheer` (break cards; the end gets
  them through `GameEnd`, `shared/components/game/GameEnd.tsx`).
- `useScheduler` (all timers, cleared on unmount), `useStopVoiceOnLeave` (stop the narrator
  only if no newer round has mounted), `useSayOnEnter` (title screen lines), `useIdleHand` +
  `TeachingHand` (`useMatchDrag`'s hint), `useDragDrop` (`useMatchDrag`), `toRootPoint`.
- Audio: `playClip`, `sayAfter`, `playSequence`, `stopVoice`, `clipText` (`voice.ts`), `cheerFor`
  (`cheers.ts`), SFX `playClickSound`, `playCorrectSound`, `playIncorrectSound`,
  `playPickUpSound`, `playSnapSound`, `playThudSound`.
- `fluentSrc` (`Thing`), `numberMap` / `asRecord` (`createModuleStore`'s `merge`), `unit` (`shuffled`).
- `FirstPlayHand` is still imported (`NgShell.tsx:18`) but is now a pass-through (section 11).

## 5. Round lifecycle

What the kit does; each game fills in its own board (see the game docs).

1. **Start.** A card tap in `NgHome` (`:112-123`): click SFX, `stopVoice()` (drops the queued
   welcome), then `beforeStart?.(id, go)`; if it returns true the game calls `go` later
   (Tiny Toy Shop's level picker). `go` = `gate(() => { playClip(m.clip); onPick(m.id) }, m.id)`:
   the How to Play card, then the module's line and `startRun` (`paused = false`, `store.start`).
   The solo Play button (`:84-92`) does the same without the module line (it was said already).
2. **Mount.** `NgShell` renders `rounds[module]` keyed `${module}-${round}` with `RoundProps`.
   A round normally creates `stageRef`, calls `useRoundCelebration({ cheerSeed, stageRef, cast, onDone })`
   and renders `NgStage` with `say={say(prompt)}` and `overlay={overlay}`.
3. **Prompt.** The round says its line itself (most use `useSayOnEnter`, which queues with
   `sayAfter` behind the module line). With `guided`, the line shows in the guide bar;
   otherwise in the teacher's bubble (and `.ng-sr`).
4. **Right move.** `burst(el)` (`NgKit.tsx:142-149`) adds a confetti burst at the element's
   centre, removed after `BURST_MS` (900 ms). `useMatchDrag` drops also snap, say the number
   and call `onPlaced`.
5. **Wrong move.** The game shows it (shake, cross) and calls `onMiss` → `store.miss()`.
   `useMatchDrag` glides the piece home with a thud; `usePlayPage.miss()` counts locally,
   plays the wrong SFX and calls `onMiss`.
6. **Win.** `finish(el)` (`:151-188`), once only: works out the stamp point (top-right of
   `el`), then on the next frame sets `solved` and `fx.cheer(stamp)` (the teacher jumps, the
   star in the trail fills, `RoundCheer` rains the `cast`). At 350 ms: `playCorrectSound()` and
   `sayAfter(cheerFor(cheerSeed))`. `onDone` runs when both the 2800 ms `ROUND_MS` timer and
   the spoken cheer have finished (and the round is still mounted). `say()` now returns the cheer text.
7. **Advance.** `onDone` is `roundDone` (`NgShell.tsx:111-115`): `store.advance()`, and
   `paused = true` if `breakEvery > 0`, the next round is not the last, and
   `next % breakEvery === 0`.
8. **End.** After the last round `advance()` sets `screen = "complete"`. `NgComplete` computes
   `starsFor(misses)`, calls `onRecord` (`store.record`) in an effect, and renders `GameEnd`,
   which says the cheer, plays the celebration SFX, then the game's line (`voice.done`) and tells
   the page the game is over. It has no buttons; the Library's report opens over it.
9. **Leaving.** A round's Back pill → `toHome()`; Back to Games → `router.replace(PORTAL_ROUTE)`. A round
   unmounting stops the voice only if no newer round has mounted (`useStopVoiceOnLeave`), and
   cancels its timers (`useScheduler`) and pending cheer frame.

`useMatchDrag` (`hooks/useMatchDrag.tsx`) in detail: `pickUp(e, value)` (ignored while
`locked`) sets the slop to 15% of the first target's smaller side and starts `useDragDrop`.
`onDrop` ignores drops that did not move (a tap is never a drop). Over the right target it
records the piece in `takenRef` at once, flies it into the target's seat (220 ms,
scaled 0.6–1.6× to fit), snaps, says `number-<value>`, calls `onPlaced`, and calls
`onAllPlaced` when every target is filled. Over a wrong target it thuds, calls `onMiss` and
flies home (240 ms). Flights land on the clock (`schedule`), not on animation callbacks.
The idle hand drags the next unplaced answer from its tray home to its target, measured on
show and on resize, and says "Watch carefully". `layer(render, pieceClass)` draws flights, the
ghost and the hand into the stage overlay; `away(value)` hides a tray piece that is carried,
flying or placed.

`usePlayPage` (`components/usePlayPage.ts`) for lesson-page rounds: `useRoundCelebration`
with `cheerSeed: round + 6`, a once-said opening (`playSequence(intro, 200)` after 400 ms,
skipped if the child already acted), `ready` (opening done: the hand may come), `act()`
(first touch stops the opening), `miss()`.

## 6. Lessons

The kit handles lessons for every game on it; games add no code.

- `NgShell` reads `useGameLesson()` (`:87`). If the key matches a module id, that module is the
  game: `modules = [lessonModule]`, `title = lessonModule.name`, and `solo` is true, so
  `NgHome` shows the lesson's name and one Play button, saying `welcome`, the module's `clip`,
  then `instr-tap-play`.
- Play goes through `gate`; because split kit games are in `LESSON_HOME_GAMES`, `GamePlayer`
  does not show How to Play before mounting, and the card opens from this Play button,
  describing the lesson (`HowToPlayProvider` gets `lessonKey`).
- The end is the same as in the whole game: no buttons. The round's Back pill goes to the
  lesson's own title screen; Back to Games leaves the game.
- `useGameSession` always restarts a lesson on entry (no restore from `?step=`), and
  `handlePop` only restores `play` if the store's `module` is this lesson's module: the store
  is shared by all lessons of a game and may hold another one.
- A key that is not a module id is ignored (the whole game shows). Keep `gameLessons.ts` keys
  equal to `ModuleInfo.id`s.

## 7. Audio

Clips the kit itself plays (all in `src/playlab/shared/audio/manifest.json`):

| Clip                           | Where                                                           | Text / file                                                              |
| ------------------------------ | --------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `voice.welcome` (game's)       | `NgHome` on enter                                               | per game                                                                 |
| `mouse-pick-one`               | `NgHome` (cards)                                                | "Pick one!" `/audio/mouse/pick-one.mp3`, borrowed from Find the Mouse    |
| `instr-tap-play`               | `NgHome` (solo)                                                 | "Tap Play to start." `/audio/instructions/tap-play.mp3`                  |
| `ModuleInfo.clip`              | card tap (`playClip`), solo title screen                        | per module                                                               |
| `cheer-*` via `cheerFor(seed)` | round win (`useRoundCelebration`), `NgComplete`, `NgCheckpoint` | `cheer-great-job`, `-amazing`, `-well-done`, `-wonderful`, `-you-did-it` |
| `voice.done` (game's)          | `NgComplete` after the cheer                                    | per game                                                                 |
| `number-1` …                   | `sayNumber(n)` (`useMatchDrag` drops, many rounds)              | `/audio/numbers/<n>.mp3`                                                 |
| `instr-watch-carefully`        | `useMatchDrag` when its hand shows                              | "Watch carefully!" `/audio/instructions/watch-carefully.mp3`             |

Cheer seeds: rounds pick their own (`cheerSeed` argument; `usePlayPage` uses `round + 6`),
the end uses `modules.indexOf(info) + misses + 2`, the break card `round + misses + 5`.
Screen text always comes from `clipText` (bubble, guide bar, break-card title).
SFX: click (every button), correct (win, 350 ms), snap / pick-up / thud (`useMatchDrag`),
incorrect (`usePlayPage.miss`), celebration (`useFinaleCheer`). Music: `useGameSession`,
silent on `home`. The kit has no unrecorded clips.

## 8. Styling and layout

- `styles/ng.css` (1017 lines), prefix `ng-`. Grepped clear: no other game uses `ng-` for its
  own rules, but many games override kit classes from their own wrapper
  (`.bdc-game .ng-teacher-slot`, `.rkc-game .ng-main`, `.apa-game …`).
- `styles/sum-parts.css` (170 lines), prefix `apa-` (from the removed Apple Basket game):
  `.apa-game` hides `.ng-teacher-slot` and sets `.ng-main { left: 3cqw }` (`:12-22`);
  `.apa-board`, `.apa-sum*`, `.apa-thing`.
- `.ng-root` (`ng.css:17-26`) is `position: absolute; inset: 0`, `container-type: size`,
  `container-name: ng`. Everything inside is sized in `cqh` / `cqw` of the stage; game CSS
  uses `@container ng (max-height: 520px)` and `@container ng (orientation: portrait)`.
  The kit's own breakpoints are viewport `@media` queries: `(orientation: landscape) and
(max-height: 420px)` (`:876`) and `(orientation: portrait)` (`:894-1022`, board on top,
  teacher bottom-left, cards stacked).
- **The guide bar on small screens (Dec 29).** The bar's own sheet (`shared/styles/guide-bar.css`)
  is unchanged; the rules that move it are at the end of `ng.css`, inside `@container ng`, so
  only a bar on an `ng` stage is touched (the six games with their own `GuideBar` are not).
  - Upright (`orientation: portrait`): the bar sits under the corner pills (`top: 68px`),
    nearly full width; a trail of seven stars or more is drawn smaller.
  - A phone (`max-width: 480px`): the words may take three lines, and a long trail gets a row
    of its own with the words under it.
  - A phone held sideways (`orientation: landscape` and `max-height: 480px`): the bar stays
    between the pills, so a long trail folds into two rows of six small stars and the words
    may take three lines.
  - A kit must not keep its own copy of these rules (num-play's was removed).
- **The title.** `NgHome`'s `TitleWords` writes the name word by word and keeps a hyphenated
  word whole (`whitespace-nowrap`), so a long name wraps at a space: "Peek-a-Boo: / Garden",
  never "Peek-a- / Boo: Garden".
- Layout: `.ng-main` (`:214-224`) is the board box, `left: 23cqw` (right of the teacher),
  `top: max(66px, 15cqh)` (under the pills). `.ng-teacher-slot` is `min(46cqh, 22cqw)` square
  at bottom-left. The guided layout (`:1024-1052`) centres `.ng-main`, `.ng-home-col` and
  `.ng-done-center` (`left/right: 3cqw`), shrinks the guide and hides its bubble unless it
  carries `ng-says-keep` (only Birthday Party's guide).
- z-index: `.ng-main` 3, `.ng-teacher-slot` 4, `.ng-cross` 4, `.ng-home-col` / done centre 5,
  `.ng-trail` 10, `.ng-flight` 40.
- The teacher's `dc-teacher*` classes are Key Quest's and global; the kit restates them under
  `.ng-teacher-slot` (`:106-172`), never bare.
- Module cards: `.ng-mode` sizes from `--ng-mode-w: min(32cqw, 56cqh)`; `.ng-mode-pic` is its
  own size container, so a game's mini is sized in the card picture's units.
- Animation: Framer springs with two keyframes for plates, cards and pills; flights are
  `transform` tweens. `.ng-carried--lifted` uses `filter: drop-shadow` on the moving ghost (section 11).
- What else is in `ng.css`: the park world for `shared/worlds/NgWorlds.tsx` (`:52-105`,
  portrait `:925-944`) and Count & Match's own boards (picnic and plates `:268-496`, number
  cards `:497-543`, slots/tray `:574-626`, their minis `:756-799`, portrait `:945-981`).

## 9. How to extend

**A new game on the kit** (copy `src/playlab/games/drum-beats/` for a small one):

1. `constants/rounds.ts`: `type ModuleId = "a" | "b"`, `MODULE_IDS`, `MODULES: ModuleInfo<ModuleId>[]`
   (name, tag, accent, edge, clip), `VOICE: GameVoice`, the round data, and `checkRounds()`
   built with `roundChecker()`. Nothing runs `checkRounds` today: run it by hand.
2. One round component per module taking `RoundProps`: `stageRef`, `useRoundCelebration`
   (memoised `cast`), `NgStage` with a `playClass` of your own prefix, `say={say(prompt)}`,
   `overlay`. Call `onMiss` for every wrong move and `finish(el)` on the last right one.
   Say the prompt with `useSayOnEnter` so it queues behind the module line.
3. `components/<X>Minis.tsx`: `Mini({ id })` for the title-screen cards.
4. Root `<X>Game.tsx`: `const useXStore = createModuleStore("<game-id>-progress", MODULE_IDS)`
   at module scope; `<NgShell title voice store={useXStore()} modules rounds Mini world />`,
   plus `guided` (recommended; required if you hide the teacher with `.apa-game`).
5. CSS file with a unique prefix, sized in `cqh`/`cqw` of the `ng` container; import it in
   `playlab.css`.
6. Wire it like any game: `games.ts`, `GamePlayer.tsx` loader, `GameSceneIcons.tsx`,
   `howToPlay.ts` (an entry, ideally `{ default, modules: { a, b } }`, and the id in
   `GATED_GAMES`), clips in `manifest.json` with MP3s.
7. To split it into lessons: `split("<game-id>", [["a", "…"], ["b", "…"]])` in `gameLessons.ts`
   with keys equal to the module ids, `range(…)` in `shelfTitles.ts`, and the id in `LESSON_HOME_GAMES`.

**A one-module game with a long run** (rhyme games): one module, `single`, the same number
for `createModuleStore(key, ids, N)` and `roundCount={N}`, and `breakEvery={k}` for break cards.

**A new series card on a lesson kit** (no folder): add its two lines to that kit's
`series.tsx` (game + card picture), which builds its store with
`createModuleStore("<kit>-<id>-progress", [id], ROUNDS)`, then `games.ts`, `GamePlayer.tsx`,
`GameSceneIcons.tsx`, `GATED_GAMES`, and the notes in the kit's `cards/` folder.

**Changing the kit:** every change reaches the 30 game folders and 59 series cards listed in section 1 (and every lesson card split from them). Things to keep in sync:

- `ROUND_COUNT` (4) is the default for both `createModuleStore` and `NgShell`; a game that
  changes it must pass the same number to both.
- `starsFor` thresholds are shared by every game.
- `ROUND_MS` (2800) and `BURST_MS` (900) set every game's pace.
- `.ng-teacher-slot`, `.ng-main`, `.ng-home-col`, `.ng-done-center` are overridden by game CSS
  (`.apa-game`, `.tys-game`, `.ntr-game`, `.rkc-game`, `.bdc-game` …): grep before renaming.
- `RoundProps` changes touch every round component of every game above.

## 10. Gotchas

- **Stylesheet order.** `sum-parts.css` loads at `playlab.css:51`, before `ng.css` at `:113`.
  A one-class `apa-` rule loses to a one-class `ng-` rule; use two classes (as `.apa-game .ng-main` does).
- **Hiding the teacher hides the prompt** unless the game is `guided`: the non-guided prompt
  lives in the teacher's bubble, and `.apa-game` (and its copies `.tys-game`, `.ntr-game`,
  `.rkc-game`) hide the whole slot, leaving only `.ng-sr`.
- **The guide must be stable.** `NgGuide` renders whatever component `GuideProvider` holds;
  a component made in render remounts the figure every render (`NgGuide.tsx:21-26`).
- **`cast` must be memoised**; it is a prop of the memoised `NgCheers` layer.
- **`finish` runs once.** Use `isSolved()` (a ref) to block taps right after the winning move;
  `solved` (state) arrives a frame later.
- **The next round waits for the voice.** If a game keeps talking over the cheer, the round
  waits; a `stopVoice()` anywhere resolves the queued cheer and lets the round advance.
- **Late timers are safe** only because `advance()` and `miss()` check `screen === "play"`;
  keep that check if you add actions.
- **Run length is given twice** (store and `NgShell`); a mismatch ends the run at the store's
  count while the trail draws `NgShell`'s.
- **`starsFor` ignores run length**: 4 misses in a 6-round game is 1 star, same as in 4 rounds.
- **The store outlives a lesson.** It is shared by every lesson of a game; never assume
  `module` is the current lesson outside `NgShell`.
- **`useMatchDrag` has no tap path and always says the number**; games that need taps or
  silence have copied it (section 11), each with small differences.
- **Two hooks named `useHandAt`**: `shared/hooks/useHandAt.ts` (stage + from/to getters, with
  resize and "Watch carefully") and `shared/hooks/useHandBetween.ts:25` (another signature). Check the import path.
- **`FirstPlayHand` does nothing now.** The instant first hint comes from `useIdleHand`'s
  session rule (`resetHandSession` in `useGameSession`), for guided and non-guided games alike.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- None.

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `components/NgShell.tsx:18, :189-198` — `<FirstPlayHand on={guided && round === 0}>` wraps
  every round, but `FirstPlayHand` is a pass-through (`src/playlab/shared/hooks/useIdleHand.ts:38-44`),
  so `on` does nothing. Remove the wrapper and the import. Low.
- `styles/sum-parts.css:24-27, :106-123, :128-132, :137-139, :148-150` — `.apa-play` (and its
  `--apa-p`), `.apa-slot`, `@keyframes apa-bob`, `.apa-mini-pic`, and two comment lines with no
  rule under them (`:112-113`, `:123`) are left over from Apple Basket's counting pieces;
  grep finds no TSX/TS that uses them. Delete. Low.
- Stale comments (low): `constants/kit.ts:1-6` and `:29` ("both games", Count & Match and
  Number Hunt); `components/SumParts.tsx:7-12` (names a `CountPiece` that no longer exists and
  the old path `number-groups/styles/sum-parts.css`); `hooks/useMatchDrag.tsx:54-55` ("After 7 s";
  the rule is first hint at once, then 10 s); `components/NgGuided.ts:11` (the first-round hand
  via `FirstPlayHand`); `components/usePlayPage.ts:12` ("NgKit's roundSerial", which is gone);
  `styles/ng.css:1-15` (describes the file as Count & Match's).
- The kit's check helpers (`roundChecker`, `inRange`, `distinct`, `kit.ts:51-80`) only serve
  the games' `checkRounds()` functions, none of which has a caller in the repo, so no kit
  game's data is actually checked; run them from a shared check script or a test.

### Duplication

- **Medium:** `hooks/useMatchDrag.tsx` has been copied and adapted six times:
  `games/number-train/hooks/useTrainDrag.tsx`, `games/sock-case/hooks/useSockDrag.tsx`,
  `games/animal-repair/components/usePartDrag.tsx`, `games/car-garage/hooks/useCarDrag.tsx`,
  `games/burj-towers/components/useFlights.tsx` (the flights part) and
  `src/playlab/shared/hooks/useFillDrag.tsx`. The copies keep the flights, slop, idle hand,
  `register*`, `away` and `layer` code and differ in: taps that place a piece, no number
  voice (`useMatchDrag.tsx:137` always calls `sayNumber`), a value passed to `onMiss`, and
  non-numeric keys. Fix: give `useMatchDrag` a generic key, a `judge`, an optional `onRight`
  voice, tap-to-place via `useDragDrop`'s `tookClick()`, and `onMiss(value)`, then migrate.
- Low: `hooks/useMatchDrag.tsx:168-189` measures the idle hand by hand; the same effect is
  `src/playlab/shared/hooks/useHandAt.ts:19-45` (which imports this kit's `centreIn`).
- Low: `components/NgKit.tsx:34` redeclares `BURST_MS = 900`, which
  `src/playlab/shared/kits/puzzles/components/Cheer.tsx:56` already exports. Import it.
- Low: the "no teacher on the stage" block exists four times: `.apa-game` (`styles/sum-parts.css:12-22`),
  `.tys-game` (tiny-toy-shop.css), `.ntr-game` (number-train.css), `.rkc-game`
  (rocket-countdown.css); `.cmp-game` (compare.css) repeats its upright half (`NoGuide` leaves the
  slot empty, the board still needs `.ng-main`'s bottom back). Add an `NgShell` option (e.g. `teacher={false}`) that sets a root class.
- Low: the run length is passed twice (`createModuleStore(key, ids, n)` and `roundCount={n}`,
  `store/createModuleStore.ts:36-38` says so). Let the store expose its count and have `NgShell` read it.

### Oversized / mixed responsibilities

- **Medium:** `styles/ng.css` (1017 lines) is the kit's stylesheet but about 450 lines of it
  belong to one game or one world: Count & Match's picnic/plates (`:268-496`), number cards and
  slots (`:497-543`, `:574-626`), their minis (`:756-799`) and portrait rules (`:945-981`),
  and the park world of `shared/worlds/NgWorlds.tsx` (`:52-105`, `:925-944`). Move the
  Count & Match rules to `number-groups.css` (keep `GroupFace`/`.ng-tray`, which Number Hunt
  also uses) and the park paint next to `NgWorlds`.
- Low: `components/NgKit.tsx` mixes the celebration hook with the general helpers `centreIn`
  and `sayNumber`; six shared hooks/utils (`useFillDrag`, `useHandAt`, `useHandPath`,
  `useQuietHand`, `useQuietHandPair`, `slideBack`) import a kit just for `centreIn`. Move it to
  `src/playlab/shared/utils/pointer.ts` next to `toRootPoint`.
- No function is over ~80 lines; `NgShell` (215 lines) is the largest component.

### Security

None found. No HTML injection, `eval`, URL input, network or `postMessage`. The only persisted
data is `best`, and `createModuleStore`'s `merge` validates it (`numberMap`, ids and 1–3).

### Other issues noticed

- Low, bug (performance rule): `styles/ng.css:264-266` — `.ng-carried--lifted` puts
  `filter: drop-shadow(...)` on the drag ghost that moves with the finger (`useMatchDrag.tsx:232`,
  also used by `useTrainDrag` and `useSockDrag`); GAME_DEV says no `filter` on moving things.
  Use a pre-drawn shadow (as animal-repair's `.arp-piece--lifted` does).
- Low, bug: `hooks/useMatchDrag.tsx:142-145` plays `playThudSound()` on a wrong drop, and the
  games' `onMiss` handlers also play `playIncorrectSound()` (e.g. `games/silly-robot/components/FixRound.tsx:63`),
  so a wrong drop makes two sounds. Let one side own the sound.
- Low: `components/NgStage.tsx:147-157` draws the round's Back to Games as a raw
  `<button className="ng-leave pl-exit-pill">`, while `NgHome.tsx:143-153` uses `NavPillButton`
  for the same control. Use one component for both.
