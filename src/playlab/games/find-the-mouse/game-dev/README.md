# Where Is the Mouse? — developer notes

> Folder: `src/playlab/games/find-the-mouse/` · Root: `FindTheMouseGame.tsx` (`export function FindTheMouseGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

A kitchen: tiled wall, wooden counter, and on it a big block of cheese whose front face has six
mouse-holes ("burrows") and some small decorative holes. The shared teacher stands at the left
with a speech bubble that shows the current prompt. A trail of six cheeses across the top
fills in round by round.

Two modes, each a run of **6 rounds** (`ROUND_COUNT = 6`):

- **Peek-a-Mouse** (`peek`): "Watch the mouse!" — a mouse pops its head out of one hole for a
  very short time (650 ms in round 1, 50 ms less each round, never under 350 ms), ducks back,
  and leaves a clue (its tail over the lip, its ears over the rim, or a foot). All holes pulse;
  the child taps the hole the mouse is in. Right: the mouse jumps out with a burst ("Squeak! You
  found me!"). Wrong: the hole is crossed out for good and shakes ("Not that hole. Try another
  one!"), so every round ends in a find.
- **Count the Mice** (`count`): 1–5 mice poke out and wait (counts per round: 2, 4, 1, 3, 5, 4).
  Tapping a mouse counts it aloud and puts a number badge on it (tapping again repeats its
  number). Five number tiles (1–5) sit on the counter; the right tile lights up, is spoken, and
  every mouse jumps out wearing its number ("Three mice!"). A wrong tile is crossed out for good
  and shakes ("Let's count them again.").

End of a run: a star card (3 stars with no wrong taps, 2 with up to 3, else 1), confetti, and
Play again / the other mode / Back to Games. Nothing is saved between visits.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                   |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "find-the-mouse"`, title "Where Is the Mouse?", `category: "cognitive"`. Whole card hidden automatically because the game is split.                                               |
| `src/constants/gameLessons.ts`                           | `find-the-mouse-peek` (key `peek`, "Peek-a-Mouse"), `find-the-mouse-count` (key `count`, "Count the Mice"). The key is an `FtmMode`.                                                   |
| `src/constants/shelfTitles.ts`                           | Both lessons on the "Look & Find" shelf (thinking), after sock-case, whats-inside, animal-repair.                                                                                      |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"find-the-mouse"` → `import("@games/find-the-mouse/FindTheMouseGame")`, export `FindTheMouseGame`.                                                                                    |
| `src/playlab/shared/constants/howToPlay.ts`              | `"find-the-mouse"` with `default` lines and `modules.peek` / `modules.count`. In `GATED_GAMES` and `LESSON_HOME_GAMES`.                                                                |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `FindTheMouseIcon` from `components/FindTheMouseIcon.tsx` (one inline SVG; gradient/pattern ids prefixed `ftm-ic-`).                                                                   |
| `src/playlab/playlab.css`                                | `@import "./games/find-the-mouse/styles/find-the-mouse.css";`                                                                                                                          |
| `public/games/<id>/…` , `public/audio/…`                 | No `public/games/find-the-mouse/`. Voice in `public/audio/mouse/` and `public/audio/numbers/`. The mouse and cheese pictures are shared `Picture` icons (`id="mouse"`, `id="cheese"`). |

## 3. File map

- `FindTheMouseGame.tsx` — root: screen router, `useGameSession`, lesson guard, history buckets.
- `store/findTheMouseStore.ts` — session-only zustand store (`useFindTheMouseStore`), no `persist`.
- `constants/scene.ts` (177 lines) — all level data: burrow positions, decorative holes, `peekBurrow`, `peekClue`, `peekMs`, `countRound`, `checkRounds`, `starsFor`.
- `components/FtmSplash.tsx` — title screen with one card per mode (the game's home).
- `components/FtmStage.tsx` — the frame both modes play in: kitchen, teacher, cheese, trail, Back and Back to Games.
- `components/FtmPeekRound.tsx` — one Peek-a-Mouse round (phase machine).
- `components/FtmCountRound.tsx` (231 lines) — one Count the Mice round, plus the memoised `NumberTile`.
- `components/Burrow.tsx` — one memoised mouse-hole button (hole, mask, head, clue, ring, cross, badge, burst).
- `components/SceneArt.tsx` (209 lines) — `Kitchen`, `CheeseBlock` (stretchable SVG + HTML face), `MouseTail` (tapered path built once), `MouseFoot`, `MouseHead`.
- `components/FtmComplete.tsx` — the star card.
- `components/FindTheMouseIcon.tsx` — Library card picture.
- `styles/find-the-mouse.css` (943 lines, the biggest file) — all `ftm-` rules, landscape then a portrait block.

No `NEW-CLIPS.json`, `HOW-TO-PLAY.json` or `cards/` in this folder.

## 4. Architecture

### 4.1 Screen flow

`FtmScreen = "picker" | "play" | "complete"`; `mode: FtmMode | null` picks which round component plays.

```
picker (FtmSplash) ──card (gate: How to Play)──> play: round 0 … round 5 ──> complete (FtmComplete)
   ^                                              │Back pill → toPicker          │Play again → restartMode → play
   │                                              │Back to Games → portal        │other mode → startMode(other)   (hidden in a lesson)
   └──────────────────────────────────────────────┘                              │Back to Games → portal
```

- Rounds are keyed `peek-${round}` / `count-${round}`, so each round remounts.
- The store's `advance()` moves to `complete` itself after round 5.
- History (`FindTheMouseGame.tsx:58-75`): `toBucket` → `"menu"` for `picker`, `"play"` for play and complete. `handlePop("play")`: in a lesson whose mode differs, `startMode(lesson)`; otherwise, if a mode is set, `play` or `complete` (when `round >= ROUND_COUNT`); `"menu"` → `picker`. `onEnter: toPicker` (a lesson opens on the title too). `silentScreen: "picker"` keeps music off until a mode starts.

### 4.2 State

`useFindTheMouseStore` (`store/findTheMouseStore.ts`), plain `create`, **no `persist`** (so no `merge` is needed).

| Field / action  | Meaning                                                 |
| --------------- | ------------------------------------------------------- |
| `screen`        | `"picker"                                               | "play"  | "complete"`                         |
| `mode`          | `"peek"                                                 | "count" | null` (null until a card is picked) |
| `round`         | 0-based round                                           |
| `misses`        | wrong taps this run (stars come from it)                |
| `setScreen(s)`  | plain setter (used by history)                          |
| `toPicker()`    | home: `picker`, round 0, misses 0 (mode kept)           |
| `startMode(m)`  | new run of `m`: round 0, misses 0, `play`               |
| `advance()`     | `round + 1`; at `ROUND_COUNT` also `screen: "complete"` |
| `miss()`        | `misses + 1`                                            |
| `restartMode()` | same mode again from round 0                            |

Local state that matters:

- `FtmPeekRound`: `phase` (`ready → peek → ask → solved`), `wrong` (crossed holes), refs `live` (false once the round is left), `found` (the "found me" promise), `nudged`.
- `FtmCountRound`: `shown` (mice out), `counted` (burrow indices in tap order), `wrongNums`, `solved`, refs `live`, `total` (the total line's promise).

### 4.3 Data model

`constants/scene.ts`, all deterministic (hash `unit` from `@shared/utils/hash`, no `Math.random`).

- `BURROWS` — 6 entries `{ land: {x,y}, port: {x,y}, s }`: centre in % of the cheese's front face for landscape (3 × 2 scatter) and portrait (2 × 3), and a size factor `s` (0.8–1.18). Index i is the same burrow in both layouts.
- `DECOR_LAND` (17) and `DECOR_PORT` (14) — decorative holes `{x, y, k}`; CSS shows the list for the current orientation.
- Peek: `peekBurrow(round)` = hashed hole, bumped by 2 if equal to the previous round's; `peekClue(round)` from `CLUES = [tail, ears, foot, ears, tail, foot]`; `peekMs(round) = max(350, 650 − 50·round)`.
- Count: `COUNT_SEQUENCE = [2, 4, 1, 3, 5, 4]`; `countRound(round)` ranks the six burrows by a per-round hash and takes the first `count`, sorted. `COUNT_MAX = 5` is also the number of tiles.
- Answers are derived, never stored: the peek answer is `peekBurrow(round)`, the count answer is `countRound(round).count`.
- `checkRounds()` (`scene.ts:149`) checks: burrow in range, no hole twice in a row, no clue twice in a row, every clue shown, counts in 1..5 with that many distinct burrows, every number 1–5 asked. **Nothing in the repo calls it** (its comment says "Run by the harness"; no harness is in the repo), so today the data is only checked if someone runs it by hand.
- `starsFor(misses)` — 0 → 3, ≤ 3 → 2, else 1.

### 4.4 Component tree

```
FindTheMouseGame
└─ GameStage
   └─ .ftm-root (size container)
      └─ AnimatePresence (cross-fade, SCREEN_TRANSITION), each screen in .ftm-layer
         ├─ FtmSplash { only?, onPick=startMode, onExitPortal }     Kitchen, Teacher, title plate, mode cards (mini scenes), NavPillButton
         ├─ FtmPeekRound { round, onFound=advance, onMiss=miss, onHome=toPicker, onExitPortal }
         │   └─ FtmStage { mode, round, say, cheer, onHome, onExitPortal }
         │       ├─ Kitchen · Teacher · CheeseBlock → 6 × Burrow { index, hasMouse, head, hint, wrong, clue, onTap, ariaLabel }
         │       └─ .ftm-trail (6 × Picture cheese) · sr-only prompt · NavPillButton Back · .ftm-leave Back to Games
         ├─ FtmCountRound { same props }
         │   └─ FtmStage { …, footer = .ftm-nums → 5 × NumberTile { value, lit, wrong, onPick } }
         │       └─ 6 × Burrow { …, bob, badge }
         └─ FtmComplete { mode, misses, onPlayAgain, onChooseMode?, onExitPortal }   Kitchen, Confetti, Teacher, StarRow
```

`HeadState = "in" | "peek" | "out" | "popped"` drives the head's Framer position inside the hole mask.

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `useGameLesson`, `useHowToPlay().gate` (with the mode as module key).
- `Teacher` (`@shared/art/Teacher`) — the prompt bubble and the cheer jump; its `.dc-teacher*` classes are restated under `.ftm-teacher-slot` in this game's CSS.
- `Picture` (`@shared/art/PictureArt`) — mouse and cheese icons.
- `NavPillButton` (`tone="kitchen"`, pinned Back / Back to Games); the top-right Back to Games in rounds is a plain button with the shared `.pl-exit-pill`.
- `useSayOnEnter` (splash lines, count prompts), `sayAfter` / `playClip` / `clipText` / `stopVoice`, `cheerFor`.
- `Burst`, `CrossMark` (`@shared/art/CrossMark`), `Confetti`, `StarRow`, `shake` (`@shared/utils/shake`, runs the wrong shake on the DOM node), `wait`, `cssVars`.
- Not used: `useIdleHand` / `TeachingHand` (no hint hand; see 10), `ChoiceScreen` (the title deliberately draws its own picture cards).

## 5. Round lifecycle

**Peek (`FtmPeekRound`)**

1. Mount, `phase = "ready"`. After `SAY_MS = 450` ms `sayAfter("mouse-watch")`; the peek waits for both that line and `READY_MS = 900` ms (so a music-compose stall on the first round cannot swallow the mouse).
2. `phase = "peek"`, `playKnockSound()`, the head slides `out`. After `peekMs(round)` → `phase = "ask"`, `sayAfter("mouse-where")`; the head goes back `in` (or to `peek` for the ears clue) and the tail/foot clue fades in at the hole.
3. In `ask` every open hole shows the pulsing ring and is tappable. If nothing is tapped for `IDLE_MS = 7000` ms, `mouse-idle-peek` is said once per round (a wrong tap restarts the wait).
4. Wrong hole: `playIncorrectSound`, `playClip("mouse-wrong-hole")`, hole added to `wrong` (crossed, disabled, shaken), `onMiss()`.
5. Right hole: `playCorrectSound`, `found = playClip("mouse-found-me")`, `phase = "solved"`: head `popped` with a burst, teacher cheers.
6. After both `SOLVED_MS = 1500` ms and the "found me" line, `onFound()` → store `advance()`.

**Count (`FtmCountRound`)**

1. `useSayOnEnter`: round 0 says `mouse-how-many` then `mouse-tap-each`; later rounds only `mouse-how-many`.
2. After `READY_MS = 700` ms the mice come out (`shown`), `playKnockSound()`, they bob.
3. Tap a mouse: first time → `number-N` for the next count and a badge; the last one also queues `mouse-tap-number`. Tap a counted mouse → its own number again.
4. Tap a number tile (enabled once `shown`): wrong → `playIncorrectSound`, `mouse-count-again`, tile crossed, `onMiss()`. Right → `playCorrectSound`, `number-N`, then `sayAfter("mouse-total-N")`; `solved`: all mice pop wearing numbers (counted order first).
5. After both `SOLVED_MS = 1700` ms and the total line, `onFound()`.

**Leaving** (both modes): Back / Back to Games go through `leave()`: `live = false`, `stopVoice()`, then the handler. The solved effect's cleanup also calls `stopVoice()`.

**End**: `FtmComplete` waits 350 ms, plays the cheer (`cheerFor("find-the-mouse-<mode>-<misses>")`), then `playCelebrationSound()`, `mouse-done-peek` / `mouse-done-count`, `mouse-done-next`. Nothing is saved.

## 6. Lessons (split games only)

`FindTheMouseGame.tsx:55-56` accepts `useGameLesson()` only as `"peek"` or `"count"`.

- `FtmSplash only={lesson}` shows just that mode's card; its tap runs `gate()` (How to Play card for that module) and starts the mode.
- Back in a round still goes to the title (which now holds the single card); Back to Games leaves.
- `FtmComplete` gets no `onChooseMode` in a lesson, so the "other mode" button is hidden.
- History: a pop into "play" whose mode is not the lesson's restarts the lesson mode.

## 7. Audio

All in `src/playlab/shared/audio/manifest.json`, files in `public/audio/mouse/` (all present):
`mouse-welcome`, `mouse-pick-one` (title, via `useSayOnEnter`), `mouse-mode-peek`, `mouse-mode-count`
(card tapped), `mouse-watch`, `mouse-where`, `mouse-wrong-hole`, `mouse-found-me`, `mouse-idle-peek`,
`mouse-how-many`, `mouse-tap-each`, `mouse-tap-number`, `mouse-count-again`, `mouse-total-1` … `mouse-total-5`,
`mouse-done-peek`, `mouse-done-count`, `mouse-done-next`. Numbers: `number-1` … `number-5`
(`public/audio/numbers/`). Praise: `cheerFor(...)`. The teacher's bubble text always comes
from `clipText(id)`.

- SFX: `playKnockSound` (mouse appears), `playCorrectSound`, `playIncorrectSound`, `playClickSound`, `playCelebrationSound`.
- Music: shared loop, silent on `picker`.
- Unrecorded clips: none; no `NEW-CLIPS.json`.

## 8. Styling and layout

- File `styles/find-the-mouse.css`, prefix `ftm-` (unique in `src/playlab`; the icon's SVG ids use `ftm-ic-*`, the cheese gradients `ftm-front/-top/-side`).
- `.ftm-root` is a size container (`container-type: size; container-name: ftm`). Almost everything is sized in `cqh` / `cqw` (wall tiles, counter, teacher `min(30cqh, 21cqw)`, hole diameter `--d: min(22cqh, 12.5cqw)`, tiles `max(46px, min(17cqh, 11cqw))`), so the board is the same shape from 568 × 320 to desktop.
- A burrow is placed with `left/top` from `--x-l/--y-l` (landscape) or `--x-p/--y-p` (portrait) and centred with negative margins, never a transform — the shake owns `transform`. Its size is `--bd = --d × --s`.
- Count mode lifts the cheese (`.ftm-mode-count .ftm-cheese`, smaller `--d`) to make room for the number tiles.
- Portrait: one block `@media (orientation: portrait)` at the end (`find-the-mouse.css:839` onward) — cheese on top, tiles under it, teacher bottom-left, trail lowered to 68 px, `ftm-dholes--land` hidden and `--port` shown.
- Z layers: cheese 2 < teacher slot 4 < splash column / done card 5 < number tiles 6 < trail 10; inside a burrow: clue 2, badge 3.
- Keyframes: `ftm-now` (current trail cheese), `ftm-bob`, `ftm-tail`, `ftm-foot`, `ftm-peek`, `ftm-ring` (hint pulse), `ftm-peekaboo` (title card mini).

## 9. How to extend

- **More or different rounds**: change `ROUND_COUNT`, `CLUES` and `COUNT_SEQUENCE` together in `constants/scene.ts` (the sequences are read with `% length`, so a shorter list repeats). Then run `checkRounds()` by hand — no script or test calls it today — and expect `[]`.
- **Bigger counts**: raise `COUNT_MAX` (also the number of tiles), add `number-N` to `NUMBER_CLIPS` in `FtmCountRound.tsx` and record `mouse-total-N`; you will need more `BURROWS` than the largest count.
- **Move or add a hole**: edit `BURROWS` (both `land` and `port`); keep the smallest `s` a 44 px+ target on 568 × 320 and re-check that `DECOR_LAND` / `DECOR_PORT` holes do not overlap the burrows or the tail clue (the comment says they were placed by a sampler and checked at several sizes).
- **Peek speed**: `peekMs`; the beats `READY_MS`, `SOLVED_MS`, `IDLE_MS` in `FtmPeekRound.tsx`; `READY_MS`, `SOLVED_MS` in `FtmCountRound.tsx`.
- **Add a voice line**: manifest entry + MP3 under `public/audio/mouse/`; show text with `clipText`.
- **A third mode**: add to `FtmMode`, a card in `FtmSplash`, a round component rendered by the root, `MODE_CLIPS`, the done clip in `FtmComplete`, the lesson guard (`FindTheMouseGame.tsx:56`), a lesson line in `gameLessons.ts`, shelf id, How to Play `modules` entry. `onChooseMode` assumes exactly two modes today.
- **Keep in sync**: lesson keys ↔ `FtmMode`; How to Play module lines ↔ the round; burrow `land`/`port` ↔ the portrait media block.

## 10. Gotchas

- The mouse must not peek during the screen's cross-fade or under the mode card's line: the peek waits for `READY_MS` _and_ the "Watch the mouse!" line (comment at `FtmPeekRound.tsx:60-65`). Do not time it from mount.
- `Burrow` and `NumberTile` are memoised and shake through `shake(el)`; passing new inline props each render would undo that.
- There is no teaching hand in either mode. Peek has a pulsing ring and one spoken nudge after 7 s (its own timer, not `useIdleHand`); Count has no nudge.
- The cheese SVG uses gradient ids `ftm-front/-top/-side`; two `CheeseBlock`s exist for a moment during a cross-fade, with identical definitions, so this is harmless — but do not give the two orientations different gradients under the same id.
- `toPicker` keeps `mode`; anything that reads `mode` on the title must not assume a run is active.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/find-the-mouse/constants/scene.ts:149` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `scene.ts:27 Spot`, `scene.ts:109 Clue`, `scene.ts:129 CountRound`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `FindTheMouseGame.tsx:21-24` — doc comment about `mode="wait"` attached to nothing (the old `SCREEN` constant is now the shared `SCREEN_TRANSITION`). Delete it.
- `components/SceneArt.tsx:23-26` — orphan doc comment ("The world: a tiled kitchen wall…") above `Kitchen`'s own comment. Merge or delete.
- `constants/scene.ts:149` — `checkRounds` has no caller in the repo, so the data is never actually checked; run it from a shared check script or a test. (Keep the function.)

### Duplication

- `constants/scene.ts:173-177` — `starsFor` (0 → 3, ≤ 3 → 2, else 1) is the same rule as `src/playlab/shared/kits/ng/constants/kit.ts:34`, `src/playlab/shared/art/sesame-activities/content.ts:51` and several game copies (math-maze, number-safari, on-off, tangram-town …). One shared `starsForMisses` in `@shared/utils` would do. Low.
- `components/FtmComplete.tsx` — the star card (confetti, card, `StarRow`, Play again / other / Back to Games, cheer then done line) is the same shape as Play Street Pals' `CompleteScreen.tsx` and the comment says Math Maze and Number Safari too; a shared star-card component would remove the copies. Low.

### Oversized / mixed responsibilities

- `styles/find-the-mouse.css` — 943 lines in one file (kitchen, cheese, burrow/mouse, tiles, title, finish, portrait). It is well sectioned; splitting into scene / board / screens files would only help navigation. Low.
- Components are small (largest `FtmCountRound.tsx`, 231 lines) and rules live in `constants/scene.ts`; nothing else to flag.

### Security

None found. No `innerHTML`, `eval`, fetches, `window.open`, `postMessage`; the store is not persisted, so nothing is read back from `localStorage`.

### Other issues noticed

- `components/FtmComplete.tsx:50` — `mouse-done-next` ("Play again, or try the other game!") is always said, but in a lesson the other-game button is hidden (`onChooseMode` undefined). Say it only when `onChooseMode` is set, or record a lesson line. Low.
- `components/FtmPeekRound.tsx:19` — `IDLE_MS = 7000` is a private idle timer; the repo rule is the shared clock in `useIdleHand` (first hint at once, then 10 s). Consider `useIdleHand(phase === "ask", wrong.length)` for the nudge. Low.
