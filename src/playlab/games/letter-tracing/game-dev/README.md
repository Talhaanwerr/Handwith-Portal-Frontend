# ABC (Letter Tracing) — developer notes

> Folder: `src/playlab/games/letter-tracing/` · Root: `LetterTracingGame.tsx` (`export function LetterTracingGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the tracing kit: read `../../../shared/kits/tracing/game-dev/README.md` first (the
canvas, the letter shapes, the anchor words and pictures all live there).

## 1. What the child does

Four parts, chosen on a menu of four big cards:

- **Big Letters (uppercase), Small Letters (lowercase), Numbers 1–10.** A shelf of tiles
  (done ones marked) with Continue / Start from A (or 1) and a Free / 5 Star switch. On the
  first letter of a session the child picks Free (trace once) or 5 Star (trace five times).
  On each letter the anchor picture appears big in the middle while the voice says the letter
  (capitals: "A … apple"; small letters: name, sound, word; numbers: the number), then the
  picture docks beside the board and "Watch carefully" plays. A pencil writes the letter, then
  "Your turn". The child traces each stroke from the purple dot. In 5 Star mode each full
  trace earns a star and the board resets (no demo on repeats) until five stars. A scribble
  away from the line gives a soft "oops" and a wiggle, never an error. Then a celebration
  card with a cheer offers Again or Next. After the last letter of the run a "You did it!"
  screen shows.
- **Letter Order (sequencing).** Pick Easy / Medium / Hard (3, 6 or 9 letters). Shuffled
  capital tiles go into empty slots in ABC order by drag. A wrong slot shakes the tile and
  says "Try again"; a full row says "Well done!" and the next puzzle comes. An idle hand
  shows the next move. After the last puzzle of the level: "Amazing!" and Play Again.

## 2. How it is wired into the portal

| Where                          | What                                                                                                                                                                           |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/constants/games.ts`       | `letter-tracing`, "ABC", `literacy` (line 12); whole card hidden because it is split                                                                                           |
| `src/constants/gameLessons.ts` | line 67: `letter-tracing-uppercase` (Big Letters), `-lowercase` (Small Letters), `-numbers` (Numbers 1–10), `-sequencing` (Letter Order)                                       |
| `src/constants/shelfTitles.ts` | "Trace Your ABCs" (line 18), all four lessons                                                                                                                                  |
| `GamePlayer.tsx`               | `src/features/super-admin/library/GamePlayer.tsx:24` → `LetterTracingGame`                                                                                                     |
| `howToPlay.ts`                 | `src/playlab/shared/constants/howToPlay.ts:389`: `default` + `modules.uppercase/lowercase/numbers/sequencing`; in `GATED_GAMES` (line 936) and `LESSON_HOME_GAMES` (line 1069) |
| `GameSceneIcons.tsx`           | `LetterTracingIcon` (import line 150, map line 179)                                                                                                                            |
| `playlab.css`                  | `src/playlab/playlab.css:15` imports `styles/letter-tracing.css`                                                                                                               |
| `public/…`                     | `public/games/letter-tracing/objects/*.jpg` (26 anchor photos, also read by Pirate Match and Space Letters); audio from the shared manifest                                    |

## 3. File map

- `LetterTracingGame.tsx` (321) — `toBucket`, `LESSON_MODULES`, the root: store wiring, lesson
  handling, history, every screen handler, the screen switch.
- `store/gameStore.ts` (262) — zustand + persist: screen, module, practice mode, session
  `run`, three progress records; `readProgress` validation.
- `constants/symbols.ts` (30) — `LETTER_SYMBOLS`, `LOWERCASE_SYMBOLS`, `NUMBER_SYMBOLS`,
  `symbolsFor(module)`.
- `constants/numberData.ts` (168) — `NUMBER_DATA`: digits 1–10 as `LetterDefinition`s.
- `constants/rewards.ts` (61) — `STICKERS` (26), `BACKGROUND_THEMES`, `getThemeForProgress`,
  `getThemeColors`.
- `hooks/useAudio.ts` (157) — `introClips`, `wordClipIndex`, `useAudio()` (intro sequence,
  preloading, sfx and voice helpers, `useStopVoiceOnLeave`).
- `components/screens/SplashScreen.tsx` (115) — title, auto-advance after 2.8 s, tap to skip.
- `components/screens/MainMenuScreen.tsx` (200) — the four module cards (`only` = one card in a
  lesson), Back to Games pill.
- `components/screens/HomeScreen.tsx` (245) — themed shelf of letters/numbers, Free / 5 Star
  switch, `StartOptions` (Continue + Start from A/1), Back.
- `components/screens/ModeSelectScreen.tsx` (31) — thin wrapper over shared `ModeSelect`.
- `components/screens/TracingScreen.tsx` (396) — one letter: intro, anchor card, stars,
  caption, replay and hear buttons, `TracingCanvas`.
- `components/screens/CelebrationScreen.tsx` (165) — cheer, jingle, Again / Next.
- `components/screens/CompletionScreen.tsx` (146) — "You did it!" badge, sticker preview,
  Play Again.
- `components/screens/LetterSequencingScreen.tsx` (740) — Letter Order: puzzle generation,
  difficulty picker, drag and drop, hint hand, success screen.
- `components/ui/AnchorWordCard.tsx` (115) — the anchor picture (photo, SVG fallback),
  `hero` / `docked` / `hidden`.
- `components/illustrations/StickerDisplay.tsx` (318) — sticker SVGs for the completion screen.
- `components/LetterTracingIcon.tsx` (29) — Library card art.
- `styles/letter-tracing.css` (300) — `lt-` classes and the kit's `.trace-canvas` classes.

## 4. Architecture

### 4.1 Screen flow

```
splash → main-menu ─(gate)→ home ──→ mode-select (once per session) → tracing
                    └(gate)→ sequencing                                   │
tracing → celebration ─ Again → tracing
                      └ Next  → tracing (next in run) | completion (run over)
completion → Play Again → main-menu (lesson: home)
```

`home` Continue when every symbol is done goes straight to `completion`. Home / Back from
tracing and sequencing → `main-menu`. History uses three buckets (`toBucket`): `entry`
(splash), `menu` (main-menu, home, mode-select), `play` (the rest). A popped `menu` always
lands on `main-menu`; a popped `play` restores `tracing` if a run of this module exists, else
`main-menu`.

### 4.2 State

`useGameStore` (`store/gameStore.ts`): `screen`, `module`, `practiceMode` (null until
picked; session only), `run` (`LetterRun` from `@shared/utils/progression`, session only),
`progress` / `lowercaseProgress` / `numbersProgress` (`GameProgress`: `currentLetterIndex`,
`completedLetters`, `unlockedStickers`, `currentTheme`). Actions: `setScreen`, `setModule`
(clears `run`), `setPracticeMode`, `beginRun(startAt, "fresh" | "continue")`, `jumpTo(letter)`,
`advance()`, `goToLetter`, `completeCurrentLetter`, three `reset*Progress`.
Persist key `letter-tracing-progress`, `version: 1` with a `migrate` (old lowercase records
stored capitals), `merge` that runs `readProgress` on each record (index clamped, unknown
symbols dropped) and `partialize` that keeps only the three progress records.

Screen-local state: `TracingScreen` (`stars`, `attempt`, `replayToken`, `phase`, `progress`,
`introDone`, `anchorMode`, `burstActive`); `LetterSequencingScreen` (`phase`, `difficulty`,
`puzzleIndex`, `slots`, `available`, `drag`, `hint`, `celebrating`, `shakeLetter`,
`tryAgainVisible`).

### 4.3 Data model

Letters come from the kit (`LETTER_DATA`, `LOWERCASE_LETTER_DATA`); numbers from
`constants/numberData.ts` (`NUMBER_DATA`, the same `LetterDefinition` shape). The root picks
one array by `module` and indexes it with that module's `currentLetterIndex`. Completion is
keyed by symbol ("A", "a", "1"). A run is built once per start button: Start from A = every
symbol (completion ignored), Continue = only undone symbols, tapping a tile = a fresh run from
that tile to the end (`jumpTo`). Letter Order puzzles are built at module load by
`generatePuzzles`: every window of 3/6/9 letters shuffled, plus every second window reversed
(36 easy, 32 medium, 27 hard puzzles).

The game has no self-check function. Nothing proves that `NUMBER_DATA` has 10 entries in
the same order as `NUMBER_SYMBOLS`, or that every symbol has its `letter-*`, `phonics-*`,
`word-*` or `number-*` clip; check by hand today.

### 4.4 Component tree

```
LetterTracingGame → GameStage (withRotatePrompt={false}) → AnimatePresence
  SplashScreen
  MainMenuScreen (only = lesson) → NavPillButton "Back to Games", module cards
  HomeScreen → shelf tiles, practice switch, StartOptions
  ModeSelectScreen → ModeSelect
  TracingScreen key=tracing-<letter> → RotateDevicePrompt, AnchorWordCard, StarRow,
      replay / hear buttons, TracingCanvas key=<letter>-<attempt>-<replayToken>
  CelebrationScreen key=celebration-<letter>
  CompletionScreen → CelebrationSparkles, StickerDisplay ×10
  LetterSequencingScreen → RotateDevicePrompt, NavPillButton, slots, tiles, drag ghost,
      TeachingHand
```

### 4.5 Shared code used

Kit: `TracingCanvas`, `LETTER_DATA`, `LOWERCASE_LETTER_DATA`, `ANCHOR_ART`, `getLetterWord`,
types. Shared: `GameStage`, `useGameSession`, `useGameLesson`, `useHowToPlay().gate`,
`SCREEN_TRANSITION`, `StartOptions`, `ModeSelect`, `NavPillButton`, `StarRow`, `Button`,
`RotateDevicePrompt`, `CelebrationSparkles`, `HomeEnvironment`, tot-kit's `TotWorld`,
`useElementSize`, `useIdleHand` + `TeachingHand`, `useAfterVoice().thenAfter`, voice
(`playClip`, `playSequence`, `preloadClips`, `clipText`), sfx, `cheerFor`,
`useStopVoiceOnLeave`, `@shared/utils/progression`, `@shared/utils/persisted`.

## 5. Round lifecycle

**Tracing a letter.** `TracingScreen` mounts per letter (keyed). It preloads the clips, runs
`speakLetterIntro` (`introClips`: capitals `letter-x, word-x`; small letters `letter-x,
phonics-x, word-x`; numbers `number-N`) with the picture in `hero`; when the word clip starts
the picture rises, when the voice ends it docks, `introDone` turns true and
`instr-watch-carefully` plays (a 9 s guard ends the intro if audio hangs). The canvas holds its
demo until `introDone` (`holdDemo`), demos, then `onFirstTurn` → `instr-your-turn`. Each
non-final stroke → chime. Full letter → `handleLetterSuccess`: success sound, a star (and star
pop in 5 Star), then either `onComplete` after 1.1 s (stars reached; fanfare in 5 Star) or a
canvas remount after 0.8 s (`attempt + 1`, no demo). All these timers are cleared on unmount.
`onComplete` → `completeCurrentLetter` (adds symbol, sticker id, theme) → `celebration`.
Celebration: `cheerFor(letter)` clip, then the jingle; Again (`instr-again`) → `tracing`;
Next (`instr-next`) → `advance()` → `tracing` or `completion`.

**Letter Order.** `startGame(difficulty)` → `instr-put-letters-in-order`. Drop on an occupied
slot or the wrong slot → incorrect sound (+ `instr-try-again` for a wrong slot), tile shakes
for 0.9 s and is not placed. Right slot → correct sound. Full row →
`thenAfter(["cheer-well-done"])` → next puzzle, or `success` + `cheer-amazing`.

## 6. Lessons (split games only)

`useGameLesson()` returns `uppercase`, `lowercase`, `numbers` or `sequencing`. In a lesson
the game opens on the splash (`onEnter: openTitle`), the menu shows only that module's card
(`MainMenuScreen only`), `handleSelectModule` always picks the lesson's module, and Play Again
on the completion screen returns to `home`. A popped `play` step restores tracing only if the
saved run belongs to the lesson's module. The lesson keys must equal the `Module` values and
the `howToPlay.ts` module keys.

## 7. Audio

Voice: `letter-a..z`, `phonics-a..z`, `word-a..z` (anchor words; `word-y` says "yo-yo"),
`number-1..10`, `instr-choose-a-letter`, `instr-choose-a-number` (home), `instr-watch-carefully`,
`instr-your-turn`, `instr-again`, `instr-next`, `instr-try-again`,
`instr-put-letters-in-order`, `cheer-well-done`, `cheer-amazing`, `cheerFor(...)`. Sfx: correct,
incorrect, chime, star pop, fanfare, celebration. All clip ids above are in the manifest.

## 8. Styling and layout

The whole game wears the `tot-wood` skin and stands in one painted garden
(`<TotWorld scene="garden" />`, mounted once in `LetterTracingGame` behind every screen
except mode select, which keeps the shared `ModeSelect` wash).

`styles/letter-tracing.css`, prefix `lt-`: the white boards for things that sit straight on the
painting (`lt-splash-board`, `lt-title-board`, `lt-card-board`, `lt-paint-label`), mode and
module cards, shelf tiles, celebration badge, anchor card
(`lt-anchor--hero` / `--docked`, with a reduced-motion block), sequencing `lt-slot` / `lt-tile`.
It also holds the kit's `.trace-canvas` cursor classes. The tracing screen uses
`compact-on-short`. The reward themes (`BACKGROUND_THEMES`, `getThemeColors`) are kept in
`constants/rewards.ts` but no longer shown: they only tinted the shelf's background, which the
painting now covers. The Letter Order drag ghost moves by CSS variables
(`--pl-x`, `--pl-y`), with no React render per move.

## 9. How to extend

- **Add a module:** add it to `Module` (kit `types.ts`), `symbolsFor`, a progress record in
  the store (state, `merge`, `partialize`, `goToLetter`, `completeCurrentLetter`, a reset), a
  card in `MainMenuScreen`, the data pick in `LetterTracingGame.tsx` and `HomeScreen.tsx`, a
  lesson in `gameLessons.ts` + `LESSON_MODULES`, `howToPlay.ts` and `shelfTitles.ts`. Check the
  data and clips by hand; there is no check function.
- **Change a letter shape:** edit the kit data (`letterData.ts` / `lowercaseLetterData.ts`);
  it also changes Ocean ABC's Trace stage.
- **Add an anchor photo:** drop `<word>.jpg` (lowercase, spaces → dashes) in
  `public/games/letter-tracing/objects/`; Pirate Match and Space Letters pick it up too.
- **Change Letter Order sizes:** `generatePuzzles` and the size switch at line 342.

## 10. Gotchas

- Start from A must not reset progress: it builds a fresh run (comment at
  `LetterTracingGame.tsx:163–167`). Only `CompletionScreen` still resets (section 11).
- The run is session-only. On reload with `?step=play` there is no run, so Back lands on the
  menu.
- `practiceMode` is not persisted: every session asks Free / 5 Star again on the first letter
  unless the home switch is used.
- Five-star repeats remount the canvas through `attempt` in its `key`; the replay button does
  the same through `replayToken`. The canvas's own `replayToken` prop does nothing.
- `TracingScreen` keeps success timers in `successTimeoutsRef` and clears them on unmount so
  a Home tap cannot be followed by a late `onComplete`.
- Numbers mount `AnchorWordCard` too; `getLetterWord` returns `""` for digits, so the card
  renders nothing.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- `src/playlab/games/letter-tracing/constants/numberData.ts:168` — `NUMBER_SYMBOLS` (const). Safe to delete after a last grep.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rewards.ts:34 BACKGROUND_THEMES`, `pathUtils.ts:33 PathSegment`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `hooks/useAudio.ts:72` (`pronounceLetter`), `:122` (`playTap`), `:132` (`sayTryAgain`) —
  returned by `useAudio` but never used. Low. Remove them.
- `constants/numberData.ts:168` — `NUMBER_SYMBOLS` is exported but every import uses the one
  in `constants/symbols.ts:13`. Low. Delete the copy in `numberData.ts`.
- `styles/letter-tracing.css:275–287` — `.lt-hint-halo` and `.lt-hint-hand` are not used by
  any component. Low. Remove.
- `store/gameStore.ts:186–189` — `unlockedStickers` is saved for every letter but nothing
  reads it (the completion screen shows `STICKERS` directly). Low. Read it on the completion
  screen or drop it.
- `hooks/useAudio.ts:55–56` and the `speakLetterIntro` comment (~line 95) still say capitals
  speak only the name; `introClips` (line 52) now adds the anchor word. Low. Update the
  comments.

### Duplication

- `components/screens/CompletionScreen.tsx:24–28` — rebuilds the symbol lists already in
  `constants/symbols.ts`. Low. Use `symbolsFor(module)`.
- `store/gameStore.ts:171–177` — `completeCurrentLetter` re-implements `currentProgressOf`
  (line 58) instead of calling it. Low. Call it.
- The module → progress / data ternary appears in `LetterTracingGame.tsx:69–76` and
  `components/screens/HomeScreen.tsx:28–29`. Low. Export one selector from the store.

### Oversized / mixed responsibilities

- `components/screens/LetterSequencingScreen.tsx` (740 lines) — puzzle generation, drag and
  drop, hint hand, and three phases (difficulty, play, success) in one component. Low. Move
  `generatePuzzles` to `constants/` and split the difficulty and success screens out.

### Security

None found. Saved progress is validated on load (`readProgress`, `version` + `migrate`);
no HTML injection, no network.

### Other issues noticed

- `components/screens/CompletionScreen.tsx:42–47` with `LetterTracingGame.tsx:211–214` —
  medium bug. The completion screen appears whenever a run ends, not only when every symbol is
  done: tapping X on the shelf builds a fresh X–Z run, and after Z the child sees "You learned
  all 26 letters!". Its Play Again then calls `resetProgress` / `resetLowercaseProgress` /
  `resetNumbersProgress`, wiping the saved record. That is the destructive reset that Start
  from A was changed to avoid (`LetterTracingGame.tsx:163–167`). Fix: show completion only
  when `completedLetters.length === symbols.length` (else go back to `home`), and make Play
  Again start a fresh run (`beginRun(0, "fresh")`) instead of resetting.
- `components/screens/CompletionScreen.tsx:97, 112` — "You collected 26 stickers" and the
  sticker preview always show all of `STICKERS`, whatever the child earned. Low. Use
  `unlockedStickers`.
- `components/screens/LetterSequencingScreen.tsx:552` — the heading text "Put the letters in
  ABC order" is typed in and differs from the spoken clip "Put the letters in order!". Low.
  Use `clipText("instr-put-letters-in-order")`.
- `components/screens/LetterSequencingScreen.tsx:277, 305` — the shake `setTimeout`s are not
  cleared on unmount. Low. Use `useScheduler`.
- `components/screens/TracingScreen.tsx:247` and `components/screens/HomeScreen.tsx:60` — Back
  is a custom round button, not the shared `NavPillButton` the other screens (and the repo
  rule) use. Low. Swap in `NavPillButton`.
- `LetterTracingGame.tsx:53–68` — the whole store is read with `useGameStore()` (twice), so the
  root re-renders on every store change. Low. Use selectors.
- `components/screens/CelebrationScreen.tsx:49` — `LETTER_COLORS` is rebuilt on every render
  inside the component. Low. Move it to module scope.
- `src/playlab/shared/constants/howToPlay.ts:395` — "Pick a uppercase letter". Low. "an
  uppercase".
- Y photo never shows (`yo-yo.jpg` asked for, `yoyo.jpg` on disk); see the tracing kit doc.
