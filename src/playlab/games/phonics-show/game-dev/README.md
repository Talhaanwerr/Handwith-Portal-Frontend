# Phonics Game Show — developer notes

> Folder: `src/playlab/games/phonics-show/` · Root: `PhonicsShowGame.tsx` (`export function PhonicsShowGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the show kit — kit doc: [`../../../shared/kits/show/game-dev/README.md`](../../../shared/kits/show/game-dev/README.md).

## 1. What the child does

"Level 2 Phonics". A TV game-show studio (classroom walls, bunting, red curtains, a lit sign).

- Title screen: "Phonics Game Show" / "Level 2 Phonics" on the lit sign, three showcase cards
  (sun `s`, cup `c`, ant `a`), the host saying "Tap Play to start.", and the best score once a
  run has been finished.
- A question: one picture on the lit sign and three orange letter keys below. The game says
  "Sun. Can you click the starting sound of sun?". Tapping the picture says the word again.
- Right letter: the key turns green, a big tick lands on the sign, and the letter's sound,
  the word and a cheer are said ("s … sun … Great job!"). The next picture comes only after
  all of that has been heard.
- Wrong letter: its own sound is said, it turns red, shakes, gets a red ✕ badge and stays
  disabled; then "Try again!". Only a right FIRST tap counts towards the score.
- After 8 s without an answer the ask is said again; the teaching hand taps the right letter
  (at once the first time in the game, then after 10 s without a touch).
- After question 15: the finish card with "You know your first sounds!", "N of 15 right first
  time" and 1–3 stars; Play again or Back to Games.

One run of **15 questions** (`QUESTIONS` in `src/playlab/shared/art/phonics-show/questions.ts`),
no modules, no difficulty choice. Stars (`starsFor`): 13+ right first time → 3, 9+ → 2, else 1.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                                            |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "phonics-show"`, title "Phonics Game Show", `category: "literacy"`, glyph 📺, shown (line 197)                                                                                                             |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                                                                                       |
| `src/constants/shelfTitles.ts`                           | "Sounds & Phonics" (literacy), line 43                                                                                                                                                                          |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"phonics-show"` → `@games/phonics-show/PhonicsShowGame` → `PhonicsShowGame` (line 88)                                                                                                                          |
| `src/playlab/shared/constants/howToPlay.ts`              | line 550: "Look carefully at the picture and listen to its word." / "Then tap the letter sound that the word starts with."; in `GATED_GAMES` (line 950); not in `LESSON_HOME_GAMES`                             |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"phonics-show": PhonicsShowIcon` (import line 28, map line 197)                                                                                                                                                |
| `src/playlab/playlab.css`                                | no game sheet; the game is styled by the kit's `show.css` (line 48)                                                                                                                                             |
| `public/games/…`                                         | `public/games/fluent3d/` (pictures), `public/games/jungle-spy/animals/` and `public/games/word-photos/` (animal photos)                                                                                         |
| `public/audio/…`                                         | `instructions/click-starting-sound.mp3`, `instructions/try-again.mp3`, `instructions/tap-play.mp3`, `phonics/<letter>.mp3`, word clips (`names/`, `words/`, …), `encouragement/` cheers, `bricks/sound-all.mp3` |

## 3. File map

- `PhonicsShowGame.tsx` — root: screen router over the kit's `useShowStore`, `useGameSession`, the splash / question / done screens.
- `components/QuestionScreen.tsx` (211 lines) — one question: the ask, the nudge, the letter keys, right/wrong handling, guide bar, hand.
- `components/PhonicsShowIcon.tsx` — the Library card picture (inline SVG + the Fluent sun).

Outside the folder but owned by this game:

- `src/playlab/shared/art/phonics-show/questions.ts` — `Question`, `QUESTIONS` (15), `TOTAL_QUESTIONS`, `answerOf`, `starsFor`, `checkQuestions(has)`.
- `src/playlab/shared/kits/show/store/showStore.ts:65` — `useShowStore`, this game's store instance.
- The question board styles (`.pgs-board`, `.pgs-picture`, `.pgs-option*`, `.pgs-tick`) in `src/playlab/shared/kits/show/styles/show.css:359-526`.

No `NEW-CLIPS.json` or `HOW-TO-PLAY.json` (every line was already recorded).

## 4. Architecture

### 4.1 Screen flow

```
splash ──Play──> gate (How to Play) ──> start() ──> play (index 0..14) ──solved() on 15──> done
  ^                                                   |                                     |
  +──────────────── Back pill (onBack) ───────────────+          Play again ──> start() ────+
```

- `screen` is the store's (`"splash" | "play" | "done"`). The play screen renders only while
  `index < TOTAL_QUESTIONS`.
- `useGameSession({ screen, step: toBucket(screen), onHistoryPop: handlePop,
onEnter: () => setScreen("splash"), silentScreen: "splash" })`. Buckets: `"menu"` (splash),
  `"play"` (play and done). `handlePop("play")` → `done` if `index >= 15`, else `play`.
- Screens cross-fade with `SCREEN_TRANSITION` in an `AnimatePresence` without `mode`.

### 4.2 State

Store: the kit's `useShowStore` = `createShowStore("phonics-show-progress", TOTAL_QUESTIONS)`
(`src/playlab/shared/kits/show/store/showStore.ts`). Fields `screen`, `index`, `firstTry`,
`best`; actions `setScreen`, `start`, `solved(first)`. Persist key `phonics-show-progress`, no
version, `partialize` → `{ best }`, `merge` validates `best` as a whole number 0–15. Full
description in the kit doc.

Local state in `QuestionScreen` (the screen stays mounted for the whole run; it resets itself
after each right answer):

- `chosen: string | null` — the right letter while its line is said (all keys disabled).
- `wrong: string[]` — letters tried and wrong this question (red, ✕, disabled).
- `askedFor: number | null` — the question whose ask has finished; the hand waits for it.
- `line: { index, text } | null` — the guide bar's text once something other than the ask was said.
- `missed` (ref) — a wrong tap happened this question, so it is not "first try".
- `screenRef`, `answerRef` — for `ShowHand`.

### 4.3 Data model

`src/playlab/shared/art/phonics-show/questions.ts`:

- `Question { word: string; options: readonly string[] }` — the word names both its picture
  and its recording; `options` are the three letters in stage order.
- `QUESTIONS`: 15 entries — sun, cup, ant, bus, dog, fox, hat, lion, mouse, nest, penguin, egg,
  juice, tie, whale. Each answer letter is different (15 first sounds). Wrong letters are
  written by hand to sound clearly different (no `c` beside `k`).
- `answerOf(q) = q.word[0]` — derived, never stored.
- `starsFor(firstTry)` — 3 if `>= 13`, 2 if `>= 9`, else 1.
- `checkQuestions(has)` (`questions.ts:61`) — every word has a recording (`wordClip`), the
  answer appears exactly once, no letter repeats, every option has a `phonics-<letter>` clip,
  no first sound is used twice. It has no caller in the repo: run it by hand after editing
  `QUESTIONS` (pass a manifest lookup as `has`) and expect `[]`.
- The showcase is `QUESTIONS.slice(0, 3)` and the finish rain `QUESTIONS.slice(0, 6)`
  (`PhonicsShowGame.tsx:19-20`).

### 4.4 Component tree

```
PhonicsShowGame
└─ GameStage > div.pgs-root > AnimatePresence
   ├─ ShowSplash (title "Phonics Game Show", level "Level 2 Phonics", showcase, best, total 15,
   │              onStart = gate(start), onExitPortal)
   ├─ FirstPlayHand (pass-through) > QuestionScreen (index, onSolved = solved,
   │                                  onBack = setScreen("splash"), onExitPortal)
   │  └─ div.pgs-screen
   │     ├─ ShowStage · NavPillButton "Back" · button.pgs-leave "Back to Games"
   │     ├─ ShowGuideBar (index, total, solved = chosen !== null, text = barText)
   │     ├─ motion.div.pgs-board (key = index)
   │     │  ├─ LitSign.pgs-sign--question > button.pgs-picture (ShowPicture) + span.pgs-tick
   │     │  └─ ul.pgs-options > li > button.pgs-option × 3
   │     └─ ShowHand (show = idle, resetKey = handKey, root = screenRef, target = answerRef)
   └─ ShowDone (rain, firstTry, total, stars = starsFor(firstTry), onAgain = start, onExitPortal)
```

### 4.5 Shared code used

- Show kit: `useShowStore`, `ShowSplash`, `ShowDone`, `ShowStage`, `LitSign`, `ShowPicture`,
  `ShowGuideBar`, `ShowHand`, `lineText` (see the kit doc).
- `GameStage`, `useGameSession`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`.
- `useHowToPlay().gate` — the How to Play card before `start`.
- `useIdleHand(armed, resetKey)` — the hand clock; `FirstPlayHand` (now a pass-through).
- `useAfterVoice().thenAfter` — waits for the whole right-answer line before `onSolved`.
- `wordClip` (`@shared/audio/wordClips`), `cheerFor` (`@shared/audio/cheers`),
  `clipText`, `playClip`, `playSequence`, `sayAfter` (`@shared/audio/voice`).
- `playClickSound`, `playCorrectSound`, `playIncorrectSound` (`@shared/audio/sfx`).
- `NavPillButton`.

## 5. Round lifecycle

For each `index` (`QuestionScreen.tsx`):

1. **Ask** (effect at lines 68-81): after 350 ms, `playSequence([word, ASK, word], 250)` where
   `ASK = "instr-click-starting-sound"` and `word = wordClip(question.word)`. When it ends (or is
   cut short), `askedFor = index`. The bar shows "sun — Can you click the starting sound of sun?";
   the letter sound itself is never said before the answer.
2. **Nudge** (lines 84-92): if nothing is chosen for `NUDGE_MS = 8000`, the bar line becomes the
   ask and `sayAfter(ASK)` + `sayAfter(word)` queue it again. The timer restarts when `index`,
   `chosen` or `wrong` changes (not on a touch).
3. **Hand**: `handKey = "${index}-${wrong.length}"`; `idle = useIdleHand(askedFor === index &&
!chosen, handKey)`; `ShowHand` taps `answerRef` (the right key). First hint of the game at
   once, later ones after 10 s without a touch; a wrong tap restarts the clock.
4. **Tap** — `pick(letter)` (lines 98-123). Ignored while `chosen` is set or if the letter is in
   `wrong`. There is no "ready" gate: a tap during the ask counts.
   - Wrong: `missed = true`, add to `wrong`, `playIncorrectSound()`, bar = "l … Try again!",
     `playSequence(["phonics-l", "instr-try-again"], 200)`.
   - Right: `chosen = letter`, `playCorrectSound()`, line `[phonics-<letter>, word,
cheerFor(index + 7)]` on the bar and through `thenAfter`; when the whole line has ended
     (+450 ms settle), reset `chosen`/`wrong`/`missed` and call `onSolved(!missed)`.
5. `solved(first)` in the store moves `index` on; the board (keyed by `index`) fades in the next
   picture. After question 15 the store opens `done` and saves `best`.
6. Back pill → `setScreen("splash")`; the question screen unmounts and `useAfterVoice`'s cleanup
   stops the voice. Play on the splash starts a new run from question 1.

## 6. Lessons (split games only)

Not applicable — the game is not split and does not read `useGameLesson()`.

## 7. Audio

Clip ids (all in `src/playlab/shared/audio/manifest.json`, all recorded):

- `instr-click-starting-sound` — "Can you click the starting sound of" (`public/audio/instructions/click-starting-sound.mp3`).
- `instr-try-again` — "Try again!" (`public/audio/instructions/try-again.mp3`).
- `phonics-<letter>` — letter SOUNDS (`public/audio/phonics/<letter>.mp3`); never the letter names (`letters/`).
- Word clips from `wordClip(word)` (`src/playlab/shared/audio/wordClips.ts`), e.g. `name-sun`.
- Cheers: `cheerFor(index + 7)` (`@shared/audio/cheers`).
- Kit lines: `instr-tap-play` (splash), `brick-sound-all` (finish).
- Bar text always comes from `clipText` / `lineText`, never typed.
- SFX: click on every button, correct / incorrect on answers. Music from `useGameSession`.
- Unrecorded clips: none.

## 8. Styling and layout

- No CSS file of its own. Everything is `pgs-` in the kit's `src/playlab/shared/kits/show/styles/show.css`,
  including this game's board: `.pgs-board` (column: sign above, keys below; gap 4.4cqh),
  `.pgs-picture` (`min(40cqh, 46cqw)` square), `.pgs-option` (`min(20cqh, 22cqw)` wide,
  font `min(13cqh, 14cqw)`), `.pgs-option--chosen`, `.pgs-option--wrong` (+ `::after` ✕ badge,
  `pgs-shake` with `translate`), `.pgs-tick`.
- Sideways phone (`@container pgs (max-height: 520px) and (min-aspect-ratio: 3 / 2)`): the keys
  move into a column beside the sign. Upright (`orientation: portrait`): picture
  `min(64cqw, 38cqh)`, keys `min(24cqw, 16cqh)`. Narrow (`max-width: 480px`): board starts 124px down.
- The wrong key is never struck through (a line through `l` reads as `t`), only badged.

## 9. How to extend

- **Add or change a question**: edit `QUESTIONS` in `src/playlab/shared/art/phonics-show/questions.ts`.
  The word must have a recording in `wordClips.ts` and a picture (`fluentSrc` or `animalPhoto`);
  each option needs `phonics-<letter>`. Keep every answer letter different. Then run
  `checkQuestions(has)` by hand (no code runs it) and expect `[]`.
- **More or fewer questions**: the count follows `QUESTIONS.length` everywhere (`TOTAL_QUESTIONS`,
  the store's `total`, the guide bar). Revisit `starsFor` thresholds.
- **Change timings**: `NUDGE_MS` (8000) and the 350 ms ask delay in `QuestionScreen.tsx`; the
  hand's 10 s is the shared `IDLE_HAND_MS` (do not change it per game).
- **A new voice line**: add it to `manifest.json`, record the MP3 in `public/audio/…`, show its
  text with `clipText(id)`.
- **Keep in sync**: `QUESTIONS` ↔ `checkQuestions` ↔ manifest clips ↔ `howToPlay.ts` steps ↔
  the showcase/rain slices ↔ `PhonicsShowIcon` (the sun).

## 10. Gotchas

- The data and the store live in `shared/` (`art/phonics-show/questions.ts`,
  `kits/show/store/showStore.ts:65`), not in this folder; editing only this folder misses them.
- The board styles are the kit's; renaming a `pgs-` class here must be done in `show.css` too.
- No ready gate: a tap during the ask cuts the ask short (`playSequence` of the miss line or the
  `thenAfter` line takes over the voice). Odd Sound Out and Sound Show do gate their taps.
- The Back pill does not call `stopVoice()` itself; the voice is stopped by `useAfterVoice`'s
  unmount cleanup when the question screen leaves.
- Back to Games plays the click sound twice (button + `exitPortal`), see 11.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/art/phonics-show/questions.ts:61` — `checkQuestions()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `questions.ts:19 Question`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- 10 lines, 3 copies: `src/playlab/games/odd-sound/components/OddRound.tsx:170-182` · `src/playlab/games/phonics-show/components/QuestionScreen.tsx:141-153` · `src/playlab/games/sound-show/components/RoundScreen.tsx:145-157`
- 10 lines, 3 copies: `src/playlab/games/odd-sound/OddSoundGame.tsx:91-103` · `src/playlab/games/phonics-show/PhonicsShowGame.tsx:91-103` · `src/playlab/games/sound-show/SoundShowGame.tsx:92-104`

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/phonics-show/PhonicsShowGame.tsx:88` — `<FirstPlayHand on={index === 0}>`
  does nothing (`src/playlab/shared/hooks/useIdleHand.ts:42-44` ignores `on`). Remove it and the
  import at line 12. Low.
- `src/playlab/games/phonics-show/PhonicsShowGame.tsx:22` — an orphaned doc comment ("Screens
  cross-fade …") with no code under it. Move it next to the `AnimatePresence` or delete it. Low.
- `src/playlab/shared/art/phonics-show/questions.ts:61` — `checkQuestions` has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test. Low.

### Duplication

- `src/playlab/games/phonics-show/PhonicsShowGame.tsx:41-115` — the same root as
  `sound-show/SoundShowGame.tsx` and `odd-sound/OddSoundGame.tsx`; see the kit doc (a kit
  `ShowShell`). Medium.
- `src/playlab/games/phonics-show/PhonicsShowGame.tsx:62-65` — `exitPortal` re-implements
  `useLeaveGame()` (`src/playlab/shared/lesson/GameLesson.tsx:37-40`) plus a click sound the
  buttons already play. Use `useLeaveGame()`. Low.

### Oversized / mixed responsibilities

- `src/playlab/shared/kits/show/store/showStore.ts:65` and
  `src/playlab/shared/art/phonics-show/questions.ts` — this game's store instance and data
  live in `shared/` only because the kit's `useShowStore` imports `TOTAL_QUESTIONS`. Create
  the store in `PhonicsShowGame.tsx` and move the data to `constants/questions.ts`. Low.
- `src/playlab/shared/kits/show/styles/show.css:359-526` — this game's board CSS sits in the kit
  sheet; move it to a `styles/phonics-show.css` (keep `.pgs-pic`, which `ShowPicture` uses). Low.

### Security

None found (client-only; the saved `best` is validated in the kit store's `merge`).

### Other issues noticed

- `src/playlab/games/phonics-show/PhonicsShowGame.tsx:62-65` with
  `src/playlab/games/phonics-show/components/QuestionScreen.tsx:144-147` and
  `src/playlab/shared/kits/show/components/ShowScreens.tsx:55-58` — Back to Games plays
  `playClickSound()` twice. Low.
