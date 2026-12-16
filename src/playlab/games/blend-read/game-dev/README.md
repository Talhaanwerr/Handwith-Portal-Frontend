# Blend & Seek (blend-read) — developer notes

> Folder: `src/playlab/games/blend-read/` · Root: `BlendReadGame.tsx` (`export function BlendReadGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

A phonics word-to-picture game in a classroom. Each question shows a written word (e.g.
"ship"), a row of sound buttons under it (one per grapheme unit: `sh`, `i`, `p`), and a grid
of 8 picture cards. The child can tap each sound button to hear that sound, tap the word to
hear the sounds blended and then the word, and then taps the matching picture.

- Wrong picture: error sound, the card shakes and keeps a red X; it is disabled for the rest
  of the question. No penalty, no "try again" screen.
- Right picture: correct sound, a dark check on the card, a praise clip, confetti burst, the
  teacher at the side cheers; after 900 ms the grid fades (450 ms) and the next word comes.
- After a level's 10th word: "Well Done!" screen with Home and Replay.

Five levels of 10 words each (50 questions, `constants/levels.ts`), 8 options per question:

- `level1` — plain CVC words (cat, dog, sun, hat, fox, bed, cup, box, bus, hen).
- `level2` — one blend or digraph (ship, frog, star, crab, plum, drum, flag, shell, nest, clam).
- `level3` — vowel teams and silent e (cake, house, spoon, juice, mice, toes, bowl, blue,
  train, mouse).
- `level4` — digraphs and blends (clock, thumb, cheese, queen, whale, brush, chair, crown,
  teeth, shoe).
- `level5` — the reference set (lion, snake, toys, cloud, meat, bike, cube, chef, tie, unicorn).

Progress inside each level is saved, so reopening a level resumes at the next word (a
finished level starts over).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                                                                          |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "blend-read"`, title "Blend & Seek", `category: "literacy"`. The whole-game card is hidden automatically because the game is split into lessons.                                                                                                         |
| `src/constants/gameLessons.ts`                           | `split("blend-read", …)`: `blend-read-level1` … `blend-read-level5`, titles "Level 1" … "Level 5". Key = `LevelId`.                                                                                                                                           |
| `src/constants/shelfTitles.ts`                           | "Blend & Read" (literacy): `range("blend-read", ["level1", …, "level5"])`.                                                                                                                                                                                    |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"blend-read"` → `import("@games/blend-read/BlendReadGame")` → `BlendReadGame`.                                                                                                                                                                               |
| `src/playlab/shared/constants/howToPlay.ts`              | `HOW_TO_PLAY["blend-read"]` (one list: "Tap each letter to hear the sound that it makes." / "Then tap the picture that matches the word you built."). In `GATED_GAMES` and `LESSON_HOME_GAMES`.                                                               |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `BlendReadIcon`; every `blend-read-*` lesson wears it.                                                                                                                                                                                                        |
| `src/playlab/playlab.css`                                | `@import "./games/blend-read/styles/blend-read.css";`                                                                                                                                                                                                         |
| `public/games/blend-read/icons/`                         | 69 SVGs, the fallback picture set of the shared `Picture` (`ICON_BASE` in `src/playlab/shared/art/PictureArt.tsx`); many other games load files from here too. Most ids render Fluent 3D PNGs from `public/games/fluent3d/` first, and animals render photos. |
| `public/audio/blend/`                                    | `title.mp3`, `menu.mp3`, `instructions.mp3`, `instructions-hint.mp3`, `well-done.mp3`, and per-question `word-*`, `merge-*`, `sound-*` files (many `word-*`/`sound-*` ids are manifest aliases to `name-*` / `phonics-*` clips instead of files).             |

## 3. File map

- `BlendReadGame.tsx` (145) — root: screen router, lesson handling, history buckets.
- `store/blendReadStore.ts` (80) — zustand store `useBlendReadStore`, persisted per-level
  progress.
- `constants/levels.ts` (452, biggest TS file) — all 50 questions, `LEVELS`, `LEVEL_ORDER`,
  `answerIndex`, `questionCount`.
- `components/TitleScreen.tsx` (117) — title; auto-advances after 2.8 s in the whole game,
  waits for Play in a lesson.
- `components/InstructionsModal.tsx` (64) — one-time instructions over the level menu.
- `components/LevelMenu.tsx` (96) — five level tiles with progress badges.
- `components/PlayScreen.tsx` (75) — classroom, Back pill, "n of 10", teacher, the question.
- `components/PhonicsQuestion.tsx` (192) — the engine for one question (sounds, grid, pick
  rules, celebration, advance).
- `components/PictureCard.tsx` (89) — one answer card with idle / wrong / correct states.
- `components/CompleteModal.tsx` (81) — "Well Done!" with Home and Replay.
- `components/BlendReadIcon.tsx` (37) — Library card picture.
- `styles/blend-read.css` (546) — all `br-` rules, including rules for shared pieces
  (section 10).

No `NEW-CLIPS.json`, `HOW-TO-PLAY.json` or `cards/`.

## 4. Architecture

### 4.1 Screen flow

`BRScreen = "splash" | "menu" | "play" | "complete"` (in `blendReadStore.ts`).

```
whole game: splash --(2.8 s or tap)--> menu [+ InstructionsModal once] --tile (gate)--> play --10th--> complete
                                         |  Back to Games -> portal                     | Back -> menu  | Home -> menu
                                                                                                        | Replay -> play
lesson:     splash (Play, Back to Games) --tap (gate: How to Play)--> play --> complete
               ^------------------------------ Back / Home ------------+
```

- Who changes it: `TitleScreen.onPlay` = `toMenu` (menu, or in a lesson
  `gate(() => openLevel(lesson), lesson)`); `LevelMenu.onPick` → `gate(() => openLevel(id), id)`;
  `openLevel` / `restartLevel` set `"play"`; `nextQuestion` sets `"complete"`; `toLevels`
  (Back, Home) → `"menu"`, or `"splash"` in a lesson.
- History buckets (`toBucket`): `splash → "splash"`, `menu → "menu"`, `play`/`complete →
"play"`. `useGameSession({ screen, step, onHistoryPop: handlePop, onEnter: () =>
setScreen("splash") })` (default `silentScreen: "splash"`).
- `handlePop`: `"splash"` → splash; `"menu"` → `toLevels()`; `"play"` → in a lesson whose
  level is not the stored one, `openLevel(lesson)`; otherwise `setScreen("play")` (see the
  bug in section 11).
- The screen router uses `AnimatePresence initial={false}` with `SCREEN_TRANSITION`; the
  instructions modal is a second `AnimatePresence` shown when `!seenInstructions && screen
=== "menu"`.

### 4.2 State

Store `useBlendReadStore` (`store/blendReadStore.ts`), zustand + `persist`:

| Field / action           | Meaning                                                                                 |
| ------------------------ | --------------------------------------------------------------------------------------- |
| `screen`                 | current screen (not persisted)                                                          |
| `levelId`                | level being played, default `"level1"`                                                  |
| `progress`               | `Record<LevelId, number>`: questions finished per level (10 = done)                     |
| `seenInstructions`       | instructions modal already shown                                                        |
| `setScreen(s)`           | set screen                                                                              |
| `markInstructionsSeen()` | close the modal for good                                                                |
| `openLevel(id)`          | `levelId = id`, `screen = "play"`; resets that level's progress to 0 if it was finished |
| `nextQuestion()`         | `progress[levelId] + 1`; `screen = "complete"` when it reaches the count                |
| `restartLevel(id)`       | progress of `id` = 0, `levelId = id`, `screen = "play"`                                 |

Persist key `"blend-read-progress-v2"` (renamed from v1 when the shape changed from four
weeks to five levels; no `version` field). `partialize` keeps `progress`, `levelId`,
`seenInstructions`. `merge` (lines 66-77): `levelId` through `oneOf(…, LEVEL_ORDER, …)`,
`seenInstructions === true`, and each level's progress through
`wholeNumber(progress[id], 0, questionCount(id), 0)` — anything out of range becomes 0.

Local state: `PlayScreen.solvedFor` (question id that was just solved → teacher cheers);
`PhonicsQuestion`: `wrong` (set of card indexes), `solved`, `clearing`.

### 4.3 Data model

`constants/levels.ts`:

- `interface Question { id; word; phonemes; picture; options }`. `id` is
  `level<N>-<word>` and is also the root of the audio ids.
- `phonemes` are SOUND units, not letters: silent letters are left out (`shell` →
  `sh, e, l`; `cake` → `c, a, k`; `cheese` → `ch, ee, s`). A unit longer than one character
  is drawn with a bar, one character with a dot (`unit.length > 1` in `PhonicsQuestion`).
- `picture: PictureId` (the union in `src/playlab/shared/art/PictureArt.tsx`); `options`
  is 8 `PictureId`s with `picture` exactly once.
- `answerIndex(q) = q.options.indexOf(q.picture)` — the answer is derived, never stored.
- `LEVELS: Record<LevelId, Level>` (title "Level N"), `LEVEL_ORDER`, `questionCount(id)`.
- Levels 1 and 2 use only their own ten words as options; levels 3–5 draw distractors from
  the wider `PictureId` set.
- No self-check function. Checked by script on Dec 4: all 50 questions have 8 distinct
  options with the picture once, and every `blend-word-*`, `blend-merge-*` and
  `blend-sound-*-<i>` id (265 in all, 165 sound units) exists in the manifest and resolves
  to a file.

### 4.4 Component tree

```
BlendReadGame (GameStage > .br-root)
├─ AnimatePresence initial={false} (screens, .br-screen-wrap)
│  ├─ TitleScreen { onPlay, lesson?: { title, onExit } }   — ClassroomScene calm, whole screen is the button
│  ├─ LevelMenu { progress, onBack, onPick }              — ClassroomScene calm, NavPillButton, 5 tiles
│  ├─ PlayScreen { question, questionNumber, total, onBack, onCorrect }
│  │   ├─ ClassroomScene bare calm, NavPillButton Back, .br-progress "n of 10"
│  │   ├─ .br-teacher-slot > Teacher { cheer }
│  │   └─ PhonicsQuestion { question, onCorrect, onSolved } (key = question.id)
│  │       ├─ .br-word-row: word button (blend + word) + decorative .br-dots
│  │       ├─ .br-phoneme-row: one button per unit
│  │       └─ .br-grid-wrap: AnimatePresence > .br-grid > PictureCard x8 { picture, state, disabled, onPick, label }; Burst on solve
│  └─ CompleteModal { onHome, onReplay }                   — ClassroomScene calm, Confetti 44
└─ AnimatePresence: InstructionsModal { onClose }          — over the menu, first time only
```

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`.
- `useGameLesson`, `useLeaveGame` (`@shared/lesson/GameLesson`), `useHowToPlay().gate`.
- `ClassroomScene` (`@shared/worlds/ClassroomScene`, `calm`, `bare` on play), `Teacher`
  (`@shared/art/Teacher`), `Picture` with `photo` (`@shared/art/PictureArt`).
- `NavPillButton` (tone `kitchen`), `Button` (`@shared/components/ui/Button`, lesson title
  Play), `Confetti`, `Burst`.
- `useScheduler`, `cheerFor`, `playClip`, `playSequence`, `sayAfter`, `preloadClips`,
  `clipText`, `cssVars`.
- `asRecord`, `oneOf`, `wholeNumber` from `@shared/utils/persisted`.
- No drag (taps only), no idle hand, no `ChoiceScreen` (the menu is its own tiles).

## 5. Round lifecycle

1. `openLevel(id)` (or `restartLevel`) → play. `PlayScreen` gets the question at
   `min(progress[levelId], total - 1)`; `PhonicsQuestion` is keyed by `question.id` so its
   state is fresh per question.
2. 350 ms after the question arrives (`ASK_AFTER_MS`), `sayAfter("blend-word-<id>")` says
   the word.
3. Sound button `i` → `playClip("blend-sound-<id>-<i>")`. Word card →
   `playSequence(["blend-merge-<id>", "blend-word-<id>"], 300)` (the stretched blend, then
   the word).
4. Picture tap (`pick(i)`), ignored once solved or if already wrong:
   - wrong (`i !== answerIndex`): `playIncorrectSound()`, add `i` to `wrong` → card state
     `"wrong"` (shake, red X, disabled).
   - right: `solved = true`, `playCorrectSound()`, `onSolved()` (teacher cheers),
     `playClip(cheerFor(question.id))`, `Burst` of 30 confetti shapes;
     `schedule(setClearing, HOLD_MS = 900)` fades the grid, then
     `schedule(onCorrect, HOLD_MS + CLEAR_MS = 1350)`.
5. `onCorrect` = store `nextQuestion()`: progress + 1 is saved at once; after the 10th the
   screen becomes `complete`.
6. `CompleteModal`: `playCelebrationSound()`, `playClip("blend-well-done")`; Home →
   `toLevels`, Replay → `restartLevel(levelId)`.
   What is saved: per-level progress after every right answer, the last level id, and
   whether the instructions were seen.

## 6. Lessons (split games only)

- `useGameLesson()`; accepted only if the key is in `LEVELS` (`BlendReadGame.tsx:60-61`).
- Lesson differences: `TitleScreen` gets `lesson={{ title, onExit: leave }}` — no
  auto-advance, shows "Level N" as its subtitle, a Play button and a pinned Back to Games
  pill; tapping anywhere calls `toMenu` → `gate(() => openLevel(lesson), lesson)` (How to
  Play card, then the level). There is no level menu and no instructions modal.
- Back (play) and Home (complete) call `toLevels` → splash. History `"menu"` also maps to
  the splash.
- A lesson resumes from the level's saved progress, the same as the whole game.
- The game is in `LESSON_HOME_GAMES`, so GamePlayer does not show the card before mounting a
  lesson; the title's Play does.

## 7. Audio

Voice (in `src/playlab/shared/audio/manifest.json`):

- `blend-title` — title, 450 ms after it opens (preloaded with the instruction clips).
- `blend-menu` — level menu ("Choose a level to practise.").
- `blend-instructions`, `blend-instructions-hint` — instructions modal (text on screen via
  `clipText`).
- `blend-word-<questionId>` (50), `blend-merge-<questionId>` (50),
  `blend-sound-<questionId>-<i>` (165). Files in `public/audio/blend/`; many word/sound
  ids are `alias` entries (e.g. `blend-word-level1-cat` → `name-cat`,
  `blend-sound-level1-cat-0` → `phonics-c`).
- `blend-well-done` — complete screen.
- Praise: `cheerFor(question.id)` (see section 11: always the same cheer).
  SFX: `playClickSound`, `playIncorrectSound`, `playCorrectSound`, `playCelebrationSound`.
  Music via `useGameSession` on non-splash screens. No unrecorded clips found.

## 8. Styling and layout

- `styles/blend-read.css`, prefix `br-` (61 top-level rules). Shared code also emits `br-`
  classes: `ClassroomScene` renders `.br-scene`; `Picture` renders `.br-pic-img`,
  `.br-pic-photo`, `.br-pic-group*`. Those rules are in this file (lines 29-36, 494-546).
- Sizing: fluid `clamp()` with `vmin`, `vw`, `dvh` (viewport units, not container units).
  The grid card size is `--br-card: min((92vw - 3 * gap) / 4, (44dvh - gap) / 2)` — 4 x 2.
- Media queries: `(orientation: portrait), (max-width: 560px)` (line ~310, teacher
  placement); `(orientation: landscape) and (max-height: 500px)` (line ~436, card size from
  `100dvh - 185px`); `(orientation: portrait) and (max-width: 767px)` (line ~445, 2 x 4 grid).
- z-index: `.br-scene` 0, teacher slot 0 (deliberately behind the question column), title,
  menu and question 1, modal close 5, `.br-progress` 15, modal tints `z-30` (Tailwind).
- Teacher classes are restated under the game's wrapper (`.br-teacher-slot .dc-teacher`), as
  GAME_DEV asks.
- Level tile colours: `.br-menu-tile[data-n="1"]` … `[data-n="5"]`. Dot colours come from
  `--br-i` (`hsl(calc(var(--br-i) * 47deg) …)`).

## 9. How to extend

- **Add or change a word**: add a `Question` to the level array in `constants/levels.ts`
  (`id: "level<N>-<word>"`, `phonemes` as sound units, a `picture` that exists in the
  `PictureId` union, 8 distinct `options` containing `picture` once). Then add the audio:
  `blend-word-<id>`, `blend-merge-<id>` and one `blend-sound-<id>-<i>` per phoneme in
  `manifest.json` (a file in `public/audio/blend/` or an `alias` to an existing `name-*` /
  `phonics-*` clip). The sound index `i` must match the phoneme's position.
- **Add a picture**: extend `PictureId` and add the file (Fluent entry in
  `src/playlab/shared/constants/fluent3d.ts` or `public/games/blend-read/icons/<id>.svg`).
- **Add a level**: extend `LevelId`, add the array, an entry in `LEVELS` and
  `LEVEL_ORDER`, the store's initial `progress` literal (`blendReadStore.ts:34`), a tile
  colour `.br-menu-tile[data-n="6"]`, a lesson in `split("blend-read", …)`
  (`src/constants/gameLessons.ts`) and its id in the "Blend & Read" shelf range
  (`src/constants/shelfTitles.ts`). `merge` builds progress from `LEVEL_ORDER`, so old saves
  get 0 for the new level.
- **Timings**: `HOLD_MS`, `CLEAR_MS`, `ASK_AFTER_MS` (`PhonicsQuestion.tsx`),
  `AUTO_ADVANCE_MS` (`TitleScreen.tsx`).
- **Voice lines**: add to `manifest.json`, record, play; show text with `clipText(id)`.
- **How to Play**: `HOW_TO_PLAY["blend-read"]` is one list for all levels; make it a
  `{ default, modules }` entry to vary it per level (the game already passes the level id to
  `gate`).
  Keep in sync: question ids ↔ audio ids ↔ phoneme count; `LevelId` ↔ `LEVELS` ↔
  `LEVEL_ORDER` ↔ store default ↔ lessons ↔ shelf.

## 10. Gotchas

- `toMenu` must stay a stable `useCallback`: `TitleScreen`'s auto-advance effect depends on
  `onPlay`, and an inline arrow restarted the wait and re-said the title on every render
  (comment at `BlendReadGame.tsx:75-77`).
- The saved level id indexes `LEVELS`; an unknown id used to white-screen the game. Keep the
  `merge` checks when changing the store.
- `.br-scene` and `.br-pic-*` in `blend-read.css` style shared components used by many
  games (`ClassroomScene`: show kit, number-hunt, shadow-match; `Picture`: about 78 files
  import `PictureArt`). Do not rename or drop them without moving them first.
- `public/games/blend-read/icons/` is the shared picture fallback folder; other games load
  files from it (e.g. on-off, number-hunt, birthday-party icons). Do not delete files there.
- Phonemes are sounds, not spelling, so `phonemes.join("") !== word` for 12 words (cake,
  house, bike, …). That is intended.
- `PhonicsQuestion` relies on being remounted per question (`key={question.id}` in
  `PlayScreen`); without the key, `wrong`/`solved` would leak into the next word.
- The title's lesson Play button has no handler of its own; the click bubbles to the
  screen's `onClick`, so it starts once.
- Sizes are viewport-based, so in a boxed play area the grid is sized by the window.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `PictureCard.tsx:6 CardState`, `levels.ts:47 Level`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `constants/levels.ts:24-25` — the header says levels 1–2 options come from "the generator
  note below"; there is no generator or note, the grids are hand-written. Fix the comment.

### Duplication

- `components/CompleteModal.tsx:38-39` — the "Great work! …" text is typed again although it
  is exactly `clipText("blend-well-done")` (the clip played at line 21). Use `clipText`, as
  `InstructionsModal` does.
- `BlendReadGame.tsx:112` — `onBack={() => router.replace(PORTAL_ROUTE)}` next to
  `const leave = useLeaveGame()` (line 62), which does the same. Use `leave` and drop
  `useRouter` / `PORTAL_ROUTE`.

### Oversized / mixed responsibilities

- `styles/blend-read.css:29-36,494-546` — rules for the shared `ClassroomScene` (`.br-scene`)
  and the shared `Picture` (`.br-pic-img`, `.br-pic-photo`, `.br-pic-group*`) live in this
  game's stylesheet, so every game that shows a `Picture` depends on blend-read's CSS. Move
  them to a shared stylesheet next to `PictureArt.tsx` / the worlds.
- Otherwise the split is clean: data in `levels.ts`, rules in `PhonicsQuestion`, flow in the
  root.

### Security

None found. Persisted state (`progress`, `levelId`, `seenInstructions`) is validated in
`merge`. No HTML injection, URL values, fetches or `window.open`.

### Other issues noticed

- `BlendReadGame.tsx:70` with `store/blendReadStore.ts:44-49,74` — after finishing a level,
  Home → menu pushes a history entry; browser Back pops `"play"` and `setScreen("play")`
  shows the last word of the finished level again (index clamped at `BlendReadGame.tsx:92`).
  Solving it sets progress to 11, and on the next load `merge` treats 11 as out of range and
  resets that level to 0, wiping its finished star. Fix: in `handlePop`, go to `"complete"`
  (or the menu) when `progress[levelId] >= questionCount(levelId)`, and clamp
  `nextQuestion` to the count.
- `components/PhonicsQuestion.tsx:114` — `cheerFor(question.id)` seeds on the first letter
  and every id starts with "level", so all 50 right answers say the same cheer
  (`cheer-amazing`). Seed with the question's index in its level or the word.
- `constants/levels.ts` — no self-check (8 distinct options, picture once, one sound clip
  per phoneme). Everything checks out today (verified by script); add a `checkLevels()` so
  it stays that way.
