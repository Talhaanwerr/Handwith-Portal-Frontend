# Rhyme Time (rhyme-or-not) — developer notes

> Folder: `src/playlab/games/rhyme-or-not/` · Root: `RhymeOrNotGame.tsx` (`export function RhymeOrNotGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

"Rhyme Time: Yes or No?" — the first rung of the rhyme games, for three- to five-year-olds.

- Title screen (NgShell `single`): the name, one big Play card with the miniature (cat, hat and a
  thumbs-up), and "Welcome to Rhyme Time!" / "Rhyme Time! Listen, then tap yes or no." /
  "Tap Play to start.".
- A round is **five pairs** on a sunny open-air stage (`RynWorld`). For each pair the first
  picture pops onto its card and is named, then the second; then "Do they rhyme?". Below are two
  big buttons: a green thumbs-up ("Yes") and a red thumbs-down ("No").
- Right answer: the pair glows (gold with an "=" between them for a rhyme; green, and the "?"
  between them goes away, for a non-rhyme), both words are said again and then "Yes! They rhyme!" or
  "No, they don't rhyme.". The next pair comes on.
- Wrong answer: the thumb shakes, "Try again!", that thumb is disabled and greyed, and the right
  one glows. Each wrong tap counts one miss.
- Tapping a shown picture says its word again.
- Round 1 is special: the thumbs work (and the silent hand points at the right one) as soon as
  the first word has been said, so a child can answer while the words are still coming.
- After each round except the last, a break card (NgCheckpoint) offers Continue or Back. After
  round 5, the star card (NgComplete): 0 misses → 3 stars, 1–3 → 2, more → 1.

Data: **5 rounds × 5 pairs = 25 pairs**, 13 rhyming and 12 not (2 or 3 rhymes per round), the
plainest rhymes first (cat/hat, moon/spoon).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                                |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "rhyme-or-not"`, title "Rhyme Time", `category: "literacy"`, glyph 👍, shown (line 476)                                                                                        |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                                                           |
| `src/constants/shelfTitles.ts`                           | "Rhyme Time" (literacy) section, line 73 (first of nine rhyme cards)                                                                                                                |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"rhyme-or-not"` → `@games/rhyme-or-not/RhymeOrNotGame` → `RhymeOrNotGame` (lines 115-116)                                                                                          |
| `src/playlab/shared/constants/howToPlay.ts`              | line 611: default and module `rhyme` steps "Listen to the two words." / "Tap thumbs up if they rhyme, thumbs down if not."; in `GATED_GAMES` (line 958); not in `LESSON_HOME_GAMES` |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"rhyme-or-not": RhymeOrNotIcon` (import line 37, map line 206)                                                                                                                     |
| `src/playlab/playlab.css`                                | `@import "./games/rhyme-or-not/styles/rhyme-or-not.css";` (line 63)                                                                                                                 |
| `public/games/…`                                         | none of its own; pictures come from `public/games/fluent3d/` (`fluentSrc`) and the animal photos of `animalPhoto` (`src/playlab/shared/art/PictureArt`)                             |
| `public/audio/…`                                         | `public/audio/rhyme-or-not/` (welcome, done, mode-rhyme, ask, yes, no), the shared word clips, `instr-try-again`, cheers                                                            |

## 3. File map

- `RhymeOrNotGame.tsx` — root: `createModuleStore("rhyme-or-not-progress", MODULE_IDS, RHYME_ROUNDS)` and one `NgShell`.
- `components/YesNoRound.tsx` (324 lines) — one round: the pair opening, the thumbs, the hand, `Card`, `Thumb`.
- `components/RynMini.tsx` — `ModuleMini`: the home/star card miniature (cat, hat, thumb).
- `components/RhymeOrNotIcon.tsx` — the Library card picture.
- `styles/rhyme-or-not.css` (240 lines) — prefix `ryn-`; also the shared `.ryn-pic-img` and `.ryn-world` rules (see 8 and 11).
- `HOW-TO-PLAY.json` — notes copy of the How to Play steps (the live copy is in `howToPlay.ts`).
- `NEW-CLIPS.json` — the six `ryn-*` clips this game added (all recorded now).

The game's **data is not in this folder**: `MODULES`, `VOICE`, `ASK`, `SAY_YES`, `SAY_NO`,
`RHYME_ROUNDS`, `ROUNDS` and `checkRounds` live in `src/playlab/shared/art/rhyme/rounds.ts`,
next to the shared word list `src/playlab/shared/art/rhyme/words.ts` and the picture component
`src/playlab/shared/art/rhyme/RhymePic.tsx`.

## 4. Architecture

### 4.1 Screen flow

All screens are NgShell's (kit doc 4.1):

```
home (single Play card) ──Play (How to Play gate)──> play round 0
play round n ──onDone──> break card (Continue / Back) ──> play round n+1   (breakEvery = 1)
play round 4 ──onDone──> complete (stars, Play again / Back to Games)
```

- `useGameSession` runs inside NgShell with buckets `"menu"` (home) and `"play"` (play,
  complete); browser Back from play goes home, forward returns to play or complete.
- Each round is remounted (`key = "${module}-${round}"`), so every round starts fresh.

### 4.2 State

Store: `useRhymeOrNotStore = createModuleStore("rhyme-or-not-progress", ["rhyme"], 5)`
(`RhymeOrNotGame.tsx:12`). Fields `screen` (home | play | complete), `module`, `round`, `misses`,
`best`; actions `setScreen`, `toHome`, `start`, `advance` (only while playing), `miss` (only while
playing), `restart`, `record`. Persist key `rhyme-or-not-progress`, no version, `partialize` →
`{ best }`, `merge` keeps only `best.rhyme` as a whole number 1–3 (`numberMap`). NgShell also keeps
a local `paused` flag for the break card.

Local state in `YesNoRound`:

- `idx` — which of the five pairs.
- `phase: "a" | "b" | "ask" | "right"` (+ `phaseRef`, read by the opening's promise chain).
- `wrong: boolean` — a wrong thumb was tapped for this pair.
- `asked: number` — the pair whose "Do they rhyme?" has been said (the hand waits for it).
- Refs `stageRef`, `boardRef`, `pairRef`, `yesRef`, `noRef`; `alive` (unmount guard).
- From `useRoundCelebration`: `solved`, `isSolved`, `burst`, `finish`, `say`, `overlay`.

### 4.3 Data model

`src/playlab/shared/art/rhyme/words.ts`: `WORDS` maps 55 words to their rime (41 in 18
families, 14 that rhyme with nothing); `rhymes(a, b)` is "same rime, different word";
`clipFor(w)` = `wordClip(w)`; `wordSrc(w)` = `fluentSrc(w)`; `checkWords()` (line 94) checks a
picture and a recording for every word and that each word is spelled with its rime.

`src/playlab/shared/art/rhyme/rounds.ts`:

- `type Pair = readonly [Word, Word]`; `ROUNDS: Pair[][]` (line 50) — 5 rounds of 5 pairs.
- The answer is derived: `rhymes(a, b)`. Nothing stores "yes" or "no".
- `ASK = "ryn-ask"`, `SAY_YES = "ryn-yes"`, `SAY_NO = "ryn-no"` (lines 38-42).
- `checkRounds()` (line 90) — 5 rounds of 5 pairs, 2–3 rhymes a round, the answers do not just
  take turns, no pair twice, no word with itself, `checkWords()`, and the first pair of the game
  rhymes (so the first hand shows "yes"). No code calls it: run it by hand after editing the data
  and expect `[]`.

### 4.4 Component tree

```
RhymeOrNotGame
└─ div.apa-game > NgShell (title "Rhyme Time", guided, single, roundCount 5, breakEvery 1,
                           voice, store, modules, rounds { rhyme: YesNoRound }, Mini, world <RynWorld/>)
   └─ YesNoRound (round, title, onDone, onMiss, onHome, onExitPortal)
      └─ NgStage (playClass "ryn-play", world <RynWorld/>, say, overlay = cheers + TeachingHand)
         └─ div.ryn-board
            ├─ div.ryn-pair[.is-rhyme|.is-apart]
            │  ├─ Card (word a, shown, onTap = hear) > RhymePic
            │  ├─ span.ryn-link ("?" or "=")
            │  └─ Card (word b, shown = phase !== "a")
            └─ div.ryn-answers > button.ryn-btn--yes / button.ryn-btn--no (Thumb + word)
```

### 4.5 Shared code used

- NgShell kit: `NgShell`, `createModuleStore`, `RoundProps`, `NgStage`, `useRoundCelebration`
  (burst, cheer, `finish`, stops the voice on leave), `ModuleInfo`, `GameVoice`, `roundChecker`,
  `distinct`, `ROUND_COUNT`; `.apa-game` (`src/playlab/shared/kits/ng/styles/sum-parts.css:12`)
  hides the teacher.
- Rhyme art: `RhymePic`, `rhymes`, `clipFor`, `checkWords`; world `src/playlab/shared/worlds/RynWorld.tsx`.
- Hooks: `useIdleHand`, `useQuietHand` (`src/playlab/shared/hooks/useQuietHand.ts`, silent on
  round 1), `useScheduler`; `TeachingHand`; `shake`, `wait`; `fluentSrc("thumb")`.
- Voice: `sayAfter` (queue), `playSequenceChecked`, `playClip`, `stopVoice`, `clipText`;
  SFX `playIncorrectSound`, `playStarPop`.

## 5. Round lifecycle

`YesNoRound.tsx`:

1. **Opening** (effect, lines 98-137), after 450 ms (first pair) or 150 ms: `sayAfter(word a)` →
   `wait(BEAT_MS = 350)` → phase `"b"` and `sayAfter(word b)` → phase `"ask"` and `sayAfter(ASK)`
   → `setAsked(idx)`. Each step returns early if the pair was already answered or a wrong answer
   opened the question. Round 1 also has a cap: after `ARM_CAP_MS = 2000` the phase moves to
   `"b"` even if the first word is slow.
2. **Open**: answers count in phase `"ask"`, or in `"b"` on round 1 (`early`).
3. **Hand**: `idle = useIdleHand(...)` — round 1 from phase `"b"`, later rounds only after the ask
   (`asked === idx`); key `"${idx}-${wrong}"`. `useQuietHand(idle, !early, …, rightBtn, rightBtn)`
   taps the right thumb, silently on round 1 and with "Watch carefully!" afterwards.
4. **Answer** — `answer(saidYes)` (lines 139-188):
   - Ignored when not open, after the round is won, or on the thumb already marked wrong.
   - An answer during the words calls `stopVoice()`.
   - Wrong: `playIncorrectSound`, `playClip("instr-try-again")`, `shake` the thumb, `wrong = true`,
     phase `"ask"` if it was not, `onMiss()` (store `miss`).
   - Right: phase `"right"`, `playStarPop`, `burst(pair)`, `playSequenceChecked([a, b, SAY_YES |
SAY_NO], 200)`; then the last pair → `finish(board)` (cheer, then `onDone` once both the
     2.8 s celebration and the spoken cheer are over); otherwise `schedule` 400 ms → next pair,
     phase `"a"`.
5. **Hear**: tapping a shown card plays its word (only while answers are open).
6. `onDone` → NgShell `advance()` → break card (rounds 1-4) or the star card, which records
   `best.rhyme`.

## 6. Lessons (split games only)

Not applicable — not split. (NgShell reads `useGameLesson()` for every game; with no lesson key
it shows the single-module home.)

## 7. Audio

- `ryn-welcome` "Welcome to Rhyme Time!", `ryn-done` "You can hear rhymes!", `ryn-mode-rhyme`
  "Rhyme Time! Listen, then tap yes or no.", `ryn-ask` "Do they rhyme?", `ryn-yes` "Yes! They
  rhyme!", `ryn-no` "No, they don't rhyme." — `public/audio/rhyme-or-not/*.mp3`, all in
  `src/playlab/shared/audio/manifest.json`.
- `ryn-yes` (`SAY_YES`) is also said by Rhyme Match, Rhyme Rocket, Rhyme Detective and Silly Sandwich.
- Word clips via `clipFor(word)`; `instr-try-again`; the kit's `instr-tap-play` and round cheers
  (`cheerFor(round)` inside `useRoundCelebration`).
- The guide bar text is `clipText` of the current line (word, "word … word", ask, try again, or
  the yes/no line, then the cheer).
- SFX: incorrect, star pop, the kit's correct sound with the cheer. Music: `useGameSession` in NgShell.
- Unrecorded clips: none (every `NEW-CLIPS.json` file exists).

## 8. Styling and layout

- `styles/rhyme-or-not.css`, prefix `ryn-` (unique to this file, apart from the shared
  `RhymePic` and `RynWorld` that carry `ryn-` class names into other games).
- Sizes come from the `ng` container: `.ryn-play` sets `--ryn-card: min(38cqh, 25cqw)` and
  `--ryn-btn: max(64px, min(19cqh, 14cqw))`.
- `.ryn-pair.is-rhyme` (gold ring) / `.is-apart` (green ring, and the "?" hidden with its room
  kept) colour the answered pair;
  `.ryn-btn.is-hint` pulses with the `ryn-hint` keyframes (an `outline` / `outline-offset` loop);
  disabled thumbs drop to opacity 0.55, a wrong one to 0.3.
- `@container ng (max-height: 520px)` (sideways phone) retunes `--ryn-card` / `--ryn-btn`;
  `@container ng (orientation: portrait)` sizes from width (`min(40cqw, 26cqh)`), makes each
  thumb 40cqw wide and moves `.ng-main` up from the bottom (`bottom: 5cqh`).
- The first two blocks are not this game's: `.ryn-pic-img` (lines 10-24) styles every
  `RhymePic` in eight games, and `.ryn-world` (lines 27-36) styles `RynWorld`, also used by the
  make-it and sticker-studio kits.

## 9. How to extend

- **Change or add a pair**: edit `ROUNDS` in `src/playlab/shared/art/rhyme/rounds.ts`. Use only
  words in `WORDS` (`words.ts`); keep 5 pairs a round with 2–3 rhymes, never the same pair twice,
  and keep the first pair of round 1 a rhyme. Then run `checkRounds()` by hand (nothing calls it
  today) and expect `[]`.
- **A new word**: add it to `WORDS` with its rime (and to `SPELT` if the spelling does not end in
  the rime). It needs a Fluent picture (`fluentSrc`) and a word clip (`wordClip`); run
  `checkWords()` by hand. Every rhyme game shares this list.
- **More rounds**: change `RHYME_ROUNDS`; the store and `roundCount` both read it. `checkRounds`
  expects exactly `RHYME_ROUNDS` rounds.
- **Timings**: `BEAT_MS`, `ARM_CAP_MS`, the 450/150 ms start and the 400 ms gap in `YesNoRound.tsx`.
- **A voice line**: manifest entry + MP3 under `public/audio/rhyme-or-not/`, then `clipText` picks the text.
- **Keep in sync**: `ROUNDS` ↔ `checkRounds` ↔ `words.ts` ↔ manifest ↔ `howToPlay.ts` (and
  `HOW-TO-PLAY.json`) ↔ `RynMini` / `RhymeOrNotIcon`. Changing `SAY_YES` changes four other games.

## 10. Gotchas

- The data is in `shared/art/rhyme/rounds.ts`, not in this folder; editing "the rhyme rounds"
  there also changes the `SAY_YES` line other games import.
- The opening is a promise chain that checks `phaseRef` (not `phase`) because an answer can
  arrive while it runs; a new step that does not check it will talk over "Try again!".
- Round 1's hand is silent on purpose: a spoken "Watch carefully!" would cut the words off.
- Deleting or renaming `rhyme-or-not.css` breaks the pictures in every rhyme game (`.ryn-pic-img`).
- `RhymePic` shows real photos for animals except the mouse (its photo is the rat's).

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

- Code: none. (2 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/shared/art/rhyme/rounds.ts:90` — `checkRounds` has no caller in the repo, so the
  data is never actually checked; run it from a shared check script or a test. Low.
- `src/playlab/games/rhyme-or-not/components/YesNoRound.tsx:33` — the comment says "one round:
  four pairs"; rounds have five. Fix the comment. Low.

### Duplication

- `src/playlab/games/rhyme-or-not/components/YesNoRound.tsx:87-93` — a local `alive` ref; the same
  block is in all six rhyme rounds and `useRoundCelebration` already keeps its own `aliveRef`
  (`src/playlab/shared/kits/ng/components/NgKit.tsx:128`). Return it from the hook (or add a
  shared `useAlive()`). Low.
- The six rhyme games (rhyme-or-not, rhyme-match, rhyme-families, rhyme-rocket, rhyme-detective,
  rhyme-train) repeat the same scaffolding: a 45-line root around NgShell, a `MODULES` / `VOICE` /
  `*_ROUNDS` / `checkRounds` constants file, and in each round the cast `useMemo`, the celebration
  hook, the alive ref, `TRY = "instr-try-again"`, a timed opening, and the right-answer chain
  (`playStarPop` → `burst` → `playSequenceChecked([...words, SAY_YES])` → `finish` or next item).
  A `useRhymeRound` hook in `src/playlab/shared/art/rhyme/` would hold it once. Medium.

### Oversized / mixed responsibilities

- `src/playlab/shared/art/rhyme/rounds.ts:21-113` — this game's own module info, voice ids, round
  data and self-check sit in shared art; only `SAY_YES` is shared. Move the game data back to
  `src/playlab/games/rhyme-or-not/constants/rounds.ts` and put `SAY_YES` next to `words.ts`. Low.
- `src/playlab/games/rhyme-or-not/styles/rhyme-or-not.css:10-36` — `.ryn-pic-img` styles the shared
  `RhymePic` used by eight games (finish-song, magic-hat, rhyme-detective, rhyme-train,
  silly-sandwich and the three early rhyme games), and `.ryn-world` styles the shared `RynWorld`
  used by the make-it and sticker-studio kits. Move both to a shared stylesheet next to
  `src/playlab/shared/art/rhyme/` and `src/playlab/shared/worlds/`. Medium.
- `src/playlab/games/rhyme-or-not/components/YesNoRound.tsx:39-275` — one 235-line component with
  the opening chain, the answer rules, the hand and the markup. Acceptable; the opening chain
  (lines 98-137) is the part to lift into a hook if it grows. Low.

### Security

None found (client-only; the saved `best` is validated by `createModuleStore`'s `merge`).

### Other issues noticed

- `src/playlab/games/rhyme-or-not/styles/rhyme-or-not.css:157-170` — `ryn-hint` animates `outline`
  and `outline-offset` forever, against the GAME_DEV rule "Animate only transform and opacity".
  The same pattern is in all six rhyme games (`rym-hint`, `ryh-hint`, `rrk-hint`, `rdt-hint`,
  `rtr-hint`). Use a pseudo-element ring that animates `transform`/`opacity`. Low.
- `src/playlab/shared/art/rhyme/words.ts:2-3` — the header says the list serves "the three rhyme
  games"; eight games import it now. Low.
