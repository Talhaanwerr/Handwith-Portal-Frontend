# Magnet Match — developer notes

> Folder: `src/playlab/games/magnet-match/` · Root: `MagnetMatchGame.tsx` (`export function MagnetMatchGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

"Alphabet Soup Kitchen". A boy chef stands on the kitchen counter next to a white cooking
station. On the station is a soup pot with **three grey puzzle-shaped holes**, each showing a
grey letter, and a tray of **three coloured letter magnets** (jigsaw pieces in red, green,
yellow, blue, purple). The child drags each magnet onto the hole with the same letter.

- Right hole: the magnet flies into the hole, a star-pop SFX plays, the letter clip is spoken,
  a ring + sparkle burst shows and the chef bounces.
- Wrong hole: the soft "oops" SFX, the tried hole shakes, the magnet goes back to the tray.
- Dropped on the counter (no hole near): the magnet just goes back. A tap that never moved is
  not a drop.
- When all magnets of the group are in, the group celebration plays (`MagnetWin`: the soup
  boils over, a giant horseshoe magnet swings down, the letters snap onto it, "Excellent
  work!") and the next group opens by itself.

The alphabet is played in **9 groups** of three lowercase ids: a b c / d e f / … / v w x / y z
(the last has two). A progress bar shows letters done out of 26 and an owl hops at each group end.

**Case = what is taught.** Uppercase (`upper`) teaches letter NAMES (`letter-*` clips),
lowercase (`lower`) teaches letter SOUNDS (`phonics-*` clips). The splash has an ABC / abc
switch (hidden in a lesson) and the shared `StartOptions`: "Continue · d e f" when a run is
saved mid-way, and "Start from A/a". Each case keeps its own place in the alphabet.

A ghost hand (`TeachingHand`) shows the first move of a group: from the first unmatched tray
magnet to its hole — at once if it is the first hint of the session, otherwise after 10 s
without a pick-up. After group 9 the finale (`MagnetComplete`) says "Amazing!", shows the happy
chef and all 26 letters in the chosen case, with Play Again (from a) and Back to Games.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                     |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "magnet-match"` (lines 38–46), title "Magnet Match", "Alphabet soup with the chef", `category: "literacy"`. Whole card hidden because the game is split (`GAMES`, lines 1208–1210). |
| `src/constants/gameLessons.ts`                           | `split("magnet-match", …)` (lines 119–122): `magnet-match-lower` = "Magnet Match (sounds)", `magnet-match-upper` = "Magnet Match (names)"                                                |
| `src/constants/shelfTitles.ts`                           | `magnet-match-lower` on "Sounds & Phonics" (line 43); `magnet-match-upper` on "Under the Sea ABC" (line 51)                                                                              |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"magnet-match"` → `import("@games/magnet-match/MagnetMatchGame")`, export `MagnetMatchGame` (lines 35–37)                                                                               |
| `src/playlab/shared/constants/howToPlay.ts`              | `"magnet-match"`: one flat two-line list (lines 414–417), the same for both lessons. In `GATED_GAMES` and `LESSON_HOME_GAMES`.                                                           |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `MagnetMatchIcon` (import line 153, map line 182): the chef, an "S" magnet and its grey hole                                                                                             |
| `src/playlab/playlab.css`                                | `@import "./games/magnet-match/styles/magnet-match.css";` (line 18)                                                                                                                      |
| `public/games/magnet-match/`                             | none — all art is inline SVG                                                                                                                                                             |
| `public/audio/…`                                         | `magnet/intro.mp3`, `magnet/excellent.mp3`, `letters/*.mp3`, `phonics/*.mp3`, `encouragement/amazing.mp3`                                                                                |

## 3. File map

| File                                        | Purpose                                                                                                         |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `MagnetMatchGame.tsx` (110)                 | Root: `GameStage`, screen router, `useGameSession`, lesson key, How to Play gate, start / start-from-A handlers |
| `store/magnetStore.ts` (86)                 | zustand + `persist` store `useMagnetStore` (screen, group, case, per-case places)                               |
| `constants/letters.ts` (32)                 | `LOWERCASE`, `GROUPS` (9), `TOTAL_GROUPS`, `LetterCase`, `caseLetter`, `letterClipId`, `MAGNET_COLORS`          |
| `components/MagnetSplash.tsx` (165)         | Home: kitchen, chef + station preview, case switch, `StartOptions`                                              |
| `components/MagnetLevel.tsx` (620, biggest) | One group: narration, teaching hand, drag engine, landing, pot/tray render, celebration                         |
| `components/MagnetWin.tsx` (194)            | The group celebration (soup fountain, horseshoe magnet, letters snap on)                                        |
| `components/MagnetWinArt.tsx` (87)          | Celebration props: `HorseshoeMagnet`, `CarrotSlice`, `Pea`, `Noodle`, `Sparkle`                                 |
| `components/MagnetComplete.tsx` (127)       | Finale: cheer, chef, 26-letter badge, Play Again / Back to Games                                                |
| `components/MagnetArt.tsx` (246)            | `ChefArt`, `SoupPot`, `OwlArt`, `PuzzleMagnet` (coloured piece or grey hole)                                    |
| `components/MagnetMatchIcon.tsx` (45)       | Library card picture                                                                                            |
| `styles/magnet-match.css` (353)             | All `mm-` rules, the `--mm-pot` size chain, and the kitchen backdrop's rules (see 8)                            |

No `NEW-CLIPS.json` / `HOW-TO-PLAY.json` notes files.

## 4. Architecture

### 4.1 Screen flow

`MagnetScreen = "splash" | "play" | "complete"` in the store.

```
splash ──gate(handleStart | handleStartFromA)──► play (MagnetLevel, key play-<groupIndex>) ×9
  ▲                                                 │ nextGroup()
  └── Back pill (setScreen("splash")) ◄─────────────┤
                                                    └─ groupIndex reaches 9 ─► complete ─Play Again─► play (from a)
```

- `handleStart`: if the run is finished (`groupIndex >= TOTAL_GROUPS`) `resetProgress()`, then
  `play`. `handleStartFromA`: always `resetProgress()`, then `play`. Both go through `gate()`.
- History: `toBucket` = `"menu"` for splash, `"play"` otherwise. `handlePop("menu")` → splash;
  `handlePop("play")` → `complete` if `groupIndex >= TOTAL_GROUPS`, else `play`.
- `onEnter`: in a lesson `setLetterCase(lesson)`; always `setScreen("splash")`.
- The play branch only renders while `groupIndex < TOTAL_GROUPS`.

### 4.2 State

`store/magnetStore.ts` — `useMagnetStore`:

| Field / action     | Meaning                                                                                               |
| ------------------ | ----------------------------------------------------------------------------------------------------- |
| `screen`           | current screen (not saved)                                                                            |
| `groupIndex`       | 0-based group of the case being played; 9 = finished                                                  |
| `letterCase`       | `"upper"` (names) or `"lower"` (sounds)                                                               |
| `places`           | `Partial<Record<LetterCase, number>>` — each case's own group index                                   |
| `setLetterCase(c)` | no-op if same; otherwise saves the current `groupIndex` into `places[old]` and loads `places[c] ?? 0` |
| `setScreen(s)`     | plain setter                                                                                          |
| `nextGroup()`      | ignored unless `screen === "play"` (late timers); +1, writes `places[case]`; at 9 → `complete`        |
| `resetProgress()`  | `groupIndex = 0` and `places[case] = 0`                                                               |

Persist: key `"magnet-match-progress"`, no explicit `version`. `partialize` saves `groupIndex`,
`letterCase` and `places` (with the current case's place written in). `merge`:
`letterCase = oneOf(…, ["upper","lower"], "upper")`, `places = numberMap(…, CASES, 0, TOTAL_GROUPS)`,
`groupIndex = places[letterCase] ?? wholeNumber(saved.groupIndex, 0, TOTAL_GROUPS, 0)` — the
fallback carries saves from before `places` existed.

`MagnetLevel` local state: `matched` (letters in the pot), `drag`, `flying` (with an `id`),
`hoverSlot`, `hint` (teaching-hand from/to), `pickups` (restarts the hand's wait), `wrongSlot`,
`burstSlot`, `celebrating`, `chefHappy`, `owlHop`. Refs: `targetRefs` (holes), `trayRefs`,
`ghostRef`, `movedRef`, `flightRef` / `landedRef` (land each flight once).

### 4.3 Data model

`constants/letters.ts`: `LOWERCASE` (26 ids) → `GROUPS` = slices of 3 (9 groups, last `["y","z"]`),
`TOTAL_GROUPS = 9`. Ids are lowercase everywhere; `caseLetter(l, c)` draws them and
`letterClipId(l, c)` picks `letter-l` (upper) or `phonics-l` (lower). `MAGNET_COLORS` has 5
colours; a magnet's colour is `group.indexOf(letter)`.

The pot shows the group in order; the tray order comes from `trayOrder(group, groupIndex)` in
`MagnetLevel.tsx` (sort by `unit(groupIndex * 97 + i)`), rotated by one if it happens to equal
the pot order. The answer is the letter itself (a magnet matches the hole with its own id), so
nothing is stored twice. There is no self-check function; the data is fully derived from the
alphabet. If you change the grouping, check by hand that the last group is not empty and that
`TOTAL_GROUPS` still bounds the saved values.

### 4.4 Component tree

```
MagnetMatchGame
└─ GameStage › AnimatePresence (SCREEN_TRANSITION)
   ├─ MagnetSplash {groupIndex, onStart, onStartFromA, onExitPortal}
   │    KitchenBackdrop · NavPillButton "Back to Games" · ChefArt · SoupPot · PuzzleMagnet ×3
   │    · case radiogroup (not in a lesson) · StartOptions
   ├─ MagnetLevel {groupIndex, onGroupComplete=nextGroup}
   │    KitchenBackdrop · NavPillButton "Back" · ProgressBar · OwlArt · instruction pill
   │    · ChefArt · pot (SoupPot + 3 holes: halo / burst / PuzzleMagnet gray|coloured)
   │    · tray (PuzzleMagnet ×3, draggable) · TeachingHand · flight · ghost
   │    · CelebrationOverlay(sparkles=false) › MagnetWin {letters, groupIndex, total}
   └─ MagnetComplete {onPlayAgain, onExitPortal}
        KitchenBackdrop · CelebrationSparkles · ChefArt · 26 letter tiles · Button ×2
```

`PuzzleMagnet {letter, colorIndex, gray?, size}` reads `letterCase` from the store itself.

### 4.5 Shared code used

- Root contract: `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`,
  `useGameLesson`, `useHowToPlay().gate`.
- `KitchenBackdrop` (`src/playlab/shared/worlds/KitchenBackdrop.tsx`, also used by food-sort) —
  note its CSS lives in this game's stylesheet (section 8).
- UI: `NavPillButton` (`tone="kitchen"`), `StartOptions`, `ProgressBar`, `Button`.
- Hint: `TeachingHand` + `handDelay()` / `markHandShown()` from `useIdleHand` (the game times its
  own hand).
- Celebration: `CelebrationOverlay`, `CelebrationMotif` (`motif="steam"`), `Burst`, `Ripple`,
  `CelebrationSparkles` (finale).
- Hooks/utils: `useScheduler`, `useStopVoiceOnLeave`, `useElementSize`, `cssVars`, `unit`.
- Audio: `playClip`, `playSequence`, `preloadClips`, `clipText`, `stopVoice`; SFX
  `playClickSound`, `playStarPop`, `playIncorrectSound`, `playCelebrationSound`.
- Not used: `useDragDrop`, `findDropTarget` / `toRootPoint` (hand-written instead), `cheerFor`.

## 5. Round lifecycle

One group = one `MagnetLevel` mount (key `play-<groupIndex>`).

1. **Intro** (effect on `groupIndex`): preloads `magnet-intro`, `magnet-excellent` and the three
   letter clips; after 600 ms plays them with `playSequence(…, 280)` — `magnet-intro` + letters on
   group 0, only the letters afterwards. The instruction pill shows `clipText("magnet-intro")`.
2. **Hint hand** (effect on `tray`, `matched`, `toRoot`, `pickups`): after `handDelay()` (0 for
   the session's first hint, 10 s after that) measures the first unmatched tray magnet and its
   hole and shows `TeachingHand`; measures again at `HAND_SETTLED_MS` (1900 ms). Any pick-up hides
   it and bumps `pickups`, which restarts the wait.
3. **Drag**: `startDrag` (blocked while celebrating, dragging, flying, or the magnet is matched)
   → pointer capture, click SFX, `drag`. `moveDrag` writes `--pl-x/--pl-y` on the ghost (no
   render), marks `movedRef` past 6 px, and lights the nearest unmatched hole within
   `DROP_SLOP_PX` (30). `endDrag`: no movement → nothing; no hole near → nothing.
4. **Right hole** → flight from the release point to the hole (`FLIGHT_S` 0.28 s); `landFlight`
   runs once by animation end or a backup timer. `land`: `playStarPop`, the letter clip, burst
   650 ms, `matched += letter`, chef happy 900 ms.
   **Wrong hole** → `playIncorrectSound`, hole shakes 500 ms.
5. **Group done** (all matched): after 700 ms `celebrating` + owl hop + `magnet-excellent`;
   `onGroupComplete` (= `nextGroup`) after 700 + `GROUP_DONE_MS` (3800) ms. `MagnetWin` runs its own
   timeline (`FOUNTAIN_S` 0.45, `MAGNET_S` 1.1, `SNAP_S` 1.7 s with a `playStarPop` clack).
6. `nextGroup` saves the new place; after group 9 the store switches to `complete`.
   `MagnetComplete` plays `cheer-amazing` after 350 ms, then `playCelebrationSound`.

Back during play: `stopVoice()` and `setScreen("splash")`. All timers go through `useScheduler`
or are cleared in effect cleanups.

## 6. Lessons (split games only)

Keys: `upper` (`magnet-match-upper`, names) and `lower` (`magnet-match-lower`, sounds). The root
keeps `useGameLesson()` only if it is one of those.

- `onEnter` calls `setLetterCase(lesson)`, so the lesson plays its own case and its own saved
  place (Play restarts from a only when that case was finished).
- `magnet-match` is in `LESSON_HOME_GAMES`: the game mounts on its splash, the case switch is
  hidden (`MagnetSplash`, `!inLesson`), and Continue / Start call `gate(…)`, which shows the How
  to Play card (the flat list, so both lessons show the same lines).
- Back from play goes to the splash (the lesson's home). The finale has no "next module" to hide.
- After a lesson the store keeps the lesson's case, so opening the whole game next starts on it.

## 7. Audio

Clips in `src/playlab/shared/audio/manifest.json`:

| Clip                      | Text              | Used                                                   |
| ------------------------- | ----------------- | ------------------------------------------------------ |
| `magnet-intro`            | "Help the chef!"  | group 0 intro, instruction pill text                   |
| `magnet-excellent`        | "Excellent work!" | group celebration (manifest gives it the `cheer` tone) |
| `letter-a` … `letter-z`   | letter names      | uppercase case, on intro and on each landing           |
| `phonics-a` … `phonics-z` | letter sounds     | lowercase case, same places                            |
| `cheer-amazing`           | "Amazing!"        | finale (`MagnetComplete`)                              |

`magnet-soup` (`/audio/magnet/soup.mp3`) is in the manifest but nothing plays it. All used clips
are recorded. SFX: `playClickSound` (pick-up), `playStarPop` (landing and the `MagnetWin`
clack), `playIncorrectSound`, `playCelebrationSound` (finale, after the cheer). Music: the shared
track via `useGameSession`. A landing deliberately has no spoken praise — SFX for the verdict,
voice for the letter.

## 8. Styling and layout

- CSS: `styles/magnet-match.css` (353 lines), prefix `mm-`. **The prefix is not private:**
  `src/playlab/shared/worlds/KitchenBackdrop.tsx` (lines 25, 30, 56, 83, 94, 112, 168) uses
  `mm-wall`, `mm-backsplash`, `mm-fixtures-left/right`, `mm-flame`, `mm-steam`, `mm-counter`, and
  their rules live here (lines 84–121, plus the short-landscape block at 50–61). food-sort's
  kitchen depends on this file.
- One size chain on `.mm-stage`: `--mm-pot: clamp(210px, min(72vh, 42vw), 600px)`,
  `--mm-magnet = 0.28 × pot`, `--mm-slot = 0.2 × pot`. `MagnetLevel` passes the sizes as CSS
  strings (`var(--mm-magnet, 77px)`, `var(--mm-slot, 46px)`) into `PuzzleMagnet`'s `--pl-size`.
- Breakpoints: `(orientation: landscape) and (max-height: 560px)` → pot
  `clamp(120px, min(52vh, 32vw), 300px)` and the kitchen counter/backsplash/fixtures shrink;
  `(orientation: portrait)` → pot `clamp(170px, min(56vh, 60vw), 600px)`, `.mm-play-row` becomes a
  column with the chef above the station. The celebration hides its chef on short landscape.
- Holes are staggered left/right with `--pl-ml` (±14%) inside `.mm-slot-column`.
- Layers: content `z-10`, flight and ghost `z-40`, `MagnetWin` parts `z-index` 1–2 inside the overlay.
- Colours: Tailwind kitchen tokens (`text-kitchen`, `text-kitchen-ink`, `bg-kitchen`,
  `bg-kitchen-amber`) from `src/app/globals.css`; magnet colours in `MAGNET_COLORS`.
- No `@keyframes`; all motion is Framer. `.mm-piece-shadow` adds a `drop-shadow` filter to every
  coloured magnet.

## 9. How to extend

- **Change the group size:** `GROUPS` slices by 3 in `constants/letters.ts`. Also update
  `lettersDone = Math.min(groupIndex * 3, 26)` (`MagnetLevel.tsx:351`) and check the pot (3 holes
  in `.mm-slot-column`) and the tray still fit at 568 × 320. `MagnetWin` and `MagnetComplete` read
  the group itself.
- **Add a case / mode:** extend `LetterCase` and `letterClipId`, `CASES` in the store, the
  splash radiogroup, `gameLessons.ts`, `shelfTitles.ts`, and `howToPlay.ts` (turn the flat list
  into `default` + `modules` if the lines differ).
- **Add a voice line:** manifest entry + file under `public/audio/magnet/`; show text with `clipText`.
- **Timings:** `DROP_SLOP_PX`, `HAND_SETTLED_MS`, `GROUP_DONE_MS`, `FLIGHT_S` (MagnetLevel), the
  600 ms / 280 ms intro, `FOUNTAIN_S` / `MAGNET_S` / `SNAP_S` (MagnetWin). Keep `GROUP_DONE_MS`
  long enough for the `MagnetWin` timeline.
- **Colours:** `MAGNET_COLORS` (rotates by position in the group).
- **Moving the kitchen CSS:** if you rename or remove `mm-wall` … `mm-counter`, move them with
  `KitchenBackdrop` (food-sort uses it).
- Keep in sync: `GROUPS` ↔ progress maths ↔ How to Play ↔ lesson keys ↔ `MagnetMatchIcon`.

## 10. Gotchas

- `PuzzleMagnet` (`MagnetArt.tsx:163-166`) re-cases its `letter` from the store. Pass lowercase
  ids. It also means the Library card (`MagnetMatchIcon`, which passes "S") shows "s" for a user
  whose last saved case was lowercase, and the card subscribes to the persisted store.
- `size` props are complete CSS lengths (`var(...)`, `calc(...)`, `"100%"`); appending `px`
  produced `calc(...)px`, which browsers drop (comment in `PuzzleMagnet`).
- `nextGroup` ignores calls unless `screen === "play"`, so a late timer cannot advance the splash.
- Uppercase = names, lowercase = sounds; never alias `letter-*` and `phonics-*`.
- The intro effect lists only `groupIndex` (eslint-disabled): `letterCase` cannot change during a
  group because the level remounts per group and the switch is on the splash.
- The hole under the finger is only lit while dragging (`drag && !isMatched`); the drop test in
  `endDrag` is a separate loop (see 11).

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

- 10 lines, 3 copies: `src/playlab/games/feed-the-shark/components/SharkLevel.tsx:180-189` · `src/playlab/games/magnet-match/components/MagnetLevel.tsx:211-220,291-300`
- 11 lines, 2 copies: `src/playlab/games/magnet-match/components/MagnetLevel.tsx:212-223,292-303`
- 10 lines, 2 copies: `src/playlab/games/feed-the-shark/components/SharkComplete.tsx:24-37` · `src/playlab/games/magnet-match/components/MagnetComplete.tsx:26-38`

<!-- /AUTO:DEAD-CODE -->

- `magnet-soup` (`src/playlab/shared/audio/manifest.json:1775`, `public/audio/magnet/soup.mp3`)
  is not played by any code. Remove it or use it.
- `src/playlab/games/magnet-match/MagnetMatchGame.tsx:18` — a doc comment attached to nothing
  (left from a local transition constant). Delete it.
- `src/playlab/games/magnet-match/components/MagnetComplete.tsx:79` says the alphabet is shown
  lowercase; it renders the chosen case. Fix the comment.

### Duplication

- `components/MagnetLevel.tsx` hand-writes its drag engine: `toRoot` (132-138) is
  `toRootPoint`, and the nearest-centre hit test is written twice (moveDrag 207-226, endDrag
  288-306) — the same loop as `feed-the-shark/components/SharkLevel.tsx:177-195`. The shared
  `findDropTarget` in `src/playlab/shared/utils/pointer.ts` (its header names these two games)
  and the shared `useDragDrop` hook already do this. Move to `useDragDrop`.
- `components/MagnetComplete.tsx` and `feed-the-shark/components/SharkComplete.tsx` are the same
  screen (cheer clip then `playCelebrationSound`, `CelebrationSparkles`, 26-letter badge, Play
  Again / Back to Games) with different backdrops and art. dino-dig, jungle-spy and letter-hunt
  already use the shared `AlphabetFinale`; use it here too.
- `trayOrder` (`MagnetLevel.tsx:62-68`) is the same seeded shuffle as dino-dig's `seededOrder`.

### Oversized / mixed responsibilities

- `components/MagnetLevel.tsx` (620 lines) is one component (70-620): narration, teaching-hand
  measuring, drag engine, landing rules, timers and the full pot/tray render. Split: drag →
  `useDragDrop`; hint → a small `useMagnetHint` hook; a `<PotSlot>` component for 448-526 and a
  `<MagnetTray>` for 531-559.
- `styles/magnet-match.css:50-61, 84-121` holds the rules of the shared
  `src/playlab/shared/worlds/KitchenBackdrop.tsx`, which food-sort also renders. A shared world
  depends on one game's stylesheet; move those rules to a shared stylesheet (e.g.
  `src/playlab/shared/styles/kitchen.css`) with a non-game prefix.
- `components/MagnetArt.tsx:163-166` — art reads game state (`useMagnetStore`) instead of taking
  the case as a prop, so it cannot be reused without the store and the Library icon depends on it.

### Security

None found. No raw HTML, `eval`, URL values, `window.open` or fetches. The persisted store
(`magnet-match-progress`) is validated in `merge` (`oneOf`, `numberMap`, `wholeNumber`).

### Other issues noticed

- `components/MagnetLevel.tsx:290-306` — the drop test does not skip already-filled holes, while
  the hover cue does (`209-210`). A drop nearest to a filled hole counts as wrong even when the lit,
  correct hole also contains the point. Skip matched letters (or use `findDropTarget` with
  `isEligible`).
- `styles/magnet-match.css:194-196` — `.mm-piece-shadow` puts a `drop-shadow` filter on every
  coloured magnet, including the drag ghost, the flight and the `MagnetWin` fountain pieces.
  `GAME_DEV.md` asks for no `filter` on moving things. The ghost also moves by `left/top`
  (`.pl-at`), not a transform. Not measured; check on a slowed phone.
- `components/MagnetMatchIcon.tsx` via `PuzzleMagnet` — see Gotchas: the Library card's letter
  case follows the user's saved case.
