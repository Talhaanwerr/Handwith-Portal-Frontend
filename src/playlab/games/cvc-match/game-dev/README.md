# Word Site (cvc-match) — developer notes

> Folder: `src/playlab/games/cvc-match/` · Root: `CvcMatchGame.tsx` (`export function CvcMatchGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

Word Site is CVC word-to-picture matching on a building site. The child picks a short
vowel sound ("a words", "e words", "i words", "o words", "u words"), then plays that
module's boards one after another. A board shows four pictures in a row, each sitting on a
"Drop Here" zone, and the same four words as tiles along the bottom (in a different order).
The child drags each word onto the picture it names.

- Right drop: the word lands in the zone (the zone now shows the word), confetti bursts on
  that card, the word is spoken.
- Wrong drop (on another picture): error sound, "Try again" clip, one miss counted. The
  tile goes back to its slot.
- Drop on empty ground: the tile just returns; not a miss.
- When all four are matched: praise clip, then the site darkens and a panel shows "Well
  done!" with 1–3 stars (3 for no misses, 2 for 1–2 misses, 1 otherwise — `starsFor` in
  `src/playlab/shared/art/cvc-match/words.ts`) and a Next / Finish button.
- After the module's last board: "The house is built!" screen with the star total, Play
  again and Back to Games.

Real numbers (from `MODULES` in `src/playlab/shared/art/cvc-match/words.ts`, cut by
`boardsFor` into boards of `PER_BOARD = 4`):

| Module | Entries | Boards           | Distinct words          |
| ------ | ------- | ---------------- | ----------------------- |
| a      | 12      | 3 (`a-1`..`a-3`) | 12                      |
| e      | 12      | 3                | 11 (`bed` twice)        |
| i      | 8       | 2                | 6 (`lip`, `pin` twice)  |
| o      | 12      | 3                | 10 (`dog`, `box` twice) |
| u      | 12      | 3                | 10 (`cup`, `bug` twice) |

14 boards in all, 49 distinct words. A repeated word never repeats inside one board (it
would break the `placed` map, which is keyed by word).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                           |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "cvc-match"`, title "Word Site", `category: "literacy"`. The whole-game card is hidden automatically because the game is split into lessons (`GAMES` maps every split game to `hidden: true`).                                            |
| `src/constants/gameLessons.ts`                           | `split("cvc-match", …)`: `cvc-match-a` "a words", `cvc-match-e`, `cvc-match-i`, `cvc-match-o`, `cvc-match-u`. Key = module id in `MODULES`.                                                                                                    |
| `src/constants/shelfTitles.ts`                           | "Build-a-Word" (literacy): `range("cvc-match", ["a","e","i","o","u"])`.                                                                                                                                                                        |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"cvc-match"` → `import("@games/cvc-match/CvcMatchGame")` → `CvcMatchGame`. Lessons open the same component with the lesson key via `GameLessonProvider`.                                                                                      |
| `src/playlab/shared/constants/howToPlay.ts`              | `HOW_TO_PLAY["cvc-match"]` has a `default` and one `modules` entry per vowel (`a`..`u`). In `GATED_GAMES` (the game opens the card from its own buttons) and in `LESSON_HOME_GAMES` (a lesson opens on the title screen, Play opens the card). |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `CvcMatchIcon` (from `components/CvcMatchIcon.tsx`); every `cvc-match-*` lesson wears the same icon.                                                                                                                                           |
| `src/playlab/playlab.css`                                | `@import "./games/cvc-match/styles/cvc-match.css";`                                                                                                                                                                                            |
| `public/games/cvc-match/icons/`                          | 39 flat SVG fallbacks, one per word not in `WordPicture`'s `SHARED` set. Most words actually render the Fluent 3D PNG from `public/games/fluent3d/` (via `fluentSrc`), or an animal photo.                                                     |
| `public/audio/…`                                         | `instructions/site-*.mp3`, `instructions/tap-play.mp3`, `instructions/try-again.mp3`, plus each word's clip through `wordClip` (`names/`, `words/` etc.).                                                                                      |

## 3. File map

- `CvcMatchGame.tsx` (181 lines) — root: screen router, lesson handling, history buckets,
  stars banking, the between-boards panel.
- `store/cvcStore.ts` (70) — zustand store `useCvcStore`, persisted best stars per board.
- `components/BoardScreen.tsx` (345, biggest TSX) — one board: four picture cards with drop
  zones, four word tiles, drag and drop, demo hand, top bar, how-to strip.
- `components/CvcScreens.tsx` (208) — `SplashScreen`, `ModuleScreen` (vowel picker),
  `RoundDone` (the lit panel between boards), `AllDone` (end of module).
- `components/CvcMatchIcon.tsx` (43) — Library card picture.
- `styles/cvc-match.css` (686, biggest file) — all `cv-` rules, including the rules for
  the shared `SiteScene` (see section 10).

No `NEW-CLIPS.json` / `HOW-TO-PLAY.json` in this folder. The word data is NOT in this
folder: it lives in `src/playlab/shared/art/cvc-match/words.ts` (moved to shared on Dec 1
because `WordPicture` imports its `CvcWord` type).

## 4. Architecture

### 4.1 Screen flow

`CvcScreen = "splash" | "pick" | "play" | "complete"` (in `cvcStore.ts`).

```
whole game:  splash --Play--> pick --vowel (gate: How to Play)--> play --last board--> complete
                ^               |  Back                         |  Back -> pick       | Play again -> pick
                +---------------+                               +---------------------+
lesson:      splash --Play (gate: How to Play)--> play --> complete --Play again--> play (same vowel)
                ^------------------- Back --------+
```

- `setScreen` is called by the screens' buttons; `beginModule` sets `screen: "play"`;
  `nextBoard` sets `screen: "complete"` after the last board.
- History buckets (`toBucket`): `splash → "menu"`, `pick → "pick"`, `play`/`complete →
"play"`. `useGameSession({ screen, step, onHistoryPop: handlePop, onEnter: () =>
setScreen("splash"), silentScreen: "splash" })`.
- `handlePop`: `"menu"` → splash; `"pick"` → pick (in a lesson → splash, a lesson has no
  picker); `"play"` → in a lesson whose module is not the stored one, `beginModule(lesson)`;
  otherwise `play`, or `complete` when `boardIndex >= boards.length`.
- The between-boards panel is NOT a screen: it is local state `solved` in the root,
  rendered in a second `AnimatePresence` over the board.

### 4.2 State

Store `useCvcStore` (`store/cvcStore.ts`), zustand + `persist`:

| Field / action     | Meaning                                                                               |
| ------------------ | ------------------------------------------------------------------------------------- |
| `screen`           | current screen (not persisted)                                                        |
| `moduleId`         | vowel being practised, default `MODULES[0].id` ("a")                                  |
| `boardIndex`       | 0-based board within the module; equals `boards.length` once complete                 |
| `misses`           | wrong drops on the current board                                                      |
| `best`             | best stars per board id (`"a-1"` …), the only persisted field                         |
| `setScreen(s)`     | set screen                                                                            |
| `beginModule(id)`  | `moduleId = id`, `boardIndex = 0`, `misses = 0`, `screen = "play"`                    |
| `nextBoard(count)` | `boardIndex + 1`; if that reaches `count`, `screen = "complete"`, else reset `misses` |
| `addMiss()`        | `misses + 1`                                                                          |
| `bank(id, stars)`  | `best[id] = max(old, stars)`                                                          |

Persist: key `"cvc-match-progress"`, no `version`, `partialize: (s) => ({ best })`.
`merge` keeps only `numberMap(asRecord(persisted)?.best, id => BOARD_IDS.has(id), 0, 3)`
(`@shared/utils/persisted`), where `BOARD_IDS` is every board id `boardsFor` produces.

Local state in the root: `solved` (panel up). In `BoardScreen`: `placed` (picture id →
word), `cheer`, `hand` (demo path), `touched`.

### 4.3 Data model

`src/playlab/shared/art/cvc-match/words.ts`:

- `type CvcWord = string` (so a typo is not a type error).
- `interface Module { id, label, preview, aria, words }`; `MODULES` (5 entries, table in
  section 1). `id`, `label`, `preview`, `aria` feed the `ChoiceScreen` plate.
- `interface Board { id, pictures, words }`; `boardsFor(module)` cuts `words` into groups
  of 4 (trailing words that do not fill a board are dropped silently), ids
  `${module.id}-${n}` (1-based). `words` row = `pictures` rotated by two, so the answer is
  never directly under its picture and there is no `Math.random`.
- `moduleById(id)` falls back to `MODULES[0]` for an unknown id.
- `starsFor(misses)`: 0 → 3, 1–2 → 2, else 1.
- The answer for a drop is the word itself: a word is right only on the picture with the
  same id (`target !== word` is a miss). No separate answer key.
- No self-check function exists for this data (see section 11).

Pictures: `WordPicture` (`src/playlab/shared/art/words/WordPicture.tsx`): the 10 words in
its `SHARED` set use `Picture id photo` from `@shared/art/PictureArt`; otherwise an animal
photo from `animalPhoto(word)` (e.g. `pup`, `bug`), otherwise `fluentSrc(word)` (Fluent 3D
PNG) or `/games/cvc-match/icons/<word>.svg`.

### 4.4 Component tree

```
CvcMatchGame (GameStage > .cv-root)
├─ AnimatePresence (screens, SCREEN_TRANSITION, cross-fade)
│  ├─ SplashScreen { onStart, onExitPortal }          — SiteScene calm, NavPillButton, Play
│  ├─ ModuleScreen { onPick, onBack }                 — SiteScene calm, ChoiceScreen<string>
│  ├─ BoardScreen  { board, index, total, onMiss, onSolved, onBack, onExitPortal } (key = board.id)
│  │   ├─ SiteScene cheer calm, NavPillButton Back, raw `.cv-exit.pl-exit-pill` button
│  │   ├─ .cv-topbar: round "n / total" + ProgressBar
│  │   ├─ .cv-cards: per picture .cv-card > WordPicture + .cv-drop (+ Burst on done)
│  │   ├─ .cv-words: fixed .cv-word-slot buttons (pointer-down starts drag)
│  │   ├─ .cv-ghost (drag ghost, ghostRef), TeachingHand (first board only)
│  │   └─ .cv-howto strip
│  └─ AllDone { totalStars, onAgain, onExitPortal }   — SiteScene, Confetti, two buttons
└─ AnimatePresence: RoundDone { stars, last, onNext } (when `solved && screen === "play"`)
```

`BoardScreen` also declares an `inLesson` prop that the root never passes (section 11).

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`.
- `useGameLesson` (lesson key), `useHowToPlay().gate(start, moduleId)` (How to Play card).
- `SiteScene` (`@shared/worlds/SiteScene`) with `calm` on every screen: sky, clouds, dirt.
- `ChoiceScreen` for the vowel picker; `NavPillButton` (tone `builder`); `ProgressBar`;
  `StarRow`; `Confetti`; `Burst` (per-card confetti); `TeachingHand` (demo drag).
- `useDragDrop` (ghost moved by CSS variables, `slopPx: 44`, `isEligible` = not yet placed)
  with `registerTarget` / `toRootPoint` from `@shared/utils/pointer`.
- `handDelay()` / `markHandShown()` from `@shared/hooks/useIdleHand` (the game times its own hand).
- `useScheduler` (cancel-on-unmount timeouts), `useSayOnEnter`, `cheerFor`, `playClip`,
  `sayAfter`, `wordClip` (`@shared/audio/wordClips`), `cssVars`.
- `numberMap`, `asRecord` from `@shared/utils/persisted` in the store `merge`.

## 5. Round lifecycle

1. `beginModule(id)` (from the picker via `gate`, or the lesson's Play) resets board and
   misses; the root renders `BoardScreen` keyed by `board.id`, so each board mounts fresh.
2. On the first board only (`index === 0`), `useSayOnEnter(["instr-site-drag-word",
"instr-site-blend"])` queues the how-to lines.
3. Demo hand: on board 0, until the first touch, an effect waits `handDelay()` (0 ms for the
   game's first hint, else 10 s), measures the first word tile and its picture (retrying
   every `LAYOUT_RETRY_MS = 100` ms until both are laid out), calls `markHandShown()` and
   shows `TeachingHand` looping from tile to card.
4. Pointer down on a tile: `startDrag` → `useDragDrop.start`; on success `touched = true`,
   hand removed, `playPickUpSound()`, the word's clip (`wordClip(word)`; silent if none).
5. Drop (`drop(word, target)`):
   - `target === null` → nothing.
   - wrong picture → `playIncorrectSound()`, `playClip("instr-try-again")`, `onMiss()` →
     store `addMiss`.
   - right picture → `playSnapSound()`, `cheer` on for 1200 ms, `placed[word] = word`,
     word clip again; when all four are placed: `sayAfter(cheerFor(board.id))` and
     `schedule(onSolved, 620)`.
6. `onSolved` = root `solve`: `bank(board.id, starsFor(misses))`, `solved = true` → the
   `RoundDone` panel (Confetti 40, `StarRow`).
7. Next → `advance`: `solved = false`, `nextBoard(boards.length)`; the next board mounts, or
   the store moves to `complete`.
8. `AllDone` says `instr-site-built`; total stars = sum of this module's boards in a lesson,
   or the sum of ALL saved boards in the whole game. "Play again" → picker (whole game) or
   `pick(lesson)` (lesson).
   Only `best` is saved; leaving mid-module loses the place (store `screen`, `boardIndex` are
   not persisted, and `onEnter` resets to splash).

## 6. Lessons (split games only)

- `useGameLesson()` gives the key; it is accepted only if `moduleById(key).id === key`
  (`CvcMatchGame.tsx:65-66`), else the game behaves as the whole game.
- Lesson differences: splash Play calls `gate(() => pick(lesson), lesson)` (How to Play card
  for that vowel, then the boards, no picker); BoardScreen Back goes to the splash, not the
  picker; history `"pick"` maps to splash; `AllDone` Play again replays the same vowel; the
  star total counts only that vowel's boards.
- Back to Games is the splash's pinned pill and the board's raw exit pill; both call
  `router.replace(PORTAL_ROUTE)`.
- Because the game is in `LESSON_HOME_GAMES`, GamePlayer does not show the card before
  mounting a lesson; the game's own Play does.

## 7. Audio

Voice (all in `src/playlab/shared/audio/manifest.json`, files in `public/audio/instructions/`):

- `instr-tap-play` — splash.
- `instr-site-pick-vowel` — picker ("Pick a vowel to build with.").
- `instr-site-drag-word`, `instr-site-blend` — first board of a run.
- `instr-try-again` — wrong drop.
- `instr-site-built` — end screen ("The site is built!").
- Word clips via `wordClip(word)` (`src/playlab/shared/audio/wordClips.ts`): all 49 words
  have one (e.g. `cat` → `name-cat`, `bag` → `word-bag`, `cob` → `word-cob`).
- Praise: `cheerFor(board.id)` — seeds on the first letter, so each module always gets the
  same cheer.

SFX (`@shared/audio/sfx`): `playClickSound`, `playPickUpSound`, `playSnapSound`,
`playIncorrectSound`. Music: started by `useGameSession` on every non-splash screen.
No `NEW-CLIPS.json`; no unrecorded clips found (every id above has a file).

## 8. Styling and layout

- One file, `styles/cvc-match.css`, prefix `cv-` (79 top-level `.cv-*` rules). The prefix
  is also used on purpose by shared pieces: `SiteScene` renders `.cv-site`, `.cv-skyline`,
  `.cv-tower*`, `.cv-site-*`, and `WordPicture` renders `.cv-pic-img` / `.cv-pic-photo`.
  Those rules live here (lines ~33–170) and other games depend on them (section 10).
- Sizing: `vmin` clamps throughout; the screen is the board (no fixed canvas). Cards and
  word tiles share one column width (`.cv-cards`, `.cv-words`).
- `@media (orientation: landscape) and (max-height: 500px)` (line ~626): sets
  `--cv-card-h: calc(100dvh - 68px - 52px - 48px - 2 * gap)`, moves the top bar between the
  two pinned pills, word slots min 48 px.
- `@media (max-width: 560px), (orientation: portrait)` (line ~665): hides crane, digger,
  scaffold, frame, cones (scenery only; `calm` already hides them here).
- Vowel plate colours: `.cv-pick .pl-cs-btn--a` … `--u` set `--cv-plate` / `--cv-plate-rim`
  on the shared `ChoiceScreen` buttons.
- z-index: scene 1, board pieces 2–3, `.cv-modal-wash` 40 (the dark "site goes dark" layer).
- Drop-zone states: `.cv-drop--lit` (finger over), `.cv-drop--done`; used tiles keep their
  slot (`.cv-word--used`) so the row never shifts.

## 9. How to extend

- **Add a word**: edit `MODULES[n].words` in `src/playlab/shared/art/cvc-match/words.ts`.
  Keep the count a multiple of 4, keep it unique within its board of 4, and make sure it has
  a picture (an entry in `FLUENT_PICTURE` in `src/playlab/shared/constants/fluent3d.ts`, an
  `ANIMAL_PHOTO` entry in `src/playlab/shared/art/PictureArt.tsx`, or
  `public/games/cvc-match/icons/<word>.svg`) and a recorded clip in `WORD_CLIPS`
  (`src/playlab/shared/audio/wordClips.ts`, backed by `manifest.json` and an mp3).
  Inserting words in the middle re-cuts boards: saved stars stay attached to the board id
  (`a-2`), not to the words.
- **Add a module**: a new `MODULES` entry (`id`, `label`, `preview`, `aria`, `words`); add
  `.cv-pick .pl-cs-btn--<id>` colours in `cvc-match.css`; add the lesson to
  `split("cvc-match", …)` in `src/constants/gameLessons.ts`, its id to the "Build-a-Word"
  `range` in `src/constants/shelfTitles.ts`, and a `modules.<id>` entry to
  `HOW_TO_PLAY["cvc-match"]`.
- **Change scoring**: `starsFor` in `words.ts` (also read by `RoundDone`).
- **Change timings**: `DROP_SLOP_PX`, `LAYOUT_RETRY_MS`, the 1200 ms cheer and 620 ms win
  delay in `BoardScreen.tsx`; hand timing is the shared `handDelay()`.
- **Add a voice line**: add the id to `manifest.json`, record the mp3 into `public/audio/`,
  then call it (`useSayOnEnter`, `playClip`, `sayAfter`). Show screen text with
  `clipText(id)`.
  Keep in sync: `MODULES` ids ↔ `gameLessons.ts` keys ↔ `shelfTitles.ts` ↔ `howToPlay.ts`
  modules ↔ plate CSS; words ↔ pictures ↔ word clips.

## 10. Gotchas

- `SiteScene` with `calm` ignores `cheer`, so the worker thumbs-up that `BoardScreen`'s
  comment describes never shows (`src/playlab/shared/worlds/SiteScene.tsx:40-46`).
- `cvc-match.css` styles the shared `SiteScene` for other games: math-maze (full scene,
  plus `.mz-root .cv-site-crew` in `math-maze.css`), silly-robot (`SrbWorld`), and the
  word-builder kit. Deleting or renaming `.cv-site*` rules breaks those games.
- A word must not appear twice on one board: `placed` is keyed by word and the cards and
  tiles use the word as React key.
- The words row is always "pictures rotated by two"; with 4 pictures no word sits under its
  own picture. Changing `PER_BOARD` changes that guarantee.
- `best` total on the whole-game end screen adds every saved board of every module, not the
  module just played.
- `boardsFor` silently drops words that do not fill a full board.
- Sizes come from the viewport (`vmin`, `dvh`), not from a container, so inside a boxed play
  area the board is sized by the window.
- A drop only counts if it lands on a card (with 44 px slop); `useDragDrop` already ignores
  taps.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `words.ts:17 Module`, `words.ts:68 PER_BOARD`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `components/BoardScreen.tsx:47,86,199-211` — the `inLesson` prop is never passed
  (`CvcMatchGame.tsx:145-153`), so the lesson-only "Back to Games" branch never runs. Remove
  the prop and branch (current lesson behaviour, Back to the title, matches the root's
  comment).
- `components/BoardScreen.tsx:91,156-157,197` — `cheer` state has no visible effect because
  `SiteScene` returns early when `calm` is set; it still re-renders the board 1.2 s after
  every match. Same for `CvcScreens.tsx:171` (`<SiteScene cheer calm />`). Remove it, or
  let `calm` show the worker.
- Stale comments: `CvcMatchGame.tsx:36-43` ("Fifty CVC words … twelve words over three
  boards", "The pictures are Twemoji") — 49 distinct words, module i has 2 boards, pictures
  are Fluent 3D / photos / SVG.

### Duplication

- `CvcMatchGame.tsx:91-94` — `exitPortal` re-implements `useLeaveGame()`
  (`src/playlab/shared/lesson/GameLesson.tsx:37-40`); word-quiz and blend-read do the same.
- `CvcScreens.tsx:15-68` `SplashScreen` is the same title / subtitle / Play button / exit
  pill screen as word-quiz's `QuizScreens.tsx:26-106`. Low priority; a shared splash would
  remove both.

### Oversized / mixed responsibilities

- `components/BoardScreen.tsx:78-344` — one ~265-line component holds the demo-hand timing
  effect, drag/drop wiring, match/miss rules, audio and the render. Split a `useDemoHand`
  hook (lines 121-142) and memoised card / tile components.
- `styles/cvc-match.css:33-170` — rules for the shared `SiteScene` (and the `.cv-pic-*`
  classes `WordPicture` emits) live in this game's stylesheet; other games depend on them.
  Move them to a shared worlds stylesheet imported from `playlab.css`.

### Security

None found. Client-only; the one persisted field (`best`) goes through a `merge` that keeps
only known board ids and whole numbers 0–3. No HTML injection, URL values, fetches or
`window.open`.

### Other issues noticed

- `components/CvcScreens.tsx:181` — the end screen shows "The house is built!" while the
  clip said on that screen (`instr-site-built`, line 168) says "The site is built!". Use
  `clipText("instr-site-built")`.
- `src/playlab/shared/art/cvc-match/words.ts:42-63` (this game's data) — module i has only
  6 distinct words and board `i-2` repeats `lip`, `pin`; e/o/u repeat two words on board 3.
  Nothing checks the data. Add a `checkModules()` (length multiple of 4, unique within a
  board, every word has a picture and a `wordClip`) and fill module i.
