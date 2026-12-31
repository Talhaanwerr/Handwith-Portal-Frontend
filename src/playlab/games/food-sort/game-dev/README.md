# Sorting Food — developer notes

> Folder: `src/playlab/games/food-sort/` · Root: `FoodSortGame.tsx` (`export function FoodSortGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

The child is in a kitchen (the shared `KitchenBackdrop`). Each screen is one "table": two to
four places (plates, trays, white cards, a checked-cloth panel, or coloured rows). Every place
already holds one or more things (the worked example) plus a **black silhouette** for each
thing still to come. Under the places lie the loose things. The child drags each loose thing
to the place that holds its silhouette. Nothing on screen names the rule; the silhouettes are
the rule.

- Right place: the thing snaps into its silhouette, confetti puffs out of it, its word is said
  ("apple", "circle"), the chef hops.
- Wrong place: incorrect SFX, the line "Try again!", the place shakes, the thing goes back.
  Nothing is counted (no stars, no misses).
- Open ground or a tap: nothing happens.
- Last thing in: (on the apple table the chef first eats an apple) the board dims, the chef
  rises in `FigureBreak`, a cheer is said, then a **Next** / **Finish** button appears. The child
  presses it to move on.
- **The end** (after the last table of a module): `GameEnd` over the kitchen with the chef
  cheering: confetti and falling stars, a cheer and then "Everything is sorted!"
  (`instr-sort-done`), nothing to press. The Library's report (Home, Replay, Next lesson) opens
  over it.

Four modules, four tables each (16 tables), easiest first — `MODULES` in
`constants/activities.ts:629`:

| Module (`ModuleId`) | Tables (activity ids, in order)                                                                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `colours` "Colours" | `apples` (2 plates, red/green), `yellow-red` (2 cards), `colours` (3 rows + bank of 6), `four-colours` (4 rows, 8 things, `cardColours: false`)                              |
| `shapes` "Shapes"   | `cookies` (2 trays, round/square), `circle-triangle` (2 trays, cookie and blue shape mixed), `shapes` (2 checked panels, 4 empty), `three-shapes` (3 trays in `rows` layout) |
| `sizes` "Sizes"     | `sizes` (big/small cards), `big-small-fruit`, `big-small-treats`, `three-sizes` (big/middle/small cards)                                                                     |
| `kitchen` "Kitchen" | `food-toys` (plate/toy tray), `drink-eat`, `hot-cold`, `fruit-treats`                                                                                                        |

Loose things per table: 2 to 8 (`four-colours` has 8). The game is a session-long sort; there is
no score. The only saved thing is how many tables of each module were finished.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                                        |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | card `food-sort`, title "Sorting Food", `category: "cognitive"`, glyph 🍎. The whole-game card is hidden automatically because the game is split (see `GAMES` builder at the end of the file); its four lessons show.                                       |
| `src/constants/gameLessons.ts`                           | `split("food-sort", …)`: `food-sort-colours` "Food Colours", `food-sort-shapes` "Food Shapes", `food-sort-sizes` "Food Sizes", `food-sort-kitchen` "Kitchen". Each key is a `ModuleId`.                                                                     |
| `src/constants/shelfTitles.ts`                           | "Sort & Group" (thinking), after the two `sort-it` lessons.                                                                                                                                                                                                 |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"food-sort"` → `import("@games/food-sort/FoodSortGame").then(m => m.FoodSortGame)` (line ~425).                                                                                                                                                            |
| `src/playlab/shared/constants/howToPlay.ts`              | `"food-sort"` entry with `default` and per-module lines (`colours`, `shapes`, `sizes`, `kitchen`). In `GATED_GAMES` and in `LESSON_HOME_GAMES`.                                                                                                             |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `FoodSortIcon` from `components/FoodSortIcon.tsx` (lessons reuse it through `GAME_SCENE_ICONS`).                                                                                                                                                            |
| `src/playlab/playlab.css`                                | `@import "./games/food-sort/styles/food-sort.css";`                                                                                                                                                                                                         |
| `public/games/food-sort/`                                | none (no folder). All art is shared code (Twemoji `Picture`, Letter Treats' `VOCAB_ART`, Leo's `ShapeGlyph`).                                                                                                                                               |
| `public/audio/…`                                         | `instructions/food-*.mp3`, `instructions/tap-play.mp3`, `sort-pick.mp3`, `sort-done.mp3`, `try-again.mp3`, `watch-carefully.mp3`, `encouragement/*.mp3` (cheers), and the object words under `names/` and `leo/` (through `wordClip`). All present on disk. |

## 3. File map

- `FoodSortGame.tsx` — root: `GameStage`, `useGameSession`, the cross-fading screen router, lesson handling, How to Play gate.
- `store/foodSortStore.ts` — zustand store with `persist` (`food-sort-progress`).
- `constants/activities.ts` (**741 lines**) — types, all 16 tables as data, `MODULES`, intro-line lookup, readers (`itemsOf`, `homeOf`, `rowColourOf`) and the self-check `checkActivity`.
- `components/SortingBoard.tsx` (**462 lines**) — one table: drag, verdict, hand, celebration, Next.
- `components/FoodScreens.tsx` — `SplashScreen`, `PickScreen` (shared `ChoiceScreen`).
- `components/FoodPreview.tsx` — the title screen's miniature apple table with a looping `TeachingHand` (decorative).
- `components/FoodArt.tsx` — maps an `ArtId` to a drawing (no art of its own).
- `components/Helper.tsx` — the chef (`Picture id="chef"`): breathe / hop / chew.
- `components/FoodSortIcon.tsx` — Library card picture (inline styles only).
- `styles/food-sort.css` (**811 lines**) — all `sf-` rules.
- No `NEW-CLIPS.json` or `HOW-TO-PLAY.json` in this folder.

## 4. Architecture

### 4.1 Screen flow

```
splash ──Play──▶ pick ──module card (How to Play gate)──▶ play (table 0..3) ──Next on last──▶ done
  ▲  Back            ▲ Back (board)                                              (the end, no buttons)
  └──────────────────┘
```

- `FoodScreen = "splash" | "pick" | "play" | "done"` (`store/foodSortStore.ts:13`).
- `toBucket` (`FoodSortGame.tsx:25`) maps screens to history buckets: `splash → "menu"`,
  `pick → "pick"`, `play`/`done → "play"`.
- `useGameSession({ screen, step: toBucket(screen), onHistoryPop: handlePop, onEnter: () => setScreen("splash"), silentScreen: "splash" })`.
- `handlePop` (`FoodSortGame.tsx:67`): in a lesson, `menu`/`pick` both go to the splash and a
  `play` bucket for a different module restarts the lesson module; otherwise each bucket maps
  back to its screen, and `play` becomes `done` when `index >= total`.
- The router is `<AnimatePresence>` with no `mode`, each screen spread with the shared
  `SCREEN_TRANSITION` (exit has `pointerEvents: "none"`). The play screen is keyed by
  `activity.id`, so every table mounts fresh.

### 4.2 State

`store/foodSortStore.ts`, `useFoodSortStore`:

- `screen: FoodScreen` — current screen.
- `module: ModuleId` — module being played (default `"colours"`).
- `index: number` — 0-based table inside the module.
- `finished: Partial<Record<ModuleId, number>>` — best count of tables finished per module.
- `setScreen(s)`; `begin(module)` → `{ module, index: 0, screen: "play" }`;
  `next()` → `index + 1`, raises `finished[module]`, and sets `screen: "done"` past the last table.
- `persist` key `food-sort-progress`, no `version`. `partialize` keeps only `finished`. `merge`
  runs `numberMap(asRecord(persisted)?.finished, MODULE_IDS, 0, MAX_TABLES)` from
  `@shared/utils/persisted`, so unknown modules and out-of-range numbers are dropped.

Local state in `SortingBoard`: `filled` (ids placed), `cheer` (chef hop, 700 ms), `puffAt`
(slot that bursts), `eating`, `breakOn` (FigureBreak up), `finished` (Next shown), `hand`
(TeachingHand path), `touched` (child has picked something up).

### 4.3 Data model

All in `constants/activities.ts`:

- `Item { id, art: ArtId, size?: "big" | "small", word }` — no `size` means middle size.
- `Slot { item, given? }` — `given` = already in place (worked example); otherwise it is drawn
  as a silhouette and waits to be filled. Built with the helpers `it`, `given`, `wants`.
- `Bin { id, look: BinLook, aria, slots }` — `BinLook` = `plate | tray | card | panel | row-yellow | row-green | row-red | row-orange`.
- `Activity { id, scene, layout: "pair" | "rows", helper: "chef" | "chef-corner" | null, bins, loose, cardColours? }`.
  `loose` is the order the loose things lie in. `cardColours: false` (only `four-colours`)
  removes the coloured border from bank cards.
- `FoodModule { id, label, preview, aria, activities }`; `MODULES`, `MODULE_IDS`,
  `moduleById(id)` (falls back to the first module), `ACTIVITIES` (flat list),
  `MAX_TABLES` (longest module, 4 — the ceiling used by the store's `merge`).

The answer is never stored separately. `homeOf(activity, itemId)` (`:712`) finds the bin
holding a non-given slot with that item id: a thing belongs where its silhouette is.
`rowColourOf` (`:718`) derives a bank card's border colour from its home row's look.
`itemsOf` (`:705`) indexes every item by id.

Spoken intro per table: `tableIntro(activity, index)` (`:687`) returns
`MODULE_START[module]` on the module's first table (`instr-food-colours|shapes|sizes|kitchen`)
plus `TABLE_ASK[activity.id]` for the four kitchen tables (`instr-food-toys|drink|hot|fruit`).

**Self-check.** `checkActivity(activity)` (`:729`) returns a list of problems (empty = fair):
duplicate item ids; `loose` is not exactly the set of empty silhouettes; a loose thing with no
home; a bin with nothing left to fill. **Nothing in the repository calls it** — not the game,
not a test, not a script under `scripts/`. It was run from an outside harness when the tables
were written (see section 10). Today it must be run by hand: run it over `ACTIVITIES`
yourself after changing data.
It does not check that two empty silhouettes in different bins are the same picture at the
same size (that would make a correct-looking drop count as wrong).

### 4.4 Component tree

```
FoodSortGame
└─ GameStage > .sf-root
   ├─ CandyDefs (gradients for VOCAB_ART fruit), KitchenBackdrop
   └─ AnimatePresence
      ├─ SplashScreen {onStart, onExitPortal}
      │    NavPillButton "Back to Games", title card, FoodPreview (PlateOf ×2, Helper, TeachingHand), Play button
      ├─ PickScreen {finished, onPick, onBack} → ChoiceScreen<ModuleId> (tone "kitchen")
      ├─ SortingBoard {activity, index, total, first, onNext, onBack, onExitPortal}
      │    NavPillButton "Back", .sf-leave "Back to Games", top bar (round n/total + ProgressBar),
      │    .sf-board: bins (renderBin → slots → FoodArt / silhouette / Burst) + Helper + loose (renderLoose),
      │    drag ghost, TeachingHand, FigureBreak (big chef), Next button
      └─ GameEnd { world: .sf-done-helper > Helper cheer, cheerId, thenId: "instr-sort-done" }
```

`FoodArt { art }` switches: `apple-green` → counting kit's `Thing theme="apple"`; cookies →
`ShapeGlyph` in `"mango"` hue plus chocolate-chip SVG; `shape-*` → `ShapeGlyph` in `"sky"`;
everything else → `VOCAB_ART[art]` (`apple-red` maps to `"apple"`).

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `useGameLesson`, `useHowToPlay().gate`.
- `ChoiceScreen` (module picker), `NavPillButton` (Back pills, tone `kitchen`), `ProgressBar`, `GameEnd` (the end).
- `useDragDrop` (drag with a CSS-variable ghost, `.pl-drag-ghost`), `registerTarget`, `toRootPoint` (`@shared/utils/pointer`).
- `TeachingHand` + `handDelay` / `markHandShown` from `useIdleHand` (the board times its own hand).
- `FigureBreak` (dim + chef rises), `Burst` (confetti puff per slot), `useScheduler` (timers cleared on unmount), `cssVars`.
- `useSayOnEnter`, `playClip`, `sayAfter`, `wordClip`, `cheerFor`, SFX from `@shared/audio/sfx`.
- Art: `KitchenBackdrop` (`@shared/worlds`), `CandyDefs` and `VOCAB_ART` (`@shared/art/candy`), `Plate` and `Thing` (`@shared/art/counting/CountingArt`), `ShapeGlyph` (`@shared/art/shapes`), `Picture` (`chef`), icon parts from `@shared/components/icons/IconParts`.
- Not built on a kit.

## 5. Round lifecycle

For one table (`SortingBoard`):

1. Mount (keyed by `activity.id`). `useSayOnEnter(tableIntro(activity, index))` says the
   module rule (first table only) and the kitchen question, 450 ms in, queued.
2. Hand: an effect (`SortingBoard.tsx:227`) re-arms on every placement and every pick-up. It
   waits `handDelay()` (0 for the game's first hint, 10 s after), calls `showNextMove()` (first
   unfilled loose thing → its home bin, measured with `getBoundingClientRect` + `toRootPoint`),
   `markHandShown()`, and measures again at `SETTLED_MS` (900 ms) once the table has arrived. On
   the first table, untouched, it also queues "Watch carefully!" (`instr-watch-carefully`) at
   `WATCH_AFTER_MS` (500 ms). A window `resize` listener re-measures while a hand is up.
3. Pick-up: `startDrag` → `useDragDrop.start`; sets `touched`, hides the hand, `playPickUpSound`.
4. Drop: `drop(item, target, info)` (`:142`). Ignored if the press never moved, there is no
   target, or the table is complete. Wrong bin → `playIncorrectSound`, `instr-try-again`, the bin
   element shakes with WAAPI (`SHAKE`, 400 ms, no React render). Right bin → `playSnapSound`,
   the item's word through `wordClip`, `filled` grows, `puffAt` set (a `Burst` of 24 squares),
   chef hops 700 ms. `DROP_SLOP_PX = 28` widens every bin.
5. Last thing: on `apples` the chef eats (`EAT_MS` 1700, starting at 450 ms). Then
   `playCelebrationSound`, `sayAfter(cheerFor(activity.id))`, `FigureBreak` for `BREAK_MS`
   (2400 ms), then `finished` shows the Next/Finish button.
6. Next: `onNext` = store `next()`. The store raises `finished[module]`; past the last table it
   switches to `done`. `FoodSortGame` keys the play screen by the new `activity.id`, so the next
   table mounts clean.
7. Done: `GameEnd` plays `cheerFor(moduleId)`, `playCelebrationSound`, then
   `instr-sort-done`. Replay in the Library's report remounts the game on the splash.

Saved: only `finished` (shown on the picker as "Colours · 2 / 4").

## 6. Lessons (split games only)

- `FoodSortGame` reads `useGameLesson()` and keeps it only if it is one of `MODULE_IDS`
  (`lesson`).
- The lesson still opens on the title (`onEnter` → `splash`; `LESSON_HOME_GAMES` contains
  `food-sort`). The title's Play calls `gate(() => begin(lesson), lesson)` — the How to Play card
  for that module, then straight into its first table. No picker.
- A board's Back (`back`) goes to the splash instead of the picker.
- History: `handlePop` sends `menu`/`pick` to the splash and restarts the lesson module if the
  store holds another module (e.g. after playing another lesson of this game).

## 7. Audio

Clip ids (all in `src/playlab/shared/audio/manifest.json`, all MP3s present):

- Screens: `instr-tap-play` (splash), `instr-sort-pick` (picker).
- Table intros: `instr-food-colours`, `instr-food-shapes`, `instr-food-sizes`,
  `instr-food-kitchen` (`MODULE_START`), `instr-food-toys`, `instr-food-drink`, `instr-food-hot`,
  `instr-food-fruit` (`TABLE_ASK`) — `public/audio/instructions/food-*.mp3`.
- Board: `instr-try-again` (wrong place), `instr-watch-carefully` (first demonstration).
- The end: `cheerFor(moduleId)`, then `instr-sort-done`.
- Words: `wordClip(item.word)` (`@shared/audio/wordClips`). Every `word` used in the data has a
  clip: apple, banana, lemon, orange, grapes, zucchini, jam, pineapple, jelly, juice, cake, soup,
  pizza, milk, ball, car, drum (`name-*`), and circle, square, triangle, rectangle
  (`leo-shape-*`). A word without a clip is simply not said.
- Cheer: `cheerFor(activity.id)` — note `cheerFor` uses only the first letter of a string seed.
- SFX: `playPickUpSound`, `playSnapSound`, `playIncorrectSound`, `playCelebrationSound`, `playClickSound`.
- Music: the shared session music from `useGameSession` (silent on the splash).
- Screen text is typed in JSX ("Sorting Food", "What shall we sort?"), not taken
  from `clipText`; the spoken lines are not shown as text.
- Unrecorded clips: none found; there is no `NEW-CLIPS.json`.

## 8. Styling and layout

- One file, `styles/food-sort.css`, prefix `sf-` (grepped: no other CSS or TSX in `src/playlab`
  uses `sf-`). Shared picker classes are restyled under `.sf-pick .pl-cs-*`.
- One size unit, `--sf-item`, set on `.sf-play` (`clamp(44px, min(14vmin, 10vw), 104px)`) and on
  `.sf-home` (`min((100dvh - 100px) / 3.9, 58vw / 8.2, 80px)`). Every size, gap and border is a
  multiple of it. `.sf-thing--big` is 1.45×, `.sf-thing--small` 0.7×.
- Busy tables shrink the unit through classes built in JSX: `.sf-board--rows.sf-board--n4` and
  `.sf-board--pair.sf-board--n3` (from `sf-board--${layout}` and `sf-board--n${bins.length}`).
  Bin looks are `sf-bin--${look}`, scenes `sf-scene--${scene}`, bank borders `sf-card--${colour}`
  — grep for the template strings, not the full class names.
- Loose things keep a 48 px minimum tap box (`.sf-loose.sf-thing { width: max(48px, var(--sf-size)) }`).
- Silhouettes: `.sf-silhouette { filter: brightness(0) }` on the same drawing.
- Breakpoints: `(orientation: landscape) and (max-height: 500px)` (phones sideways, unit from
  `vh`, smaller corner chef), `(orientation: portrait)` (places stack, unit from `vw`), and
  `(orientation: portrait) and (max-height: 620px)` (4-row table at 32 px, 4-column bank).
  `prefers-reduced-motion` stops the title's two loops.
- z-index: board 2, top bar 3, slots 1, corner chef 1, Next button 35; `.sf-done-helper` (the end) 1. `FigureBreak` and the drag ghost bring their own layers.
- Keyframes: `sf-home-bob`, `sf-home-glow` (title screen only). The shake is WAAPI, not CSS.
- `.sf-play` reserves 68 px at the top for the pinned pills.

## 9. How to extend

- **Add a table to a module:** write a new `const X: Activity` in `constants/activities.ts`
  (unique `id`; `given(...)` for examples, `wants(...)` for silhouettes; `loose` = exactly the
  `wants` ids). Add it to the module's `activities` array in `MODULES`. Run
  `checkActivity` over `ACTIVITIES` by hand (nothing runs it today) and expect `[]` for every
  table. If a module grows past four
  tables, `MAX_TABLES` follows automatically; update the picker subtitle "Four tables in each"
  (`FoodScreens.tsx`) if needed.
- **Add a picture:** add the id to `ArtId`, make sure `FoodArt` can draw it (a `VOCAB_ART` key,
  or a new `case`). `VOCAB_ART` is `Record<string, Art>`, so a wrong key compiles and renders
  nothing. Give the item a `word` that `wordClip` knows, or it will be silent.
- **Add a module:** extend `ModuleId`, add a `FoodModule` to `MODULES`, add `MODULE_START[id]`
  and its clip in `manifest.json` + `public/audio/instructions/`, a `.sf-pick .pl-cs-btn--<id>`
  colour, How to Play lines in `howToPlay.ts` (`modules.<id>`), and, if it should be a lesson,
  a line in `gameLessons.ts` and `shelfTitles.ts`.
- **Add a voice line:** add it to `manifest.json` with its MP3 under `public/audio/`, then
  reference the id (`TABLE_ASK` for a per-table question).
- **New bin look:** extend `BinLook`, add `.sf-bin--<look>` CSS. A row look must start with
  `row-` for `rowColourOf` to colour bank cards, and needs `.sf-bank .sf-card--<colour>`.
- **Timings:** constants at the top of `SortingBoard.tsx` (`DROP_SLOP_PX`, `SETTLED_MS`,
  `WATCH_AFTER_MS`, `BREAK_MS`, `EAT_MS`), the 700 ms hop and 450 ms pre-celebration in `drop`.
- Keep in sync: data ↔ `checkActivity`; words ↔ `wordClips.ts`; module ids ↔ `gameLessons.ts`
  keys ↔ `howToPlay.ts` modules ↔ picker CSS variants.

## 10. Gotchas

- `checkActivity` is not run by anything in the repo. Fairness is only as good as the last
  time someone ran it by hand.
- `CandyDefs` must stay mounted once in the root (`FoodSortGame.tsx:113`); the `VOCAB_ART` fruit
  gradients reference it.
- `FoodArt` returns `null` for an unknown `VOCAB_ART` key: a typo shows an empty slot, not an error.
- The class names that matter most are built from data (`sf-bin--${look}`,
  `sf-board--n${n}`, `sf-scene--${scene}`, `sf-card--${colour}`); an "unused class" search will
  flag them wrongly.
- The chef only eats on the table whose id is `"apples"` (`SortingBoard.tsx:167`); renaming it
  silently drops the moment.
- The splash's `FoodPreview` shows a `TeachingHand` but does not call `markHandShown`, so the
  first in-game hint still appears at once. Keep it that way.
- Item ids only need to be unique inside one table (`gb` exists in two tables).
- Helper animation uses tweens for three keyframes (`Helper.tsx`); a spring would throw.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- `src/playlab/games/food-sort/constants/activities.ts:697` — `ACTIVITIES` (const). Safe to delete after a last grep.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/food-sort/constants/activities.ts:729` — `checkActivity()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `activities.ts:63 Slot`, `activities.ts:70 BinLook`, `activities.ts:81 Scene`, `activities.ts:618 FoodModule`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 15 lines, 2 copies: `src/playlab/games/food-sort/styles/food-sort.css:298-312` · `src/playlab/games/math-maze/styles/math-maze.css:290-304`

<!-- /AUTO:DEAD-CODE -->

- `checkActivity` (`constants/activities.ts:729`) has no caller in the repo, so the data is never
  actually checked; run it from a shared check script or a test. `ACTIVITIES` (`:697`, "for the
  checker and the stores") is used by nothing else, so keep it as the checker's input.
- Stale comments that describe code that is gone: `FoodSortGame.tsx:31-36` describes a local
  screen-transition constant that no longer exists (the shared `SCREEN_TRANSITION` is used);
  `constants/activities.ts:2` and `styles/food-sort.css:2` still say "five activities/tables"
  (there are 16).

### Duplication

The three sorting games (`food-sort`, `sort-it` — `../../sort-it/game-dev/README.md`,
`sort-two-ways` — `../../sort-two-ways/game-dev/README.md`) do **not** re-implement drag and drop:
all three use the shared `useDragDrop` and `registerTarget`, and each decides "right place" its
own way (`homeOf` silhouettes here, `object.group` in Sort It, `trayOf(criterion)` in Sort Two
Ways). The copying is in the code around the drag:

- Element-centre measuring: `components/SortingBoard.tsx:215-218` and
  `components/FoodPreview.tsx:76-79` re-write `getBoundingClientRect` + `toRootPoint`; the same
  helper exists as `centreIn` in `src/playlab/shared/kits/ng/components/NgKit.tsx:45` (and again
  in `sort-it/components/SortBoard.tsx:129-132`, `sort-two-ways/components/SortRound.tsx:161-166`).
  Move `centreIn` to `src/playlab/shared/utils/pointer.ts` and use it.
- Hand clock + resize re-measure: `components/SortingBoard.tsx:227-259` hand-rolls what
  `useHandAt(armed, resetKey, measure)` in `src/playlab/shared/hooks/useHandBetween.ts:25` does
  (idle wait, rAF measure, resize). Sort Two Ways does the same at `SortRound.tsx:288-317`.
- Confetti: `CONFETTI_COLORS` + the `confettiPieces` memo + `.sf-confetti` CSS
  (`components/SortingBoard.tsx:66,132-138`, `styles/food-sort.css:79-85`) are a verbatim copy of
  `sort-it/components/SortBoard.tsx:48,157-163` + `sort-it.css:278-284`, and of the shared
  `ConfettiPuff` in `src/playlab/shared/art/counting/Placement.tsx:18-40`. Give `ConfettiPuff`
  `reach`/`size`/`gravity` props and use it.
- Screen router, store and screens: `FoodSortGame.tsx` and `sort-it/SortItGame.tsx` are the same
  machine (`toBucket` `:25-29` vs `:20-24`; lesson-aware `handlePop` `:67-77` vs `:53-63`;
  `begin`/`next` in `foodSortStore.ts:40-51` vs `sortStore.ts:31-42`; `SplashScreen` /
  `PickScreen` in `FoodScreens.tsx` vs `SortScreens.tsx`, same clips). A lesson-routing
  fix has to be made twice. Extract a small shared module-picker shell (store factory +
  `handlePop` helper) or move both onto the NgShell kit's `createModuleStore`.
- `components/SortingBoard.tsx:56-63,150` — the `SHAKE` keyframes + `el.animate(SHAKE, 400 ms)`
  re-implement `shake(el)` from `src/playlab/shared/utils/shake.ts` (same WAAPI side-to-side
  shake, 340 ms). Call the shared one.
- Pick-up handler (`SortingBoard.tsx:194-202`) and wrong-drop response
  (`playIncorrectSound` + `instr-try-again`, `:146-151`) match `sort-it/components/SortBoard.tsx:205-213`
  and `:172-176`. They would fold into a shared `useSortBoard` hook if the three boards are ever
  merged.

### Oversized / mixed responsibilities

- `components/SortingBoard.tsx` — `SortingBoard` is ~360 lines (`:100-462`) and holds the drop
  verdict, the end-of-table timer chain (eat → cheer → break → Next), the hand clock, resize
  listener and all rendering. Split: hand into `useHandAt` (shared), the end sequence into a
  small `useTableFinish` hook, `renderBin`/`renderLoose` into memoised components.
- `constants/activities.ts` (741 lines) mixes table data, module metadata, intro-line lookup,
  readers and the checker. Moving the readers + `checkActivity` to `constants/rules.ts` would
  leave a pure data file.

### Security

None found. Client-only game; the one persisted store (`food-sort-progress`) is validated in
`merge` with `numberMap`. No `innerHTML`, `eval`, URL input, `window.open`, `postMessage` or
fetches.

### Other issues noticed

- `components/SortingBoard.tsx:172` — `cheerFor(activity.id)` seeds on the first letter only, so
  the three `c…` tables (`colours`, `cookies`, `circle-triangle`) and the `f…`/`t…`/`b…` tables
  share a cheer. Low; pass a number (e.g. module index × 4 + table index) for more variety.
- `components/SortingBoard.tsx:227-251` — the hint clock restarts only on a pick-up or a
  placement, not on any touch, so a child tapping around still gets the hand after 10 s. The
  shared `useIdleHand` resets on every pointerdown. Low.
