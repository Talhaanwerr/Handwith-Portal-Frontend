# Snow Words (word-quiz) — developer notes

> Folder: `src/playlab/games/word-quiz/` · Root: `WordQuizGame.tsx` (`export function WordQuizGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

A short reading quiz set on the ice. Each of the 10 questions shows one picture and three
written words; the child taps the word that names the picture.

- Right word: the tile turns green, a correct sound plays, the word is spoken, and the next
  question slides in once the word has been said (or after 620 ms if the word has no clip).
- Wrong word: the tile turns red, shakes, is crossed out, "Try again" is said; it cannot be
  tapped again. The child keeps picking until the right word is found.
- The FIRST word tapped on each question is what is scored.
- After question 10 a review screen lists every question (picture, the child's first pick,
  and the right word beside a wrong pick), with a score ring ("n/10") and Play Again.
- The best score is kept and shown on the title ("Best so far: n / 10").

One fixed run of 10 questions (`QUESTIONS` in `constants/questions.ts`); no modules, levels
or difficulty choice, and the order is always the same.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                            |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "word-quiz"`, title "Snow Words", `category: "literacy"`, shown.                                                                                                                                           |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                                                                                       |
| `src/constants/shelfTitles.ts`                           | "Read & Spell" (literacy), first id, beside `brick-spell-words` and `pirate-match-easy/hard`.                                                                                                                   |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"word-quiz"` → `import("@games/word-quiz/WordQuizGame")` → `WordQuizGame`.                                                                                                                                     |
| `src/playlab/shared/constants/howToPlay.ts`              | `HOW_TO_PLAY["word-quiz"]`: "Look carefully at the picture on the screen." / "Then tap the word that matches the picture." In `GATED_GAMES` (the title's Play calls `gate(start)`); not in `LESSON_HOME_GAMES`. |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `WordQuizIcon` (from `components/WordQuizIcon.tsx`).                                                                                                                                                            |
| `src/playlab/playlab.css`                                | `@import "./games/word-quiz/styles/word-quiz.css";`                                                                                                                                                             |
| `public/games/<id>/…`                                    | none of its own. Animal photos come from `public/games/jungle-spy/animals/` and `public/games/word-photos/` via `animalPhoto()`.                                                                                |
| `public/audio/…`                                         | `instructions/snow-tap-word.mp3`, `snow-review.mp3`, `click-the-word.mp3`, `tap-play.mp3`, `try-again.mp3`; word clips through `wordClip` (`names/`, `words/`).                                                 |

## 3. File map

- `WordQuizGame.tsx` (107) — root: screen router, history buckets, banks the best score.
- `store/quizStore.ts` (58) — zustand store `useQuizStore`, persists `best`.
- `constants/questions.ts` (52) — `QUESTIONS` (10), `TOTAL_QUESTIONS`, `Answer`,
  `isCorrect`, `scoreOf`.
- `components/QuestionScreen.tsx` (159) — one question: picture, three word buttons, wrong
  marks, nudge timer, advance after the word is spoken.
- `components/QuizScreens.tsx` (206) — `SplashScreen` (title, three showcase cards, best
  score, Play) and `ReviewScreen` (answers list + score panel).
- `components/QuizArt.tsx` (331) — `QuizPicture`: photo for animals, otherwise an inline
  SVG drawing from `PICTURES` (bus, sun, tap, map, pan are the ones that actually show).
- `components/IceScene.tsx` (44) — backdrop from the shared arctic world; `crowd` adds
  igloo, pine, penguin, bear.
- `components/QuizProgress.tsx` (34) — 10-segment progress strip.
- `components/ScoreDonut.tsx` (43) — SVG score ring.
- `components/WordQuizIcon.tsx` (55) — Library card picture.
- `styles/word-quiz.css` (782, biggest file) — all `wq-` rules.

No `NEW-CLIPS.json`, `HOW-TO-PLAY.json` or `cards/`.

## 4. Architecture

### 4.1 Screen flow

`QuizScreen = "splash" | "play" | "review"` (in `quizStore.ts`).

```
splash --Play (gate: How to Play)--> play --10th answer--> review --Play Again--> play
  ^                                   | Back pill
  +-----------------------------------+
```

- `start()` sets `screen: "play"`, `index: 0`, `answers: []`; `answer()` moves to
  `"review"` after the last question; the Back pill calls `setScreen("splash")`.
- History buckets (`toBucket`): `splash → "menu"`, everything else → `"play"`.
  `useGameSession({ screen, step, onHistoryPop: handlePop, onEnter: () =>
setScreen("splash"), silentScreen: "splash" })`. `handlePop("play")` goes to `review` if
  `index >= TOTAL_QUESTIONS`, else `play`.
- `QuestionScreen` stays mounted for all ten questions (motion key `"play"`); only the inner
  `.wq-card` is keyed by `index` and re-animates.

### 4.2 State

Store `useQuizStore` (`store/quizStore.ts`), zustand + `persist`:

| Field / action | Meaning                                                                      |
| -------------- | ---------------------------------------------------------------------------- |
| `screen`       | current screen                                                               |
| `index`        | 0-based question; equals 10 once the run is done                             |
| `answers`      | `Answer[]` (`{ question, chosen }`), the first pick per question             |
| `best`         | best score ever (persisted)                                                  |
| `setScreen(s)` | set screen                                                                   |
| `start()`      | new run                                                                      |
| `answer(word)` | push `{ question: index, chosen: word }`, `index + 1`, review after the last |
| `bank(score)`  | `best = max(best, score)`                                                    |

Persist key `"word-quiz-progress"`, no `version`, `partialize: (s) => ({ best })`, `merge`
uses `wholeNumber(asRecord(persisted)?.best, 0, TOTAL_QUESTIONS, 0)`.

Local state in `QuestionScreen`: `chosen` (the right word once found), `wrong` (words
already tried), ref `first` (the first word tapped, sent to `onAnswer`).

### 4.3 Data model

`constants/questions.ts`:

- `interface Question { word; options }` — `word` is both the answer and the picture id.
- `QUESTIONS`: bus, cat, sun, hen, penguin, dog, rat, tap, map, pan; each has 3 hand-written
  options (distractors that rhyme or share the first sound, e.g. `tap` vs `top`, `tin`).
- `TOTAL_QUESTIONS = QUESTIONS.length` (10) — progress strip, store bounds and the counter
  all derive from it.
- `isCorrect(answer)` compares `QUESTIONS[answer.question].word` with `answer.chosen`;
  `scoreOf(answers)` counts them. The score is derived, never stored.
- No self-check that `word` is in `options` once or that each word has a picture and clip
  (all 10 currently do).

### 4.4 Component tree

```
WordQuizGame (GameStage > .wq-root, the size container "wq")
└─ AnimatePresence (SCREEN_TRANSITION, cross-fade)
   ├─ SplashScreen { best, onStart, onExitPortal }  — IceScene crowd, NavPillButton, SHOWCASE cards, Play
   ├─ QuestionScreen { index, onAnswer, onBack, onExitPortal }
   │   ├─ IceScene, NavPillButton Back, raw `.wq-leave.pl-exit-pill` button
   │   ├─ .wq-topbar: QuizProgress { done } + "n / 10"
   │   └─ .wq-card (key index): heading, .wq-picture > QuizPicture, ul.wq-options > buttons
   └─ ReviewScreen { answers, score, onAgain, onExitPortal }
       ├─ IceScene, Confetti 44, NavPillButton
       ├─ section.wq-answers > li per answer (QuizPicture, chosen, right word)
       └─ aside.wq-score > ScoreDonut { score, total } + Play Again
```

### 4.5 Shared code used

- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`,
  `useHowToPlay().gate`.
- Arctic world: `ArcticSky`, `ArcticAurora`, `ArcticCloud`, `Snowfall`
  (`@shared/worlds/arctic/ArcticSky`), `SnowGround`, `Iceberg`, `IceCliff`, `Igloo`,
  `ArcticPine`, `Penguin`, `PolarBear`.
- `animalPhoto` from `@shared/art/PictureArt` (photos for cat, dog, hen, penguin, rat).
- `NavPillButton` (tone `arctic`), `Confetti`.
- `useScheduler`, `useAfterVoice().thenAfter` (advance once the word clip has ended),
  `useSayOnEnter`, `wordClip`, `playClip`, `sayAfter`, `cheerFor`.
- `wholeNumber`, `asRecord` from `@shared/utils/persisted`.
- No drag, no idle hand (`useIdleHand` is not used), no `ChoiceScreen`, no lessons.

## 5. Round lifecycle

1. Splash says `instr-tap-play`. Play → `gate(start)` shows the How to Play card, then
   `start()`.
2. Question 0 only: `useSayOnEnter(["instr-snow-tap-word"])`.
3. Nudge: while no right answer is found, an effect waits `NUDGE_MS = 8000` and then
   `sayAfter("instr-click-the-word")` (once per question; the effect depends on `index` and
   `chosen`).
4. Tap (`answer(word)` in `QuestionScreen`): ignored if the question is already solved or
   the word was tried. The first tap is stored in `first`.
   - Wrong: add to `wrong` (red, shake via CSS `wq-shake`, line-through, disabled),
     `playIncorrectSound()`, `playClip("instr-try-again")`.
   - Right: `chosen = word` (green), `playCorrectSound()`; then `thenAfter([wordClip], next)`
     or, with no clip, `schedule(next, ADVANCE_MS = 620)`. `next` clears local state and
     calls the store's `answer(first)`.
5. After the 10th answer the store switches to `review`. The root's effect calls
   `bank(score)` whenever the screen is `review`.
6. `ReviewScreen` on mount: `playFanfare()`, `sayAfter("instr-snow-review")`,
   `sayAfter(cheerFor(score))`. Play Again → `start()`.
   Only `best` survives a reload; a run in progress restarts from the splash.

## 6. Lessons (split games only)

Not applicable — Snow Words is not split and does not read `useGameLesson()`.

## 7. Audio

Voice (in `src/playlab/shared/audio/manifest.json`, files in `public/audio/instructions/`):

- `instr-tap-play` — splash.
- `instr-snow-tap-word` — first question ("Look at the picture. Tap the word that names it.").
- `instr-click-the-word` — 8 s nudge.
- `instr-try-again` — wrong pick.
- `instr-snow-review` — review ("Let's see how you did!").
- Word clips via `wordClip`: bus/cat/sun/hen/penguin/dog → `name-*`; rat/tap/map/pan →
  `word-*`. All 10 answers have a clip. Distractor words are never spoken.
- Praise: `cheerFor(score)` on the review.

SFX: `playClickSound`, `playCorrectSound`, `playIncorrectSound`, `playFanfare`. Music via
`useGameSession` on non-splash screens. No unrecorded clips found.

## 8. Styling and layout

- `styles/word-quiz.css`, prefix `wq-` (85 top-level `.wq-*` rules; not used by any other
  stylesheet).
- `.wq-root` is the size container (`container: wq / size`); sizes are `cq*` units of the
  game's own stage so it fits a boxed play area, not the window.
- `@container wq (orientation: landscape) and (max-height: 500px)` (line ~636): tighter
  gaps and fonts in `cqh` for phones held sideways.
- `@container wq (orientation: portrait)` (line ~699): picture above the words, review in one
  column, scenery except sky, ground and penguin hidden.
- The progress strip sits in its own row under the two pinned pills (comment in the CSS
  header explains why).
- Wrong tile: `.wq-option--wrong` with `@keyframes wq-shake` (animates `translate` only).
- z-index: content layers at 2; the ice is `pointer-events: none` underneath.

## 9. How to extend

- **Add or change a question**: edit `QUESTIONS` in `constants/questions.ts` (`word` plus
  exactly one copy of it in `options`). Then make sure the word has a picture — an
  `ANIMAL_PHOTO` entry in `src/playlab/shared/art/PictureArt.tsx` or a drawing added to
  `PICTURES` in `components/QuizArt.tsx` (100 x 100 box, wrapped in the local `Art`) — and
  a clip in `WORD_CLIPS` (`src/playlab/shared/audio/wordClips.ts`), otherwise the
  question advances silently after 620 ms. Count, progress strip and saved-score bounds
  follow `TOTAL_QUESTIONS` automatically.
- **Change the splash showcase**: `SHOWCASE` in `components/QuizScreens.tsx`.
- **Timings**: `ADVANCE_MS`, `NUDGE_MS` in `QuestionScreen.tsx`.
- **Add a voice line**: add to `manifest.json`, record into `public/audio/instructions/`,
  play with `useSayOnEnter` / `sayAfter`; show text with `clipText(id)`.
- **Add levels / modules**: there is no module concept yet. You would add a module id to
  the store and `QUESTIONS` per module, a `ChoiceScreen` picker, then a lesson split in
  `src/constants/gameLessons.ts` + `useGameLesson()` handling like `cvc-match`.
  Keep in sync: question words ↔ pictures ↔ word clips ↔ the How to Play text.

## 10. Gotchas

- `QuizPicture` checks `animalPhoto(word)` FIRST, so cat, dog, hen, penguin and rat always
  show photos; their drawings in `QuizArt.tsx` never render.
- The review scores the first tap, even though the child must still find the right word to
  move on. Do not replace `first` with `chosen`.
- `answer` is ignored while the right word is being said (`chosen` set). If the clip never
  ends, `useAfterVoice` still resolves a missing clip quickly; Back/unmount cancels the
  pending advance.
- Comments in `WordQuizGame.tsx` and `ReviewScreen` say nothing is marked during play; the
  current `QuestionScreen` marks wrong picks immediately.
- `bank(score)` runs in an effect on the review screen; a reload on the review lands on the
  splash (screen is not persisted), which is intended.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `questions.ts:16 Question`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `components/QuizArt.tsx:41-123,167-219` — `Cat`, `Dog`, `QuizPenguin`, `Hen`, `Rat` (and
  their `PICTURES` entries, lines 309 and 311-314) are unreachable: `QuizPicture` (lines 321-331)
  returns a photo first and all five have one in `ANIMAL_PHOTO`
  (`src/playlab/shared/art/PictureArt.tsx:43-80`). The `Penguin` import (line 4) only
  serves the dead `QuizPenguin`; the header comment (lines 17-21) is stale. About 150 lines.
- `components/WordQuizIcon.tsx:54-55` — a stray comment about Math Maze's tile grid with no
  code after it.
- `WordQuizGame.tsx:27-31`, `components/QuizScreens.tsx:121-122` — comments say nothing is
  marked during play; `QuestionScreen.tsx:62-67` marks wrong picks red and says "Try again".

### Duplication

- `WordQuizGame.tsx:65-68` — `exitPortal` re-implements `useLeaveGame()`
  (`src/playlab/shared/lesson/GameLesson.tsx:37-40`).
- `components/QuizScreens.tsx:26-106` `SplashScreen` mirrors cvc-match's
  `CvcScreens.tsx:15-68` (title, subtitle, Play button with glyph, pinned exit pill).

### Oversized / mixed responsibilities

- None significant. `QuizArt.tsx` is 331 lines only because of the dead drawings above;
  `word-quiz.css` (782) is large but single-purpose.

### Security

None found. The only persisted value (`best`) is validated by `merge` (whole number
0–10). No HTML injection, URL values, fetches or `window.open`.

### Other issues noticed

- `constants/questions.ts:23-34` — nothing checks the data (answer present once in
  `options`, picture and clip exist). Add a small `checkQuestions()` run in dev.
