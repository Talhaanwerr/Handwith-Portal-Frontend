# Birthday Party — developer notes

> Folder: `src/playlab/games/birthday-party/` · Root: `BirthdayPartyGame.tsx` (`export function BirthdayPartyGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the ng kit — read `../../../shared/kits/ng/game-dev/README.md` first for the shell, stage, store and celebration.

## 1. What the child does

A birthday party in Candy Land (Letter Treats' candy world). Maths: one-to-one correspondence and
numeral to quantity, 1 to 5. The guide in the corner is not the teacher but a birthday friend
(Bo on the title screen, in One for Each and on the star card; in Candles on the Cake, whoever's
birthday it is). Their age is on a big badge on the board, not on the friend.

Two modules, four rounds each (`ROUND_COUNT` = 4 from the kit):

- **One for Each** (`each`, `EACH_ROUNDS` in `constants/rounds.ts:69`). Friends sit behind a party
  table, an empty plate in front of each. The tray holds more cupcakes than there are friends.
  The child drags one cupcake onto every plate; each landing says the new count ("one", "two"…)
  and the friend hops. A cupcake dropped on a plate that already has one glides home and the
  friend says "This friend has one!" (a miss). When every plate is full: "Everyone has one!",
  "How many cupcakes?", the tray fades and three big number buttons appear. A wrong number is
  crossed out (stays crossed, cannot be tapped again), counts as a miss, and the cupcakes are
  counted again aloud with each plate glowing in turn. The right number wins the round.
  Rounds: 2, 3, 4, 5 friends; 3, 5, 5, 6 cupcakes on the tray; choices `[2,3,1]`, `[4,2,3]`,
  `[4,5,3]`, `[3,5,4]`.
- **Candles on the Cake** (`candles`, `CANDLE_ROUNDS` at `constants/rounds.ts:92`). The birthday
  friend says "I am … three!" (bubble shows "I am 3!"). The child drags candles from the tray onto
  the cake (one drop zone; candles fill spots from the middle outwards, `spotOrder`), each counted
  aloud and shown big on the cake (`bdc-tally`). Tapping a candle on the cake takes it off. A
  "Done!" button stands asleep until the first candle is on. The age badge (`bdc-age`) is the
  number to match: upright it is big on top of the board and Done is at the bottom, beside the
  friend (no bubble there: the words are in the bar on top); lying down the badge stands right
  of the cake with Done under it. Done with the right number: the
  candles light one by one, "Blow them out!", and each tapped flame goes out while the number
  still burning is said (4, 3, 2, 1). The last one wins the round. Done with the wrong number: a
  miss, nothing is crossed out (it is a set being built), the candles on the cake are counted
  aloud, the badge bounces and the friend says their age again; the child fixes it.
  Rounds: Bo age 2 (4 candles), Ruby 3 (5), Bird 4 (5), Penguin 5 (6).

End of a run: the kit's star card (`NgComplete`) with 3/2/1 stars from the misses
(`starsFor`: 0 misses = 3, 1–3 = 2, more = 1) and "What a happy party!".

## 2. How it is wired into the portal

| Where                                                            | What                                                                                                                                                                                               |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts:1135`                                    | id `birthday-party`, title "Birthday Party", `category: "numbers"`. The whole-game card is hidden automatically because the game is split (`games.ts:1208-1210`); its lessons are the shelf cards. |
| `src/constants/gameLessons.ts:163`                               | `birthday-party-each` → module `each` ("One for Each"); `birthday-party-candles` → module `candles` ("Candles on the Cake")                                                                        |
| `src/constants/shelfTitles.ts:119`                               | both lessons in "Party Time Maths" (numbers), with Rocket Countdown and Math Maze                                                                                                                  |
| `src/features/super-admin/library/GamePlayer.tsx:521`            | `"birthday-party"` → `BirthdayPartyGame`                                                                                                                                                           |
| `src/playlab/shared/constants/howToPlay.ts:28`                   | per-module steps (`default`, `modules.each`, `modules.candles`); in `GATED_GAMES` (line 897) and `LESSON_HOME_GAMES` (line 1040)                                                                   |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:134,307` | `BirthdayPartyIcon` (from `components/BirthdayPartyIcon.tsx`); lesson ids get the same icon through `GameSceneIcons.tsx:322`                                                                       |
| `src/playlab/playlab.css:106`                                    | `@import "./games/birthday-party/styles/birthday-party.css";`                                                                                                                                      |
| `public/games/birthday-party/`                                   | none (folder does not exist). The icon uses `/games/blend-read/icons/cupcake.svg`.                                                                                                                 |
| `public/audio/birthday-party/`                                   | 11 MP3s, one per `bdc-*` clip                                                                                                                                                                      |

## 3. File map

- `BirthdayPartyGame.tsx` (47) — root; mounts `NgShell` inside a `.bdc-game` wrapper with the round map `ROUNDS`.
- `store/birthdayPartyStore.ts` (7) — `useBirthdayPartyStore = createModuleStore("birthday-party-progress", MODULE_IDS)`.
- `constants/rounds.ts` (171) — module info, `VOICE`, round data, `cupcakesWanted`, `spotOrder`, `MAX_TRAY`, and `checkRounds()`.
- `components/EachRound.tsx` (401) — One for Each round: `EachRound`, plus memoised `Seat`, `TrayCupcake`, `NumberButton`.
- `components/CandlesRound.tsx` (441, the biggest) — Candles on the Cake round: `CandlesRound`, plus memoised `Spot`, `TrayCandle`.
- `components/PartyArt.tsx` (294) — props drawn for this game: `PartyHat`, `GuestHead`, `BirthdayFriend`, `AgeBadge`, `CakeArt`, `CandleStick`, `Candle` (flame + puff).
- `components/PartyGuide.tsx` (76) — the birthday friend as the kit's guide: `BoGuide`, `CandleGuide`, `CandleGuestContext`.
- `components/BdcWorld.tsx` (30) — `PartyWorld` (Candy Land backdrop) and `PartyTable`.
- `components/BdcMinis.tsx` (47) — `ModuleMini`, the module pictures on the home cards and the star card.
- `components/BirthdayPartyIcon.tsx` (84) — Library card scene, inline SVG.
- `styles/birthday-party.css` (803) — every `bdc-` rule, plus the carried-piece rules of the shared `useFillDrag`.
- `NEW-CLIPS.json` (41) — recording notes for the 11 `bdc-*` clips (all recorded now; nothing reads this file).

## 4. Architecture

### 4.1 Screen flow

All screens come from the kit's `NgShell` (see the kit doc): `home → play (4 rounds) → complete`.
The store's `screen` field drives it; history buckets are `menu` (home) and `play`
(play and complete), set up by `NgShell` through `useGameSession`. This game adds no screens.

```
NgHome (title + 2 module cards, or 1 Play card in a lesson)
   │ card tap → HowToPlay gate → store.start(module)
   ▼
round 0 … round 3  (EachRound or CandlesRound, remounted per round, key `${module}-${round}`)
   │ onDone → store.advance()   (after round 3 → screen "complete")
   ▼
NgComplete (stars, Play again / Pick another / Back to Games)
```

### 4.2 State

- Store: `store/birthdayPartyStore.ts`, made by the kit's `createModuleStore`. `persist` key
  `birthday-party-progress`, module ids `["each", "candles"]`, 4 rounds. Fields and actions are the
  kit's (`screen`, `module`, `round`, `misses`, `best`; `setScreen`, `toHome`, `start`, `advance`,
  `miss`, `restart`, `record`). Only `best` is persisted; `merge` keeps only known ids with 1–3
  stars (kit's `numberMap`).
- `EachRound` local state: `phase` (`"fill" | "full" | "ask"`), `wrong` (crossed-out numbers),
  `counting` (plate being counted aloud), `hasOne` (the "This friend has one!" line is up);
  refs `countRun`, `hasOneRun` (cancel stale voice callbacks), `choiceRefs`.
- `CandlesRound` local state: `phase` (`"place" | "check" | "light" | "blow" | "won"`), `lit`,
  `blown` (spot indices), `counting`, `talking` (the "I am N!" bubble), `tally` (big number on the
  cake); refs `checkRun`, `sayingRef` (a countdown number is still being said, so the next flame
  waits), `badgeRef` (the board's badge, bounced by `showAge()`), `spotRefs`, `doneRef`,
  `cakeRef`.
- The drag state (`filled`, flights, `count`, `busy`) lives in the shared `useFillDrag`.

### 4.3 Data model

`constants/rounds.ts`:

- `ModuleId = "each" | "candles"`, `MODULE_IDS`, `MODULES: ModuleInfo<ModuleId>[]` (name, tag,
  accent `#F06AA0`/`#8E5BD9`, edge, clip `bdc-mode-each`/`bdc-mode-candles`).
- `VOICE = { welcome: "bdc-welcome", done: "bdc-done" }`.
- `EachRound { guests: GuestId[]; cupcakes: number; choices: number[] }` — 4 rounds. The answer is
  derived: `cupcakesWanted(r) = r.guests.length`. `GuestId` is one of 8 Letter Treats heads.
- `CandleRound { friend: FriendId; age: number; candles: number }` — 4 rounds. The answer is `age`.
  `FriendId = "bo" | "ruby" | "bird" | "penguin"`.
- `MAX_TRAY = 6` (one tray row on the smallest phone). `spotOrder(n)` — order the cake's candle
  spots fill in, middle first.
- `checkRounds()` (`rounds.ts:114`) proves: 4 rounds per module; 2–5 distinct guests; more cupcakes
  than guests and no more than `MAX_TRAY`; three distinct choices in 1–5 with the answer exactly
  once and every wrong choice within 2; tables seat 2,3,4,5; the answer is not always in the same
  place; ages 2,3,4,5 with a spare candle; `spotOrder` covers every spot; distinct friends.
  It has no caller anywhere in the repo (its comment says "Run by the harness", but no harness
  imports it), so today it must be run by hand.

### 4.4 Component tree

```
BirthdayPartyGame
└─ div.bdc-game
   └─ NgShell title="Birthday Party" guided voice=VOICE store modules=MODULES
              rounds={each: EachRound, candles: CandlesRound} Mini=ModuleMini
              world=<PartyWorld/> guide=BoGuide
      ├─ NgHome (world, BoGuide in the corner, ModuleMini on each card)
      ├─ EachRound(RoundProps)
      │  └─ NgStage playClass="bdc-play bdc-play--each" world=<PartyWorld/>
      │     overlay = celebration overlay + drag.layer(cupcake) + TeachingHand
      │     └─ div.bdc-each-board (--bdc-n)
      │        ├─ div.bdc-party: PartyTable + Seat × n (GuestHead, plate, cupcake)
      │        └─ div.bdc-under: tray of TrayCupcake × cupcakes, or NumberButton × 3
      ├─ CandlesRound(RoundProps)
      │  └─ CandleGuestContext.Provider (the round's `FriendId`)
      │     └─ GuideProvider guide=CandleGuide      (the round's own friend in the corner)
      │        └─ NgStage playClass="bdc-play bdc-play--candles"
      │           └─ div.bdc-candles-board
      │              ├─ div.bdc-rail: span.bdc-age (AgeBadge) + .bdc-done-slot > button.bdc-done
      │              └─ div.bdc-cake-col: div.bdc-cake (Spot × candles, CakeArt, bdc-tally)
      │                                   + tray of TrayCandle × candles
      └─ NgComplete (ModuleMini, BoGuide cheering)
```

### 4.5 Shared code used

- **ng kit** (`../../../shared/kits/ng/game-dev/README.md`): `NgShell` with props `title`, `guided`,
  `voice`, `store`, `modules`, `rounds`, `Mini`, `world`, `guide` (not `single`, `roundCount`,
  `breakEvery`, `beforeStart` or `children`); `NgStage` for every round; `useRoundCelebration`,
  `centreIn`, `sayNumber` from `NgKit`; `GuideProvider` and `GuideProps` from `NgGuide`;
  `createModuleStore`; from `kit.ts`: `ROUND_COUNT`, `distinct`, `inRange`, `roundChecker`,
  `GameVoice`, `ModuleInfo`.
- The guide: `BoGuide` is passed as `NgShell guide=`, so the title screen, One for Each and the
  star card show Bo. `CandlesRound` wraps its own `NgStage` in `GuideProvider guide={CandleGuide}`
  and `CandleGuestContext`, so the round's own friend stands there instead.
  The figure reuses the teacher's class names (`dc-teacher`, `dc-teacher-says`,
  `dc-teacher-shadow`) so the kit's `.ng-teacher-slot` rules place it; its bubble carries
  `ng-says-keep` so the guided layout does not hide it (`ng.css`: `.ng-root--guided
.ng-teacher-slot .dc-teacher-says:not(.ng-says-keep)`).
- `useFillDrag` (`src/playlab/shared/hooks/useFillDrag.tsx`) — the drag in both modules: plates
  as one-place zones (`plateFor`), the cake as one zone with many places (`spotFor`).
- `useHandAt` from `src/playlab/shared/hooks/useHandBetween.ts` (note the file name) — the idle
  teaching hand; it uses `useIdleHand` (first hint at once, then 10 s idle).
- `TeachingHand`, `useSayOnEnter`, `useScheduler`, `shake` (`@shared/utils/shake`), `CrossMark`,
  `Picture` (`cupcake`), `PlateArt`/`BoArt`/`RubyArt`/`BirdArt` from `@shared/art/SesameArt`,
  `VOCAB_ART` (guest heads, penguin) from `@shared/art/candy/VocabArt`, `CandyScene` from
  `@shared/worlds/CandyScene`, `cssVars`.

## 5. Round lifecycle

**One for Each** (`EachRound`):

1. Mount: `useSayOnEnter([ASK])` says "Give each friend one cupcake!". `useRoundCelebration`
   (cheer seed = round) gives `solved`, `burst`, `finish`, `say`, `overlay`.
2. Idle hand: `useHandAt(armed, handKey, measure)` with `handKey = phase-count-wrongs`. In `fill`
   it drags the next tray cupcake to the first empty plate; in `ask` it taps the right number.
3. Drop on an empty plate: `useFillDrag` snaps it in and calls `onPlaced` → confetti burst on the
   plate, `sayNumber(count)`. When `count === n`: phase `full`, `sayAfter("bdc-everyone")`,
   `sayAfter("bdc-how-many")`, then after `ASK_AFTER_MS` (900 ms) phase `ask`.
4. Drop on a full plate: `onBounce` → `shake` the plate, "This friend has one!", `onMiss()`.
5. `pick(v)`: right → burst on the button, `playStarPop`, `sayNumber`, `finish(board)`. Wrong →
   `playIncorrectSound`, number added to `wrong` (cross shown, button disabled), `onMiss()`,
   `recount()` ("mouse-count-again" then `number-1..n` with plates glowing).
6. `finish` (kit): teacher/friend cheers, star stamps, the next round comes when both 2.8 s and
   the spoken cheer are over → `onDone` → `store.advance()`.

**Candles on the Cake** (`CandlesRound`):

1. Mount: `useSayOnEnter(["bdc-i-am", "number-<age>", "bdc-ask-candles"])`; bubble shows
   "I am N!" for `TALK_MS` (3200 ms), then the instruction.
2. Drag candles: `onPlaced` → `sayNumber(count)`, `tally = count`. Tap a candle on the cake in
   `place` → `remove(k)`, the new count is said.
3. `done()` (button enabled when `phase === "place"` and at least one candle is on):
   - right count: phase `light`; each candle lights `LIGHT_EVERY_MS` (420 ms) apart with a chime;
     then phase `blow`, `sayAfter("bdc-blow")`.
   - wrong count: `onMiss()`, phase `check`, "count again" + numbers with the spots glowing, then
     back to `place`, `showAge()` (badge bounce via `el.animate`, bubble again), "I am" + age.
4. `blow`: tap a lit candle → puff; if some are still lit, say how many (`sayingRef` blocks the
   next tap until the number is heard); the last one → phase `won`, burst on the cake,
   `playStarPop`, `finish(cake)`.
5. Idle hand: drags the next candle to the next spot; taps Done when the count is right; taps
   the last candle when there are too many; taps the first lit candle while blowing.

Run end: after round 4 `store.advance()` sets `screen: "complete"`; `NgComplete` calls
`record(module, stars)`, which saves the best stars under `birthday-party-progress`.

## 6. Lessons (split games only)

Handled entirely by `NgShell`: it reads `useGameLesson()`; when the key is `each` or `candles` the
title screen shows that module's name and one Play card, the star card has no "Pick another", and
browser back only ever returns to this lesson's module. GamePlayer treats the game as
`LESSON_HOME_GAMES`, so the How to Play card opens from the home Play button
(`useHowToPlay().gate` in `NgHome`). Back inside a round goes to this title screen; Back to Games
leaves through `PORTAL_ROUTE`.

## 7. Audio

Clip ids (all in `src/playlab/shared/audio/manifest.json`, files under `public/audio/birthday-party/`):
`bdc-welcome`, `bdc-done` (kit welcome/finish), `bdc-mode-each`, `bdc-mode-candles` (module card
taps), `bdc-ask-each`, `bdc-has-one`, `bdc-everyone`, `bdc-how-many`, `bdc-i-am`,
`bdc-ask-candles`, `bdc-blow`. Borrowed: `mouse-count-again` (`/audio/mouse/count-again.mp3`),
`number-1` … `number-5` (via `sayNumber` and `playSequence`), the kit's `instr-tap-play`,
`mouse-pick-one`, cheers from `cheerFor`.
Screen text comes from `clipText` (the "I am N!" bubble is `clipText("bdc-i-am") + " " + age`).
SFX: `playStarPop`, `playIncorrectSound`, `playChime` (candles lighting), `playClickSound`, plus
`useFillDrag`'s pick-up / snap / thud and the kit's correct sound. No game music of its own.
Unrecorded clips: none — all 11 entries of `NEW-CLIPS.json` exist as MP3s.

## 8. Styling and layout

- `styles/birthday-party.css`, prefix `bdc-` (unique in `src/playlab`). Shell classes are the
  kit's `ng-`; the world is Candy Land (`lt-wash`, `ltw-` from `shared/styles/candy.css`).
- Sized in container units (`cqh`/`cqw`) of the kit's `.ng-root`. Main variables:
  `--bdc-c` (cupcake), `--bdc-num` (number buttons), `--bdc-s` (seat width, from `--bdc-n`),
  `--bdc-fw`/`--bdc-bw`/`--bdc-cw`/`--bdc-ch`/`--bdc-tw` (the badge-and-Done column, the badge,
  cake width/height, tray candle), `--bdc-band` (upright Candles: the strip under the board
  where the friend and Done stand),
  `--bdc-gs` (the guide's square slot), and in guided landscape `--bdc-side`/`--bdc-room`
  (equal side margins around the friend's column).
- Breakpoints: two `@media (orientation: portrait)` blocks and a guided-landscape block that
  resizes the home cards, the done card and both boards to `--bdc-room`. Upright, Candles makes
  `.bdc-rail` `display: contents`, so the badge is the board's first row and `.bdc-done-slot` is
  placed under `.ng-main` (`top: 100%`), in the friend's strip.
- `.bdc-game` (line 715) enlarges the kit's teacher slot to the friend's size and moves
  `.ng-main` right (27cqw landscape; 3cqw portrait).
- z-index: inside seats head 1 / plate 2 / cupcake 3; tally 2; badge 2; hats 1. The flights and
  ghost sit in the stage overlay (kit's `ng-flight` z 40).
- Keyframes: `bdc-hop`, `bdc-flicker` (flame), `bdc-puff` (smoke). The lifted piece's shadow is a
  `::after` blob, not a `filter` (GAME_DEV rule).
- `.bdc-tray`, `.bdc-piece`, `.bdc-carried`, `.bdc-carried--lifted` (lines 79-138) are also the
  shared `useFillDrag`'s classes — see Gotchas.

## 9. How to extend

- **Add or change a round:** edit `EACH_ROUNDS` or `CANDLE_ROUNDS` in `constants/rounds.ts`.
  Keep 4 rounds per module (the store and the star trail use the kit's `ROUND_COUNT`), at most
  `MAX_TRAY` (6) pieces, and a guest/friend that has art (`GuestHead` needs a `HAT_ON` entry in
  `PartyArt.tsx:56`; a new friend needs `FRIEND_ART` and `HAT_ON`). Then run `checkRounds()` by
  hand (no script calls it today) and fix every problem it lists — note it insists on seat counts
  2,3,4,5 and ages 2,3,4,5.
- **More than 4 rounds:** pass the count to `createModuleStore("birthday-party-progress",
MODULE_IDS, n)` and `NgShell roundCount={n}`, and change the `ROUND_COUNT` checks.
- **Add a module:** add the id to `ModuleId`/`MODULE_IDS`/`MODULES`, a round component taking
  `RoundProps`, an entry in `ROUNDS` (`BirthdayPartyGame.tsx:14`), a branch in `ModuleMini`, a
  `bdc-mode-<id>` clip, How to Play `modules.<id>`, a `gameLessons.ts` split entry and a
  `shelfTitles.ts` range key. Old saves are safe: `merge` drops unknown ids.
- **Add a voice line:** add the clip to `manifest.json`, record the MP3 under
  `public/audio/birthday-party/`, note it in `NEW-CLIPS.json`, and read screen text with `clipText`.
- **Timings:** `ASK_AFTER_MS` (EachRound), `LIGHT_EVERY_MS`, `TALK_MS` (CandlesRound); round
  hand-over timing is the kit's (`ROUND_MS` in `NgKit.tsx`).
- Keep in sync: round data ↔ `checkRounds` ↔ How to Play text ↔ `ModuleMini` ↔ the card icon.

## 10. Gotchas

- The drag layer of the shared `useFillDrag` hard-codes `bdc-carried` (`useFillDrag.tsx:205,210`),
  and only this game's stylesheet defines it. Rocket Countdown uses the same hook and depends on
  these rules (it restates part of them under `.rkc-play`). Do not rename or delete them here.
- `useHandAt` is imported from `@shared/hooks/useHandBetween`; a different hook with the same
  name and another signature lives in `@shared/hooks/useHandAt.ts`. Import the right file.
- `CandleGuide` must stay a stable, memoised component (it is): the kit's `NgGuide` remounts the
  figure if the guide component changes identity.
- The bubble text is built from `clipText("bdc-i-am")`; if that clip loses its text the code falls
  back to the instruction (`ageLine &&` check at `CandlesRound.tsx:254`).
- Wrong numbers in One for Each are crossed out; wrong candle counts are deliberately not (the set
  is fixed, not replaced).
- `PartyGuide`'s hop uses keyframes with a tween, not a spring (a spring takes only two keyframes).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/birthday-party/constants/rounds.ts:114` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `PartyArt.tsx:31 PartyHat`, `PartyGuide.tsx:64 CandleGuest`, `rounds.ts:53 MAX_TRAY`, `rounds.ts:60 EachRound`, `rounds.ts:84 CandleRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (1 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkRounds` (`src/playlab/games/birthday-party/constants/rounds.ts:114`) has no caller in the repo, so the data is never actually checked; run it from a shared check script or a test. Its comment at line 113 ("Run by the harness") is not true today.

### Duplication

- `src/playlab/games/birthday-party/components/EachRound.tsx:122-134` and `CandlesRound.tsx:160-181` — the same "count again aloud" sequence (`playClip("mouse-count-again")` → `playSequence(number-1..k, 220, onEach)` → reset, guarded by a run counter) is written twice here and a third time in `src/playlab/games/rocket-countdown/components/FuelRound.tsx:145-161`. Suggested fix: one shared helper (e.g. next to `useFillDrag`) that takes the count, an on-each callback and a cancel token.
- `EachRound.tsx:21`, `CandlesRound.tsx:18` — `useHandAt` comes from `src/playlab/shared/hooks/useHandBetween.ts`, while `src/playlab/shared/hooks/useHandAt.ts` exports another `useHandAt` with a different signature that does the same job (measure a teaching-hand path). Two hooks, one name; rename one (or merge them) so imports cannot be mixed up.

### Oversized / mixed responsibilities

- `src/playlab/games/birthday-party/components/CandlesRound.tsx` (441 lines) — one component holds the phase machine, three timers (talk timer lines 90-92 and 122-129, the lighting schedule 137-153), two voice sequences, the hand path and the render; `done()` alone is ~50 lines. Split the phase logic into a `useCandlePhases` hook and move `Spot`/`TrayCandle` into their own file.
- `src/playlab/games/birthday-party/components/EachRound.tsx` (401 lines) — same shape; move `Seat`, `TrayCupcake` and `NumberButton` to a pieces file.
- `src/playlab/games/birthday-party/styles/birthday-party.css:79-138` — the `.bdc-tray`/`.bdc-piece`/`.bdc-carried` block is the styling of a shared hook (`useFillDrag`) that another game (Rocket Countdown) uses; a shared piece's CSS lives in one game's file. Move it to a shared stylesheet with a neutral prefix and have `useFillDrag` emit that class.

### Security

None found. No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, storage access outside the kit's validated `persist` (`merge` drops unknown ids and stars outside 1–3), URLs, messages or fetches.

### Other issues noticed

None found beyond the above.
