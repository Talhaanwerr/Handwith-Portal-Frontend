# Rainbow Words (rainbow-words kit) — developer notes

> Folder: `src/playlab/shared/kits/rainbow-words/` · Root: `series.tsx` (`RainbowWordsRedGame` … `RainbowWordsVioletGame`) → `components/RainbowWordsShell.tsx` (`export function makeRainbowWords`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> This kit runs inside the NgShell kit: see `../../ng/game-dev/README.md` (`NgShell`, `NgStage`,
> `createModuleStore`, `usePlayPage`, break and star cards). The teaching hand is First Words'
> `usePageHand`: `../../word-lesson/game-dev/README.md`.

## 1. What the child does

Seven sight-word lessons, one per rainbow colour, each its own Library **series card**. A lesson
teaches three sight words (words that cannot be sounded out). For each word, three pages; then
the three words again in sentences:

| Page  | Component         | What the child does                                                                                                                                                                               |
| ----- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MEET  | `MeetPage`        | One big word card: "This word is see. Tap the word to hear it!" One tap: star pop, the word is said three times (the card bounces each time), then the page is won. Nothing can be wrong.         |
| FIND  | `PickPage`        | Three word cards (the lesson's three words): "Find the word see!" — tap it.                                                                                                                       |
| CATCH | `PickPage clouds` | Six clouds, three show the word: "Tap every cloud that says see!" — tap all three.                                                                                                                |
| FILL  | `FillPage`        | A picture and a sentence with a gap ("I ___ a cat."): "Which word is missing?" + the sentence read out; tap the word that fits. It drops in and the whole sentence is read; then the page is won. |

Wrong taps (FIND, CATCH, FILL): the card wiggles and **stays crossed out** (`is-wrong`, cannot be
tapped again), "Try again!" + the question; after two misses a right card pulses.

Run (`pageOf`, `constants/rounds.ts:156`): rounds 0–8 = word 1 meet/find/catch, word 2, word 3;
rounds 9–11 = the three sentences. `ROUNDS = 12`; a break card after rounds 3, 6, 9
(`breakEvery={3}`). Stars: 3 / 2 (1–3 misses) / 1. Finishing does not save anything except best
stars; the "rainbow fills in" effect is drawn from the lesson's position, not from progress
(see section 10).

### The seven series cards

| Card id                | Title              | Export                             | Words          | Sentences (gap word in brackets)                                 | Store key                       |
| ---------------------- | ------------------ | ---------------------------------- | -------------- | ---------------------------------------------------------------- | ------------------------------- |
| `rainbow-words-red`    | Rainbow Words: Red | `RainbowWordsRedGame` / `…RedIcon` | I, see, a      | I [see] a cat · [I] see a dog · I see [a] bus                    | `rainbow-words-red-progress`    |
| `rainbow-words-orange` | …: Orange          | `RainbowWordsOrangeGame`           | the, is, big   | the dog [is] big · [the] bus is big · the bed is [big]           | `rainbow-words-orange-progress` |
| `rainbow-words-yellow` | …: Yellow          | `RainbowWordsYellowGame`           | my, can, go    | my dog [can] go · [my] cat can go · my bus can [go]              | `rainbow-words-yellow-progress` |
| `rainbow-words-green`  | …: Green           | `RainbowWordsGreenGame`            | we, like, it   | we [like] the hat · [we] like the cup · we like [it]             | `rainbow-words-green-progress`  |
| `rainbow-words-blue`   | …: Blue            | `RainbowWordsBlueGame`             | look, at, this | look [at] the fox · [look] at the hen · [this] is a box          | `rainbow-words-blue-progress`   |
| `rainbow-words-indigo` | …: Indigo          | `RainbowWordsIndigoGame`           | and, has, play | the hen [has] a hat · the cat [and] the dog · the dog can [play] | `rainbow-words-indigo-progress` |
| `rainbow-words-violet` | …: Violet          | `RainbowWordsVioletGame`           | to, he, little | I see the [little] hen · I go [to] the bus · [he] can go         | `rainbow-words-violet-progress` |

Each card: `makeRainbowWords("<colour>")` + `<RainbowWordsIcon id="<colour>" />`. No other kit
imports this one.

## 2. How it is wired into the portal

| Where                                                                   | What                                                                                                         |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `src/constants/games.ts:693-755`                                        | Seven cards, `category: "literacy"`, shown. Title also built in code by `titleOf(id)` (`rounds.ts:146`).     |
| `src/constants/gameLessons.ts`                                          | not split                                                                                                    |
| `src/constants/shelfTitles.ts`                                          | none                                                                                                         |
| `src/features/super-admin/library/ContentLibraryAdmin.tsx:597-609`      | `GAME_SERIES` "Rainbow Words" (literacy)                                                                     |
| `src/features/super-admin/library/GamePlayer.tsx:207-241`               | `"rainbow-words-<c>"` → `@shared/kits/rainbow-words/series` `.RainbowWords<C>Game`                           |
| `src/playlab/shared/constants/howToPlay.ts:801-828`                     | Same two lines for all seven: "Listen to the word and tap it." / "Then tap the word that fits the sentence." |
| `howToPlay.ts:1007-1013`                                                | All seven in `GATED_GAMES`; not in `LESSON_HOME_GAMES`                                                       |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:67-75, 230-236` | `RainbowWords<C>Icon` from `series.tsx`                                                                      |
| `src/playlab/playlab.css:75`                                            | `@import "./shared/kits/rainbow-words/styles/rainbow-words.css";`                                            |
| `public/audio/rainbow-words/`                                           | 35 MP3s (kit lines + 21 sentences)                                                                           |
| `public/audio/sight-words/`                                             | `sw-*` word clips (19 of the 21 words; `big` and `can` use `word-big` / `word-can`)                          |
| pictures                                                                | `WordPicture` (FILL), `Picture id="star"` (the cheer); nothing under `public/games/rainbow-words*`           |

## 3. File map

| File                                            | Purpose                                                                                                                                                                                                                |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `series.tsx`                                    | The seven cards.                                                                                                                                                                                                       |
| `components/RainbowWordsShell.tsx`              | `makeRainbowWords(id)` — store, rounds, NgShell.                                                                                                                                                                       |
| `components/RbwRounds.tsx` (**414 lines**)      | `CAST` (three stars), `usePage`, `Frame`, `WordCard`, `MeetPage`, `PickPage` (FIND + CATCH), `FillPage`, `makeRound(id)`.                                                                                              |
| `components/RbwWorld.tsx`                       | `RbwWorld` — the rainbow meadow; bands up to the lesson's are coloured.                                                                                                                                                |
| `components/RbwMini.tsx`                        | `RbwMini` (home card: the three words), `RainbowWordsIcon` (Library card, inline SVG).                                                                                                                                 |
| `constants/rounds.ts` (268)                     | `ModuleId`, `LESSONS` (words, sentences, colours), `MODULES`, `titleOf`, `ROUNDS`, `pageOf`, clip ids, `sayOf`, `sentenceClip`, `printed`, `sentenceText`, `findOptions`, `catchClouds`, `fillOptions`, `checkRounds`. |
| `styles/rainbow-words.css` (289)                | All `rbw-` rules.                                                                                                                                                                                                      |
| `NEW-CLIPS.json` (272)                          | Notes: 54 clips (kit lines, 19 `sw-*`, 21 `rbw-s-*`). All recorded.                                                                                                                                                    |
| `cards/rainbow-words-<c>.how-to-play.json` (×7) | Notes: How to Play lines.                                                                                                                                                                                              |

## 4. Architecture

### 4.1 Screen flow

NgShell's: `home` (single Play card) → How to Play (gated) → `play` 0–11, break cards after 3/6/9
→ `complete`. Buckets `"menu"` / `"play"`. Pages remount per round (`key = <colour>-<round>`).

### 4.2 State

`createModuleStore("rainbow-words-<c>-progress", [c], ROUNDS)` (RainbowWordsShell.tsx:30): NgShell
fields/actions; persists `{ best }` only, `merge` = `numberMap(best, [c], 1, 3)`, no `version`.

Local: `MeetPage` `beat` (bounce counter), `busy` ref; `PickPage` `found[]` + `foundRef`, `wrong`
set + `wrongRef`, `wiggle[]`; `FillPage` `done`, `wrong` + `wrongRef`, `wiggle[3]`, `busy` ref.
`live` refs gate async `.then` callbacks after unmount.

### 4.3 Data model

`LESSONS: Record<ModuleId, Lesson>` (`rounds.ts:53`) — `accent`, `edge`, `words` (3), `sentences`
(3 × `{ words[], gap, picture }`). Everything else is derived:

- `findOptions(l, i)` — the three words rotated `(i * 2) % 3` places, so the asked word lands
  first / last / middle.
- `catchClouds(l, i)` — one of three fixed layouts (6 clouds, the word ×3, never all three in one row).
- `fillOptions(l, i)` — the right word at `[1, 0, 2][i % 3]`, the other two keep their order.
- `printed(s)` capitalises the first word; `sentenceText(s)` adds the full stop.
- `sayOf(word)` = `wordClip(word) ?? "sw-<word>"`; `sentenceClip(id, i)` = `rbw-s-<id>-<i+1>`.
- `MODULES` built from `LESSONS` (`name: "<Colour> words"`, `tag: "Learn a, b, c"`, `clip: rbw-mode-<id>`).
- **Self-check:** `checkRounds()` (`rounds.ts:220`) — no word taught in two lessons, each sentence
  asks a different lesson word once, the answer offered once and in three different places,
  six clouds with three right not in one row, FIND's answer in three places. **Not called anywhere;
  run it by hand.** It does not check that the clips exist.

### 4.4 Component tree

```
RainbowWordsRedGame = makeRainbowWords("red")
└─ RainbowWordsLesson                      div.apa-game.rbw-game
   └─ NgShell {title "Rainbow Words: Red", guided, single, roundCount=12, breakEvery=3, voice,
               store, modules=[red], rounds={red: makeRound("red")}, Mini=RbwMini,
               world=<RbwWorld lesson="red"/>}
      └─ RbwRound (pageOf) → MeetPage | PickPage | PickPage clouds | FillPage
         └─ Frame → NgStage {playClass "rbw-play rbw-play--<page>", world <RbwWorld/>,
              overlay = cheer + TeachingHand}
              └─ div.rbw-board (style --rbw-accent/--rbw-edge) › WordCard… / .rbw-top + .rbw-row
```

### 4.5 Shared code used

NgShell kit (`NgShell`, `NgStage`, `createModuleStore`, `usePlayPage`, `RoundProps`);
`usePageHand` (word-lesson); `TeachingHand`; `cssVars` (`shared/styles/cssVars`) for the lesson
colours; `WordPicture` (FILL picture); `Picture` (`shared/art/PictureArt`, the star in the cheer);
`wordClip`; `voice` (`playClip`, `playSequence`, `playSequenceChecked`, `clipText`); `playStarPop`.
No drag in this kit.

## 5. Round lifecycle

1. `RbwRound` picks the page; `usePage(props, lines)` → `usePlayPage({ intro: lines, cast: CAST })`
   (cheer seed `round + 6`). Intros: MEET `[rbw-meet, word, rbw-tap]`; FIND `[rbw-find, word]`;
   CATCH `[rbw-catch, word]`; FILL `[rbw-fill, rbw-s-<id>-<n>]`.
2. Hand (`usePageHand`): MEET points at the card until the first tap; FIND/CATCH at the next
   un-found right card; FILL at the answer until done.
3. **MEET tap:** `busy`, star pop, burst, `playSequenceChecked([word, word, word], 380, beat++)`,
   then `finish(card)`.
4. **PICK tap:** right → mark found, star pop, say the word, burst; `finish(row)` once every right
   card is found. Wrong → add to `wrong`, wiggle, `miss()`, `playSequence([try-again, ask, word], 200)`.
5. **FILL tap:** right → `done` (word drops into the gap), star pop, burst, play the sentence clip,
   then `finish(line)`. Wrong → crossed out, wiggle, `miss()`, try-again + question + sentence.
6. `finish` → cheer (`cheerFor`), `onDone` after 2800 ms and the cheer clip → `advance`; break cards;
   `complete` at 12 → stars → `record`.

## 6. Lessons (split games only)

Not applicable — not split; each colour is its own card.

## 7. Audio

| Clip                                                       | Where                         | Notes                                                                                                              |
| ---------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `rbw-welcome`, `rbw-done`                                  | `public/audio/rainbow-words/` | "Rainbow Words!", "You read every word!"                                                                           |
| `rbw-mode-<colour>` ×7                                     | same                          | "Red words! Let's read!" …                                                                                         |
| `rbw-meet`, `rbw-tap`, `rbw-find`, `rbw-catch`, `rbw-fill` | same                          | "This word is", "Tap the word to hear it!", "Find the word", "Tap every cloud that says", "Which word is missing?" |
| `rbw-s-<colour>-<1..3>` ×21                                | same                          | each sentence read out; texts match `LESSONS` today                                                                |
| `sw-<word>` ×19                                            | `public/audio/sight-words/`   | `I see a the is my go we like it look at this and has play to he little`                                           |
| `word-big`, `word-can`                                     | via `wordClip`                | `big`, `can` already had recordings                                                                                |
| `instr-try-again`, `instr-watch-carefully`                 | shared                        |                                                                                                                    |

All recorded. Screen text uses `clipText` for the kit lines; the word itself is printed from
data, and FILL's guide line uses `sentenceText(sentence)` (data), not the clip's text.

## 8. Styling and layout

- `styles/rainbow-words.css`, prefix `rbw-` (unique). Wrapper `apa-game`. Lesson colour arrives as
  `--rbw-accent` / `--rbw-edge` on `.rbw-board` (inline `cssVars`).
- Card size `--rbw-h: min(24cqh, 13cqw)`, width `--rbw-w = 1.9 × h`.
- CATCH: `.rbw-sky` (three columns, even clouds offset), `.rbw-word--cloud`.
- FILL: `.rbw-top` (picture + `.rbw-line` tokens, `.rbw-gap`), `.rbw-row--options`.
- Only `@container ng (orientation: portrait)` (css:262); there is no `max-height: 520px` block like
  the sibling kits have, so the sideways-phone size is the default one.
- Keyframes `rbw-pulse`, `rbw-wiggle`, `rbw-bounce` (transform only).
- The SVG gradient id `rbw-sky` in `RbwWorld` is separate from the CSS class `.rbw-sky`.

## 9. How to extend

**Change a lesson's words or sentences.** Edit `LESSONS` in `constants/rounds.ts`. Each new word
needs a clip: an existing `wordClip` or a new `sw-<word>` (manifest + `public/audio/sight-words/` +
`NEW-CLIPS.json`). Each new sentence needs a new recording of `rbw-s-<colour>-<n>` whose text matches
`sentenceText()`. The sentence `picture` must be a `WordPicture` id. Run `checkRounds()` by hand.
Update `games.ts` description ("Read the words …").

**Add a colour / lesson.** Add to `ModuleId`, `MODULE_IDS` (order = band order in `RbwWorld` and
the icon), `LESSONS`, `NAMES`; record `rbw-mode-<c>` and three sentences; two lines in `series.tsx`;
wire `games.ts`, `GamePlayer.tsx`, `GameSceneIcons.tsx`, `howToPlay.ts` (lines + `GATED_GAMES`),
`cards/<id>.how-to-play.json`, `ContentLibraryAdmin.tsx` `GAME_SERIES` "Rainbow Words". `RbwWorld`
band radii (`640 - i * 38`) and the icon's (`62 - i * 4.4`) were sized for seven bands.

**Change page order / count.** `WORD_STEPS`, `TEACH`, `ROUNDS`, `pageOf`; the self-check loops over
`ROUNDS`.

**Timings.** MEET repeat gap 380 ms (`RbwRounds.tsx:134`), `ENTER` spring.

Keep in sync: words ↔ `sw-*` clips; sentences ↔ `rbw-s-*` clip text; `titleOf` ↔ `games.ts` title.

## 10. Gotchas

- **The rainbow is not progress.** `RbwWorld` and `RainbowWordsIcon` colour every band up to the
  lesson's index in `MODULE_IDS`; nothing reads other lessons' saved stars. The `rounds.ts` header
  ("Finishing a lesson paints its band") describes the look, not saved state.
- **Case matters in comparisons.** `I` is stored capitalised; FILL and the self-check compare with
  `toLowerCase()`, while PICK compares `cards[k] === word` exactly (fine because cards come from the
  same `words` array).
- **Clouds repeat words**, so cloud buttons are keyed by index (`RbwRounds.tsx:251`).
- **FILL's screen sentence is typed in data** (`sentenceText`) and separately in the clip's text in
  `manifest.json`; change both.
- The Library page imports `series.tsx`, which creates all seven stores (section 11).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/rainbow-words/constants/rounds.ts:220` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:38 Sentence`, `rounds.ts:148 Step`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (8 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkRounds` (`constants/rounds.ts:220`) has no caller in the repo, so the data is never actually
  checked; run it from a shared check script or a test.
- `constants/rounds.ts:238-246` — the comment says the check proves "no other lesson word is already
  printed in the sentence", but the code only checks `others.length === 2`, which is always true for
  three distinct words. Fix: check that no other lesson word appears in `s.words`, or drop the claim.

### Duplication

- `Frame` (`RbwRounds.tsx:55`) and `ENTER` (`:38`) are the same NgStage wrapper and spring as in
  `word-lesson`, `word-builder`, `our-world`, `sticker-studio`. Fix: one shared `PageFrame` + `ENTER`
  in the NgShell kit.
- `makeRainbowWords` (`RainbowWordsShell.tsx:28-52`) is the same factory as the other four series
  kits (`makeWordBuilder`, `makeOurWorld`, `makeTryIt`, `makeStickerStudio`). Fix: one factory in the
  NgShell kit.
- The crossed-out-wrong-card logic (`wrongRef` + `setWrong` + `setWiggle`) is copied in `PickPage`
  (`:198-221`), `FillPage` (`:291-325`) and our-world's `TapPage` (`OwdRounds.tsx:335-356`). Fix: a
  small `useWrongCards()` hook.
- The `live` ref + `playSequenceChecked(...).then(finish)` pattern is in `MeetPage` (`:117-138`),
  `FillPage` (`:295-320`) and word-builder's `HearPage`.
- `RainbowWordsIcon` (`RbwMini.tsx:21`) re-implements `Diorama` (`shared/components/icons/IconParts.tsx:13`).

### Oversized / mixed responsibilities

- `FillPage` (`RbwRounds.tsx:282-401`, ~120 lines) and `PickPage` (~90) mix rules, audio and JSX;
  acceptable at this size, but the shared hooks above would shorten both.
- `series.tsx` → `GameSceneIcons.tsx`: every Library page runs `makeRainbowWords` ×7 at import (seven
  zustand `persist` stores) and bundles the pages. Fix: icons in their own module.

### Security

None found. No HTML injection, URL input, fetches; persisted data is validated `best` stars only.

### Other issues noticed

- No `@container ng (max-height: 520px)` block in `styles/rainbow-words.css` (word-lesson,
  word-builder, our-world and try-it have one; sticker-studio does not either); worth checking FILL
  (picture + sentence + options) on a 568 × 320 phone. Not verified on a device.
