# Count & Match (`number-groups`) — developer notes

> Folder: `src/playlab/games/number-groups/` · Root: `NumberGroupsGame.tsx` (`export function NumberGroupsGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

The game id is still `number-groups` (the folder, the loader key, the store key); the child sees
the name **Count & Match**. It is one of the two games the NgShell kit was first built for (the
other is `number-hunt`). Almost everything except the round data and the two round components
lives in the kit — read the kit doc first:
[`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

Numbers 1 to 5 and the quantity each one names, with real things to count.

- **Title screen** — the playroom (`PlayroomWorld roomy`), the teacher bottom-left saying
  "Welcome to Count and Match!" then "Pick one!", and two big module cards, each a miniature of
  its module with the best stars so far (0–3).
- **Count the Plates** (`plates`, tap) — a picnic table in the park with three plates of fruit,
  each plate a different count (1–5). The teacher asks "Find the plate with three!". Tapping the
  right plate throws confetti, the plate shows its number in a green badge and the number is
  said; the round is won. A wrong plate shakes, is crossed out, cannot be tapped again, and the
  teacher says "Let's count them again." (a miss).
- **Number Cards** (`cards`, drag) — three tall white cards in the playroom, each with a group
  of one kind of thing (flowers, stars, ducks, fish) above a line and an empty slot below. Three
  numerals wait in a tray underneath, shuffled. Drag each numeral into the card with that many:
  it snaps in, the number is said, confetti flies out of the card. A numeral dropped on a wrong
  card glides back with a thud and "Let's count them again." (a miss). Dropped on open ground it
  glides back silently. The round is won when all three are placed.
- Each module is **4 rounds** (`ROUND_COUNT` in the kit). No difficulty levels, no breaks.
- **Star card** — 3 stars for 0 misses, 2 for 1–3 misses, 1 for 4 or more (`starsFor` in the
  kit), a cheer, then "You're a number star!". Buttons: Play again, Pick another, Back to Games.
  The best stars per module are saved.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                    |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "number-groups"` (lines 313–321), title "Count & Match", `category: "numbers"`, glyph 🍉. No `hidden` flag, but `GAMES` hides it because it is split into lessons (games.ts ~1209) |
| `src/constants/gameLessons.ts`                           | `split("number-groups", …)` (lines 151–154): `number-groups-plates` → key `plates` ("Count the Plates"), `number-groups-cards` → key `cards` ("Number Cards")                           |
| `src/constants/shelfTitles.ts`                           | shelf "Number Match-Up" (numbers), line 102: `range("number-groups", ["plates", "cards"])`                                                                                              |
| `src/features/super-admin/library/GamePlayer.tsx`        | lines 456–458: `"number-groups"` → `@games/number-groups/NumberGroupsGame` → `NumberGroupsGame`                                                                                         |
| `src/playlab/shared/constants/howToPlay.ts`              | lines 442–457: per-module steps (`default`, `plates`, `cards`). In `GATED_GAMES` (line 940) and `LESSON_HOME_GAMES` (line 1047)                                                         |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"number-groups": NumberGroupsIcon` (line 294); both lesson ids get the same icon through the `GAME_LESSONS` expansion at the bottom of the file                                        |
| `src/playlab/playlab.css`                                | none of its own. Its rules are in the kit's `ng.css` (`@import "./shared/kits/ng/styles/ng.css";`, line 98)                                                                             |
| `public/games/…`, `public/audio/…`                       | no `public/games/number-groups/`. Card icon uses `public/games/blend-read/icons/apple.svg`. Voice: `public/audio/count/*.mp3` plus shared clips (section 7)                             |

## 3. File map

| File                              | Lines | What it is for                                                                                                                                                                     |
| --------------------------------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NumberGroupsGame.tsx`            | 44    | Root. Maps module ids to round components (`ROUNDS`) and renders `NgShell` with the title, voice, store, modules, `ModuleMini`, `PlayroomWorld roomy`, and `CandyDefs` as children |
| `store/numberGroupsStore.ts`      | 8     | `useNumberGroupsStore = createModuleStore("number-groups-progress", MODULE_IDS)`                                                                                                   |
| `constants/rounds.ts`             | 168   | Module list, voice ids, all round data, `plateAnswer`, `cardTray`, `checkRounds()`                                                                                                 |
| `components/PlatesRound.tsx`      | 200   | Count the Plates round (tap); `PlateButton` (memo), `FruitArt`, `FRUIT_NAMES`                                                                                                      |
| `components/CardsRound.tsx`       | 201   | Number Cards round (drag via `useMatchDrag`); `NumberCard`, `TrayChip` (both memo)                                                                                                 |
| `components/NgMinis.tsx`          | 45    | `ModuleMini` — each module in miniature for its home card and the star card                                                                                                        |
| `components/NumberGroupsIcon.tsx` | 91    | Library card picture (inline SVG, no `playlab.css`)                                                                                                                                |

There is no `styles/` folder, no `NEW-CLIPS.json` and no `HOW-TO-PLAY.json` in this folder.

## 4. Architecture

### 4.1 Screen flow

The screen machine is the kit's (`NgShell`), driven by the store's `screen`:

```
home ──module card (How to Play gate)──▶ play: round 0 → 1 → 2 → 3 ──▶ complete
  ▲                                         │ Back pill                    │ Play again → play (round 0)
  └─────────────────────────────────────────┴──────────── Pick another ────┘
```

- `start(m)` (from `NgHome` via `onPick`) sets `module`, `round: 0`, `misses: 0`, `screen: "play"`.
- `advance()` (from a round's `onDone`) moves on; after round 4 it sets `screen: "complete"`.
- `toHome()` (Back pill, Pick another) sets `screen: "home"`, `round: 0`, `misses: 0`.
- `useGameSession` buckets: `home` → `"menu"`, `play`/`complete` → `"play"`; `onHistoryPop` is
  NgShell's `handlePop` (back to play/complete if a module is set, else home); `onEnter` →
  `toHome()`; `silentScreen: "home"` (music starts on the first round).
- The game passes none of `single`, `guided`, `breakEvery`, `beforeStart` or `guide`, so it uses
  the kit defaults: two module cards, no break cards (`NgCheckpoint` never shows), the teacher as
  guide. `single` comes on only inside a lesson (section 6).

### 4.2 State

Store: `store/numberGroupsStore.ts`, made by `createModuleStore` in
`src/playlab/shared/kits/ng/store/createModuleStore.ts`.

| Field / action     | Meaning                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------- |
| `screen`           | `"home" \| "play" \| "complete"`                                                        |
| `module`           | `"plates" \| "cards" \| null`                                                           |
| `round`            | 0–4 (4 means finished)                                                                  |
| `misses`           | wrong taps / wrong drops this run (the stars)                                           |
| `best`             | best stars per module, `Partial<Record<ModuleId, number>>`                              |
| `setScreen(s)`     | used by NgShell's history handler                                                       |
| `toHome()`         | back to the title screen, clears round and misses                                       |
| `start(m)`         | starts a module at round 0                                                              |
| `advance()`        | next round; ignored unless `screen === "play"` (a late timer after Back cannot push on) |
| `miss()`           | +1 miss, only while playing                                                             |
| `restart()`        | same module again from round 0                                                          |
| `record(m, stars)` | keeps the max of saved and new stars                                                    |

`persist` key `number-groups-progress` (kept from before the rename so old stars carry over), no
`version` set, `partialize` keeps only `best`, and `merge` runs
`numberMap(asRecord(persisted)?.best, MODULE_IDS, 1, 3)` — any module id this game no longer has
(old saves still name Find the Number, Group Boxes, Peekaboo Count) and any star count outside
1–3 is dropped.

Local state that matters:

- `PlatesRound`: `wrong` (indices of crossed-out plates); `plateRefs` for confetti positions.
- `CardsRound`: all drag state is inside `useMatchDrag` — `placed` (target index → numeral),
  `flights` (pieces gliding), `takenRef` (pieces judged right before they land), `slop`.
- Both: `useRoundCelebration` keeps `solved` / `solvedRef` and a tiny external store for bursts.

### 4.3 Data model

All in `constants/rounds.ts`.

- `ModuleId = "plates" | "cards"`, `MODULE_IDS`, `MODULES: ModuleInfo<ModuleId>[]` (name, tag,
  card `accent`/`edge` colours, home-card clip: `count-mode-plates`, `count-mode-cards`).
- `VOICE = { welcome: "count-welcome", done: "count-done" }`.
- `PLATE_ROUNDS: PlateRound[]` — 4 rounds of `{ plates: {fruit, count}[3], target }`. `Fruit` is
  one of `apple | orange | lemon | banana | pineapple` (keys of `VOCAB_ART`). The answer is
  derived: `plateAnswer(r)` = index of the plate whose `count === target`.

  | Round | Plates (left → right)           | Target |
  | ----- | ------------------------------- | ------ |
  | 0     | lemon 4, apple 3, pineapple 1   | 3      |
  | 1     | orange 2, apple 1, banana 5     | 5      |
  | 2     | lemon 2, apple 4, orange 5      | 2      |
  | 3     | banana 3, orange 4, pineapple 2 | 4      |

- `CARD_ROUNDS: CardRound[]` — 4 rounds of `{ thing, counts[3] }` (`Thing` from
  `src/playlab/shared/art/numbers/matchRounds.ts`): flower `[2,4,1]`, star `[3,5,2]`,
  duck `[5,1,3]`, fish `[4,2,5]`. Each card's answer is its own count. The tray order is derived:
  `cardTray(r) = shuffled(CARD_ROUNDS[r].counts, 11 + r)` — the kit's deterministic shuffle that
  never leaves the tray in the cards' order.
- `checkRounds()` (rounds.ts:127) returns a list of problems: 4 rounds per module, distinct module
  ids; plates — three plates, counts 1–5 and all different, the target on exactly one plate, every
  number 1–5 shown somewhere, no repeated round, no target asked twice; cards — three cards,
  counts 1–5 and different, the tray is the same numbers in a different order, every number 1–5
  shown, no repeated round. It uses the kit's `roundChecker()` helpers (`need`, `covers`,
  `noRepeats`, `trayOk`).
- **`checkRounds()` has no caller anywhere in the repo** (its comment "Run by the harness" is
  out of date). Today it must be run by hand (for example from a scratch script or a test) after
  every data change. It also does not check that the ask clip for a target exists (see section 10).

### 4.4 Component tree

```
NumberGroupsGame
└─ NgShell  title="Count & Match" voice=VOICE store modules=MODULES rounds=ROUNDS
   │        Mini=ModuleMini world=<PlayroomWorld roomy/>  children=<CandyDefs/>
   ├─ NgHome            (module cards: ModuleMini + name + StarRow)
   ├─ PlatesRound       {round,title,onDone,onMiss,onHome,onExitPortal}
   │  └─ NgStage playClass="ng-play--plates" world=<ParkWorld/> overlay=celebration
   │     └─ .ng-picnic
   │        ├─ .ng-table (top, cloth, two legs — CSS only)
   │        └─ .ng-plates → PlateButton ×3 {index,fruit,count,wrong,found,live,onTap,register}
   │                         ├─ PlateArt (dish), .ng-pile → FruitArt ×count (motion drop-in)
   │                         ├─ .ng-plate-count badge (when found)
   │                         └─ CrossMark (when wrong)
   ├─ CardsRound        {same RoundProps}
   │  └─ NgStage playClass="ng-play--cards" world=<PlayroomWorld/>
   │     │  overlay = celebration + drag.layer(Chip, "ng-piece--chip")
   │     └─ .ng-cards-board
   │        ├─ .ng-cards-row → NumberCard ×3 {index,thing,count,filled,lit,open,register}
   │        │                   GroupFace(count, ThingArt) / rule / slot (Socket or Chip big)
   │        └─ .ng-tray → TrayChip ×3 {value,away,locked,onPick,register} → Chip
   └─ NgComplete        (mini = <ModuleMini id/>, doneClip "count-done")
```

`ModuleMini` (`NgMinis.tsx`): `plates` = a dish with three apples (`VOCAB_ART.apple`); `cards` =
a mini number card with `GroupFace` of 3 flowers and a big `Chip` 3.

### 4.5 Shared code used

- **NgShell kit** (`src/playlab/shared/kits/ng`): `NgShell` (screens, history, lesson handling),
  `NgStage` (world, teacher bubble, star trail, Back / Back to Games pills), `useRoundCelebration`
  and `sayNumber` (`NgKit.tsx`), `useMatchDrag` (the numeral drag and its teaching hand),
  `GroupFace` (dice-pattern groups), `createModuleStore`, `RoundProps`, `ROUND_COUNT`,
  `shuffled`, `roundChecker`, `inRange`, `distinct`. CSS in `ng.css`.
- Worlds: `PlayroomWorld`, `ParkWorld` from `src/playlab/shared/worlds/NgWorlds.tsx`.
- Art: `PlateArt` (`shared/art/SesameArt`), `VOCAB_ART` + `CandyDefs` (`shared/art/candy` — the
  fruit drawings need the gradients `CandyDefs` mounts once), `Chip`, `Socket`, `ThingArt`
  (`shared/art/numbers/MatchArt`, Number Pals' art), `thingName` (`matchRounds.ts`), `CrossMark`.
- Hooks / utils: `useSayOnEnter` (the round's ask), `shake` (`shared/utils/shake`, WAAPI shake,
  no React render), `useDragDrop` / `useIdleHand` / `TeachingHand` (inside `useMatchDrag`).
- Audio: `clipText`, `playClip` (`shared/audio/voice`), `playIncorrectSound` (`shared/audio/sfx`).
- How to Play gate: `useHowToPlay().gate` (inside `NgHome`); lesson key: `useGameLesson()`
  (inside `NgShell`).

## 5. Round lifecycle

1. **Pick** — on the title screen a module card tap does `playClickSound`, `stopVoice`, then
   `gate(...)` shows the How to Play card with that module's steps; on Play it says the module
   clip (`count-mode-*`) and calls `start(m)`.
2. **Mount** — NgShell mounts the round keyed `${module}-${round}` (a fresh component each round)
   with the cross-fading `SCREEN_TRANSITION`. `useSayOnEnter([ask])` queues the ask 450 ms after
   mount (`count-plate-<target>` for plates, `count-match-numbers` for cards). The teacher's bubble
   shows `say(clipText(ask))`.
3. **Count the Plates — `tap(i)`** (PlatesRound.tsx:67): ignored once `isSolved()`.
   - Right plate: `burst(el)` (confetti from the plate), `sayNumber(target)` (`number-N`),
     `finish(el)`.
   - Wrong plate: `playIncorrectSound()`, `playClip("mouse-count-again")`, the index joins
     `wrong` (the `PlateButton` shakes via `shake()`, shows `CrossMark`, is disabled), `onMiss()`.
   - There is no teaching hand in this module.
4. **Number Cards — `useMatchDrag`**: `pickUp` on pointer-down (`playPickUpSound`); the drop is
   judged in `onDrop` only if the piece moved (a tap is never a drop). Targets get 15% slop.
   - Right card: `playSnapSound`, `sayNumber(value)`, the piece flies into the slot (220 ms),
     `onPlaced` → `burst(card slot)`; when all three are in, `onAllPlaced` → `finish(board)`.
   - Wrong card: `playThudSound`, `onMiss` → `missed()` (store miss + "Let's count them again."),
     the piece glides home (240 ms). Open ground: glides home, nothing else.
   - Idle hand: `useIdleHand(waiting, placedCount)` — the first hint of the session at once,
     every later one after 10 s without a touch; it says `instr-watch-carefully` and a
     `TeachingHand` drags the next unplaced numeral to its card.
5. **Win — `finish(el)`** (kit): marks solved, next frame sets `solved` (teacher jumps, the
   round's star fills, `RoundCheer` rains the cast — two of the answer fruit, or three of the
   card's thing — and stamps a star on `el`); at 350 ms `playCorrectSound` and the spoken cheer
   (`cheerFor(seed)`; seed is `round` for plates, `ROUND_COUNT + round` for cards so the two
   modules use different cheers). `onDone` fires when both the 2800 ms celebration and the
   cheer have finished.
6. **Next** — `onDone` → NgShell `roundDone` → `advance()`; the next round mounts.
7. **End** — after round 4, `NgComplete`: `starsFor(misses)`, `record(module, stars)` (saved
   through `persist`), the finale cheer and `count-done`.
8. **Leaving** — Back pill → `toHome()`; Back to Games → `router.replace(PORTAL_ROUTE)`;
   `useStopVoiceOnLeave` (in the celebration hook) cuts the narrator when a round leaves.

## 6. Lessons (split games only)

Lesson ids `number-groups-plates` and `number-groups-cards`. `GamePlayer` looks up the lesson,
loads `NumberGroupsGame` and wraps it in `GameLessonProvider lesson={key}`. Because the game is in
`LESSON_HOME_GAMES`, the How to Play card is not shown before mount.

Inside `NgShell`, `useGameLesson()` gives the key; `lessonModule` is the matching entry of
`MODULES`, so for a lesson:

- `modules` is just that module, the title is the module's name ("Count the Plates" /
  "Number Cards"), and the solo layout is used: `NgHome` shows the name and one big Play button
  and says the welcome, the module clip and "Tap Play to start." (`instr-tap-play`).
- Play → `stopVoice` → `gate` (How to Play with the module's steps, via the provider's
  `lessonKey`) → `start(module)`.
- The star card has no "Pick another". Back returns to the lesson's own title screen.
- History back (`handlePop`) only resumes the round if the store's `module` is this lesson's
  module (the module-level store may still hold the other lesson).
- Both lessons and the whole game share one store and one `best` map.

Nothing in this folder reads the lesson key; all of the above is the kit.

## 7. Audio

Game clips (all in `src/playlab/shared/audio/manifest.json`, files in `public/audio/count/`):

| Clip id                           | Text                               | Used by                              |
| --------------------------------- | ---------------------------------- | ------------------------------------ |
| `count-welcome`                   | "Welcome to Count and Match!"      | title screen (`VOICE.welcome`)       |
| `count-mode-plates`               | "Count the Plates! Tap the plate." | home card / lesson home              |
| `count-mode-cards`                | "Number Cards! Drag the number."   | home card / lesson home              |
| `count-plate-2` … `count-plate-5` | "Find the plate with two!" …       | plates ask (`count-plate-${target}`) |
| `count-match-numbers`             | "Match the numbers!"               | cards ask (`ASK`)                    |
| `count-done`                      | "You're a number star!"            | star card (`VOICE.done`)             |

There is **no `count-plate-1`** (no entry, no file) — no current round targets 1.

Shared clips: `number-1` … `number-5` (`/audio/numbers/`, via `sayNumber`),
`mouse-count-again` (`/audio/mouse/count-again.mp3`, every miss), `mouse-pick-one` (title
screen), `instr-tap-play` (lesson home), `instr-watch-carefully` (drag hand), and the round /
finale cheers from `cheerFor()` (`shared/audio/cheers`). Screen text always comes from
`clipText()`.

SFX (`shared/audio/sfx`): `playIncorrectSound` (wrong plate), `playCorrectSound` (round won),
`playPickUpSound` / `playSnapSound` / `playThudSound` (drag), `playClickSound` (pills, cards).
Music: the shared background music, started by `useGameSession` once the screen leaves `home`.
No `NEW-CLIPS.json`: every clip the game uses is recorded.

## 8. Styling and layout

- No stylesheet in this folder. Count & Match's rules are the `ng-` prefix in
  `src/playlab/shared/kits/ng/styles/ng.css` (imported at `src/playlab/playlab.css:98`): the
  park paint restated (lines ~52–105), the picnic (lines 268–496), Number Cards, `GroupFace`, the
  tray and chips (497–626), the module minis `.ng-mini--plates` / `.ng-mini-ncard*` (~756–799),
  and the portrait overrides inside `@media (orientation: portrait)` (from line 894; picnic and
  cards at ~945–980). The `ng.css` header still calls itself "Count & Match"; it is now the
  kit's file.
- Sizing is in container units of `.ng-root` (`container-type: size`): `--ng-plate:
min(24cqw, 52cqh)` (portrait `min(44cqw, 20cqh)`), `--ng-cw: min(34cqh, 21cqw)` (portrait
  `min(29cqw, 26cqh)`), `--ng-chip: max(48px, min(15cqh, 9cqw))` (portrait
  `max(52px, min(9cqh, 18cqw))`) — chips never go under 48 px.
- Fruit piles are positioned by attributes, not by JS: `.ng-pile[data-n]` and
  `.ng-fruit[data-at="k-of-n"]`.
- Upright: the plates wrap (two at the back, one at the front) on a deeper table; the cards keep
  one row with a bigger gap.
- Z-index (ng.css): `.ng-teacher-slot` 4, `.ng-main` 3, `.ng-cross` 4, `.ng-plate-count` 3,
  `.ng-trail` 10, flying pieces `.ng-flight` 40.
- Borrowed classes: `Chip` and `Socket` render `nm-chip-*` / `nm-socket-hole`, which are styled
  in `src/playlab/games/number-match/styles/number-match.css`; `ng.css` only restates the hole
  under `.ng-ncard-slot`.
- Animation: fruit drop-in and the count badge are Framer (`y`/`opacity`, `scale` spring with two
  keyframes); the wrong shake is WAAPI (`shake()`), so a wrong tap re-renders one memoised plate.
- `NumberGroupsIcon` is inline SVG with fixed gradient ids `ng-ic-sky` / `ng-ic-grass`.

## 9. How to extend

- **Change or add a plates round** — edit `PLATE_ROUNDS` in `constants/rounds.ts`. Keep three
  plates with different counts 1–5 and the target on exactly one. If the target is a number with
  no `count-plate-N` clip (today: 1), add the clip to `manifest.json` and record
  `public/audio/count/plate-N.mp3` first. Then run `checkRounds()` by hand — nothing runs it for
  you.
- **Change or add a cards round** — edit `CARD_ROUNDS` (`thing` must be a `Thing` that
  `ThingArt` draws; three different counts 1–5). The tray order comes from `cardTray`; do not
  store it. Run `checkRounds()` by hand.
- **More rounds per module** — `ROUND_COUNT` is the kit's (4) and is checked by `checkRounds()`.
  To play more, pass a count to `createModuleStore(key, ids, rounds)` and the same number to
  NgShell's `roundCount` (see the kit doc); update the checks.
- **Add a module** — add the id to `ModuleId` / `MODULE_IDS`, a `ModuleInfo` to `MODULES` (with a
  new `count-mode-*` clip), the round component to `ROUNDS` in `NumberGroupsGame.tsx`, a branch
  in `ModuleMini`, its CSS in `ng.css` (or a new game stylesheet with its own prefix), a
  `modules` entry in `howToPlay.ts`, and — if it should be a lesson — a line in the
  `split("number-groups", …)` call and the shelf `range(...)` in `shelfTitles.ts`.
- **Add a voice line** — add it to `manifest.json`, record the MP3 under `public/audio/count/`,
  read the text with `clipText(id)`.
- **Change timings** — the round timings (confetti 900 ms, round 2800 ms, cheer at 350 ms) and
  the drag timings (snap 220 ms, back 240 ms) are kit constants in `NgKit.tsx` /
  `useMatchDrag.tsx`; changing them changes every NgShell game.
- Keep in sync: round data ↔ `checkRounds()` ↔ ask clips in the manifest ↔ `howToPlay.ts` module
  steps ↔ `ModuleMini` ↔ `NumberGroupsIcon` ↔ lesson split and shelf.

## 10. Gotchas

- **The ask clip is built from the data** (`count-plate-${r.target}`, PlatesRound.tsx:64). A
  target with no clip plays nothing and `clipText` returns `""`, so the teacher's bubble is
  empty. `checkRounds()` does not catch this.
- **`CandyDefs` must stay mounted** (NgShell children). The fruit drawings and the plates
  miniature reference its gradients; without it the fruit loses its fill.
- **Styles live outside this folder**: the module CSS is in the kit's `ng.css`, and the
  numeral chip and socket rely on `number-match.css` being imported in `playlab.css`.
- The round world differs from the title world: plates rounds play in `ParkWorld`, cards rounds
  and the title / star screens in the playroom.
- Old saves still carry ids of modules that moved to Number Hunt (`find`, `boxes`) or were
  removed (Peekaboo Count); the store's `merge` drops them. Keep the `persist` key.
- The root's doc comment (NumberGroupsGame.tsx:25–26) says Number Hunt imports the shell "from
  this folder"; that is out of date — it is all in `src/playlab/shared/kits/ng`.
- `useMatchDrag`'s header says the hand comes after "7 s"; the real timing is `useIdleHand`'s
  (first hint at once, then 10 s).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/number-groups/constants/rounds.ts:127` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:57 PlateRound`, `rounds.ts:105 CardRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 13 lines, 2 copies: `src/playlab/games/number-groups/components/CardsRound.tsx:44-62` · `src/playlab/games/number-hunt/components/BoxesRound.tsx:50-68`

<!-- /AUTO:DEAD-CODE -->

- `checkRounds` (`src/playlab/games/number-groups/constants/rounds.ts:127`) has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test. Its
  comment "Run by the harness" (rounds.ts:126) describes a harness that does not call it.
- Stale comment: `src/playlab/games/number-groups/NumberGroupsGame.tsx:25-26` says Number Hunt
  imports the shell, chrome, celebrations and drag "from this folder"; they are in
  `src/playlab/shared/kits/ng`. Update the comment.

### Duplication

- `src/playlab/games/number-groups/components/CardsRound.tsx:53-68` and
  `src/playlab/games/number-hunt/components/BoxesRound.tsx:59-74` wire `useMatchDrag` the same way
  (`missed` = `onMiss` + `mouse-count-again`, `onPlaced` → `burst`, `onAllPlaced` →
  `finish(board)`), and `TrayChip` (CardsRound.tsx:176-201) is the same button as Number Hunt's
  `TrayCard` (BoxesRound.tsx:172-201) apart from the piece drawn. A small `useMatchRound` helper
  and a `TrayPiece` component in `src/playlab/shared/kits/ng` would remove both copies.
- `PlateButton` (`PlatesRound.tsx:129-200`) repeats the "wrong → `useEffect` shake + CrossMark +
  disabled" tile pattern that Number Hunt's `FindThing` and several other games
  (`birthday-party`, `find-the-mouse`, `pond-numbers`, `tiny-toy-shop`) also copy. A shared
  `useShakeOnWrong(ref, wrong)` hook in `src/playlab/shared/hooks` would cover them all.

### Oversized / mixed responsibilities

None found. Files are small (largest 201 lines); round data and rules sit in `constants/rounds.ts`,
the components only render and route input.

### Security

None found. Client-only; no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, fetches, URL params
or `window.open`. The only persisted data (`best`) is validated in the store's `merge`.

### Other issues noticed

- `src/playlab/games/number-groups/components/PlatesRound.tsx:64` — the ask clip id is built
  from `r.target`, but only `count-plate-2..5` exist; `checkRounds()` (rounds.ts:127) does not
  reject target 1 or check that the clip exists, so a new round with target 1 would be silent
  with an empty bubble. Add a `need(...)` to the check that `clipText` of the ask id is not empty
  (low).
- Hidden CSS dependency: `CardsRound` draws `Chip` / `Socket` whose base rules (`nm-chip-*`,
  `nm-socket-hole`) live in `src/playlab/games/number-match/styles/number-match.css`. Removing or
  renaming Number Match's CSS would silently unstyle this game. Move those rules next to
  `src/playlab/shared/art/numbers/MatchArt.tsx` (a shared stylesheet) (medium).
- Count the Plates has no teaching hand (`PlatesRound.tsx` never uses `useIdleHand`), while the
  drag module does. A child who does not understand the ask only hears the prompt again after a
  wrong tap. Add an idle hand pointing at the answer plate if the owner wants parity (low).
