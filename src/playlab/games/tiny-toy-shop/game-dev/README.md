# Tiny Toy Shop — developer notes

> Folder: `src/playlab/games/tiny-toy-shop/` · Root: `TinyToyShopGame.tsx` (`export function TinyToyShopGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).
> **The round data does not live in this folder.** It is in `src/playlab/shared/art/tiny-toy-shop/rounds.ts`
> (see 4.3 and 10).

## 1. What the child does

A little toy shop: a plain warm wall and floor band (`StreetBackdrop`, despite the name there is no
street any more), a customer on the left (Ruby or Bo from `@shared/art/SesameArt`) with a speech
bubble, a wooden shelf of six toys, and a counter with a wicker basket. Counting and adding 1 to 5.
The shared teacher is hidden (`.tys-game`), so the customer is the only figure on the board.

Two modules on the title screen, each **4 rounds** (`ROUND_COUNT` from
`src/playlab/shared/kits/ng/constants/kit.ts`):

- **Pick the Toys** (`pick`) — the customer's bubble shows N of one toy, big (one toy fills the
  bubble, two stand side by side, three and four two by two), and the voice says it
  ("Ruby wants 3 teddy bears."). Tap each toy of that kind on the shelf: it hops into the basket, a
  star pop plays and the running count is said ("one", "two" …); the big number beside the basket
  counts up. A toy of another kind shakes, is crossed out (red X) and can't be tapped again; the
  voice says "Oops, not that toy. Try again!". The round is won the moment the basket holds N (no
  over-count is possible). Rounds (`PICK_ROUNDS`): Ruby 1 train, Bo 2 balls, Ruby 3 teddies, Bo 4
  drums. Each shelf holds exactly N of the asked toy, so every toy of that kind must be tapped.
- **Add Them Up** (`add`) — tapping the card first opens a **"How hard?"** picker (Easy / Medium /
  Hard, `LevelPicker`). Each round shows two groups of one toy with a `+` between on one big white
  card (the customer has no bubble here) and three big number buttons. Tap the total: both groups
  slide into the basket, the basket fills with the total, the card shows the sum in numbers
  ("2 + 1 = 3") and the number is said. A wrong number shakes, is crossed out and the voice says "Let's count
  again. Try another number!". Levels (`ADD_LEVELS`, 4 rounds each):
  - `add1` Easy: 1+1, 2+1, 1+2, 2+2 (totals 2–4)
  - `add2` Medium: 3+1, 1+3, 2+2, 3+2 (totals 4–5)
  - `add3` Hard: 2+3, 4+1, 1+4, 3+2 (all total 5)

After 4 rounds the kit's star card shows 1–3 stars from the run's misses (`starsFor`: 0 → 3,
1–3 → 2, more → 1); the best per module is kept between visits.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "tiny-toy-shop"` (line 404), title "Tiny Toy Shop", `category: "numbers"`, glyph 🧸. Hidden on the shelf automatically because it is split (`GAMES` sets `hidden: true` for every game in `GAME_LESSONS`, games.ts:1209); still plays at `/play/tiny-toy-shop`.                         |
| `src/constants/gameLessons.ts`                           | `split("tiny-toy-shop", …)` (line 171): `tiny-toy-shop-pick` "Pick the Toys" (key `pick`), `tiny-toy-shop-add` "Add Them Up" (key `add`). Keys are the module ids.                                                                                                                           |
| `src/constants/shelfTitles.ts`                           | Shelf "My First Sums" (`category: "numbers"`, line 125) via `range("tiny-toy-shop", ["pick", "add"])` (line 128), with drum-beats, brick-plus-tower and brick-count-sort.                                                                                                                    |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"tiny-toy-shop"` (lines 500–501) → `import("@games/tiny-toy-shop/TinyToyShopGame").then((m) => ({ default: m.TinyToyShopGame }))`.                                                                                                                                                          |
| `src/playlab/shared/constants/howToPlay.ts`              | `"tiny-toy-shop"` (line 758): `default` lines plus per-module lines for `pick` and `add`. In `GATED_GAMES` (line 978: the card opens from NgHome's `gate()` after a card or the Play button is tapped — for `add` that is after the level is chosen) and in `LESSON_HOME_GAMES` (line 1058). |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"tiny-toy-shop": TinyToyShopIcon` (import line 139, map line 312); the two lesson ids inherit it.                                                                                                                                                                                           |
| `src/playlab/playlab.css`                                | `@import "./games/tiny-toy-shop/styles/tiny-toy-shop.css";` (line 111).                                                                                                                                                                                                                      |
| `public/audio/tiny-toy-shop/`                            | 14 MP3s, one per `tys-*` clip (see 7).                                                                                                                                                                                                                                                       |
| `public/audio/numbers/`, `public/audio/maths/`           | `1.mp3`–`5.mp3` (`number-N`), `plus.mp3` (`math-plus`).                                                                                                                                                                                                                                      |
| `public/games/blend-read/icons/`                         | The Library icon (`TinyToyShopIcon`) loads `ball`, `drum`, `train`, `horse`, `bear` SVGs from Blend & Seek's icon folder; `Picture` uses the same folder (or Fluent 3D) in play.                                                                                                             |
| `public/games/tiny-toy-shop/`                            | none (does not exist).                                                                                                                                                                                                                                                                       |

## 3. File map

| File                                                | Purpose                                                                                                                                                                                                            |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `TinyToyShopGame.tsx`                               | Root. `.tys-game` wrapper, `NgShell` with the store, `MODULES`, `VOICE`, `ROUNDS` (`pick: PickRound`, `add: AddRound`), `ModuleMini`, `<StreetBackdrop />` and a `beforeStart` that opens `LevelPicker` for `add`. |
| `store/tinyToyShopStore.ts`                         | `useTinyToyShopStore = createModuleStore("tiny-toy-shop-progress", MODULE_IDS)`.                                                                                                                                   |
| `store/addLevelStore.ts`                            | `useAddLevel`: a tiny zustand store `{ level: AddLevel, setLevel }`, default `"add1"`, **not persisted**.                                                                                                          |
| `components/PickRound.tsx` (210 lines)              | One Pick the Toys round: shelf (`ShelfToy`), basket hops, tap judging, idle hand.                                                                                                                                  |
| `components/AddRound.tsx` (280 lines, largest .tsx) | One Add Them Up round (`AddRoundOf`), the number buttons (`NumberButton`), and the exported `AddRound` that reads the level and passes `ADD_LEVELS[level]`.                                                        |
| `components/LevelPicker.tsx`                        | The "How hard?" dialog: three buttons from `ADD_LEVEL_CHOICES`, a close X, Escape closes.                                                                                                                          |
| `components/TysMinis.tsx`                           | `ModuleMini`: two teddies in the basket (`pick`); a ball + a ball (`add`).                                                                                                                                         |
| `components/TinyToyShopIcon.tsx`                    | The Library card picture (inline SVG + blend-read icon images).                                                                                                                                                    |
| `styles/tiny-toy-shop.css` (583 lines)              | All `tys-` rules, including the plain backdrop `ShopParts` draws and the level picker.                                                                                                                             |
| `NEW-CLIPS.json`                                    | Recording notes for the 14 `tys-*` clips (all recorded now). Nothing reads it.                                                                                                                                     |

Outside the folder but part of this game:

| File                                                         | Purpose                                                                                                                                                                                                         |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/playlab/shared/art/tiny-toy-shop/rounds.ts` (204 lines) | `ModuleId`, `MODULE_IDS`, `MODULES`, `VOICE`, `AddLevel`, `ADD_LEVEL_CHOICES`, `ToyId`, `Customer`, `PICK_ROUNDS`, `pickAsk`, `ADD_LEVELS`, `addAskLines`, `addAsk`, `RECORDED_ADD` (private), `checkRounds()`. |
| `src/playlab/shared/art/ShopParts.tsx` (75 lines)            | `StreetBackdrop`, `ShopCustomer`, `ToyRow`, `Basket`. Also used by Drum Beats (`StreetBackdrop`). Its `tys-*` classes are styled in this game's CSS.                                                            |

## 4. Architecture

### 4.1 Screen flow

NgShell owns the screens (see the kit doc): `home → play (4 rounds) → complete`.

```
home (two module cards)
  ├─ tap "Pick the Toys" → How to Play card (gate) → play: PickRound ×4 → complete
  └─ tap "Add Them Up"  → LevelPicker ("How hard?")
                            ├─ X / Escape → back to home (nothing started)
                            └─ Easy/Medium/Hard → setLevel → How to Play card → play: AddRound ×4 → complete
complete: Play again (same module, same level) · Pick another · Back to Games
```

- `beforeStart(m, go)` (TinyToyShopGame.tsx:32) returns `false` for `pick` (NgHome starts at once)
  and, for `add`, stores `go` in local state `ask` and returns `true`. `LevelPicker`'s `onPick`
  calls `setLevel(level)`, clears `ask`, then `go()` — which is NgHome's `gate(...)` (the How to
  Play card) followed by `onPick` → `store.start("add")`.
- The picker is rendered by the root, outside NgShell, as an overlay (`.tys-levels`, z-index 60)
  over the title screen. It is not a history step: browser Back while it is open goes through
  NgShell's `handlePop` and leaves the picker open.
- History buckets come from NgShell (`useGameSession`): `home` → `"menu"`, `play`/`complete` →
  `"play"`; `onEnter` sends the game to `home`; `silentScreen: "home"`.
- Opened as a lesson (`tiny-toy-shop-pick` / `tiny-toy-shop-add`), NgShell shows the lesson's title
  and one big Play button; for `add` that button still goes through `beforeStart`, so the level
  picker appears in the lesson too.

### 4.2 State

`store/tinyToyShopStore.ts` — the kit's `createModuleStore`:

- `persist` key `tiny-toy-shop-progress`; ids `["pick", "add"]`; rounds per run = kit default 4.
- Fields `screen`, `module`, `round`, `misses`, `best`; actions `setScreen`, `toHome`, `start`,
  `advance`, `miss`, `restart`, `record` (all described in the kit doc).
- `partialize` keeps only `best`; `merge` validates it with `numberMap(…, ids, 1, 3)` — an unknown
  module id or a star count outside 1–3 is dropped.

`store/addLevelStore.ts` — `useAddLevel` holds the chosen `AddLevel` (`"add1" | "add2" |
"add3"`), default `"add1"`, in memory only. `AddRound` reads it when each round mounts. "Play
again" on the star card replays the same level; there is no way to change level except going back
to the title screen and tapping the card again.

Local component state that matters:

- `TinyToyShopGame`: `ask` — the pending `go` while the level picker is open (`null` = closed).
- `PickRound`: `hops` (one entry per toy moved: shelf index and the hop's start offset — its
  length is the basket count), `wrong` (crossed-out shelf indexes), `hand`.
- `AddRound` (`AddRoundOf`): `wrong` (crossed-out numbers), `slide` (the groups' glide offsets,
  set on the right answer), `hand`.

### 4.3 Data model

All in `src/playlab/shared/art/tiny-toy-shop/rounds.ts`.

- `ToyId = "bear" | "ball" | "drum" | "train" | "horse"` (a subset of `PictureId`); `Customer =
"ruby" | "bo"`.
- `PICK_ROUNDS: PickRound[]` — 4 entries `{ customer, toy, count, shelf: ToyId[6] }`. The ask clip
  id is derived: `pickAsk(r)` = `tys-ask-<customer>-<count>-<toy>` (e.g. `tys-ask-bo-2-ball`).
  The answer is derived: every shelf index whose toy is `r.toy`; the round ends after `count` of them.
- `ADD_LEVELS: Record<AddLevel, AddRound[]>` — 3 levels × 4 entries `{ customer, toy, a, b,
choices: number[3] }`. The answer is `a + b` (never stored).
- `ADD_LEVEL_CHOICES` — label and tag for each level button ("Easy", "1 + 1, 2 + 1" …). The tags
  are typed by hand, not derived from `ADD_LEVELS`.
- `RECORDED_ADD` — the four add rounds that have a full recorded sentence (`1-1-ball`, `2-1-drum`,
  `1-3-bear`, `2-3-horse`). `addAskLines(r)` returns `[addAsk(r)]` (`tys-add-<a>-<b>-<toy>`) for
  those and `["number-<a>", "math-plus", "number-<b>"]` ("two … plus … one") for the other eight.
- `MODULES` (names, tags, accent/edge colours, the clip said when a card is tapped:
  `tys-mode-pick`, `tys-mode-add`) and `VOICE = { welcome: "tys-welcome", done: "tys-done" }`.

Self-check: `checkRounds()` (rounds.ts:153) proves 4 rounds per module and per level, six toys per
shelf, enough of the asked toy and at least one other kind, pick counts exactly `1,2,3,4`, no toy
asked for twice; for add: numbers and totals in 1–5, each level's top total (`add1` ≤ 4, `add2`/
`add3` ≤ 5), three distinct choices holding the total once, wrong choices within 2 of the total,
choices not in counting order, no repeated sum or toy within a level. Its comment says "Run by the
harness", but **nothing in the repo calls it** — today it must be run by hand (for example from a
scratch script or a browser console import) after any data change.

### 4.4 Component tree

```
TinyToyShopGame                         div.tys-game
├─ NgShell  title="Tiny Toy Shop"  voice  store  modules  rounds  Mini=ModuleMini
│           world=<StreetBackdrop/>  beforeStart
│  ├─ NgHome (module cards with ModuleMini)
│  ├─ PickRound {round,title,onDone,onMiss,onHome,onExitPortal}
│  │   └─ NgStage playClass="tys-play" world=<StreetBackdrop/> overlay={celebration + TeachingHand}
│  │       └─ div.tys-board
│  │           ├─ ShopCustomer who happy  → ToyRow toy n
│  │           └─ div.tys-shop
│  │               ├─ div.tys-shelf → ShelfToy ×6 {index,toy,gone,wrong,live,onTap,register} (memo)
│  │               └─ div.tys-counter → Basket basketRef (motion.span.tys-load-toy per hop) + span.tys-count
│  ├─ AddRound → AddRoundOf {…RoundProps, rounds=ADD_LEVELS[level]}
│  │   └─ NgStage playClass="tys-play"
│  │       └─ div.tys-board
│  │           ├─ ShopCustomer (no bubble)
│  │           └─ div.tys-shop
│  │               ├─ div.tys-sum[data-cols] → motion.div.tys-group (ToyRow a) · motion.span "+" ·
│  │               │     motion.div.tys-group (ToyRow b) · motion.p.tys-total "a + b = sum" (after the slide)
│  │               └─ div.tys-counter--add → NumberButton ×3 (memo) + Basket (sum toys after the slide)
│  └─ NgComplete (ModuleMini on the star card)
└─ LevelPicker {onPick,onClose}   (only while `ask` is set)
```

### 4.5 Shared code used

- **NgShell kit** (`@shared/kits/ng`): `NgShell` (props used: `title`, `voice`, `store`,
  `modules`, `rounds`, `Mini`, `world`, `beforeStart`; not `guided`, `single`, `roundCount`,
  `breakEvery`, `guide`), `NgStage`, `useRoundCelebration` (`burst`, `finish`, `say`, `overlay`,
  `isSolved`, `solved`), `centreIn`, `sayNumber`, `RoundProps`, `createModuleStore`, and from
  `constants/kit.ts` `ROUND_COUNT`, `distinct`, `inRange`, `roundChecker`, `GameVoice`,
  `ModuleInfo`. The kit CSS `.ng-cross`, `.ng-cast`, `.ng-mini`, `.ng-main`, `.ng-home-col`,
  `.ng-done-center` are used or overridden.
- `@shared/art/ShopParts` (`StreetBackdrop`, `ShopCustomer`, `ToyRow`, `Basket`) and
  `@shared/art/SesameArt` (via ShopParts: `RubyArt`, `BoArt`).
- `@shared/art/PictureArt` (`Picture`), `@shared/art/CrossMark`.
- `@shared/hooks/useSayOnEnter` (the round's ask), `@shared/hooks/useIdleHand` (hint clock),
  `@shared/components/game/TeachingHand` (drawn as a tap: `fx = tx`).
- `@shared/utils/shake` (wrong toy / wrong number, Web Animations, no render).
- `@shared/audio/sfx` (`playStarPop`, `playIncorrectSound`, `playClickSound`),
  `@shared/audio/voice` (`clipText`, `playClip`).

## 5. Round lifecycle

**Pick the Toys** (`PickRound`)

1. NgShell mounts the round keyed `pick-<round>`. `useRoundCelebration({ cheerSeed: round, … })`
   picks the cheer; `useSayOnEnter([pickAsk(r)])` says the ask 450 ms after mount (queued behind
   anything still playing, e.g. the module's name).
2. The hint clock: `useIdleHand(!solved && next >= 0, "<hops>-<wrong>")` — the game's first hint
   shows at once, every later one after 10 s without a touch; any tap restarts it. When it fires,
   an effect measures the next right toy (`centreIn`) on the next frame and draws a tapping
   `TeachingHand` there. This game's hand says nothing.
3. `tap(i)` (PickRound.tsx:62): ignored once solved, for a toy already moved, or for a crossed-out
   one.
   - Right kind: measure the hop from the shelf toy to the basket, append to `hops`, `burst` the
     basket, `playStarPop()`, `sayNumber(hops.length)`. When the basket reaches `count`,
     `finish(basket)`.
   - Wrong kind: `playIncorrectSound()`, `playClip("tys-pick-wrong")`, add to `wrong` (the toy
     shakes via `shake()` in `ShelfToy`'s effect, shows the cross, becomes disabled), `onMiss()` →
     store `miss()`.
4. `finish` (kit): the customer turns happy (`solved`), the teacher's line becomes the cheer,
   confetti and the round's toy rain, a star stamps on the basket; ~350 ms later the correct SFX
   and the spoken cheer; after both the 2.8 s celebration and the cheer clip end, `onDone()` →
   NgShell `roundDone` → store `advance()` (round 4 → `complete`).

**Add Them Up** (`AddRoundOf`)

1. Same start, `cheerSeed: round + 4`. `useSayOnEnter(addAskLines(r))` says the recorded sentence
   or "a … plus … b". The (screen-reader) prompt is the recorded clip's text or
   `` `${a} + ${b}. How many?` ``.
2. Hint: `useIdleHand(!solved, wrong.length)`; the hand taps the right button.
3. `pick(n)` (AddRound.tsx:92):
   - Right: compute both groups' offsets to the basket (`towards`), `setSlide` (the groups glide
     and fade, 0.6 s, and the card's `+` fades with them), `burst` the button, `playStarPop()`,
     `sayNumber(n)`, `finish(basket)`. The basket then fills with `sum` toys, staggered from
     0.45 s, and `a + b = sum` fades in on the card (`.tys-total`).
   - Wrong: `playIncorrectSound()`, `playClip("tys-add-wrong")`, cross the number out (shake,
     disabled), `onMiss()`.
4. Same finish as above.

End of run: NgComplete records `starsFor(misses)` into `best[module]` (persisted) and offers Play
again / Pick another / Back to Games. Nothing else is saved; the add level is not.

## 6. Lessons (split games only)

The game reads nothing itself: NgShell calls `useGameLesson()` and, when opened as
`tiny-toy-shop-pick` or `tiny-toy-shop-add`, shows only that module (its name as the title, one
big Play button, no "Pick another" on the star card). `useGameSession` always restarts a lesson
from its title screen. In the `add` lesson the Play button still triggers `beforeStart`, so the
"How hard?" picker shows before the How to Play card. Back (top-left pill) returns to that lesson's
title screen; Back to Games leaves through `PORTAL_ROUTE`.

## 7. Audio

Game clips (all in `src/playlab/shared/audio/manifest.json`, MP3s in `public/audio/tiny-toy-shop/`,
14 files — every one in `NEW-CLIPS.json` is recorded):

| Clip                                                                                    | When                                                           |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `tys-welcome`, `tys-done`                                                               | title screen welcome; star card line after the cheer (`VOICE`) |
| `tys-mode-pick`, `tys-mode-add`                                                         | said when a module card is tapped (`MODULES[].clip`)           |
| `tys-ask-ruby-1-train`, `tys-ask-bo-2-ball`, `tys-ask-ruby-3-bear`, `tys-ask-bo-4-drum` | Pick round asks (`pickAsk`)                                    |
| `tys-pick-wrong`                                                                        | wrong toy                                                      |
| `tys-add-1-1-ball`, `tys-add-2-1-drum`, `tys-add-1-3-bear`, `tys-add-2-3-horse`         | the four recorded add asks (`RECORDED_ADD`)                    |
| `tys-add-wrong`                                                                         | wrong number                                                   |

Shared clips: `number-1` … `number-5` (`/audio/numbers/`, through `sayNumber` and
`addAskLines`), `math-plus` (`/audio/maths/plus.mp3`), the kit's `mouse-pick-one` /
`instr-tap-play` on the title screen, and the cheers from `cheerFor()` inside the kit.

SFX: `playStarPop` (right toy / right number), `playIncorrectSound` (wrong), `playClickSound`
(level picker), plus the kit's `playCorrectSound` and celebration sound. Music comes from
`useGameSession`.

Unrecorded clips: none.

## 8. Styling and layout

- `styles/tiny-toy-shop.css`, prefix `tys-`. Grepped: no other folder uses `tys-` classes except
  `src/playlab/shared/art/ShopParts.tsx`, whose markup this file styles (and which Drum Beats
  renders).
- Sized in container units of the kit's `.ng-root` (`cqh`/`cqw`). Board variables on `.tys-play`:
  `--tys-t: min(20cqh, 11cqw)` (a shelf toy, a number button), `--tys-l: min(11cqh, 6cqw)` (a toy
  in the basket), `--tys-b` (one toy in the bubble or in the sum) and `--tys-g` (the space between
  two of them). Portrait (`@media (orientation: portrait)`, line 353) swaps to
  `min(24cqw, 13cqh)` / `min(12cqw, 6cqh)`, stands the bubble beside the customer (its tail points
  across) and centres customer, shelf and counter as one group.
- **How big the asked-for toys are.** `ToyRow` writes `data-n`, the stylesheet sets `--tys-b` from
  it: in the bubble one toy is the biggest, two are side by side, three and four stand two by two.
  The bubble has one fixed size (`min-height` fits four), so no round moves the board. In Add Them
  Up `.tys-sum[data-cols]` (2, 3 or 4 toy widths: a group is never more than two wide) picks the
  size, so the card is always filled without running over on a phone.
- `.tys-game` (line 451 on) hides `.ng-teacher-slot`, moves `.ng-main` to `left: 3cqw` (and, upright,
  to `bottom: 4cqh`: with no teacher the board has the bottom of the screen too) and widens
  `.ng-home-col` / `.ng-done-center` (2cqw, 4cqw upright) — the same idea as the kit's `.apa-game`.
- The level picker sits outside `.ng-root`, so it is sized in `px` / `vw` with `clamp()`;
  `@media (max-width: 560px)` stacks the three buttons, `@media (max-height: 480px)` shrinks them.
  Colours `.tys-level--1/2/3` (green / blue / purple).
- z-index: basket handle/load 1–2 (lines 189, 205), picker overlay 60 (line 485). Everything else
  uses the kit's layers.
- Motion: toy hops and group slides are Framer `x`/`y`/`scale`/`opacity` tweens; shakes are
  Web Animations on `transform`. No CSS keyframes of its own.

## 9. How to extend

- **Change or add a Pick round** — edit `PICK_ROUNDS` in
  `src/playlab/shared/art/tiny-toy-shop/rounds.ts`. Keep 4 rounds with counts 1, 2, 3, 4 (the
  check insists), six shelf toys, and a toy not used by another pick round. Each new
  `(customer, count, toy)` needs a recorded clip `tys-ask-<customer>-<count>-<toy>` in
  `manifest.json` and `public/audio/tiny-toy-shop/`, and a line in `NEW-CLIPS.json`.
- **Change an Add round** — edit `ADD_LEVELS[level]`. Answers are `a + b`; put it once in
  `choices`, in a non-counting order, with the other two within 2. If you record a full ask,
  add `"<a>-<b>-<toy>"` to `RECORDED_ADD` and the clip `tys-add-<a>-<b>-<toy>`; otherwise the
  round speaks "a plus b" from shared number clips. Update the hand-typed tag in
  `ADD_LEVEL_CHOICES` if the level's examples change.
- **Add a fourth level** — extend `AddLevel`, `ADD_LEVEL_CHOICES`, `ADD_LEVELS`, the `top` map in
  `checkRounds`, and add a `.tys-level--4` colour; check the picker's grid on a 568 × 320 phone.
- **Add a toy** — add the `PictureId` to `ToyId` (the picture must exist in `PictureArt`); add
  `aria-label` wording in `ShelfToy` if it needs one (only `bear` is renamed to "teddy bear").
- **Add a customer** — extend `Customer` and the switch in `ShopCustomer`
  (`src/playlab/shared/art/ShopParts.tsx`) — that file is shared with Drum Beats.
- **Change timings** — hop 0.45 s and slide 0.6 s are inline in `PickRound`/`AddRound`; the
  round-to-round pace (`ROUND_MS` 2.8 s) is the kit's.
- **More rounds per run** — pass a third argument to `createModuleStore` and the same number as
  `roundCount` to `NgShell`; the data arrays and `checkRounds` (which uses `ROUND_COUNT`) must match.
- Keep in sync: data ↔ recorded clip ids ↔ `NEW-CLIPS.json` ↔ `howToPlay.ts` module lines ↔
  `gameLessons.ts`/`shelfTitles.ts` keys (= module ids). Run `checkRounds()` by hand after any data
  change — nothing calls it.

## 10. Gotchas

- **Data in `shared/art`.** The rounds live in `src/playlab/shared/art/tiny-toy-shop/rounds.ts`
  because `ShopParts.tsx` (shared) imports `Customer` and `ToyId` from it, and Drum Beats imports
  `ShopParts`. Moving the file needs those types moved too.
- **Drum Beats depends on this game's CSS.** `StreetBackdrop` renders `.tys-world.tys-plain` +
  `.tys-plain-floor`, which are styled only in `tiny-toy-shop.css`. Changing those rules changes
  Drum Beats' backdrop.
- **The prompt is not on screen.** With the teacher hidden (`.tys-game`) and no guided bar, the
  `say` text NgStage builds only reaches the screen-reader line; the child gets the voice and the
  customer's picture bubble (Pick the Toys) or the sum card (Add Them Up).
- **The level store is separate and in memory.** `useAddLevel` is not part of the persisted store;
  a fresh load is always Easy until the picker is used.
- **Ask clips are derived ids.** Changing a round's customer, count, toy or sum silently changes
  the clip id it plays; a missing clip is silent (browser speech is off).
- **Each shelf holds exactly `count` of the asked toy**, so "tap all the trains" and "tap N
  trains" are the same task. The check only requires `>= count`; if you add more, the round still
  ends at `count`.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/art/tiny-toy-shop/rounds.ts:153` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:63 PickRound`, `rounds.ts:148 addAsk`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (1 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `styles/tiny-toy-shop.css:13-15` — `.tys-world.sa-root` never matches: `StreetBackdrop`
  renders `tys-world tys-plain`, no `sa-root`. The file header (lines 1-5) still calls the
  backdrop "Sesame Street's (`sa-`)". Delete the rule and fix the comment.
- `components/TysMinis.tsx:25-26` — `const left = 1; const right = 1;` fed through
  `Array.from`: always one ball each side. Render the two balls directly.
- `checkRounds` (`src/playlab/shared/art/tiny-toy-shop/rounds.ts:153`) has no caller in the repo,
  so the data is never actually checked; run it from a shared check script or a test. Its comment
  (line 152, "Run by the harness") is wrong today.

### Duplication

- `components/PickRound.tsx:93-100` and `components/AddRound.tsx:117-126` each re-implement the
  shared `useHandAt` (`src/playlab/shared/hooks/useHandAt.ts`) without its resize re-measure.
  Use `useHandAt(idle, stageRef, at, at)` (note it also says "Watch carefully!"; use
  `useQuietHand` if the hand should stay silent).
- `styles/tiny-toy-shop.css:451-479` (`.tys-game` hides the teacher and widens the columns) repeats
  `.apa-game` in `src/playlab/shared/kits/ng/styles/sum-parts.css:12-22`, and Number Train's
  `.ntr-game` does the same. A kit-level "no teacher" option would remove three copies.
- The `cast` memo and the "shake on wrong, cross out, disable" button pattern are copied between
  `PickRound` (`ShelfToy`) and `AddRound` (`NumberButton`). Small; fine to leave.

### Oversized / mixed responsibilities

- Game data and shared art are tangled: the game's round data sits in
  `src/playlab/shared/art/tiny-toy-shop/rounds.ts`, and the shared `ShopParts` markup is styled by
  `games/tiny-toy-shop/styles/tiny-toy-shop.css`, which Drum Beats relies on. Move the
  `Customer`/`ToyId` types into `ShopParts.tsx`, the round data back into this folder, and the
  `tys-world`/`tys-plain`/`tys-customer`/`tys-basket`/`tys-row` rules into a shared stylesheet
  (or give Drum Beats its own backdrop).
- Files are a sensible size (largest .tsx 262 lines). Judging, measuring and rendering share one
  component per round, which is normal for this kit.

### Security

None found. No HTML injection, no storage beyond the kit's validated `persist` (`merge` checks
module ids and 1–3 stars), no URLs, no network.

### Other issues noticed

- `components/LevelPicker.tsx:42` — the close button's `aria-label` is "Back to the games", but it
  only closes the picker and stays on the title screen. Say "Close" / "Back".
- `components/AddRound.tsx:90` — the unrecorded rounds' prompt text `` `${r.a} + ${r.b}. How
many?` `` is typed in code, not from `clipText` (GAME_DEV "screen text comes from clipText").
  Low impact: it only reaches the screen-reader line here.
- `src/playlab/shared/art/tiny-toy-shop/rounds.ts:29-33` — `ADD_LEVEL_CHOICES[].tag` ("1 + 1,
  2 + 1" …) is a hand-typed copy of `ADD_LEVELS` data and can drift. Derive it from the first two
  rounds of each level, or check it in `checkRounds`.
