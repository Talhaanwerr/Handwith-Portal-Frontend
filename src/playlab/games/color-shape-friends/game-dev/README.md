# Rainbow Shapes — developer notes

> Folder: `src/playlab/games/color-shape-friends/` · Root: `ColorShapeFriendsGame.tsx` (`export function ColorShapeFriendsGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

The card title is "Rainbow Shapes"; the folder, game id and older comments still say
"Color & Shape Friends". Both names mean this game.

## 1. What the child does

Everything happens in Berry's playroom (a painted wall, bunting, a window, an art shelf, a
wooden floor with a rug). Berry is an original red furry character who hosts every screen.

The title screen says "Hi! I'm Berry. Welcome to Rainbow Shapes!" and "Pick a game!", and
shows three big cards. Each card has a small picture of its activity:

- **Colors** (6 rounds). Berry holds up a paint splat. Four tiles stand on a shelf-table,
  and each has a different colour and a different shape. The child taps the tile with
  Berry's colour ("Find the red one!"). The targets are red, blue, yellow, green, purple
  and orange.
- **Shapes** (6 rounds). Berry holds up a shape outline in plain ink. Three easels show
  three different shapes in three different colours. The child taps the matching shape
  ("Tap the triangle!"). The targets are triangle, circle, square, star, heart and
  rectangle.
- **Sorter** (4 boards). A wooden board has four holes, each ringed in a colour. Four cubes
  wait in a toy box. The child taps a cube to lift it ("Red block!") and then taps the
  hole with the same colour ring ("It fits!").

A wrong tile shakes, gets a red cross and can't be tapped again. Berry names what was
tapped ("That one is blue.") and asks the question again. A wrong hole in the Sorter
shakes and Berry says "Oops, not that hole. Try another one!". The cube stays lifted and
nothing is crossed out. Each wrong tap counts as a miss.

After the last round a star card appears with confetti, a cheer, the module's done line
("You know your colors!") and a fanfare. Stars are 3 for no misses, 2 for up to 3 misses,
and 1 for more. The card's buttons are Play again, Choose another (not shown in a lesson)
and Back to Games.

## 2. How it is wired into the portal

| Where                                                                | What                                                                                                                                                 |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts:260`                                         | id `color-shape-friends`, title "Rainbow Shapes", `category: "cognitive"`, route `/play/color-shape-friends`; shown                                  |
| `src/constants/gameLessons.ts:95`                                    | split into `color-shape-friends-colors` ("Rainbow Colours"), `-shapes` ("Rainbow Shapes") and `-sorter` ("Shape Sorter"); each key opens that module |
| `src/constants/shelfTitles.ts:190`                                   | "Colours & Painting" (creativity), after `color-paint`                                                                                               |
| `src/features/super-admin/library/GamePlayer.tsx:438`                | `"color-shape-friends"` → `ColorShapeFriendsGame` (lazy)                                                                                             |
| `src/playlab/shared/constants/howToPlay.ts:172`                      | `default` plus `modules.colors` / `shapes` / `sorter`; in `GATED_GAMES` (`:911`) and `LESSON_HOME_GAMES` (`:1074`)                                   |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:175`, `:291` | `ColorShapeFriendsIcon`                                                                                                                              |
| `src/playlab/playlab.css:85`                                         | `@import "./games/color-shape-friends/styles/color-shape-friends.css"`                                                                               |
| `public/audio/friends/`                                              | 48 mp3 voice clips. `block-black` and `block-white` belong to the bricks kit, see section 7.                                                         |
| `public/games/color-shape-friends/`                                  | none                                                                                                                                                 |

## 3. File map

| File                                        | Purpose                                                                                                             |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `ColorShapeFriendsGame.tsx` (186)           | Root: session/history, lesson key, Playroom, screen router, HUD, pills                                              |
| `store/colorShapeFriendsStore.ts` (77)      | zustand store: screen, module, round, misses and best stars (persisted)                                             |
| `constants/rounds.ts` (421)                 | Modules, colour/shape/sorter round data (dealt, not hand-typed), prompts, `starsFor`, self-check run in development |
| `components/HomeScreen.tsx` (138)           | Title screen: Berry and the module cards with miniatures and best stars, gated by How to Play                       |
| `components/TapRound.tsx` (127)             | One Colors or Shapes round: the held card and the tiles on the table or easels                                      |
| `components/SorterRound.tsx` (185)          | One Sorter board: tap a cube, then tap a hole                                                                       |
| `components/CompleteScreen.tsx` (118)       | Star card: cheer, done line, fanfare, confetti and the three buttons                                                |
| `components/Hud.tsx` (69)                   | Top plate: the "Rainbow Shapes" title on home, the prompt, the progress bar                                         |
| `components/ShapeTapButton.tsx` (84)        | One memoised tappable tile (idle / wrong / found)                                                                   |
| `components/HeldCard.tsx` (41)              | The card Berry holds: a colour splat or an ink shape outline                                                        |
| `components/Friends.tsx` (312)              | `BerryArt` and `SplashArt` SVG characters with moods, blinking and a `still` mode                                   |
| `components/ColorShapeFriendsIcon.tsx` (34) | Library card picture                                                                                                |
| `styles/color-shape-friends.css` (1209)     | All `csf-` styles, including the shared Playroom's styles (see 8 and 11)                                            |

There are no notes files (`NEW-CLIPS.json`, `HOW-TO-PLAY.json`, `cards/`).

## 4. Architecture

### 4.1 Screen flow

```
           begin(module)                 nextRound() after the last round
  home ─────────────────────▶ play ─────────────────────────────▶ complete
   ▲   (card → gate → begin)   │  ▲ nextRound() = next round           │
   │                           │  └───────────────────────────────────┤ Play again → begin(module)
   └──── goHome() ◀────────────┴── Back pill / Choose another ◀───────┘
```

- `screen` lives in the store. The changes are made by `begin` (HomeScreen card, CompleteScreen
  Play again, history forward in a lesson), `nextRound` (TapRound/SorterRound `onSolved`) and
  `goHome` (Back pill, Choose another, history back, entry).
- `useGameSession` (root `:87-94`):
  - `step: toBucket(screen)`: `home` → `"menu"`; `play` and `complete` → `"play"`.
  - `onHistoryPop: handlePop`: `"menu"` → `goHome()`. A forward to `"play"` calls `begin(lesson)`
    only inside a lesson. In the whole game a forward does nothing and the title screen stays.
  - `onEnter: goHome`: always enter through the title screen, a lesson too.
  - `silentScreen: "home"`: music starts once the screen first leaves home.
- The screens cross-fade in `AnimatePresence initial={false}` with `SCREEN_TRANSITION`, without
  `mode="wait"`. Play is keyed `` `${active}-${round}` ``, so every round mounts fresh.

### 4.2 State

`src/playlab/games/color-shape-friends/store/colorShapeFriendsStore.ts`, `useColorShapeFriendsStore`:

| Field / action  | Meaning                                                                                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `screen`        | `"home" \| "play" \| "complete"`                                                                                                                               |
| `module`        | `ModuleId`, default `"colors"`                                                                                                                                 |
| `round`         | index of the round being played in `module`                                                                                                                    |
| `misses`        | wrong taps in this run; the stars come from it                                                                                                                 |
| `best`          | best stars ever per module (shown on the title cards)                                                                                                          |
| `goHome()`      | `screen: "home"`                                                                                                                                               |
| `begin(module)` | `screen: "play"`, that module, `round: 0`, `misses: 0`                                                                                                         |
| `addMiss()`     | `misses + 1`                                                                                                                                                   |
| `nextRound()`   | Acts only while `screen === "play"`. Moves to the next round, or after the last one sets `screen: "complete"` and `best[module] = max(starsFor(misses), old)`. |

The store uses `persist` with the name `color-shape-friends-progress` and no `version`.
`partialize` keeps only `best`. `merge` (`:63-74`) keeps only `isModuleId` keys whose values
are numbers from 1 to 3 (rounded) and drops everything else.

Local state:

- `TapRound`: `wrongIds` (crossed-out tiles) and `solved`.
- `SorterRound`: `placed` (slot id → block id), `selected` (the lifted block) and `shakeSlot`.
- `Friends.tsx`: `useBlink` keeps a blink flag on a hashed `setTimeout` loop that is cleared on unmount.

### 4.3 Data model

Everything is in `src/playlab/games/color-shape-friends/constants/rounds.ts`.

- `ModuleId` = `"colors" | "shapes" | "sorter"` (`:27`). `MODULES` (`:42`) holds `{id, name, tag, aria,
clip, doneClip}`. `moduleInfo` and `isModuleId` sit at `:73-79`.
- **Tap rounds** (`TapRound` = `{id, clip, prompt, criterion, options}`):
  - Rounds are _dealt_: `dealt(items, seed)` (`:147`) is a fixed shuffle on the shared `unit()`
    hash, so there is no `Math.random`. `placed(answer, others, at)` (`:155`) puts the answer at a
    hand-set slot.
  - `COLOR_ROUNDS` (`:176`): 6 targets from `COLOR_TARGETS` (`:163`). Each round has 3 distractor
    hues from `ALL_HUES` (seed `100+i`) and 4 shapes from `TILE_SHAPES` (seed `200+i`). The answer
    slot comes from `COLOR_SLOTS = [1,3,0,2,3,1]`. The clip is `friends-find-<colour word>`.
  - `SHAPE_ROUNDS` (`:221`): 6 targets from `SHAPE_TARGETS` (`:200`). Each round has 2 distractors
    from `EASEL_SHAPES` without the target's `TOO_CLOSE` twin (square ↔ rectangle), 3 hues (seed
    `500+i`), and `SHAPE_SLOTS = [0,2,1,2,0,1]`. The clip is `friends-tap-<shape>`.
  - `prompt` is always `clipText(clip)`, so the plate and the voice can't disagree.
  - The answer is never stored: `answerFor(round)` (`:142`) finds the one option that matches
    `criterion`.
  - `TAP_ROUNDS` (`:242`) maps `colors` / `shapes` to these lists. `HUE_WORDS` (`:106`) turns the
    palette ids (`cherry`, `sky` …) into words (`red`, `blue` …).
- **Sorter boards** (`SorterBoard` = `{id, slots, blocks}`):
  - `BLOCK_COLORS` (`:251`) is its own palette of 8 hues with fill and edge colours.
  - `SORTER_BOARDS` (`:291`) has `BOARD_COUNT = 4` boards. Each board deals 4 hues (seed `700+i`)
    and lays the blocks out by the fixed derangement `SCRAMBLE = [2,0,3,1]`, so no block starts
    over its own hole.
- `roundCount` (`:302`), `promptFor` (`:306`) and `starsFor` (`:312`: 0 misses → 3, ≤3 → 2,
  else 1).
- **Self-check:**
  - `checkTapRound` (`:324`) checks: unique ids; the prompt and every wrong-tap clip are in the
    manifest; exactly one option matches; all colours and all shapes differ; the round asks about
    one property only.
  - `checkSorterBoard` (`:347`) checks: 3–4 holes with distinct hues; the blocks fit the holes; no
    block starts over its hole; every `friends-block-*` clip exists.
  - `checkAllRounds` (`:371`) runs both, checks the fixed clips, and uses `noRepeats` (`:363`) so no
    target, answer position or sorter colour set comes twice in a row.
  - **It runs on its own, but only in development:** `rounds.ts:416-421` calls it when the module
    is first imported (`process.env.NODE_ENV !== "production"`) and `console.error`s any problems.
    This is the one game in this group that runs its check. Nothing runs it in production, CI or
    tests, and a failing check does not stop a build. After a data edit, reload the game under
    `next dev` and look at the browser console.

### 4.4 Component tree

```
ColorShapeFriendsGame
└─ GameStage > .csf-root[data-screen][data-module]
   ├─ Playroom (@shared/worlds/Playroom), mounted once
   ├─ AnimatePresence
   │  ├─ HomeScreen {best, only = lesson, onPick = begin}
   │  │  ├─ BerryArt mood="idle"
   │  │  └─ module card ×1–3 → Miniature (ShapeGlyph | EaselArt | MiniCube) + StarRow
   │  ├─ [play, key active-round]
   │  │  ├─ TapRound {module, round, onMiss = addMiss, onSolved = nextRound}
   │  │  │  ├─ BerryArt point|cheer + HeldCard (kind color | shape)
   │  │  │  └─ ShapeTapButton ×4 on .csf-table (colors) | ×3 in EaselArt easels (shapes)
   │  │  └─ SorterRound {board, onMiss, onSolved}
   │  │     ├─ BerryArt idle|point|cheer
   │  │     ├─ .csf-slot motion.button ×4 (Cube when filled)
   │  │     └─ .csf-block button ×4 in the toy box (Cube)
   │  └─ CompleteScreen {module, stars, onAgain, onChoose?, onExitPortal}
   │     ├─ Confetti 48, BerryArt + SplashArt mood="cheer"
   │     └─ card: cheer text, "<name> · N rounds", StarRow, buttons
   ├─ Hud {prompt, showTitle, progress}, on home and play only
   └─ NavPillButton: "Back to Games" (home) | "Back" + .pl-exit-pill "Back to Games" (play)
```

### 4.5 Shared code used

| Shared piece                                                                                                                      | Used for                                                                |
| --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `GameStage`, `NavPillButton` (tone `kitchen`, surface `strong`)                                                                   | Stage and the top pills                                                 |
| `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`                                                                             | History buckets, music, cross-fades, the portal exit                    |
| `useGameLesson` (`@shared/lesson/GameLesson`)                                                                                     | Lesson key → one module                                                 |
| `useHowToPlay().gate` (`@shared/components/ui/HowToPlayGate`)                                                                     | How to Play card before a module starts, per module id                  |
| `useSayOnEnter`, `useScheduler`                                                                                                   | Round prompts, and the next-round and shake timers (cleared on unmount) |
| `@shared/audio/voice` (`playClip`, `sayAfter`, `stopVoice`, `clipText`), `@shared/audio/sfx`, `cheerFor`                          | Voice, sound effects, plate text, the cheer                             |
| `@shared/worlds/Playroom`, `EaselArt` (`@shared/worlds/SceneDecor`)                                                               | The room and the easels                                                 |
| `ShapeGlyph`, `Tick`, `Twinkle` (`@shared/art/shapes/ShapeArt`); `HUES`, `SHAPE_PATHS` (`@shared/art/shapes/shapes`); `CrossMark` | Tiles, the held card, wrong and right marks                             |
| `StarRow`, `ProgressBar`, `Confetti`, `Burst`                                                                                     | Stars, HUD bar, celebration, tile sparkle                               |
| `unit` (`@shared/utils/hash`), `asRecord` (`@shared/utils/persisted`), `cssVars`                                                  | Dealing rounds, the persisted merge, cube colours                       |
| `Diorama`, `At`, `Hand` (`@shared/components/icons/IconParts`)                                                                    | Library icon (sized with Tailwind, so it doesn't need `playlab.css`)    |

Not used: `useIdleHand`, `TeachingHand`, `useDragDrop`, `ChoiceScreen`. The game is tap-only
and has no hint hand.

## 5. Round lifecycle

**Colors / Shapes (`TapRound`)**

1. The root mounts a fresh `TapRound` for `TAP_ROUNDS[active][round]`. The HUD plate shows
   `promptFor(active, round)` and the progress bar shows `round / total`.
2. `useSayOnEnter([round.clip])` queues the question. On round 1 it waits behind the card's
   `playClip(m.clip)` ("Colors! Find the color.").
3. Berry points (`mood="point"`) and holds up `HeldCard` for `answerFor(round)`.
4. `tap(option)` (`TapRound.tsx:50`) ignores taps after the round is solved and on crossed-out
   tiles.
   - **Right:** `playCorrectSound()`, then `stopVoice()` (drops a waiting re-ask) and
     `setSolved(true)`. The tile turns `found` (`Burst` and `Tick`), Berry cheers, the held card
     goes, and `schedule(onSolved, NEXT_MS = 1100)` runs.
   - **Wrong:** `playIncorrectSound()`, then `playClip(wrongClipFor(module, option))` ("That one
     is blue.") and `sayAfter(round.clip)` (asks again). `onMiss()` runs and the id goes into
     `wrongIds`. The tile shakes once, shows `CrossMark` and is disabled.
5. `onSolved` is the store's `nextRound`: the next round index, or `complete` after the last.

**Sorter (`SorterRound`)**

1. `useSayOnEnter` plays `friends-sorter-prompt`, plus `friends-sorter-how` on the first board
   only (`SorterRound.tsx:67-69`).
2. `tapBlock` (`:71`) plays the click sound. When a block is lifted it says `friends-block-<hue>`,
   then toggles `selected`. Berry points while a block is lifted, and the board gets
   `csf-sorter--armed`.
3. `tapSlot` (`:82`) ignores filled holes and taps with nothing lifted.
   - **Match:** `playSnapSound()` and "It fits!". The block springs into the hole. When every
     hole is filled, Berry cheers and `schedule(onSolved, 1100)` runs.
   - **No match:** `playIncorrectSound()`, "Oops, not that hole…" and `onMiss()`. The hole
     shakes for 420 ms (`shakeSlot`) and the block stays lifted.

**End of a module.** `CompleteScreen` gets `stars = starsFor(misses)`. The best stars were
already saved by `nextRound`. Its effect chains `playClip(cheerFor(module))` → `sayAfter(doneClip)`
→ `playFanfare()`, and a `live` flag stops the chain if the screen is left. Only `best` is
persisted; a run in progress is not.

## 6. Lessons

- `const lessonKey = useGameLesson()`. Then
  `lesson = MODULES.find(m => m.id === lessonKey)?.id` (root `:75-76`), so an unknown key acts as
  the whole game.
- The game is in `LESSON_HOME_GAMES`, so a lesson opens on the game's own title screen.
  `HomeScreen` gets `only={lesson}` and shows just that module's card (`HomeScreen.tsx:102`).
  Tapping it runs `gate(start, m.id)`: that module's How to Play card first, then round 1.
- In a lesson:
  - The Back pill returns to the title screen (aria "Back to the title screen").
  - `CompleteScreen` gets `onChoose={undefined}`, so there is no "Choose another" (root `:134`).
  - A history forward re-runs `begin(lesson)`.
- Best stars are shared between the lesson and the whole game (one store, one persist key).

## 7. Audio

- All voice clips are `friends-*` in `src/playlab/shared/audio/manifest.json` (around
  lines 6528–6760), with files in `public/audio/friends/`. All 48 are recorded.
  - `friends-welcome`, `friends-pick-a-game`
  - `friends-mode-{colors,shapes,sorter}` (card tap) and `friends-done-{colors,shapes,sorter}`
    (finish card)
  - `friends-find-{red,blue,yellow,green,purple,orange}`, `friends-tap-{triangle,circle,square,star,heart,rectangle}`
  - `friends-is-<colour word>` ×7 (pink too) and `friends-is-<shape>` ×7 (diamond too). Any hue
    in `ALL_HUES` or any tile shape can be a wrong pick.
  - `friends-sorter-{prompt,how,fits,wrong}`
  - `friends-block-<hue>` ×10. Eight are used here. `friends-block-black` and `friends-block-white`
    are used by `src/playlab/shared/kits/bricks/geometry.ts:33-34`.
- Clip ids are built from data in `wrongClipFor` (`rounds.ts:120`), `blockClipFor` (`:125`) and
  the round builders. `checkAllRounds` reports a missing one in development.
- `clipText` supplies the plate text (`prompt`, `HOME_PROMPT`, `SORTER_PROMPT`) and the star
  card title (`clipText(cheer) || "Great job!"`).
- `cheerFor(module)` picks the cheer (see section 11; it is fixed per module).
- Sound effects: `playClickSound`, `playCorrectSound`, `playIncorrectSound`, `playSnapSound`,
  `playFanfare`.
- Music: from `useGameSession` once the screen leaves home.
- No `NEW-CLIPS.json`; nothing is waiting to be recorded.

## 8. Styling and layout

- **File and prefix.** The only file is
  `src/playlab/games/color-shape-friends/styles/color-shape-friends.css` (1209 lines), with the
  prefix `csf-`. The header says the prefix is unused elsewhere. That is no longer true:
  - Lines 41–146 style the shared `Playroom` (`.csf-room`, `.csf-wall`, `.csf-bunting`,
    `.csf-window`, `.csf-artshelf`, `.csf-wainscot`, `.csf-floor`, `.csf-rug`).
  - number-hunt and on-off render that Playroom too and set `--csf-floor-h` / `--csf-wainscot-h`
    (`number-hunt.css:14-15`, `on-off.css:69-70`, `:604`).
- **Units.**
  - The base sizes use `clamp()` with `vmin` / `vh` (`--csf-tile`, `--csf-block`, `--csf-guide-h`,
    `--csf-floor-h`), so they follow the shorter side.
  - `.csf-root` has `container-type: size` (`:30`). The tall and upright layouts switch to `cqh`
    / `cqw`, and the tall-landscape layout also uses `--csf-avail`
    (`calc(100cqh - var(--csf-top) - var(--csf-stand))`, `:965`).
- **Layouts:**
  - Base: short landscape and the default.
  - `@media (orientation: landscape) and (min-height: 560px)` (`:960`): tablets and desktops. The
    four Colors tiles go 2 × 2 on a two-tier shelf.
  - `(orientation: landscape) and (max-height: 360px)` (`:1042`): phones; keeps the easels clear of
    the window.
  - `(orientation: portrait)` (`:1064`): its own layout. The floor is high, Berry stands
    bottom-left and the plate drops below the pills.
- **z-index:**
  - `.csf-room` 0, `.csf-hud` 15.
  - Inside the stage: `.csf-held` 2, `.csf-table-items` 1, `.csf-tile-tick` 2,
    `.csf-block--selected` 2.
  - Star card: `.csf-done-card` 2, `.csf-done-friend` 1.
  - The tall and portrait layouts put the shelf tiers behind the tiles at -1 / -2.
- **Motion** is framer-motion:
  - The tile shake is an `x` keyframe over 0.4 s and the hole shake 0.36 s; cards stagger in;
    Berry bounces on `cheer`.
  - Arm swings rotate around `transform-origin` points set with `!important` (`:268-279`).
  - `still` turns all of this off for the Library icon.
  - The file has no `prefers-reduced-motion` rules.

## 9. How to extend

- **Add a Colors round.**
  1. Append a hue to `COLOR_TARGETS` (`rounds.ts:163`) and a slot to `COLOR_SLOTS` (`:174`). The
     two arrays must be the same length.
  2. The hue needs a `HUE_WORDS` word and a recorded `friends-find-<word>` clip.
  3. Don't repeat the previous target or answer slot.
  - The round count, progress bar and "N rounds" text follow `roundCount`.
- **Add a Shapes round.**
  1. Append to `SHAPE_TARGETS` (`:200`) and `SHAPE_SLOTS` (`:219`).
  2. The shape needs a `SHAPE_PATHS` entry, a place in `EASEL_SHAPES`, and the clips
     `friends-tap-<shape>` and `friends-is-<shape>`.
  3. Add look-alike pairs to `TOO_CLOSE`.
- **Add a tile colour.** Add it to the shared `HUES`, to `HUE_WORDS` and `ALL_HUES`, and record
  `friends-is-<word>`. Any hue in `ALL_HUES` can turn up as a distractor.
- **Sorter.**
  - Board count: `BOARD_COUNT` (`:287`).
  - Holes per board: change `SCRAMBLE` (`:289`) to a derangement of the new size. The check
    allows 3–4.
  - A new block colour: add it to `BLOCK_COLORS` (`:251`) and record `friends-block-<hue>`.
- **Seeds.** Changing a seed or the order of a source array reshuffles every round dealt from it.
  Recheck the answer slots afterwards.
- **Add a module.** Keep these in sync:
  - `ModuleId` (`:27`), `MODULES`, `isModuleId` (`:77`), `roundCount` and `promptFor`
  - the root's render branch (`ColorShapeFriendsGame.tsx:122-125`)
  - `Miniature` in `HomeScreen.tsx`, and `.csf-card--<id>` / `.csf-mini--<id>` in the CSS
  - `modules.<id>` in `howToPlay.ts:172`
  - the split in `gameLessons.ts:95` and the `range` in `shelfTitles.ts:190`
  - the `friends-mode-<id>` and `friends-done-<id>` clips
- **Add a voice line.** Add the mp3 under `public/audio/friends/` and a manifest entry with its
  `text`. The plate shows `clipText`.
- **Timings and difficulty.**
  - `NEXT_MS` is set in two places (`TapRound.tsx:32`, `SorterRound.tsx:31`).
  - Hole shake: `420` (`SorterRound.tsx:100`).
  - Star thresholds: `starsFor` (`rounds.ts:312`).
- **Checking the data.** `checkAllRounds` runs by itself only under `next dev`, when
  `rounds.ts` first loads, and it only logs. After any data or clip change, open the game in
  development and make sure the console shows no
  `[color-shape-friends] round data failed its own check` error. Nothing checks it in CI.
- **Keep in sync:** round data ↔ the check ↔ manifest and mp3 files ↔ How to Play text ↔
  `Miniature` pictures ↔ the static `ColorShapeFriendsIcon`.

## 10. Gotchas

- **The Playroom styles are shared.** Editing `.csf-room` … `.csf-rug`, or the `--csf-floor-h` /
  `--csf-wainscot-h` variables, also changes number-hunt and on-off.
- **Two `friends-block-*` clips belong to the bricks kit.** `friends-block-black` and
  `friends-block-white` look unused from this game, but the bricks kit plays them.
- **`tapRound && active !== "sorter"` (root `:122`) is not redundant.** The second test narrows
  `active` to `"colors" | "shapes"` for `TapRound`'s `module` prop.
- **The answer slots are hand-set.** If `COLOR_SLOTS` / `SHAPE_SLOTS` is shorter than its target
  list, `placed()` gets `undefined` and puts the answer first, without an error.
- **Exits must stop the voice.** The Back pill calls `stopVoice()` so a queued round prompt
  doesn't follow the child home. A new exit needs the same.
- **The card tap cuts the welcome short.** It calls `playClip(m.clip)`, and round 1's prompt
  queues behind that line (`HomeScreen.tsx:110`).
- **`HeldCard` must not give the answer away.** A colour card has no shape and a shape card
  has no colour (`HeldCard.tsx:11-13`).
- **History forward in the whole game is a no-op.** The history entry is `"play"` but the title
  screen stays.
- **No HUD on the star card.** The HUD unmounts on `complete`.
- **`cheerFor` reads only the first letter** of a string seed (`src/playlab/shared/audio/cheers.ts:38-41`).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `Friends.tsx:24 FriendMood`, `rounds.ts:29 ModuleInfo`, `rounds.ts:89 TapCriterion`, `rounds.ts:106 HUE_WORDS`, `rounds.ts:284 SORTER_PROMPT`, `rounds.ts:324 checkTapRound`, `rounds.ts:347 checkSorterBoard`, `rounds.ts:371 checkAllRounds`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 22 lines, 2 copies: `src/playlab/games/color-shape-friends/styles/color-shape-friends.css:1007-1022,1015-1037,1144-1158,1151-1173`

<!-- /AUTO:DEAD-CODE -->

- `checkAllRounds` (`src/playlab/games/color-shape-friends/constants/rounds.ts:371`) is **not**
  dead. It runs at module load in development (`rounds.ts:416-421`). It only `console.error`s,
  though, so a bad edit still builds and ships. Low. Fix: also call it from the shared check
  script or a test so CI fails on it.
- `src/playlab/games/color-shape-friends/ColorShapeFriendsGame.tsx:40-41`: a doc comment about
  cross-fading screens is attached to nothing; the next line is `HOME_PROMPT`. Low. Fix: move it
  above the `AnimatePresence` at `:110`, or delete it.
- `src/playlab/games/color-shape-friends/styles/color-shape-friends.css:2-4`: the header says the
  prefix is "unused by any other game" and points to `components/Playroom.tsx`, which no longer
  exists; the Playroom is `src/playlab/shared/worlds/Playroom.tsx`. Low. Fix: update the comment.

### Duplication

- `src/playlab/games/color-shape-friends/store/colorShapeFriendsStore.ts:63-74`: the
  hand-written `merge` loop does what
  `numberMap(asRecord(persisted)?.best, isModuleId, 1, 3)` (`src/playlab/shared/utils/persisted.ts:41`)
  already does. The only difference is that it rounds non-integers instead of dropping them. Low.
- `src/playlab/games/color-shape-friends/constants/rounds.ts:320`: `distinct` repeats
  `src/playlab/shared/kits/ng/constants/kit.ts:52`. Low. Fix: move it to a shared util.
- `NEXT_MS = 1100` is declared twice (`components/TapRound.tsx:32`, `components/SorterRound.tsx:31`).
  Low. Fix: export it once from `rounds.ts`.
- `rounds.ts:251-260` (`BLOCK_COLORS`) is a second hand-typed palette next to the shared `HUES`,
  and `components/ShapeTapButton.tsx:24-29` (`SPARKS`) types some of the same hex values again.
  Low.

### Oversized / mixed responsibilities

- `src/playlab/games/color-shape-friends/styles/color-shape-friends.css:41-146` holds the styles
  of the shared `src/playlab/shared/worlds/Playroom.tsx`.
  - number-hunt (`games/number-hunt/components/NhWorlds.tsx:20`) and on-off
    (`games/on-off/components/OoArt.tsx:6`) render it as well and drive it through `--csf-*`
    variables.
  - Medium: an edit made for this game silently restyles two others, and removing this game
    would leave them unstyled.
  - Fix: move those rules to a shared `worlds/playroom.css` imported from `playlab.css`, and
    rename the variables (for example `--room-floor-h`).
- `color-shape-friends.css` (1209 lines): three full layouts (base, tall landscape, portrait),
  each placing every activity again. Low. Splitting per layout or per activity would make it
  easier to review.

### Security

None found.

- Only best stars are persisted, and the `merge` validates them.
- No HTML injection, no URLs built from input, and no external requests.

### Other issues noticed

- `src/playlab/games/color-shape-friends/components/CompleteScreen.tsx:37`: `cheerFor(module)`
  uses a string seed, so only the first letter counts.
  - Colors always gets `cheer-well-done`. Shapes and Sorter both always get `cheer-wonderful`.
  - Low. Fix: pass a number seed that varies per run.
- `src/playlab/games/color-shape-friends/components/TapRound.tsx` and `components/SorterRound.tsx`
  have no hint hand (`useIdleHand` / `TeachingHand`, `GAME_DEV.md:176`, `:208`).
  - The Sorter's two-step move is taught only by the spoken `friends-sorter-how` on board 1.
  - Tapping a hole with nothing lifted does nothing at all (`SorterRound.tsx:84`).
  - Low. Fix: an idle hand from a block to its hole on the first board.
- `src/playlab/games/color-shape-friends/components/SorterRound.tsx:95-100`: a wrong hole only
  shakes; it is not crossed out. This departs from `GAME_DEV.md:253` on purpose (comment
  `:51-54`), because that hole is right for another block. Low. Fix: record the exception in
  `GAME_DEV.md`.
- `src/constants/gameLessons.ts:98`: the lesson "Shape Sorter" sorts by colour only.
  - Every block is a cube (`SorterRound.tsx:34-43`).
  - `checkSorterBoard` requires a different hue per hole (`rounds.ts:351`).
  - The How to Play text says "look at its colour" (`howToPlay.ts:186-188`).
  - Low. Fix: rename it "Colour Sorter", or add shaped blocks.
- The spelling is mixed: "Colors" in the game (`rounds.ts:45`, clip "Colors! Find the color.")
  but "Rainbow Colours" on the lesson card (`gameLessons.ts:96`) and "colour" in How to Play. Low.
- `src/playlab/games/color-shape-friends/ColorShapeFriendsGame.tsx:143`: the progress bar is
  `round / total` and the HUD unmounts on `complete`, so the bar never looks full (the last view
  is 5/6, or 3/4 in the Sorter). Low.
- `src/playlab/games/color-shape-friends/components/ShapeTapButton.tsx:40` says a tap re-renders
  only the changed tile. In fact `tap` (`TapRound.tsx:50-69`) depends on `wrongIds` and
  `solved`, so its identity changes on every tap and every memoised tile re-renders. Low; there
  are only 3–4 tiles. Fix: read those through refs, or drop the claim.
- `src/playlab/shared/worlds/Playroom.tsx:6-15`: the doc comment still calls the Playroom "the
  one world every screen of this game happens in", although three games use it. Low.
- Naming: the folder and id are `color-shape-friends`, comments say "COLOR & SHAPE FRIENDS"
  (root `:46`, icon `:8`), and the card title is "Rainbow Shapes" (`games.ts:262`). Low.
