# Number Hunt (`number-hunt`) — developer notes

> Folder: `src/playlab/games/number-hunt/` · Root: `NumberHuntGame.tsx` (`export function NumberHuntGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Number Hunt is Count & Match's (`number-groups`) sibling and one of the two games the NgShell kit
was first built for. It was split out of Count & Match (its two modules used to live there). The
shell, stage chrome, title and star screens, celebrations, drag and store all come from the kit;
this folder holds only Number Hunt's modules, worlds and art. Read the kit doc first:
[`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

Numerals out in the world and groups put away, numbers 1 to 5.

- **Title screen** — Berry's playroom (`RoomWorld`), the teacher saying "Welcome to Number Hunt!"
  then "Pick one!", and two module cards with their miniature and best stars (0–3).
- **Find the Number** (`find`, tap all) — six everyday things (ball, drum, clock, cup …) stand in
  the playroom, each wearing a big numeral badge. The teacher asks "Find every five!". Each thing
  wearing that number is tapped in turn: confetti, a gold ring, its badge turns green, a star-pop
  sound and the number is said. When one is left the teacher says "One more!". A wrong thing
  shakes, is crossed out and cannot be tapped again: "That one is a different number." (a miss).
  The round is won when every match is found (2 or 3 per round).
- **Group Boxes** (`boxes`, drag) — three open boxes in the classroom (red, blue, green), each
  with its number on the front, smallest first. Three quantity cards wait in a tray above,
  shuffled: books or balls laid out like a die face (rounds 1–2) or purple dots (rounds 3–4).
  Drag each card into the box with its number: it snaps in, the number is said, confetti flies
  from the box. A card dropped on a wrong box glides back with a thud and "Let's count them
  again." (a miss); on open ground it glides back silently. The round is won when all three are
  in.
- Each module is **4 rounds** (`ROUND_COUNT` in the kit). No difficulty levels, no breaks.
- **Star card** — 3 stars for 0 misses, 2 for 1–3, 1 for 4 or more (`starsFor`), a cheer, then
  "Great hunting!". Play again, Pick another, Back to Games. Best stars per module are saved.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                            |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "number-hunt"` (lines 322–330), title "Number Hunt", `category: "numbers"`, glyph 🔎. Hidden from the shelf by `GAMES` because it is split into lessons                                                    |
| `src/constants/gameLessons.ts`                           | `split("number-hunt", …)` (lines 155–158): `number-hunt-find` → key `find` ("Find the Number"), `number-hunt-boxes` → key `boxes` ("Group Boxes")                                                               |
| `src/constants/shelfTitles.ts`                           | shelf "Number Match-Up" (numbers), line 103: `range("number-hunt", ["find", "boxes"])`                                                                                                                          |
| `src/features/super-admin/library/GamePlayer.tsx`        | lines 459–461: `"number-hunt"` → `@games/number-hunt/NumberHuntGame` → `NumberHuntGame`                                                                                                                         |
| `src/playlab/shared/constants/howToPlay.ts`              | lines 458–473: per-module steps (`default`, `find`, `boxes`). In `GATED_GAMES` (line 941) and `LESSON_HOME_GAMES` (line 1048)                                                                                   |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"number-hunt": NumberHuntIcon` (line 295); the two lesson ids get the same icon through the `GAME_LESSONS` expansion                                                                                           |
| `src/playlab/playlab.css`                                | line 99: `@import "./games/number-hunt/styles/number-hunt.css";` (the kit's `ng.css` is line 98)                                                                                                                |
| `public/games/…`, `public/audio/…`                       | no `public/games/number-hunt/`. Objects are Twemoji files in `public/games/blend-read/icons/` (via `Picture`; the card icon uses `ball.svg`). Voice: `public/audio/numhunt/*.mp3` plus shared clips (section 7) |

## 3. File map

| File                            | Lines | What it is for                                                                                             |
| ------------------------------- | ----- | ---------------------------------------------------------------------------------------------------------- |
| `NumberHuntGame.tsx`            | 42    | Root. `ROUNDS` map (`find` → `FindRound`, `boxes` → `BoxesRound`) and the `NgShell` call                   |
| `store/numberHuntStore.ts`      | 7     | `useNumberHuntStore = createModuleStore("number-hunt-progress", MODULE_IDS)`                               |
| `constants/rounds.ts`           | 193   | Modules, voice ids, round data, `findTargets`, `boxTray`, `DOT_PURPLE`, `checkRounds()`                    |
| `components/FindRound.tsx`      | 164   | Find the Number round (tap all); `FindThing` (memo)                                                        |
| `components/BoxesRound.tsx`     | 201   | Group Boxes round (drag via `useMatchDrag`); `Bin`, `TrayCard` (memo), `BIN_PAINT`                         |
| `components/QuantityCard.tsx`   | 35    | A card with a group: Key Quest's book/ball (`Item`) in a `GroupFace`, or Pond Numbers' `DotFace` in purple |
| `components/NhWorlds.tsx`       | 31    | `RoomWorld` (Berry's playroom from `shared/worlds/Playroom`) and `ClassroomWorld` (`ClassroomScene bare`)  |
| `components/NhMinis.tsx`        | 34    | `ModuleMini` — home-card / star-card miniatures                                                            |
| `components/NumberHuntIcon.tsx` | 99    | Library card picture (inline SVG)                                                                          |
| `styles/number-hunt.css`        | 323   | `nh-` rules: worlds, both modules, minis, portrait                                                         |

No `NEW-CLIPS.json` or `HOW-TO-PLAY.json` in this folder.

## 4. Architecture

### 4.1 Screen flow

The kit's machine (`NgShell`), driven by the store's `screen`:

```
home ──module card (How to Play gate)──▶ play: round 0 → 1 → 2 → 3 ──▶ complete
  ▲                                         │ Back pill                    │ Play again → play
  └─────────────────────────────────────────┴──────────── Pick another ────┘
```

`start(m)` from the home card, `advance()` from each round's `onDone` (complete after round 4),
`toHome()` from the Back pill and Pick another. `useGameSession` buckets: `home` → `"menu"`,
`play`/`complete` → `"play"`; `onHistoryPop` = NgShell's `handlePop`; `onEnter` → `toHome()`;
`silentScreen: "home"`. The game passes no `children`, `single`, `guided`, `breakEvery`,
`beforeStart` or `guide`: two module cards, no break cards, the teacher as guide.

### 4.2 State

Store: `store/numberHuntStore.ts` from `createModuleStore` (kit,
`src/playlab/shared/kits/ng/store/createModuleStore.ts`) — the same store shape as Count & Match:

| Field / action                                                         | Meaning                                                                 |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `screen`                                                               | `"home" \| "play" \| "complete"`                                        |
| `module`                                                               | `"find" \| "boxes" \| null`                                             |
| `round`                                                                | 0–4                                                                     |
| `misses`                                                               | wrong taps / drops this run                                             |
| `best`                                                                 | best stars per module                                                   |
| `setScreen`, `toHome`, `start`, `advance`, `miss`, `restart`, `record` | as in the kit (`advance` and `miss` only act while `screen === "play"`) |

`persist` key `number-hunt-progress`, no `version`, `partialize` keeps only `best`, `merge` keeps
only ids in `MODULE_IDS` with whole-number stars 1–3 (`numberMap`).

Local state:

- `FindRound`: `found` and `wrong` (object indices), `refs` (for confetti), `boardRef` (the star
  stamp lands on the board).
- `BoxesRound`: drag state inside `useMatchDrag` (`placed`, `flights`, `takenRef`), plus seats
  registered per box (`registerSeat`) so a card settles into `.nh-bin-slot`, not the box centre.

### 4.3 Data model

All in `constants/rounds.ts`.

- `ModuleId = "find" | "boxes"`, `MODULE_IDS`, `MODULES` (names, tags, accents `#2E7FD6` /
  `#F08A24`, home-card clips `numhunt-mode-find` / `numhunt-mode-boxes`).
- `VOICE = { welcome: "numhunt-welcome", done: "numhunt-done" }`.
- `FIND_ROUNDS: FindRound[]` — 4 rounds of `{ target, objects: {picture: PictureId, tag}[6] }`.
  Answers are derived: `findTargets(r)` = indices whose `tag === target`.

  | Round | Target | Objects (picture tag)                            | Matches |
  | ----- | ------ | ------------------------------------------------ | ------- |
  | 0     | 5      | ball 5, drum 2, box 3, clock 5, cup 1, hat 4     | 2       |
  | 1     | 2      | train 3, shoe 2, bowl 4, toys 1, ball 2, cake 2  | 3       |
  | 2     | 4      | cup 4, bus 1, drum 4, hat 5, telephone 3, box 2  | 2       |
  | 3     | 3      | clock 1, toys 3, shoe 5, train 2, cake 4, bowl 3 | 2       |

- `BOX_ROUNDS: BoxRound[]` — 4 rounds of `{ look: "book" | "ball" | "dots", numbers[3] }`, boxes
  smallest first: book `[1,2,4]`, ball `[3,4,5]`, dots `[1,3,5]`, dots `[2,4,5]`. Box `k`
  wants `numbers[k]`. The tray order is derived: `boxTray(r) = shuffled(numbers, 23 + r)` (the
  kit's deterministic shuffle, never the boxes' order). `DOT_PURPLE = "#8E5BD9"` colours the dot
  cards.
- `checkRounds()` (rounds.ts:144) checks: 4 rounds per module, distinct module ids; find — six
  objects, numerals 1–5, the target on 2–3 objects, no picture twice in a room, at least two
  different distractor numbers, every number 1–5 shown somewhere, no target asked twice; boxes —
  three different numbers 1–5, smallest first, tray = same numbers reordered, every number 1–5
  shown, no repeated round, both things and dots played.
- **`checkRounds()` has no caller anywhere in the repo** (the comment "Run by the harness" is out
  of date). Run it by hand after every data change. It does not check that the ask clip for a
  find target exists (see section 10).
- Name clash: the data type `FindRound` (rounds.ts:55) has the same name as the component
  `FindRound` (`components/FindRound.tsx:28`). They are never imported together, but grep hits
  both.

### 4.4 Component tree

```
NumberHuntGame
└─ NgShell  title="Number Hunt" voice=VOICE store modules=MODULES rounds=ROUNDS
   │        Mini=ModuleMini world=<RoomWorld/>
   ├─ NgHome
   ├─ FindRound      {round,title,onDone,onMiss,onHome,onExitPortal}
   │  └─ NgStage playClass="nh-play--find" world=<RoomWorld/> overlay=celebration
   │     └─ .nh-find-board (3×2 grid; 2×3 upright)
   │        └─ FindThing ×6 {index,picture,tag,found,wrong,live,onTap,register}
   │             motion.button → Picture, .nh-obj-tag numeral, CrossMark when wrong
   ├─ BoxesRound     {same RoundProps}
   │  └─ NgStage playClass="nh-play--boxes" world=<ClassroomWorld/>
   │     │  overlay = celebration + drag.layer(QuantityCard, "nh-piece--qcard")
   │     └─ .nh-boxes-board
   │        ├─ .ng-tray.nh-tray--qcards → TrayCard ×3 {value,look,away,locked,onPick,register}
   │        └─ .nh-bins → Bin ×3 {index,number,look,filled,lit,register,registerSeat}
   │                        back / slot (seat; QuantityCard when filled) / front with numeral
   └─ NgComplete     (mini = <ModuleMini id/>, doneClip "numhunt-done")
```

`QuantityCard {look, count}` (memo): `dots` → `.nh-qcard--dots` with `DotFace(count,
DOT_PURPLE)`; otherwise `.nh-qcard-face` with `GroupFace(count, <Item theme={look}/>)`.
`ModuleMini`: `find` = ball and drum each wearing 5; `boxes` = a 4-dot card over an orange box 4.

### 4.5 Shared code used

- **NgShell kit**: `NgShell`, `NgStage`, `useRoundCelebration` and `sayNumber` (`NgKit.tsx`),
  `useMatchDrag`, `GroupFace`, `createModuleStore`, `RoundProps`, `ROUND_COUNT`, `shuffled`,
  `roundChecker`, `inRange`, `distinct`; the root, chrome, tray (`.ng-tray`), pieces
  (`.ng-piece`, `.ng-carried`), cross (`.ng-cross`) and cast (`.ng-cast`) styles in `ng.css`.
- Worlds: `Playroom` (`shared/worlds/Playroom`, Color & Shape Friends' room) and `ClassroomScene`
  (`shared/worlds/ClassroomScene`, Blend & Seek's classroom).
- Art: `Picture` (`shared/art/PictureArt`, Twemoji objects), `Item` (`shared/art/DoorArt`, Key
  Quest's book and ball), `DotFace` (`shared/art/PondArt`, Pond Numbers' dot card),
  `CrossMark`.
- Hooks / utils: `useSayOnEnter`, `shake` (WAAPI), `cssVars` (box colours),
  `useDragDrop` / `useIdleHand` / `TeachingHand` (inside `useMatchDrag`).
- Audio: `clipText`, `playClip`, `sayAfter`; SFX `playIncorrectSound`, `playStarPop`.
- How to Play gate and lesson key: inside `NgHome` / `NgShell`.

## 5. Round lifecycle

1. **Pick** — a module card tap: click sound, `stopVoice`, How to Play gate for that module, then
   the module clip and `start(m)`.
2. **Mount** — the round is keyed `${module}-${round}` and cross-fades in.
   `useSayOnEnter([ask])` queues the ask after 450 ms: `numhunt-find-<target>` or
   `numhunt-boxes`. The bubble shows `say(clipText(...))` — in Find it switches to "One more!"
   when one match is left.
3. **Find the Number — `tap(i)`** (FindRound.tsx:56): ignored if solved or the object is already
   found or crossed out.
   - A match: add to `found`, `burst(object)`, `playStarPop()`, `sayNumber(target)`. If all are
     found → `finish(board)`; if exactly one is left → `sayAfter("pond-one-more")`.
   - A wrong object: `playIncorrectSound()`, `playClip("numhunt-find-wrong")`, add to `wrong`
     (`FindThing` shakes via `shake()`, shows `CrossMark`, dims, is disabled), `onMiss()`.
   - No teaching hand in this module.
4. **Group Boxes — `useMatchDrag`** with `answers = r.numbers`:
   - Right box: snap sound, `sayNumber`, the card flies into the box's seat (220 ms, scaled to
     the slot), `onPlaced` → `burst(box)`; all three in → `onAllPlaced` → `finish(board)`.
   - Wrong box: thud, `missed()` (store miss + `mouse-count-again`), the card glides home (240 ms).
     Open ground: glides home silently. A tap is never a drop; boxes get 15% slop.
   - Idle hand (`useIdleHand`: first hint of the session at once, later ones after 10 s): says
     `instr-watch-carefully` and drags the next unplaced card to its box.
5. **Win — `finish(el)`** (kit): solved next frame (teacher jumps, the trail star fills,
   `RoundCheer` rains the cast — two of the found pictures, or 1- and 2-count quantity cards — and
   stamps a star on the board); at 350 ms `playCorrectSound` + the spoken cheer (`cheerFor`; seed
   `round` for find, `ROUND_COUNT + round` for boxes). `onDone` after both 2800 ms and the cheer.
6. **Next / end** — `advance()`; after round 4, `NgComplete` scores `starsFor(misses)`,
   `record()`s the best and says the finale cheer and `numhunt-done`.
7. **Leaving** — Back pill → `toHome()`; Back to Games → `PORTAL_ROUTE`; the narrator stops when
   a round leaves (`useStopVoiceOnLeave`).

## 6. Lessons (split games only)

Lesson ids `number-hunt-find` ("Find the Number") and `number-hunt-boxes` ("Group Boxes").
`GamePlayer` opens `NumberHuntGame` inside `GameLessonProvider lesson={key}`; since the game is in
`LESSON_HOME_GAMES`, no card is shown before mount. `NgShell` reads `useGameLesson()`, keeps only
that module, uses its name as the title and the solo layout: one Play button, said welcome +
module clip + "Tap Play to start.", Play → How to Play (module steps) → round 0. The star card has
no "Pick another"; Back goes to the lesson's title screen; `handlePop` only resumes a round of
this lesson's own module. Lessons and the whole game share one store. Nothing in this folder reads
the lesson key.

## 7. Audio

Game clips (`src/playlab/shared/audio/manifest.json`, files in `public/audio/numhunt/`):

| Clip id                             | Text                              | Used by                             |
| ----------------------------------- | --------------------------------- | ----------------------------------- |
| `numhunt-welcome`                   | "Welcome to Number Hunt!"         | title screen                        |
| `numhunt-mode-find`                 | "Find the Number! Tap every one." | home card / lesson home             |
| `numhunt-mode-boxes`                | "Group Boxes! Drag the card."     | home card / lesson home             |
| `numhunt-find-2` … `numhunt-find-5` | "Find every two!" …               | find ask (`numhunt-find-${target}`) |
| `numhunt-find-wrong`                | "That one is a different number." | wrong object                        |
| `numhunt-boxes`                     | "Put each card in its box!"       | boxes ask (`ASK`)                   |
| `numhunt-done`                      | "Great hunting!"                  | star card                           |

There is **no `numhunt-find-1`** — no current round targets 1.

Shared clips: `number-1` … `number-5` (`sayNumber`), `pond-one-more` (Pond Numbers' "One more!",
`/audio/pond/one-more.mp3`), `mouse-count-again` (wrong box), `mouse-pick-one`, `instr-tap-play`,
`instr-watch-carefully`, and the cheers from `cheerFor()`.

SFX: `playStarPop` (each match), `playIncorrectSound` (wrong object), `playCorrectSound` (round
won), `playPickUpSound` / `playSnapSound` / `playThudSound` (drag), `playClickSound`. Music: the
shared background music from `useGameSession` (starts off the title screen). No `NEW-CLIPS.json`:
all clips are recorded.

## 8. Styling and layout

- `styles/number-hunt.css`, prefix `nh-` (only this file uses it — grepped). Everything shared
  (root, screens, chrome, tray, carried pieces, `GroupFace`, home and star card) is the kit's
  `ng-` in `ng.css`; Number Hunt's elements also carry `ng-` classes where they reuse them
  (`ng-tray`, `ng-piece`, `ng-cast`, `ng-cross`, `ng-mini`).
- Sizes are container units of the kit's `.ng-root`: `--nh-o: min(31cqh, 17cqw)` per object
  (portrait `min(38cqw, 15cqh)`), `--nh-q: min(32cqh, 16cqw)` per quantity card (portrait
  `min(33cqw, 14.5cqh)`). Inside a mini, `cqh`/`cqw` are the mini's picture area.
- Find: a 3-column grid, 2 columns upright. Boxes: the tray above the boxes in landscape; upright
  (`@media (orientation: portrait)`, line 296) the cards stand in a column on the left and the
  boxes in a column on the right.
- Worlds: `.nh-csf` sets Color & Shape Friends' room variables (`--csf-floor-h`,
  `--csf-wainscot-h`) and hides its art shelf and window; `.nh-classroom` is a plain
  `#fbe9d6` backdrop behind the bare classroom SVG.
- Box colours come in as CSS variables (`--nh-bin`, `--nh-bin-edge`) from `BIN_PAINT`.
- Z-index: `.nh-obj-tag` and `.nh-bin-front` are 2 (the badge over the picture, the box front over
  a dropped card); the kit's layers (trail 10, flights 40) sit above.
- Borrowed base styles: `csf-*` (Playroom) from `color-shape-friends.css`, `br-scene` and
  `br-pic-img` (ClassroomScene, Picture) from `blend-read.css`, `pn-card-face--dots` / `pn-dot`
  (DotFace) from `pond-numbers.css`; `number-hunt.css` only adjusts them under `nh-` wrappers.
- Animation: objects fade/slide in with Framer (`opacity`, `y`); shakes are WAAPI. The object
  pictures carry `filter: drop-shadow` (line 76) while their button slides in.
- `NumberHuntIcon` uses inline SVG ids `nh-ic-dots`, `nh-ic-floor`.

## 9. How to extend

- **Change or add a find round** — edit `FIND_ROUNDS`: six different `PictureId`s (each must have
  a Twemoji file in `public/games/blend-read/icons/`), numerals 1–5, the target on 2–3 objects,
  at least two different distractor numbers. If the target has no `numhunt-find-N` clip (today:
  1), add it to `manifest.json` and record `public/audio/numhunt/find-N.mp3`. Run `checkRounds()`
  by hand — nothing runs it automatically.
- **Change or add a boxes round** — edit `BOX_ROUNDS` (three different numbers, smallest first;
  `look` is `book`, `ball` or `dots`; a new thing needs an `ItemTheme` in `DoorArt` and a widened
  `GroupLook`). The tray comes from `boxTray`. Run `checkRounds()` by hand.
- **Box colours** — `BIN_PAINT` in `BoxesRound.tsx` (three entries; indexed by box position, so a
  fourth box needs a fourth paint).
- **Add a module** — `ModuleId`, `MODULE_IDS`, `MODULES` (new `numhunt-mode-*` clip), `ROUNDS`
  in `NumberHuntGame.tsx`, a branch in `ModuleMini`, `nh-` CSS, a `modules` entry in
  `howToPlay.ts`, and for a lesson the `split("number-hunt", …)` list and the shelf `range`.
- **More rounds** — `createModuleStore(key, ids, rounds)` + NgShell `roundCount` (kit doc);
  update `checkRounds()`.
- **Timings** — celebration and drag timings are kit constants (`NgKit.tsx`, `useMatchDrag.tsx`)
  shared by every NgShell game.
- Keep in sync: data ↔ `checkRounds()` ↔ ask clips ↔ `howToPlay.ts` ↔ `ModuleMini` ↔
  `NumberHuntIcon` ↔ lesson split and shelf.

## 10. Gotchas

- **The find ask is built from the data** (`numhunt-find-${r.target}`, FindRound.tsx:53). With no
  clip it is silent and `clipText` gives `""`, so the bubble is empty. `checkRounds()` does not
  catch it.
- **Hidden CSS dependencies on other games**: the playroom needs `color-shape-friends.css`, the
  classroom and object pictures need `blend-read.css`, the dot cards need `pond-numbers.css`. They
  are all loaded on every play page today, so it works — until one of those games' CSS changes.
- `BoxesRound` registers a seat per box (`registerSeat`); without it the flying card would land in
  the middle of the whole box instead of the slot above the front.
- Bins and tray cards are keyed by number (`key={n}`, `key={v}`); this relies on the three numbers
  of a round being different (checked).
- `FindRound`'s `tap` closes over `found` and `wrong` and is rebuilt on every tap, so all six
  memoised `FindThing` tiles re-render per tap (cheap at six, but see section 11).
- The world changes per screen: the title, star card and Find use the playroom; Group Boxes uses
  the classroom.
- `useMatchDrag`'s header says "7 s" for the idle hand; the real timing is `useIdleHand`'s
  (first hint at once, then 10 s).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/number-hunt/constants/rounds.ts:144` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:55 FindRound`, `rounds.ts:119 BoxRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 13 lines, 2 copies: `src/playlab/games/number-groups/components/CardsRound.tsx:44-62` · `src/playlab/games/number-hunt/components/BoxesRound.tsx:50-68`

<!-- /AUTO:DEAD-CODE -->

- `checkRounds` (`src/playlab/games/number-hunt/constants/rounds.ts:144`) has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test. Its
  comment "Run by the harness" (rounds.ts:143) is out of date.

### Duplication

- `src/playlab/games/number-hunt/components/BoxesRound.tsx:59-74` repeats Count & Match's
  `CardsRound.tsx:53-68` drag-round wiring (`missed`, `onPlaced` → `burst`, `onAllPlaced` →
  `finish`), and `TrayCard` (BoxesRound.tsx:172-201) is Count & Match's `TrayChip`
  (`src/playlab/games/number-groups/components/CardsRound.tsx:176-201`) with another piece drawn.
  Move a `useMatchRound` helper and a `TrayPiece` into `src/playlab/shared/kits/ng`.
- `FindThing` (`FindRound.tsx:113-164`) copies the wrong-tile pattern (`useEffect` shake +
  `CrossMark` + disabled) also found in Count & Match's `PlateButton` and in `birthday-party`,
  `find-the-mouse`, `pond-numbers`, `tiny-toy-shop`; a shared `useShakeOnWrong(ref, wrong)` hook
  would cover them.

### Oversized / mixed responsibilities

None found. Largest file is the CSS (323 lines); components are under 210 lines and the rules
live in `constants/rounds.ts`.

### Security

None found. Client-only; no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, fetches, URL params
or `window.open`. The persisted `best` map is validated in the store's `merge`.

### Other issues noticed

- `src/playlab/games/number-hunt/components/FindRound.tsx:53` — the ask id is built from
  `r.target`, but only `numhunt-find-2..5` exist; `checkRounds()` (rounds.ts:144) does not reject
  target 1 or check the clip, so such a round would be silent with an empty bubble. Add a clip
  check to `checkRounds()` (low).
- `src/playlab/games/number-hunt/components/FindRound.tsx:58-74` — `tap` reads `found` / `wrong`
  from the render closure (`setFound(next)`, `setWrong([...wrong, i])`) and lists them as deps, so
  the callback changes on every tap and defeats `FindThing`'s `memo` (all six tiles re-render),
  and two taps handled before a re-render could lose one. Use functional updates (as
  `PlatesRound` does) and refs for the guard (low).
- Hidden CSS dependency: Number Hunt's worlds and cards are unstyled without
  `color-shape-friends.css` (`csf-*`), `blend-read.css` (`br-scene`, `br-pic-img`) and
  `pond-numbers.css` (`pn-card-face--dots`, `pn-dot`). Move those base rules next to the shared
  art / worlds that render them (`src/playlab/shared/worlds/Playroom.tsx`,
  `ClassroomScene.tsx`, `src/playlab/shared/art/PictureArt.tsx`, `PondArt.tsx`) (medium).
- `src/playlab/games/number-hunt/styles/number-hunt.css:76` — `filter: drop-shadow` on the object
  pictures while their `motion.button` slides in (`FindRound.tsx:149-151`), against GAME_DEV's
  "no `filter` on moving things"; the move is a one-off 0.3 s entrance, so impact is small. Use a
  pre-drawn shadow or apply the filter after the entrance (low).
- Find the Number has no teaching hand (`FindRound.tsx` never uses `useIdleHand`); only the drag
  module has one (low).
