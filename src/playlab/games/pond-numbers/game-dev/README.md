# Pond Numbers — developer notes

> Folder: `src/playlab/games/pond-numbers/` · Root: `PondNumbersGame.tsx` (`export function PondNumbersGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

A sunny pond with the Key Quest teacher on the bank and a wooden dock of number tiles 1–6.
On the home screen the child picks one of two module cards. Each module is one mechanic
repeated for **6 rounds** (`ROUND_COUNT`), always answered on the same six tiles:

- **Quick Look** (`quick`, subitising). "Get ready…", then a card flips face up showing a dice
  pattern of dots for a moment ("Quick, look!"), flips back, and the teacher asks "How many
  dots?". The dots per round are `2, 4, 3, 5, 1, 6`; the card stays up 2.2 s in round 1, 0.2 s
  less each round, never under 1.2 s (`flashMs`). A wrong tile is crossed out and the card
  shows its dots again for 1 s ("Look again!").
- **One More** (`more`, counting on). "Look at the log!", the teacher says how many frogs sit on
  the log ("Two frogs on the log."), one more frog hops from a lily pad onto the log ("One
  more!", "Ribbit!"), and the teacher asks "How many now?". Frogs before the hop:
  `2, 1, 3, 4, 2, 5`, so the answers are `3, 2, 4, 5, 3, 6`. A wrong tile is crossed out
  ("Let's count the frogs again.").

Right answer: the tile lights gold, the number is spoken, then the full sentence ("Four dots!",
"Now there are three frogs!"); Quick Look shows the count over the card with a burst, One More
puts a number badge on every frog. A row of six stars at the top fills in round by round.
**The end** (after round 6): `GameEnd` over the garden: the teacher cheering, light, confetti
with frogs falling, a cheer then `pond-done-quick` / `pond-done-more`, nothing to press. The
Library's report (Home, Replay, Next lesson) opens over it, with 1–3 stars from wrong taps
(0 = 3, 1–3 = 2, more = 1; `starsFor`). A wrong tap is never a failure: nothing ends the round
except the right tile.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                                                                                            |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "pond-numbers"`, title "Pond Numbers", `category: "numbers"`, glyph 🐸. Hidden by `GAMES` because it has lessons; its two lesson cards are shown.                                                                                                                                                          |
| `src/constants/gameLessons.ts`                           | `split("pond-numbers", …)`: `pond-numbers-quick` "Pond Quick Look", `pond-numbers-more` "Pond One More". Key = `ModuleId`.                                                                                                                                                                                      |
| `src/constants/shelfTitles.ts`                           | "Wild Numbers" (numbers), after the three Number Safari lessons.                                                                                                                                                                                                                                                |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"pond-numbers"` → `import("@games/pond-numbers/PondNumbersGame")` → `PondNumbersGame`.                                                                                                                                                                                                                         |
| `src/playlab/shared/constants/howToPlay.ts`              | `HOW_TO_PLAY["pond-numbers"]`: `default` + `modules.quick` / `modules.more`. In `GATED_GAMES` and `LESSON_HOME_GAMES`.                                                                                                                                                                                          |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"pond-numbers": PondNumbersIcon` (from `components/PondNumbersIcon.tsx`).                                                                                                                                                                                                                                      |
| `src/playlab/playlab.css`                                | `@import "./games/pond-numbers/styles/pond-numbers.css";`                                                                                                                                                                                                                                                       |
| `public/games/…`, `public/audio/…`                       | No `public/games/pond-numbers/`. Frog and star are Blend & Seek pictures (`public/games/blend-read/icons/frog.svg`, `star.svg`, via `Picture`); teacher photo `public/games/asset/teacher.jpg`. Voice from `public/audio/pond/`, `public/audio/mouse/`, `public/audio/numbers/`, `public/audio/encouragement/`. |

## 3. File map

- `PondNumbersGame.tsx` (98) — root: screen router, history buckets, lesson handling.
- `store/pondNumbersStore.ts` (46) — session-only zustand store (`usePondNumbersStore`), no `persist`.
- `components/PnHome.tsx` (148) — title screen with the two module cards (or one, in a lesson).
- `components/PnStage.tsx` (90) — the frame every round plays in: pond, teacher + bubble, picture slot, tiles slot, star trail, Back / Back to Games.
- `components/QuickLookRound.tsx` (210) — one Quick Look round; also exports `SAY_MS`, `IDLE_MS`, `NUMBER_CLIPS` and re-exports `wait` for `OneMoreRound`.
- `components/OneMoreRound.tsx` (218) — one One More round (frogs on a log, the hop).
- `components/NumberTiles.tsx` (73) — the 1..6 tile row; memoised `Tile`, cross-out, WAAPI shake.
- `components/PnComplete.tsx` (39) — the end: `GameEnd` over the garden.
- `components/PondNumbersIcon.tsx` (72) — Library card picture (one inline SVG, ids prefixed `pn-ic-`).
- `styles/pond-numbers.css` (693, biggest) — all styles, prefix `pn-`.
- Outside the folder but owned by this game:
  - `src/playlab/shared/art/pond-numbers/rounds.ts` (121) — round data, `answerFor`, `DICE`, `DOT_COLORS`, `checkRounds`, `starsFor`.
  - `src/playlab/shared/art/PondArt.tsx` (114) — `Pond`, `LilyPad`, `Frog`, `DotFace`, `CardBack` (also used by number-hunt and silly-robot).
- No `NEW-CLIPS.json` / `HOW-TO-PLAY.json` in this folder.

## 4. Architecture

### 4.1 Screen flow

```
home ──module card (How to Play gate)──▶ play (round 0..5, remounted per round) ──round 6──▶ complete (GameEnd → the report)
  ▲                                        │ Back pill / Back to Games
  └────────────────────────────────────────┘
```

- `PnScreen = "home" | "play" | "complete"` in the store. `PnHome` → `start(module)`;
  rounds → `advance()`; `PnStage` Back → `toHome()`.
- `useGameSession({ screen, step: toBucket(screen), onHistoryPop: handlePop, onEnter: toHome, silentScreen: "home" })`.
  Buckets: `home → "menu"`, `play`/`complete → "play"`. `handlePop("play")` restarts the
  lesson's module if the store holds the other one, else shows `complete` when
  `round >= ROUND_COUNT` or `play`; anything else goes `home`.
- Router: `<AnimatePresence>` (no `mode`) with the shared `SCREEN_TRANSITION` (exit takes no
  taps). Rounds are keyed `quick-${round}` / `more-${round}`.

### 4.2 State

`store/pondNumbersStore.ts`, `usePondNumbersStore` — **not persisted** (the comment says a
run has nothing worth keeping, so there is no `merge` to write):

- `screen: PnScreen`, `module: ModuleId | null`, `round: number`, `misses: number`.
- `setScreen(s)`.
- `toHome()` — `screen = "home"`, `round = 0`, `misses = 0` (keeps `module`).
- `start(module)` — new run of that module.
- `advance()` — only while `screen === "play"`; `round + 1`, or `complete` after the 6th.
- `miss()` — +1 only while `screen === "play"`.

Round-local state: `phase` (Quick Look `"ready" | "show" | "ask" | "peek" | "solved"`;
One More `"ready" | "count" | "hop" | "ask" | "solved"`), `wrong: number[]`, refs `live`
(false once the round is left), `told` (promise of the closing sentence), `nudged`.

### 4.3 Data model

`src/playlab/shared/art/pond-numbers/rounds.ts`:

- `ModuleId = "quick" | "more"`, `ROUND_COUNT = 6`, `TILE_MAX = 6`.
- `QUICK_DOTS = [2, 4, 3, 5, 1, 6]` → `quickDots(round)`; `flashMs(round) = max(1200, 2200 - round*200)`.
- `MORE_START = [2, 1, 3, 4, 2, 5]` → `moreStart(round)`; the answer is `moreStart + 1`.
- `answerFor(module, round)` derives the answer (used only by `checkRounds`, see 11).
- `DICE[1..6]` — dot positions (% of the card), standard die faces; `DOT_COLORS` — one per round.
- `checkRounds()` — returns problems: an answer without a tile, the same answer twice in a
  row, a Quick Look number 1–6 never shown, a dice face with the wrong dot count, a last
  flash under 1.2 s. It is not called anywhere in the repo (comment: "Run by the harness"),
  so today it must be run by hand.
- `starsFor(misses)`.

### 4.4 Component tree

```
PondNumbersGame
└─ GameStage > .pn-root
   ├─ PnHome { only?, onPick, onExitPortal }       (Pond, Teacher, title plate, module cards, Back to Games pill)
   ├─ QuickLookRound { round, onDone, onMiss, onHome, onExitPortal }
   │   └─ PnStage { round, say, cheer, onHome, onExitPortal, tiles }
   │        children: .pn-card (DotFace + CardBack, Framer rotateY flip), count badge, Burst
   │        tiles:    NumberTiles { lit, wrong, onPick }
   ├─ OneMoreRound { …same props }
   │   └─ PnStage … children: .pn-log-wrap (Frog ×total, LilyPad + hopping Frog, number badges)
   └─ PnComplete { module, misses } → GameEnd { world: TotWorld garden + Teacher, cheerId, thenId, stars, cast: frogs }
```

`PnStage` draws the pond, the teacher with `say` in his bubble (`cheer` makes him jump), a
screen-reader `aria-live` copy of `say`, the 6-star trail, the pinned Back pill (tone
`"jungle"`) and the `.pn-leave.pl-exit-pill` Back to Games button.

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `useGameLesson`, `useHowToPlay().gate`.
- `NavPillButton`, `GameEnd`, `Burst`, `CrossMark`, `shake` (`@shared/utils/shake`),
  `useScheduler`, `useSayOnEnter`, `wait` (`@shared/utils/wait`), `cssVars`.
- Art: `Teacher` (`@shared/art/Teacher`), `Picture` (star), `PondArt` (`Pond`, `LilyPad`, `Frog`,
  `DotFace`, `CardBack`).
- Audio: `playClip`, `sayAfter`, `clipText`, `stopVoice`, `cheerFor`; SFX `playCorrectSound`,
  `playIncorrectSound`, `playStarPop`, `playPickUpSound`, `playClickSound`, `playCelebrationSound`.
- Not used: `useIdleHand` / `TeachingHand` — the idle hint is one spoken nudge, no hand.

## 5. Round lifecycle

**Quick Look** (`QuickLookRound`):

1. Mount: `phase = "ready"`, card face down. After `SAY_MS` (450) it says `pond-get-ready`;
   once that line is done AND `READY_MS` (900) has passed → `phase = "show"`, `playStarPop`,
   `pond-quick-look`. The show timer starts inside this promise on purpose (the first round
   opens during the music-synthesis stall; timed from mount the flash could pass unseen).
2. After `flashMs(round)` → `phase = "ask"`, `pond-how-many-dots`. Tiles take taps only in `ask`.
3. No tap for `IDLE_MS` (7 s) in `ask` → `pond-tap-number`, once per round (`nudged`).
4. Wrong tile → `playIncorrectSound`, `pond-look-again`, tile added to `wrong` (crossed,
   shaken, disabled), `onMiss()`, `phase = "peek"` (card up) for `PEEK_MS` (1 s), then `ask`.
5. Right tile → `playCorrectSound`, `number-<n>`, `told = sayAfter("pond-dots-<n>")`,
   `phase = "solved"` (card up for good, count badge, burst, teacher cheers).
6. `solved` waits for `SOLVED_MS` (1.7 s) AND `told`, then `onDone()` → store `advance()`.

**One More** (`OneMoreRound`):

1. `ready`: after `SAY_MS` says `pond-look-log`; after that and `READY_MS` (700) → `count`,
   `pond-start-<start>`; after that line and `COUNT_MS` (1.9 s) → `hop`: `playPickUpSound`,
   `pond-one-more`, the new frog arcs from its pad (`HOP`, 3 keyframes, a tween of `HOP_MS` 950).
2. After `HOP_MS` → `pond-ribbit`, `phase = "ask"`, `pond-how-many-now`.
3. Idle nudge as above (re-armed by a wrong tap, effect deps `[phase, wrong]`).
4. Wrong tile → `playIncorrectSound`, `pond-count-again`, crossed, `onMiss()`; phase stays `ask`.
5. Right tile → `number-<n>`, `told = sayAfter("pond-total-<n>")`, `solved` (badges 1..n pop in).
6. `solved` waits `SOLVED_MS` (1.9 s) and `told`, then `onDone()`.

Leaving mid-round (Back or Back to Games via `leave()`): `live = false`, `stopVoice()`, then
`toHome` / portal; any late promise checks `live` and does nothing. After round 6 `advance`
sets `complete`. `PnComplete` is a `GameEnd`: it says the cheer, plays the celebration sound,
says `pond-done-quick` / `pond-done-more` and tells the page the game is over with
`starsFor(misses)`; it stops the voice on unmount. Nothing is saved.

## 6. Lessons (split games only)

`useGameLesson()` in `PondNumbersGame`; `"quick"` or `"more"` becomes `lesson`.

- `PnHome` gets `only={lesson}` and shows just that module's card; tapping it opens the How to
  Play card (`gate(…, m)`), then the module starts. Every Back comes home to that title.
- `handlePop("play")` restarts the lesson's module if the store holds the other module.

## 7. Audio

All ids below are in `src/playlab/shared/audio/manifest.json` and their MP3s exist (checked
Dec 4, 2026). Screen text comes from `clipText` (teacher bubble).

- Home: `pond-welcome`, `mouse-pick-one` (said on enter; bubble = `clipText("mouse-pick-one")`),
  card taps `pond-mode-quick`, `pond-mode-more` — `public/audio/pond/`, `public/audio/mouse/`.
- Quick Look: `pond-get-ready`, `pond-quick-look`, `pond-how-many-dots`, `pond-look-again`,
  `pond-tap-number`, `pond-dots-1` … `pond-dots-6`.
- One More: `pond-look-log`, `pond-start-1` … `pond-start-5`, `pond-one-more`, `pond-ribbit`,
  `pond-how-many-now`, `pond-count-again`, `pond-tap-number`, `pond-total-2` … `pond-total-6`.
- Numbers: `NUMBER_CLIPS` = `number-1` … `number-6` (`public/audio/numbers/`).
- Finish: `cheerFor(\`pond-numbers-${module}-${misses}\`)`, `pond-done-quick`, `pond-done-more`.
- SFX: `playStarPop` (card flips up), `playPickUpSound` (frog hops), `playCorrectSound`,
  `playIncorrectSound`, `playClickSound`, `playCelebrationSound`. Music via `useGameSession`
  (silent on `home`).
- Unrecorded clips: none.

## 8. Styling and layout

- `styles/pond-numbers.css`, prefix `pn-`. Nothing else in `src/playlab` defines `pn-` rules
  except number-hunt and silly-robot, which restyle the shared `DotFace` classes
  (`.pn-dot`, `.pn-card-face--dots`) under their own wrappers.
- This file also styles the shared `PondArt` pieces (`.pn-world`, `.pn-pond`, `.pn-svg`,
  `.pn-frog-art`, `.pn-card-face`, `.pn-dot`, …) and restates the teacher's global
  `.dc-teacher*` classes under `.pn-teacher-slot`.
- **The title screen in a lesson** (`PnHome` with `only`): the single card gets
  `pn-mode--solo` (picture on one side; name, line and a green "▶ Play" pill, `pn-mode-play`,
  on the other; upright: picture on top, Play at the bottom) and the teacher says
  `instr-tap-play` ("Tap Play to start.") in place of "Pick one!". The two-card menu of the
  whole game keeps the small ▶ (`pn-mode-go`).
- **The frogs' pond** (One More): `.pn-log-wrap` is a blue pond with a white rim, so the frogs
  stand out from the painted scene. `OneMoreRound` passes `--pn-n` (how many frogs the round
  ends with) and the frog size `--f` is worked out from it: fewer frogs are bigger. Upright,
  `.pn-main` starts at `max(15cqh, 124px)`, never under the star trail. In landscape the
  teacher's line wraps inside his own column (`.pn-play .pn-teacher-slot .dc-teacher-says`),
  never over the pond.
- `.pn-root` is the size container (`container-type: size; container-name: pn`); sizes are in
  `cqh`/`cqw` with px floors for tap targets, e.g. `.pn-tile` is
  `max(46px, min(16cqh, 10cqw))` square.
- Landscape: teacher bottom-left (`.pn-teacher-slot`, `min(30cqh, 21cqw)` wide), picture area
  `.pn-main` from 24cqw, tiles on the dock along the bottom, star trail top-centre at 16px.
- One breakpoint, `@media (orientation: portrait)` (line 604 on): the trail drops to 68px
  below the pills, the pond moves up, tiles become a 3 × 2 grid on a deeper dock, the teacher
  shrinks with his bubble beside him.
- z-index: `.pn-main` 3, `.pn-teacher-slot` 4, `.pn-home-col` 5,
  `.pn-tiles` 6, `.pn-trail` 10.
- Keyframes: `pn-now` (current star in the trail bobs), `pn-mini-hop` (frog on the home card).
  The card flip is Framer `rotateY` on `.pn-card` with `backface-visibility: hidden` faces.

## 9. How to extend

- **Change the rounds**: edit `QUICK_DOTS` / `MORE_START` in
  `src/playlab/shared/art/pond-numbers/rounds.ts`, then run `checkRounds()` by hand (no in-repo
  runner today; call it from a scratch script or the console) and expect `[]`. Answers must stay within
  1..`TILE_MAX`, and every new number needs its clips: `pond-dots-<n>` (Quick Look) or
  `pond-start-<start>` and `pond-total-<start+1>` (One More), plus `number-<n>` in `NUMBER_CLIPS`.
- **More rounds**: raise `ROUND_COUNT` (the trail, store and `checkRounds`
  all read it) and extend both arrays or they wrap (`round % length`).
- **More tiles** (e.g. 1–10): `TILE_MAX`, `DICE` entries for Quick Look, `NUMBER_CLIPS`, and
  the tile row CSS (`.pn-tiles`, portrait 3 × 2 grid).
- **Timings**: `READY_MS`, `PEEK_MS`, `SOLVED_MS`, `SAY_MS`, `IDLE_MS` in `QuickLookRound.tsx`;
  `READY_MS`, `COUNT_MS`, `HOP_MS`, `SOLVED_MS` in `OneMoreRound.tsx`; `flashMs` in rounds.ts.
- **A third module**: extend `ModuleId`, `answerFor`, add a `<X>Round` that renders `PnStage`
  - `NumberTiles`, a branch in the router, a card in `PnHome` (+ `MODE_CLIPS`), the done line
    in `PnComplete`, then `gameLessons.ts`, `shelfTitles.ts`, `HOW_TO_PLAY["pond-numbers"].modules`.
- **Stars**: `starsFor` in rounds.ts (Pond allows 3 misses for 2 stars; Safari and Maze allow 2).
  Keep in sync: rounds.ts ↔ clips in the manifest ↔ How to Play lines ↔ `PnHome` card text.

## 10. Gotchas

- The show timer of Quick Look starts after the "Get ready" line, not at mount (comment in
  `QuickLookRound.tsx`): on the first round the music synthesis stalls the main thread.
- Every beat waits for its voice line as well as its time (`Promise.all([wait(…), sayAfter(…)])`),
  so slow audio slows the round rather than talking over it.
- `advance()` and `miss()` ignore calls unless `screen === "play"`, and each round's `live` ref
  stops late promises after Back; keep both when changing flow.
- The frog's hop has three keyframes, so it is a tween (a spring takes exactly two).
- `PondArt` is shared (number-hunt's `QuantityCard`, silly-robot's `RobotArt` use `DotFace`),
  but its CSS lives here. Renaming a `.pn-card-face` / `.pn-dot` / `.pn-svg` rule changes
  those games too.
- `rounds.ts` lives in `src/playlab/shared/art/pond-numbers/` because shared `PondArt` needs
  `DICE`; the game reads all its data from there.
- `cheerFor` reads only the first letter of a string seed, so the finish cheer is always
  "Great job!" (section 11).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/art/pond-numbers/rounds.ts:95` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:45 answerFor`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 12 lines, 2 copies: `src/playlab/games/pond-numbers/components/OneMoreRound.tsx:47-67,109-121` · `src/playlab/games/pond-numbers/components/QuickLookRound.tsx:65-84,117-129`

<!-- /AUTO:DEAD-CODE -->

- `checkRounds()` (`src/playlab/shared/art/pond-numbers/rounds.ts:95`) has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test.
  Its comment points at an outside harness. `answerFor` (`rounds.ts:45`) is used only by it. The
  rounds re-derive the answer themselves (`components/QuickLookRound.tsx:63` `quickDots(round)`,
  `components/OneMoreRound.tsx:45-46` `moreStart(round) + 1`), so the check proves a formula
  the game does not call. Use `answerFor(module, round)` in both rounds, and run
  `checkRounds()` from a repo script.

### Duplication

- `components/QuickLookRound.tsx` and `components/OneMoreRound.tsx` repeat the round
  scaffolding: the same `RoundProps` (42-48 / 27-33), the `live` ref effect (75-80 / 58-63),
  the one-shot idle nudge (105-113 / 97-105), the solved-hold effect (117-126 / 109-118) and
  `leave()` (148-152 / 138-142). Move them into one `usePondRound()` hook in this folder.
- `components/PnHome.tsx:93, 126` — the card tags "How many dots did you see?" and "One more
  frog hops on!" retype the second half of `pond-mode-quick` / `pond-mode-more`; GAME_DEV wants
  screen text from `clipText`. Low.

### Oversized / mixed responsibilities

- `styles/pond-numbers.css:31-155, 294-340` — the shared `src/playlab/shared/art/PondArt.tsx`
  renders `pn-*` classes that are styled only in this game's CSS, and number-hunt
  (`components/QuantityCard.tsx:5`) and silly-robot (`components/RobotArt.tsx:6`) depend on it
  (they even restyle `.pn-dot` in `number-hunt.css:159,166,274` and `silly-robot.css:91,96`).
  Move PondArt's rules into a shared stylesheet (e.g. next to PondArt, imported in `playlab.css`).
- `components/OneMoreRound.tsx:10` imports `IDLE_MS`, `NUMBER_CLIPS`, `SAY_MS` and a re-export
  of `wait` from another component file (`components/QuickLookRound.tsx:20-34`). Put the shared
  constants in a small `constants.ts` and import `wait` from `@shared/utils/wait`.

### Security

None found. Client-only, session-only store (no `persist`), no HTML injection, fetches or URL input.

### Other issues noticed

- `components/PnComplete.tsx:33` — `cheerFor(\`pond-numbers-${module}-${misses}\`)`: `cheerFor`
uses only the first letter of a string seed (`src/playlab/shared/audio/cheers.ts:39`), so the
  cheer is always "Great job!". Use a numeric seed.
