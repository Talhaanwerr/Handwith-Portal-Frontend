# Feed the Shark — developer notes

> Folder: `src/playlab/games/feed-the-shark/` · Root: `FeedTheSharkGame.tsx` (`export function FeedTheSharkGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

An underwater world (blue water, light rays, sand, coral, a shipwreck, rising bubbles). Each
round shows **two sharks**, each with an UPPERCASE letter card over its head, and below them
little **fish with lowercase letters**. The child drags each fish to the shark with the same
letter (b → B).

- Right shark: correct SFX, the letter name is spoken, the shark bounces, the fish now shows
  in its mouth and a star badge appears on it.
- Wrong shark: that shark shakes, the soft "oops" SFX plays, the fish goes back.
- Dropped in open water, or a tap that never moved: nothing happens, no penalty.
- Both sharks fed: after 0.9 s a round celebration (light rays, popping bubbles, the round's two
  letters raining down, an x-ray fish, octopus, turtle and jellyfish swimming in, the full
  shark, "Great job!"), then the next round opens by itself.

The run is **13 rounds**, one pair of letters each: A–B, C–D, … Y–Z. Which shark is on the
left is mixed per round so the answer is never "always the left one". A `n / 13` counter sits
top right.

**Two modes** (toggle on the splash, hidden in a lesson):

- `one` — "One by One": only one fish at a time (the first letter's fish, then the second).
- `both` — "Both": both unfed fish are on screen and either can be dragged (one drag at a time).

The splash (title "Letters A–Z" / "Feed the Shark") speaks "Letters A to Z — feed the shark!"
and has one big Start button that reads "Continue" when a run is saved mid-way. Each mode keeps
its own place. After round 13 the finale (`SharkComplete`) says "Amazing!", "You fed the sharks
all 26 letters!", shows a full shark and an Aa … Zz badge, with Play Again (from A–B) and Back
to Games.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                          |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "feed-the-shark"` (lines 56–64), title "Feed the Shark", `category: "literacy"`. Whole card hidden because the game is split (`GAMES`, lines 1208–1210). |
| `src/constants/gameLessons.ts`                           | `split("feed-the-shark", …)` (lines 127–130): `feed-the-shark-one` = "Shark One by One", `feed-the-shark-both` = "Shark Both"                                 |
| `src/constants/shelfTitles.ts`                           | Both on the "Hungry for Letters" shelf (line 36)                                                                                                              |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"feed-the-shark"` → `import("@games/feed-the-shark/FeedTheSharkGame")`, export `FeedTheSharkGame` (lines 41–43)                                              |
| `src/playlab/shared/constants/howToPlay.ts`              | `"feed-the-shark"` with `default` + `modules.one` / `modules.both` (lines 306–321). In `GATED_GAMES` and `LESSON_HOME_GAMES`.                                 |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `FeedTheSharkIcon` (import line 155, map line 184): `OceanBackdrop`, the shark with "A", a fish "a" and a dotted route                                        |
| `src/playlab/playlab.css`                                | `@import "./games/feed-the-shark/styles/feed-the-shark.css";` (line 19)                                                                                       |
| `public/games/feed-the-shark/shark.png`                  | The shark picture, loaded by the shared `FriendlyShark` (`src/playlab/shared/art/SharkArt.tsx`) — also used by ocean-abc and ocean-hunt                       |
| `public/audio/…`                                         | `shark/intro.mp3`, `shark/instruction.mp3`, `letters/*.mp3`, `encouragement/great-job.mp3`, `encouragement/amazing.mp3`                                       |

## 3. File map

| File                                       | Purpose                                                                                 |
| ------------------------------------------ | --------------------------------------------------------------------------------------- |
| `FeedTheSharkGame.tsx` (115)               | Root: `GameStage`, screen router, `useGameSession`, lesson key → mode, How to Play gate |
| `store/sharkStore.ts` (82)                 | zustand + `persist` store `useSharkStore` (screen, round, mode, per-mode places)        |
| `constants/letters.ts` (22)                | `LetterPair`, `LETTERS` (26), `ROUNDS` (13 pairs), `TOTAL_ROUNDS`                       |
| `components/SharkSplash.tsx` (168)         | Home: title, shark + two fish chips, mode toggle, Start/Continue, intro clip            |
| `components/SharkLevel.tsx` (402, biggest) | One round: sharks, fish, drag engine, feeding rules, round celebration                  |
| `components/SharkComplete.tsx` (131)       | Finale: cheer, full shark, Aa–Zz badge, Play Again / Back to Games                      |
| `components/FeedTheSharkIcon.tsx` (23)     | Library card picture                                                                    |
| `styles/feed-the-shark.css` (122)          | `fs-` rules — this game's sizes, and also the shared `OceanBackdrop`'s rules (see 8)    |

The art is not in this folder: `FriendlyShark` and `LetterFish` are in
`src/playlab/shared/art/SharkArt.tsx`; `OceanBackdrop` and `BubbleStream` in
`src/playlab/shared/worlds/OceanBackdrop.tsx`. No `NEW-CLIPS.json` / `HOW-TO-PLAY.json` files.

## 4. Architecture

### 4.1 Screen flow

`SharkScreen = "splash" | "play" | "complete"` in the store.

```
splash ──gate(handleStart, mode)──► play (SharkLevel, key play-<roundIndex>) ×13
  ▲                                     │ nextRound()
  └── Back pill (setScreen("splash")) ◄─┤
                                        └─ roundIndex reaches 13 ─► complete ─Play Again─► play (from A–B)
```

- `handleStart`: `resetProgress()` first if the run is finished, then `play`.
  `handlePlayAgain`: `resetProgress()`, `play`. There is no "start from A–B" while a run is in progress.
- History: `toBucket` = `"menu"` for splash, `"play"` otherwise. `handlePop("menu")` → splash;
  `handlePop("play")` → `complete` if `roundIndex >= TOTAL_ROUNDS`, else `play`.
- `onEnter`: in a lesson `setMode(lesson)`; always `setScreen("splash")`.

### 4.2 State

`store/sharkStore.ts` — `useSharkStore`:

| Field / action    | Meaning                                                                           |
| ----------------- | --------------------------------------------------------------------------------- |
| `screen`          | current screen (not saved)                                                        |
| `roundIndex`      | 0–12, the pair being played in the current mode; 13 = finished                    |
| `mode`            | `"one"` or `"both"`                                                               |
| `places`          | `Partial<Record<SharkMode, number>>` — each mode's own round                      |
| `setMode(m)`      | no-op if same; else saves `roundIndex` into `places[old]`, loads `places[m] ?? 0` |
| `setScreen(s)`    | plain setter                                                                      |
| `nextRound()`     | ignored unless `screen === "play"`; +1, writes `places[mode]`; at 13 → `complete` |
| `resetProgress()` | `roundIndex = 0`, `places[mode] = 0`                                              |

Persist: key `"feed-the-shark-progress"`, no explicit `version`. `partialize` saves `roundIndex`,
`mode`, `places` (current mode's place written in). `merge`: `mode = oneOf(…, ["one","both"], "one")`,
`places = numberMap(…, MODES, 0, TOTAL_ROUNDS)`, `roundIndex = places[mode] ?? wholeNumber(saved.roundIndex, 0, TOTAL_ROUNDS, 0)`
(carries saves from before `places`).

`SharkLevel` local state: `fedLowers` (letters fed this round), `drag` (`lower`, x, y),
`wrongShake` (upper letter of the shaking shark), `happyShark`, `celebrating`. Refs:
`sharkRefs` (drop targets keyed by upper letter), `ghostRef`, `movedRef`. Derived each render:
`activeFish` (by mode) and `sharks` (left/right order).

### 4.3 Data model

`constants/letters.ts`: a private `ALPHABET` → `LETTERS: LetterPair[]` (`{ upper, lower }` × 26)
→ `ROUNDS` = consecutive pairs (13) → `TOTAL_ROUNDS = 13`. Everything is derived; the answer for
a fish is its own pair's `upper`.

In `SharkLevel`: shark order = `unit(roundIndex * 53 + 7) < 0.5 ? [second, first] : [first, second]`;
fish colour = `pair.indexOf(f) + roundIndex` (into `LetterFish`'s palette); the celebration's
falling letters come from `useLetterFall(pair[0].upper, 3)` and `useLetterFall(pair[1].upper, 3)`.
`SHARK_FRIENDS` (module level) picks `ANIMAL_ART["x-ray fish" | "octopus" | "turtle" | "jellyfish"]`
and silently drops a key that is missing.

There is no self-check function; the data is derived. If you change the pairing, check by hand
that `LETTERS.length / 2` is still whole and that the "2 fish per round" assumptions (section 9)
still hold.

### 4.4 Component tree

```
FeedTheSharkGame
└─ GameStage › AnimatePresence (SCREEN_TRANSITION)
   ├─ SharkSplash {onStart, onExitPortal, hasProgress}
   │    OceanBackdrop · BubbleStream · NavPillButton "Back to Games" · FriendlyShark "C"
   │    · LetterFish b, c · mode toggle (not in a lesson) · Button Start/Continue
   ├─ SharkLevel {roundIndex, onRoundComplete=nextRound}
   │    OceanBackdrop · BubbleStream · NavPillButton "Back" · counter · instruction pill
   │    · 2 × shark (halo while dragging, FriendlyShark {letter, fedLower}, ⭐ when fed)
   │    · fish tray (LetterFish on a white plate, draggable) · ghost
   │    · CelebrationOverlay(sparkles=false) › GodRays · BubblePops · CelebrationMotif(bubble) · SwimIn · FriendlyShark
   └─ SharkComplete {onPlayAgain, onExitPortal}
        OceanBackdrop · BubbleStream · CelebrationSparkles · FriendlyShark "A" fed "z" · 26 tiles · Button ×2
```

### 4.5 Shared code used

- Root contract: `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`,
  `useGameLesson`, `useHowToPlay().gate` (with the mode as module id).
- Art and world: `FriendlyShark`, `LetterFish` (`@shared/art/SharkArt`), `OceanBackdrop`,
  `BubbleStream` (`@shared/worlds/OceanBackdrop`), `ANIMAL_ART` (celebration swimmers).
- UI: `NavPillButton` (`tone="ocean"`), `Button`.
- Celebration: `CelebrationOverlay`, `CelebrationMotif` + `useLetterFall`, `BubblePops`, `GodRays`,
  `SwimIn`, `CelebrationSparkles` (finale).
- Hooks/utils: `useScheduler`, `useStopVoiceOnLeave`, `useElementSize`, `cssVars`, `unit`.
- Audio: `playClip`, `preloadClips`, `clipText`, `stopVoice`; SFX `playClickSound`,
  `playCorrectSound`, `playIncorrectSound`, `playCelebrationSound`.
- Not used: `useDragDrop`, `findDropTarget` / `toRootPoint` (hand-written), `TeachingHand` /
  `useIdleHand` (this game has no hint hand), `StartOptions`, `AlphabetFinale`, `cheerFor`.

## 5. Round lifecycle

One round = one `SharkLevel` mount (key `play-<roundIndex>`).

1. **Open:** preloads both `letter-*` clips, `cheer-great-job`, `cheer-amazing`. Only on
   `roundIndex === 0` it plays `shark-instruction` after 600 ms. The instruction pill always
   shows `clipText("shark-instruction")`.
2. **Fish on screen:** `one` → `pair[fedLowers.length]` only; `both` → every unfed fish.
3. **Drag:** `startDrag` (blocked while celebrating or another drag is live) → pointer capture,
   `drag`. `moveDrag` writes `--pl-x/--pl-y` on the ghost (no render) and sets `movedRef` past
   6 px. While dragging, every unfed shark shows a halo. There is no pick-up SFX.
4. **Drop (`endDrag`):** no movement, unknown fish or already fed → nothing. Hit test: each
   shark's rect inflated by `DROP_SLOP_PX` (28); nearest centre wins. No shark → nothing.
   - Right shark: `playCorrectSound`, `playClip("letter-x")`, `happyShark` 700 ms,
     `fedLowers += x`. The next fish (mode `one`) appears at once through state.
   - Wrong shark: `playIncorrectSound`, `wrongShake` 550 ms.
5. **Round done** (2 fed): after `NEXT_FISH_MS` (900) `celebrating` + `cheer-great-job`;
   `onRoundComplete` (= `nextRound`) after 900 + `ROUND_DONE_MS` (3400) ms.
6. `nextRound` saves the new round; after round 13 → `complete`. `SharkComplete` plays
   `cheer-amazing` after 350 ms, then `playCelebrationSound`.

Back during play: `stopVoice()` and `setScreen("splash")`. Timers go through `useScheduler` or
are cleared in effect cleanups. The splash plays `shark-intro` after 500 ms and stops the voice
when it unmounts.

## 6. Lessons (split games only)

Keys: `one` (`feed-the-shark-one`) and `both` (`feed-the-shark-both`); the root keeps
`useGameLesson()` only if it is one of those.

- `onEnter` calls `setMode(lesson)`, so the lesson plays its mode and that mode's saved place.
- `feed-the-shark` is in `LESSON_HOME_GAMES`: the game mounts on its splash, the mode toggle is
  hidden (`inLesson ? "hidden" : "flex"`), and Start calls `gate(handleStart, mode)`, which shows
  the How to Play lines for that module (`modules.one` / `modules.both`). The whole game passes
  the selected mode the same way.
- Back from play goes to the splash (the lesson's home). The finale has nothing to hide.
- After a lesson the store keeps that mode, so the whole game opens on it next time.

## 7. Audio

Clips in `src/playlab/shared/audio/manifest.json`:

| Clip                    | Text                                                          | Used                                                             |
| ----------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------- |
| `shark-intro`           | "Letters A to Z — feed the shark!"                            | splash, 500 ms after it opens                                    |
| `shark-instruction`     | "Drag the little fish to the shark with its matching letter!" | round 1 only (600 ms), and the instruction pill text every round |
| `letter-a` … `letter-z` | letter names                                                  | each correct feed (id from the lowercase letter)                 |
| `cheer-great-job`       | "Great job!"                                                  | round celebration (spoken and shown)                             |
| `cheer-amazing`         | "Amazing!"                                                    | finale (spoken and shown); also preloaded by every round         |

All recorded. SFX: `playClickSound` (splash/back/mode buttons), `playCorrectSound`,
`playIncorrectSound`, `playCelebrationSound` (finale). Music: the shared track via
`useGameSession`.

## 8. Styling and layout

- CSS: `styles/feed-the-shark.css` (122 lines), prefix `fs-`. **The prefix is not private:**
  `src/playlab/shared/worlds/OceanBackdrop.tsx` (lines 136, 166, 172, 186) uses `fs-bubble`,
  `fs-rays`, `fs-sand`, `fs-seabed`, whose rules are here (lines 14–31), and
  `src/playlab/games/feed-the-fish/components/FeedRound.tsx:63` uses `fs-bg`. ocean-abc,
  ocean-hunt and feed-the-fish render `OceanBackdrop`, so they depend on this file.
- Sizes are `clamp()` in `vmin`/`vh`: shark `clamp(150px, 36vmin, 300px)`, fish/ghost
  `clamp(84px, 18vmin, 132px)`, splash shark, fish chips, cheer shark, finale shark, cheer text.
  The fish row uses Tailwind arbitrary values `min-h-[clamp(96px,20vmin,150px)]` and
  `pb-[clamp(16px,6vh,56px)]`.
- Breakpoint: one `(orientation: landscape) and (max-height: 560px)` block (plus one for
  `.fs-cheer-shark`) roughly halves every floor; the fish stays above the 48 px finger size.
  No portrait-specific rules.
- Layers: content `z-10`, ghost `z-40`, overlay on top. `.fs-ghost` sets
  `transform: translate(-50%, -55%) rotate(-4deg)`; its position comes from `.pl-at` (`left/top`).
- Colours: `fs-bg` water gradient; Tailwind `text-plum`, `bg-ocean`, `text-ocean`; `--color-gold-pale`
  for the subtitle. No `@keyframes`.

## 9. How to extend

- **Change the pairs:** `ROUNDS` in `constants/letters.ts`. Two fish per round is also assumed in
  `SharkLevel.tsx`: `fedNow.length >= 2` (207), the tuple type of `ROUNDS`, the two
  `useLetterFall` calls (94–95), the shark-order swap (70–73), and the text "Both sharks are fed!"
  (395). Change them together.
- **Add a mode:** extend `SharkMode` and `MODES` (store), the toggle list in `SharkSplash`,
  `activeFish` in `SharkLevel`, `modules.<key>` in `howToPlay.ts`, `split("feed-the-shark", …)` in
  `gameLessons.ts` and `shelfTitles.ts`.
- **Add a voice line:** manifest entry + `public/audio/shark/` file; show its text with `clipText`.
- **Timings / feel:** `DROP_SLOP_PX` (28), `NEXT_FISH_MS` (900), `ROUND_DONE_MS` (3400), splash
  500 ms and round-1 600 ms delays.
- **Celebration swimmers:** `SHARK_FRIENDS`; every key must exist in `ANIMAL_ART` or it is dropped.
- **Shark picture:** `public/games/feed-the-shark/shark.png` is used through the shared
  `FriendlyShark` by ocean-abc and ocean-hunt too; the letter card and fed fish are overlaid in
  its 200 × 210 viewBox (`SharkArt.tsx`).
- **Do not rename `fs-rays` / `fs-sand` / `fs-seabed` / `fs-bubble` / `fs-bg`** without moving them
  with `OceanBackdrop` / feed-the-fish.

## 10. Gotchas

- `nextRound` ignores calls unless `screen === "play"`, so a late timer cannot advance the splash.
- Each round is a remount (keyed); do not add reset logic inside `SharkLevel`.
- In `both` mode only one fish can be dragged at a time (`startDrag` returns while `drag` is set).
- A press that never moved is not a drop; a drop on a fed fish is ignored.
- The spoken instruction only plays on `roundIndex === 0`; a child who presses Continue mid-run
  hears just the splash intro.
- `FeedTheSharkIcon` renders `OceanBackdrop`, whose `fs-*` rules sit in `playlab.css`; the
  Library pages do not load `playlab.css` (`IconParts.tsx:8`), so on the card those layers have
  no sizes or colours (not checked in a browser).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `sharkStore.ts:10 SharkMode`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 10 lines, 3 copies: `src/playlab/games/feed-the-shark/components/SharkLevel.tsx:180-189` · `src/playlab/games/magnet-match/components/MagnetLevel.tsx:211-220,291-300`
- 10 lines, 2 copies: `src/playlab/games/feed-the-shark/components/SharkComplete.tsx:24-37` · `src/playlab/games/magnet-match/components/MagnetComplete.tsx:26-38`

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/feed-the-shark/FeedTheSharkGame.tsx:18` — a doc comment attached to nothing
  (left from a local transition constant). Delete it.
- `src/playlab/games/feed-the-shark/components/SharkLevel.tsx:113` preloads `cheer-amazing` every
  round; only `SharkComplete` plays it. Harmless; drop it from the list.

### Duplication

- `components/SharkLevel.tsx` hand-writes its drag engine: `toRoot` (125-131) is `toRootPoint`,
  and the nearest-centre hit loop (177-195) is the same as `magnet-match/components/MagnetLevel.tsx:288-306`.
  The shared `findDropTarget` (`src/playlab/shared/utils/pointer.ts`, whose header names Feed the
  Shark) and `useDragDrop` already do this. Move to `useDragDrop`.
- `components/SharkComplete.tsx` is the same screen as `magnet-match/components/MagnetComplete.tsx`
  (cheer then `playCelebrationSound`, `CelebrationSparkles`, 26-letter badge, Play Again / Back to
  Games). Use the shared `AlphabetFinale` like dino-dig, jungle-spy and letter-hunt.
- `components/SharkSplash.tsx:27-34` plays its intro with a hand-written `setTimeout` +
  `playClip` + `stopVoice`; `useSayOnEnter` (+ the screen's own stop) is the shared way.

### Oversized / mixed responsibilities

- `styles/feed-the-shark.css:14-31` (and `fs-bg`, line 7) styles the shared
  `src/playlab/shared/worlds/OceanBackdrop.tsx` and feed-the-fish. A shared world depends on one
  game's stylesheet; move these rules to a shared stylesheet with a non-game prefix.
- `public/games/feed-the-shark/shark.png` is loaded by the shared `SharkArt.tsx:33` for three
  games; it belongs under a shared asset path.
- `components/SharkLevel.tsx` (402 lines), one component (64-402): round rules (`activeFish`,
  `fedLowers`, completion), drag engine, timers and the celebration render. After moving to
  `useDragDrop`, split out a `<SharkRoundCelebration>`.

### Security

None found. No raw HTML, `eval`, URL values, `window.open` or fetches. The persisted store
(`feed-the-shark-progress`) is validated in `merge` (`oneOf`, `numberMap`, `wholeNumber`).

### Other issues noticed

- `components/SharkSplash.tsx:153-162` with `FeedTheSharkGame.tsx:70-74` — once a run is in
  progress the child can only Continue; there is no way back to A–B without finishing.
  magnet-match and dino-dig use the shared `StartOptions` (Continue + Start from A); use it here.
- `components/SharkLevel.tsx:115-120` — the instruction is spoken only on round 1, so Continue
  from a later round never says it. Say it on the first round of each visit instead.
- `components/FeedTheSharkIcon.tsx:12` renders `OceanBackdrop` on Library pages that do not load
  `playlab.css`, so its `fs-*` layers are unstyled there (unverified in a browser). Draw the card
  backdrop with inline styles like the other icons.
