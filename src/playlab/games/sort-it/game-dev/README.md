# Sort It — developer notes

> Folder: `src/playlab/games/sort-it/` · Root: `SortItGame.tsx` (`export function SortItGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

A plain pale-blue stage with two big white boards side by side and a presenter (a photo of a
character, `BigSmallPal`) standing between them. Each board has a one-word label (BIG, SMALL,
WATER, LAND, SKY), one worked example already inside it, and two "?" places for what is still to
come. Four things wait in a row underneath. The child drags each thing to the board it belongs
on.

- Right board: snap SFX, the thing pops into the next "?" place, confetti bursts from it, the
  board's word is said ("big", "water"), the presenter hops.
- Wrong board: incorrect SFX and "Try again!"; the thing goes back. Nothing is counted.
- Open ground or a tap: nothing.
- Fourth thing in: the board's word and a cheer are said as one line; when the voice ends the
  next board opens by itself (no Next button).
- After the last board: "All sorted!" card ("6 boards, every thing in its place"), confetti,
  "Everything is sorted!", Play again / Back to Games.

Two modules (rules, not difficulties), six boards each — `constants/activities.ts`:

| Module (`Rule`) | Picker label              | Boards                                                                                                                                                                                             |
| --------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `size`          | "Big or small" (`●  ○`)   | `size-1`…`size-6`: left BIG / right SMALL, each with the same picture as example at two sizes (apple, drum, star, crown, cake, ball); loose things are other pictures, two drawn big and two small |
| `home`          | "Where it lives" (`~  ▲`) | `home-1` water/land, `home-2` water/land, `home-3` sky/land, `home-4` water/sky, `home-5` water/sky, `home-6` land/water                                                                           |

Every board has exactly two places per side (`slots: 2`) and four loose things, two per group.
No stars, no score, nothing saved.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                                                  |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | card `sort-it`, title "Sort It", `category: "cognitive"`, glyph 🧺. Hidden automatically (the game is split); its two lessons show.                                                                                                                                   |
| `src/constants/gameLessons.ts`                           | `split("sort-it", …)`: `sort-it-size` "Big or Small" (key `size`), `sort-it-home` "Where It Lives" (key `home`).                                                                                                                                                      |
| `src/constants/shelfTitles.ts`                           | "Sort & Group" (thinking), first two ids, before the `food-sort` lessons.                                                                                                                                                                                             |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"sort-it"` → `import("@games/sort-it/SortItGame").then(m => m.SortItGame)` (line ~82).                                                                                                                                                                               |
| `src/playlab/shared/constants/howToPlay.ts`              | `"sort-it"` entry with `default` and `modules.size` / `modules.home`. In `GATED_GAMES` and `LESSON_HOME_GAMES`.                                                                                                                                                       |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `SortItIcon` from `components/SortItIcon.tsx`.                                                                                                                                                                                                                        |
| `src/playlab/playlab.css`                                | `@import "./games/sort-it/styles/sort-it.css";`                                                                                                                                                                                                                       |
| `public/games/asset/`                                    | `bigsmall-trimmed.png` (the presenter, used by `BigSmallPal` and `SortItIcon`). The untrimmed `bigsmall.webp` sits beside it and is not referenced by any code. No `public/games/sort-it/` folder.                                                                    |
| `public/audio/…`                                         | `instructions/tap-play.mp3`, `sort-pick.mp3`, `sort-size.mp3`, `sort-home.mp3`, `sort-done.mp3`, `try-again.mp3`, `encouragement/*.mp3`, and the board words (`words/big.mp3`, `words/small.mp3`, `names/water.mp3`, `words/land.mp3`, `words/sky.mp3`). All present. |

## 3. File map

- `SortItGame.tsx` — root: `GameStage`, `useGameSession`, cross-fading screen router, lesson handling, How to Play gate.
- `store/sortStore.ts` — zustand store, session only (no `persist`).
- `constants/activities.ts` — types, `MODULES`, the 12 boards (`SIZE`, `HOME`), `activitiesFor(rule)`, `TOTAL_ACTIVITIES`.
- `components/SortBoard.tsx` (**407 lines**) — one board: drag, verdict, hand, confetti, progress; also the `BoardCard` sub-component.
- `components/SortScreens.tsx` — `SplashScreen`, `ModuleScreen` (shared `ChoiceScreen`), `AllDone`.
- `components/BigSmallPal.tsx` — the presenter photo (`motion.img`, hides itself if the file fails to load).
- `components/SortItIcon.tsx` — Library card picture.
- `styles/sort-it.css` (**605 lines**) — all `so-` rules.
- No `NEW-CLIPS.json` or `HOW-TO-PLAY.json`.

## 4. Architecture

### 4.1 Screen flow

```
splash ──Play──▶ pick ──rule card (How to Play gate)──▶ play (board 0..5) ──auto after voice──▶ complete
  ▲ Back           ▲ Back (board)                                                │ Play again → play
  └────────────────┴─────────────────────────────────────────────────────────────┘ Back to Games → portal
```

- `SortScreen = "splash" | "pick" | "play" | "complete"` (`store/sortStore.ts:6`).
- `toBucket` (`SortItGame.tsx:20`): `splash → "menu"`, `pick → "pick"`, `play`/`complete → "play"`.
- `useGameSession({ screen, step: toBucket(screen), onHistoryPop: handlePop, onEnter: () => setScreen("splash"), silentScreen: "splash" })`.
- `handlePop` (`SortItGame.tsx:53`): lesson → `menu`/`pick` go to the splash, a `play` bucket for
  the other rule restarts the lesson rule; otherwise each bucket goes back to its screen and
  `play` becomes `complete` when `index >= activities.length`.
- `<AnimatePresence>` without `mode`; every screen uses the shared `SCREEN_TRANSITION`. The play
  screen is keyed by `activity.id`, so each board mounts empty.

### 4.2 State

`store/sortStore.ts`, `useSortStore` (no `persist`; the comment says an old saved count was never
read, so it was removed):

- `screen: SortScreen`.
- `rule: Rule` — `"size"` (default) or `"home"`.
- `index: number` — 0-based board within the rule.
- `setScreen(s)`; `beginModule(rule)` → `{ rule, index: 0, screen: "play" }`;
  `next()` — **only when `screen === "play"`** (a late timer from a board that is leaving must not
  push the picker on); past the last board sets `screen: "complete"`.

`SortItGame` reads the whole store with `useSortStore()` (no selector).

Local state in `SortBoard`: `filled: Record<group, SortObject[]>` (arrival order per board),
`puff` (which place bursts), `cheer` (presenter hop, 1100 ms), `hand`, `handDue`, `touched`.

### 4.3 Data model

`constants/activities.ts`:

- `Rule = "size" | "home"`.
- `SortObject { id, picture: PictureId, group, big? }` — `big` draws the picture at the big size.
  Built with `big(id, picture, group)` / `small(id, picture, group)`.
- `SortBoard { group, label, example, slots }` — `label` is the word on the board and also the
  word said on a correct drop.
- `Activity { id, rule, boards: [left, right], objects }`.
- `SortModule { id, label, preview, aria }`; `MODULES` (2 entries).
- `SIZE` (6 activities), `HOME` (6), `BY_RULE`, `activitiesFor(rule)`, `TOTAL_ACTIVITIES` (12, unused).

The answer: a drop is right when `target === object.group` (`SortBoard.tsx:172`), where the
target key is the board's `group`. Position (left/right) never matters. The answer is not stored
twice, but there is **no self-check**: nothing proves that each group has as many objects as its
board has `slots` (see section 10).

### 4.4 Component tree

```
SortItGame
└─ GameStage > .so-root > AnimatePresence
   ├─ SplashScreen {onStart, onExitPortal}
   │    FloatingClouds, NavPillButton "Back to Games", title, looping BIG/SMALL demo with BigSmallPal, Play
   ├─ ModuleScreen {onPick, onBack} → ChoiceScreen<Rule> (tone "ocean") + BigSmallPal
   ├─ SortBoard {activity, index, total, onSolved, onBack, onExitPortal}
   │    NavPillButton "Back", .so-leave "Back to Games",
   │    .so-progress (ProgressBar + sliding ruler + "n / total"),
   │    .so-boards: BoardCard(left) · .so-pal BigSmallPal · BoardCard(right),
   │    .so-tray: one button per object (Picture), drag ghost, TeachingHand
   └─ AllDone {boards, onAgain, onExitPortal} → Confetti, card, BigSmallPal cheering
```

`BoardCard { board, landed, lit, puffAt, pieces, onRef }` draws the label, the example, then
`board.slots` places: a "?" (`.so-item--ghost`) until something lands there, then the thing with
a spring pop and, for the newest one, a `Burst`.

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `useGameLesson`, `useHowToPlay().gate`.
- `ChoiceScreen`, `NavPillButton` (tone `ocean`), `ProgressBar`, `Confetti`, `FloatingClouds`.
- `useDragDrop` + `registerTarget` / `toRootPoint`; `TeachingHand` with `handDelay` / `markHandShown`.
- `Burst` + `cssVars` (confetti squares), `useScheduler`, `useAfterVoice().thenAfter` (advance only after the cheer has finished playing).
- `useSayOnEnter`, `playClip`, `wordClip`, `cheerFor`, SFX.
- `Picture` (`@shared/art/PictureArt`) for every thing; icon parts for the card.
- Not built on a kit.

## 5. Round lifecycle

1. `SortBoard` mounts (keyed by activity). `useSayOnEnter` says `instr-sort-size` or
   `instr-sort-home` 450 ms in.
2. Hand (first board only): `measureHand` (`SortBoard.tsx:124`) runs from the ref callbacks of
   the boards and the loose buttons; once both ends exist and `index === 0` and nothing has been
   touched, it stores the path from `activity.objects[0]` to its board. An effect then waits
   `handDelay()` (0 for the game's first hint), calls `markHandShown()` and sets `handDue`. The hand
   is removed on the first pick-up and never comes back on this or any later board.
3. Pick-up: `startDrag` → `useDragDrop.start`, `touched = true`, hand off, `playPickUpSound`.
4. Drop: `drop(object, target, info)` (`:168`). No target or a press that never moved → nothing.
   `target !== object.group` → `playIncorrectSound` + `instr-try-again` (no shake, nothing counted).
   Right → `playSnapSound`, `filled[target]` gets the object, `puff` set (a `Burst` of 30),
   presenter hop for 1100 ms (`useScheduler`), and the board's word via `labelClip(board.label)`
   (= `wordClip`). `DROP_SLOP_PX = 30`.
5. Last object: instead of the word alone, `thenAfter([word, cheerFor(activity.id)], onSolved)` —
   the store's `next()` runs only when that line has actually finished (or is cancelled by Back /
   unmount).
6. `next()` moves `index`; the root keys the new board by its id. After board 6 →
   `complete` → `AllDone` says `instr-sort-done`.
7. Play again → `beginModule(lesson ?? rule)`; Back to Games → portal.

Nothing is saved.

## 6. Lessons (split games only)

- `lessonKey === "size" || lessonKey === "home"` becomes `lesson` (`SortItGame.tsx:48`).
- The lesson opens on the splash (`onEnter`; `sort-it` is in `LESSON_HOME_GAMES`). Play calls
  `pick(lesson)` = `gate(() => beginModule(lesson), lesson)`: the How to Play card for that rule,
  then its first board. The picker is skipped.
- A board's Back returns to the splash (`setScreen(lesson ? "splash" : "pick")`).
- `AllDone` has no "another module" button in either mode; Play again replays the lesson rule.
- History: `handlePop` handles lesson buckets as in 4.1.

## 7. Audio

All ids are in `src/playlab/shared/audio/manifest.json` with MP3s on disk:

- `instr-tap-play` (splash), `instr-sort-pick` (picker), `instr-sort-size` / `instr-sort-home`
  (board intro), `instr-try-again` (wrong board), `instr-sort-done` (end screen).
- Board words through `wordClip(label)`: BIG → `word-big`, SMALL → `word-small`, WATER →
  `name-water`, LAND → `word-land`, SKY → `word-sky`.
- Cheer: `cheerFor(activity.id)`. Because `cheerFor` seeds a string on its first letter, all six
  `size-*` boards get `cheer-wonderful` and all six `home-*` boards get `cheer-well-done`.
- SFX: `playPickUpSound`, `playSnapSound`, `playIncorrectSound`, `playClickSound`.
- Object names are not said (only the board word).
- Screen text is typed in JSX, not taken from `clipText`.
- No unrecorded clips found; no `NEW-CLIPS.json`.

## 8. Styling and layout

- `styles/sort-it.css`, prefix `so-` (grepped: unique in `src/playlab`). The picker is restyled
  under `.so-pick`.
- Sized with `vmin` clamps (no container units). One item size: `.so-item`
  `clamp(46px, 10vmin, 104px)`; `.so-item--big` `min(clamp(86px, 19vmin, 196px), 21vw)`.
- `.so-boards` is a 3-column grid (`minmax(0,1fr)` boards + the presenter) so BIG and SMALL boards
  are the same size and height.
- `.so-play/.so-splash/.so-done` pad the top with `clamp(64px, 9vmin, 84px)` to clear the pinned
  pills; `.so-progress` sits at `top: 16px` between the two pills.
- Breakpoints: `(max-width: 520px)` drops the progress bar onto its own line (top 68 px, play
  padding 120 px); `(max-width: 720px), (orientation: portrait)` sizes items from `vw` with a 44 px
  floor and shrinks the presenter.
- z-index: progress 3, boards 2, tray 2, splash pieces 1–3, done card 2.
- No CSS keyframes: the presenter, the splash demo and the ruler are Framer tweens/springs.
  `BigSmallPal` uses tweens for its multi-keyframe hop.

## 9. How to extend

- **Add a board:** append an `Activity` to `SIZE` or `HOME` in `constants/activities.ts` (unique
  `id`, two `SortBoard`s with an `example` and `slots`, and `objects` whose `group` counts match
  each board's `slots`). Nothing checks the counts — check by hand, or add a checker (section 11).
  Update `ModuleScreen`'s subtitle (`SortScreens.tsx:138`) if you change how many boards a module has.
- **New board word:** the `label` must be a word `wordClip` knows (`@shared/audio/wordClips`), or
  the drop is silent.
- **Add a rule/module:** extend `Rule`, add to `MODULES` and `BY_RULE`, add an intro clip and its
  line in `useSayOnEnter` (`SortBoard.tsx:102` is a two-way ternary today), How to Play lines in
  `howToPlay.ts`, and the lesson in `gameLessons.ts` + `shelfTitles.ts` + the `lesson` test in
  `SortItGame.tsx:48`.
- **Timings:** `DROP_SLOP_PX`, the 1100 ms hop in `drop`, the splash loop in `SplashScreen`.
- Keep in sync: rule ids ↔ lesson keys ↔ How to Play modules; board labels ↔ word clips.

## 10. Gotchas

- `object.group` must equal a board's `group` string exactly; a typo makes the thing impossible
  to place (every drop is "wrong") and nothing flags it.
- `BoardCard` only draws `board.slots` places. A third object for a 2-slot board would still be
  counted toward completion but not drawn.
- The presenter photo hides itself on a load error (`BigSmallPal`), so a missing
  `bigsmall-trimmed.png` fails silently.
- `next()` is guarded by `screen === "play"`; keep that guard if you add more timers.
- The hand is measured from ref callbacks during commit (`registerBoard`, the tray button refs);
  inline ref callbacks run again on every render, which is harmless only because `measureHand`
  returns early once a hand exists.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- `src/playlab/games/sort-it/constants/activities.ts:267` — `TOTAL_ACTIVITIES` (const). Safe to delete after a last grep.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `activities.ts:52 SortModule`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `constants/activities.ts:267` — `TOTAL_ACTIVITIES` is exported and used nowhere.
- `components/SortBoard.tsx:39-41` — `labelClip` only forwards to `wordClip`; call `wordClip` directly.
- `styles/sort-it.css:44-49` and `:173-178` — `.so-play--category` rules can never match: the
  class is `so-play--${activity.rule}` and the rules are only `size` / `home`. Delete or rename.
- Stale comments: `SortItGame.tsx:18` (orphan line about a transition constant that is gone);
  `SortItGame.tsx:29-34` describes "four activities" alternating size and KIND (food/animal);
  `SortBoard.tsx:62-73` says the places are `brightness(0)` silhouettes and that a wrong drop
  plays nothing — the code draws "?" places and plays an incorrect sound plus "Try again!".
- `public/games/asset/bigsmall.webp` — the untrimmed original; no code references it (kept on
  purpose per `BigSmallPal.tsx:7-13`).

### Duplication

Compared with Sorting Food (`../../food-sort/game-dev/README.md`) and Sort Two Ways
(`../../sort-two-ways/game-dev/README.md`): no game re-implements drag and drop — all three use
`useDragDrop` + `registerTarget`, and each has its own answer rule. The copying is around it:

- `components/SortBoard.tsx:129-132` re-writes the element-centre helper that exists as `centreIn`
  in `src/playlab/shared/kits/ng/components/NgKit.tsx:45` (also copied in
  `food-sort/components/SortingBoard.tsx:215-218`). Move `centreIn` to `src/playlab/shared/utils/pointer.ts`.
- `components/SortBoard.tsx:48,157-163` + `styles/sort-it.css:278-284` — `CONFETTI_COLORS`, the
  pieces memo and `.so-confetti` are a verbatim copy of `food-sort/components/SortingBoard.tsx:66,132-138`
  and of the shared `ConfettiPuff` (`src/playlab/shared/art/counting/Placement.tsx:18-40`). Extend
  `ConfettiPuff` with `reach`/`size`/`gravity` props and use it.
- `SortItGame.tsx` vs `food-sort/FoodSortGame.tsx`: same `toBucket` (`:20-24` vs `:22-26`), same
  lesson-aware `handlePop` (`:53-63` vs `:64-74`), same store shape (`sortStore.ts:30-42` vs
  `foodSortStore.ts:40-51`), and `SortScreens.tsx` vs `FoodScreens.tsx` (same splash/picker/done
  layout and clips). Extract one shared module-picker shell, or move both to the NgShell kit's
  `createModuleStore`.
- Hand timing: `SortBoard.tsx:124-145` is a third hand-rolled version of the hint clock (food-sort
  and sort-two-ways have the other two); `useHandAt(armed, resetKey, measure)` in
  `src/playlab/shared/hooks/useHandBetween.ts:25` covers idle wait, measuring and resize.
- `startDrag` (`SortBoard.tsx:205-213`) and the wrong-drop reply (`:172-176`) match food-sort's
  `SortingBoard.tsx:194-202` / `:146-151`.

### Oversized / mixed responsibilities

- `components/SortBoard.tsx` (407 lines; `SortBoard` itself ~257 lines, `:75-332`) mixes the drop
  verdict, hand measuring/timing, progress UI and rendering. Moving the hand to the shared
  `useHandAt` and `BoardCard` to its own file would leave a ~180-line board.

### Security

None found. No persisted state, no `innerHTML`/`eval`, no URL input, no external links or fetches.

### Other issues noticed

- `components/SortBoard.tsx:125,327` — the teaching hand shows only on the first board and only
  until the first touch; boards 2–6 never get the 10-second idle hint that `GAME_DEV.md` and
  `useIdleHand` define for every later hint. Use `useIdleHand`/`useHandAt` keyed on
  `${index}:${placedIds.size}`.
- `components/SortBoard.tsx:124-136` — the hand path is not re-measured on resize/rotation (the
  other two sorting games do). Fixed by the same change.
- `components/SortScreens.tsx:138` — picker subtitle says "Four boards of each"; each rule has six
  (`SIZE`/`HOME` have 6 entries, and `AllDone` says "6 boards"). Change the text (or derive it
  from `activitiesFor(rule).length`).
- `constants/activities.ts` — no self-check (Sorting Food has `checkActivity`, Sort Two Ways has
  `checkBoards`). Add `checkActivities()` proving unique ids, `objects` per group === `slots`, and
  every `group` matching a board.
- `components/SortBoard.tsx:187` — `cheerFor(activity.id)` gives every board of a rule the same
  cheer (first-letter seed). Pass `index` (a number) instead.
- `constants/activities.ts:70` — the `home` module's aria says "Sort animals by whether they live
  in the water, on the land or in the sky", but the boards include a ship, a cloud and a planet.
  Wording only.
