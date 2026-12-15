# Rhyme Train Station — developer notes

> Folder: `src/playlab/games/rhyme-train/` · Root: `RhymeTrainGame.tsx` (`export function RhymeTrainGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

Sorting a whole platform of passengers by rhyme, at a station (`RtrWorld`: evening sky, red
canopy, tiled platform).

- Title screen (NgShell `single`): the name, one Play card with the miniature (the engine and the
  car carriage with a star passenger at its window), "Welcome to Rhyme Train Station!" /
  "Rhyme Train! Put each friend in the carriage that rhymes." / "Tap Play to start.".
- A round is **one train**. It pulls in from the right (1 s). Each carriage door shows a picture
  (moon, car …); passengers stand on the platform, each holding a picture card. The carriages are
  named one by one (each hops as it is said), then the passengers, then "Who rides in which
  carriage?".
- Drag a passenger to the carriage that rhymes: they sit at a window, the pair is said ("star,
  car!"). When everyone is aboard: "Toot toot! Off we go!" and the train drives off to the left.
- Drop on the wrong carriage: the passenger hops back to the platform, "Try again!", the right
  carriage glows. Each wrong drop costs one miss — including another drop on the same wrong
  carriage (see 11).
- Picking a passenger up says their word (and stops the opening if it is still talking); a tap on
  a carriage says its word.
- Left alone: the hand drags the passenger who just missed (else the first one still waiting) to
  the right carriage. On round 1 it is silent and may show as soon as the train is in; from round 2
  it says "Watch carefully!" the first time it shows in a round.
- Break cards after rounds 2 and 4 (`breakEvery = 2`); the star card after round 6 (0 misses → 3
  stars, 1–3 → 2, more → 1).

Data: **6 rounds** — rounds 1-3 have 2 carriages and 3 passengers, rounds 4-6 have 3 carriages and
4 passengers (21 passengers in all); at most 2 passengers per carriage (`SEATS`).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                           |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "rhyme-train"`, title "Rhyme Train Station", `category: "literacy"`, glyph 🚂, shown (line 550)                                           |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                      |
| `src/constants/shelfTitles.ts`                           | "Rhyme Time" (literacy) section, line 80                                                                                                       |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"rhyme-train"` → `@games/rhyme-train/RhymeTrainGame` → `RhymeTrainGame` (lines 145-146)                                                       |
| `src/playlab/shared/constants/howToPlay.ts`              | line 618: "Listen to each picture." / "Drag each friend to the carriage that rhymes."; in `GATED_GAMES` (line 960); not in `LESSON_HOME_GAMES` |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"rhyme-train": RhymeTrainIcon` (import line 45, map line 214)                                                                                 |
| `src/playlab/playlab.css`                                | `@import "./games/rhyme-train/styles/rhyme-train.css";` (line 71)                                                                              |
| `public/games/…`                                         | none of its own; Fluent pictures and animal photos via `RhymePic` (the icon uses `wordSrc`)                                                    |
| `public/audio/…`                                         | `public/audio/rhyme-train/` (welcome, done, mode-train, who, toot), word clips, `instr-try-again`, `instr-watch-carefully`, cheers             |

## 3. File map

- `RhymeTrainGame.tsx` — root: `createModuleStore("rhyme-train-progress", MODULE_IDS, TRAIN_ROUNDS)` and one `NgShell`.
- `constants/rounds.ts` — `ModuleId`, `MODULES`, `VOICE`, `WHO`, `TOOT`, `TRAIN_ROUNDS`, `SEATS`, `TrainRound` (type), `ROUNDS`, `carOf`, `PAINT`, `checkRounds`.
- `components/TrainRound.tsx` (400 lines) — one round: the opening, the drag, `hopBack`, the hand, `Rider`, `Carriage`.
- `components/TrainArt.tsx` — `EngineArt` (the engine drawing; `puff` shows steam).
- `components/RtrWorld.tsx` — the station world. Game-local (not in `shared/worlds`).
- `components/RtrMini.tsx` — `ModuleMini` (engine + one carriage + a star passenger, using the round's CSS classes).
- `components/RhymeTrainIcon.tsx` — the Library card picture.
- `styles/rhyme-train.css` (321 lines) — prefix `rtr-`.
- `HOW-TO-PLAY.json`, `NEW-CLIPS.json` — notes copies (the five `rtr-*` clips are recorded).

## 4. Architecture

### 4.1 Screen flow

NgShell's (kit doc 4.1): `home ──Play (gate)──> rounds 0-1 ──> break ──> rounds 2-3 ──> break ──>
rounds 4-5 ──> complete` (`breakEvery = 2`, `roundCount = 6`). `useGameSession` in NgShell, buckets
`"menu"` / `"play"`. Rounds remount per round.

### 4.2 State

Store: `useRhymeTrainStore = createModuleStore("rhyme-train-progress", ["train"], 6)`
(`RhymeTrainGame.tsx:18`). Kit fields and actions; persist key `rhyme-train-progress`,
`partialize` → `{ best }`, `merge` keeps `best.train` as a whole number 1–3.

Local state in `TrainRound`:

- `aboard: number[]` (+ `aboardRef`) — passenger indexes seated, in order.
- `missed: number` — the passenger who just tried a wrong carriage (-1: none); drives the glow,
  the "Try again!" line and the hand. It is the only record of a wrong drop.
- `pair` — the last pair said, for the bar; `leaving` — the train is departing.
- `talk` — which word the opening is saying (cars first, then passengers; -1: none).
- `ready` — the opening is done (round 1: as soon as the train is in).
- Refs: `alive`, `stageRef`, `platformRef`, `riderRefs`, `targets` (carriage index → element;
  each `Carriage` registers itself).
- Derived: `sitters` (memoised per carriage), `waiting`, `shown` (hand's passenger), `goal`.

### 4.3 Data model

`constants/rounds.ts`:

- `interface TrainRound { cars: readonly Word[]; riders: readonly Word[] }` (line 50) — carriages
  front to back by their door picture; passengers left to right.
- `ROUNDS` (line 57), 6 rounds; families used: -oon, -ar, -ake, -en, -an, -ox, -at, -ee, -um, -og,
  -ain, -est, -ouse, -ap.
- `carOf(r, w)` (line 67) — the carriage whose word `rhymes` with `w` (derived).
- `PAINT` (line 70) — three carriage colours, front to back; `SEATS = 2`.
- `WHO = "rtr-who"`, `TOOT = "rtr-toot"`, `TRAIN_ROUNDS = 6`.
- `checkRounds()` (line 76) — `checkWords()`, 2 carriages in rounds 1-3 and 3 after, no carriage
  or passenger twice, no two carriages rhyming, every passenger fits exactly one carriage and is
  never a carriage's own word, every carriage gets 1–`SEATS` passengers, 3–4 passengers a round,
  and the first passenger not always for the front carriage. No code calls it: run it by hand after
  editing `ROUNDS` and expect `[]`.

### 4.4 Component tree

```
RhymeTrainGame
└─ div.apa-game > NgShell (title "Rhyme Train Station", guided, single, roundCount 6, breakEvery 2,
                           voice, store, modules, rounds { train: TrainRound }, Mini, world <RtrWorld/>)
   └─ TrainRound (round, title, onDone, onMiss, onHome, onExitPortal)
      └─ NgStage (playClass "rtr-play rtr-play--{2|3}", overlay = cheers + drag ghost (Rider) + TeachingHand)
         └─ div.rtr-board
            ├─ div.rtr-line
            │  ├─ motion.div.rtr-train (x 115% → 0 → -170% when leaving)
            │  │  ├─ span.rtr-engine > EngineArt (puff = leaving)
            │  │  └─ Carriage ×2|3 (index, word, riders, words, lit, glow, talk, onTap, register)
            │  │       └─ roof · windows (SEATS) with sitters · door > RhymePic · wheels
            │  └─ span.rtr-rails
            └─ div.rtr-platform > div.rtr-rider ×3|4 > Rider (picture card)
```

### 4.5 Shared code used

- NgShell kit: `NgShell`, `createModuleStore`, `RoundProps`, `NgStage`, `useRoundCelebration`
  (`cheerSeed = round + 3`), `centreIn` (for `hopBack`), `roundChecker`, `distinct`, `ROUND_COUNT`.
- Rhyme art: `RhymePic`, `clipFor`, `rhymes`, `checkWords`.
- `useDragDrop` (`slopPx: 20`), `useIdleHand`, `useHandPath` (`src/playlab/shared/hooks/useHandPath.ts`,
  `speak = round > 0`), `useScheduler`, `TeachingHand`, `cssVars` (carriage paint).
- Voice `voiceIdle`, `playSequenceChecked` (with a per-clip callback for `talk`), `sayAfter`,
  `playClip`, `stopVoice`, `clipText`; SFX pick-up, incorrect, star pop.
- Not used: `slideBack` — wrong drops use the game's own `hopBack` (Web Animations arc).

## 5. Round lifecycle

`TrainRound.tsx`:

1. **Train in and opening** (effect, lines 118-138): after 1000 ms (the pull-in), round 1 sets
   `ready`; then `voiceIdle()` → `playSequenceChecked([...cars, ...riders, WHO], 140, i => setTalk(i))`
   → `talk = -1`, `ready = true`.
2. **Hand**: `shown` = the missed passenger if not aboard, else the first waiting one; `goal =
carOf(shown)`; `idle = useIdleHand(ready && !leaving && !solved && shown >= 0 && dragging === null,
"${aboard.length}-${missed}")`; `useHandPath(idle, stageRef, rider, carriage, round > 0)`.
3. **Pick up** — `pick` (lines 189-199): not after solving, while leaving, or for a seated
   passenger; on start, `stopVoice()` (ends the opening), pick-up sound, the passenger's word.
4. **Drop** — `onDrop` (lines 169-186):
   - Not moved: nothing (the pick-up already said the word).
   - Off the train, after solving, while leaving, or already aboard: `hopBack`.
   - Wrong carriage: incorrect sound, "Try again!", `hopBack`, `missed = i`, `pair = null`, `onMiss()`.
   - Right carriage → `seat(i, car)` (lines 147-163): add to `aboard`, clear `missed`, set `pair`,
     `playStarPop`, `burst(carriage)`, `playSequenceChecked([rider, car], 150)`; if everyone is aboard
     → `depart()` (lines 140-145): `leaving`, `sayAfter(TOOT)`, the train slides out (1.5 s), then
     `finish(platform)`.
5. `finish` → cheer → `onDone` → NgShell `advance()` → break card (after rounds 2 and 4) or star card
   (records `best.train`).

## 6. Lessons (split games only)

Not applicable — not split.

## 7. Audio

- `rtr-welcome` "Welcome to Rhyme Train Station!", `rtr-done` "Every train got its riders!",
  `rtr-mode-train` "Rhyme Train! Put each friend in the carriage that rhymes.", `rtr-who` "Who rides
  in which carriage?", `rtr-toot` "Toot toot! Off we go!" — `public/audio/rhyme-train/`, all in the manifest.
- Borrowed: `instr-try-again`, `instr-watch-carefully` (rounds 2-6, first hand of a round),
  `instr-tap-play`, round cheers. Word clips via `clipFor`. This game does not say `ryn-yes`.
- Bar text: "Who rides …", "star, car!", "Try again!", "Toot toot!", then the cheer.
- SFX: pick-up, incorrect, star pop; the kit's correct sound with the cheer.
- Unrecorded clips: none.

## 8. Styling and layout

- `styles/rhyme-train.css`, prefix `rtr-` (unique). Pictures use `.ryn-pic-img` from `rhyme-or-not.css`.
- Everything on the train is a share of one carriage width: `.rtr-play` sets
  `--rtr-car: min(40cqh, 26cqw)` (`--3`: `min(36cqh, 21cqw)`), `--rtr-door: 0.5`,
  `--rtr-engine: 0.95`, `--rtr-rider: max(70px, min(21cqh, 12cqw))`.
- `.rtr-car.is-lit` (drag over), `.is-hint` (`rtr-hint`, an outline loop), `.is-talk` and
  `.rtr-rider.is-talk` hop once (`rtr-hop`); `.rtr-steam` puffs (transform/opacity) while leaving.
  The train's slide is a framer `x` animation; `hopBack` animates `transform` with `el.animate`.
- `@container ng (max-height: 520px)` and `@container ng (orientation: portrait)` retune the
  variables (portrait: bigger door and engine shares, three carriages at 23cqw).
- `RtrMini` reuses `.rtr-train` / `.rtr-car` inside `.rtr-mini` (line 274 on).

## 9. How to extend

- **Change a round**: edit `ROUNDS` in `constants/rounds.ts` — 2 carriages in rounds 1-3, 3 after
  (the check fixes this by index), 3–4 passengers, at most `SEATS` per carriage, no passenger that
  is a carriage's own word. Then run `checkRounds()` by hand (nothing calls it today) and expect `[]`.
- **Four carriages**: add a colour to `PAINT`, a `.rtr-play--4` width, and change the check.
- **More seats**: raise `SEATS` (windows are drawn from `SEAT_LIST`) and check the carriage still fits.
- **Timings**: the 1000 ms pull-in, the 140 ms naming gap, the 1500 ms departure, `hopBack`'s 640 ms.
- **Keep in sync**: `ROUNDS` ↔ `checkRounds` ↔ `words.ts` ↔ manifest ↔ `howToPlay.ts` ↔
  `RtrMini` / `RhymeTrainIcon`.

## 10. Gotchas

- The opening waits for `voiceIdle()` so it does not talk over the home screen's last line.
- Picking up a passenger calls `stopVoice()`, which also ends the opening's sequence; `ready` is
  then set by the sequence's end.
- Carriages register themselves as drop targets in an effect (`Carriage`, lines 351-355).
- A wrong carriage is not remembered (only `missed`, the passenger), so it is not dimmed and a
  second drop on it is a second miss — unlike Rhyme Houses, Rhyme Match and Rhyme Rocket.
- The type `TrainRound` in `constants/rounds.ts` and the component `TrainRound` share a name.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/rhyme-train/constants/rounds.ts:76` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:50 TrainRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (2 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- 10 lines, 2 copies: `src/playlab/games/rhyme-families/components/HousesRound.tsx:265-274` · `src/playlab/games/rhyme-train/components/TrainRound.tsx:348-357`

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/rhyme-train/constants/rounds.ts:76` — `checkRounds` has no caller in the repo,
  so the data is never actually checked; run it from a shared check script or a test. Low.
- `src/playlab/games/rhyme-train/constants/rounds.ts:10-11` — the header points at
  `rhyme-or-not/constants/words`, which no longer exists; the list is
  `src/playlab/shared/art/rhyme/words.ts`. Low.

### Duplication

- `src/playlab/games/rhyme-train/constants/rounds.ts:67` — `carOf` repeats rhyme-families' `homeOf`
  (`src/playlab/games/rhyme-families/constants/rounds.ts:71`), and the two `checkRounds` share their
  "fits exactly one bin" rules. Low.
- `src/playlab/games/rhyme-train/components/TrainRound.tsx:40-60` — `hopBack` is a second "send it
  home" animation beside the shared `slideBack` (`src/playlab/shared/utils/slideBack`). If the arc is
  wanted elsewhere, move it to `shared/utils`. Low.
- `src/playlab/games/rhyme-train/components/TrainRound.tsx:109-115` — local `alive` ref repeated in
  every rhyme round (see rhyme-or-not's doc). Low.
- `src/playlab/games/rhyme-train/components/TrainRound.tsx:227` — `useHandPath` is the fourth hand
  hook in the rhyme games (with `useHandAt`, `useQuietHand`, `useQuietHandPair`), and
  `src/playlab/shared/hooks/useHandPath.ts` redeclares the `HandPath` interface from `useHandAt.ts`. Low.

### Oversized / mixed responsibilities

- `src/playlab/games/rhyme-train/components/TrainRound.tsx:71-316` — a 245-line component (in a
  400-line file) holding the opening, drop rules, departure and markup. `Carriage` and `Rider` are
  already split out; the opening and the drop rules would move into a hook. Low.

### Security

None found (client-only; `best` validated by `createModuleStore`'s `merge`).

### Other issues noticed

- `src/playlab/games/rhyme-train/components/TrainRound.tsx:169-186` — a wrong carriage is not
  recorded: `onMiss()` runs on every wrong drop, so a child who keeps dropping the same passenger
  on the same wrong carriage piles up misses (`starsFor`: 1–3 misses → 2 stars, more → 1). The
  other drag rhyme games keep a `wrong` list, dim the bin and ignore repeat drops. Keep a per-passenger
  list of wrong carriages, dim them while that passenger is being placed, and skip `onMiss` for a
  repeat. Medium.
- `src/playlab/games/rhyme-train/constants/rounds.ts:50` — the type `TrainRound` has the same name
  as the component `TrainRound`; rename the type (for example `Train`). Low.
- `src/playlab/games/rhyme-train/styles/rhyme-train.css:138-151` — `rtr-hint` animates `outline`
  forever (GAME_DEV: animate only transform and opacity). Low.
