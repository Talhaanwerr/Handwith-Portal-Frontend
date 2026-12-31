# Word Builder (word-builder kit) — developer notes

> Folder: `src/playlab/shared/kits/word-builder/` · Root: `series.tsx` (`WordBuilderAGame` … `WordBuilderUGame`) → `components/WordBuilderShell.tsx` (`export function makeWordBuilder`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> This kit runs inside the NgShell kit: see `../../ng/game-dev/README.md` (`NgShell`, `NgStage`,
> `createModuleStore`, `usePlayPage`, `useRoundCelebration`, break and star cards). It borrows
> `usePageHand` from the First Words kit: `../../word-lesson/game-dev/README.md`.

## 1. What the child does

Five short-vowel CVC lessons, one Library **series card** per vowel. A lesson teaches three
three-letter words; each word goes through the same three pages, then a review brings each word
back once, asked a new way.

| Page           | Component     | What the child does                                                                                                                                                                                                                                                                                                             |
| -------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HEAR IT        | `HearPage`    | The word's picture and the word on three letter tiles: tap each tile to hear its **sound** (it lights up). After the third new tile the game says the word, then sounds the whole word out twice more (`ECHOES = 2`), each tile lifting as its sound is said; then the page is won. No wrong answer on this page.               |
| BUILD IT       | `BuildPage`   | The picture, three empty places and four letters (the word's three + one consonant that does not belong): drag each letter into its place. A right letter says its sound; the last says the word. A wrong letter, or a right letter on the wrong place, slides home with "Try again!"; after a miss the next empty place glows. |
| WHAT'S MISSING | `MissingPage` | The word with one letter replaced by "?" and three letters to choose from: tap the one that fits. Wrong: wiggle, "Try again!" + the question; after two misses the right letter pulses.                                                                                                                                         |

Run order (`pageOf`, `constants/rounds.ts:101`): rounds 0–8 = word 1 hear/build/missing, word 2,
word 3; rounds 9–11 = review: build word 3, missing in word 1, build word 2 (`REVIEW`), each with a
new tray / a different missing letter. `ROUNDS = 12`; a break card follows every third round
(`breakEvery={3}`: after rounds 3, 6, 9). Stars: 3 for no misses, 2 for 1–3, 1 otherwise.

### The five series cards

| Card id          | Title                 | Export in `series.tsx`                  | Words (`WORDS`) | Store key                 | Icon                             |
| ---------------- | --------------------- | --------------------------------------- | --------------- | ------------------------- | -------------------------------- |
| `word-builder-a` | Word Builder: a words | `WordBuilderAGame` / `WordBuilderAIcon` | cat hat bag     | `word-builder-a-progress` | `<WordBuilderIcon word="cat" />` |
| `word-builder-e` | Word Builder: e words | `WordBuilderEGame` / `WordBuilderEIcon` | bed hen net     | `word-builder-e-progress` | `word="bed"`                     |
| `word-builder-i` | Word Builder: i words | `WordBuilderIGame` / `WordBuilderIIcon` | pin lip six     | `word-builder-i-progress` | `word="pin"`                     |
| `word-builder-o` | Word Builder: o words | `WordBuilderOGame` / `WordBuilderOIcon` | dog box pot     | `word-builder-o-progress` | `word="dog"`                     |
| `word-builder-u` | Word Builder: u words | `WordBuilderUGame` / `WordBuilderUIcon` | bus cup sun     | `word-builder-u-progress` | `word="bus"`                     |

Each is one line: `makeWordBuilder("<vowel>")`. No other kit imports this one.

## 2. How it is wired into the portal

| Where                                                                   | What                                                                                                                                                               |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/constants/games.ts:648-692`                                        | Five cards `word-builder-a` … `-u`, `category: "literacy"`, shown. The title is also built in code: `` `Word Builder: ${id} words` `` (`WordBuilderShell.tsx:33`). |
| `src/constants/gameLessons.ts`                                          | not split                                                                                                                                                          |
| `src/constants/shelfTitles.ts`                                          | none (not in `SHELF_TITLES`)                                                                                                                                       |
| `src/features/super-admin/library/ContentLibraryAdmin.tsx:592-596`      | `GAME_SERIES` "Word Builder" section (literacy)                                                                                                                    |
| `src/features/super-admin/library/GamePlayer.tsx:182-206`               | `"word-builder-a"` → `@shared/kits/word-builder/series` `.WordBuilderAGame` … `-u`                                                                                 |
| `src/playlab/shared/constants/howToPlay.ts:781-800`                     | Same two lines for all five: "Tap the letters to hear their sounds." / "Then drag the letters to build the word."                                                  |
| `howToPlay.ts:1002-1006`                                                | All five in `GATED_GAMES`; not in `LESSON_HOME_GAMES`                                                                                                              |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:60-66, 225-229` | `WordBuilderAIcon` … `WordBuilderUIcon` from `series.tsx`                                                                                                          |
| `src/playlab/playlab.css:74`                                            | `@import "./shared/kits/word-builder/styles/word-builder.css";`                                                                                                    |
| `public/audio/word-builder/`                                            | 10 MP3s (the kit's lines)                                                                                                                                          |
| `public/audio/phonics/`                                                 | letter sounds (`phonics-<letter>`)                                                                                                                                 |
| pictures                                                                | `WordPicture` (`shared/art/words/WordPicture.tsx`, Word Site's pictures); nothing under `public/games/word-builder*`                                               |

## 3. File map

| File                                           | Purpose                                                                                                                             |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `series.tsx`                                   | The five cards (`makeWordBuilder(v)` + `WordBuilderIcon`).                                                                          |
| `components/WordBuilderShell.tsx`              | `makeWordBuilder(id)` — store, rounds map, the NgShell component.                                                                   |
| `components/WbdRounds.tsx` (**455 lines**)     | `usePage` (wraps `usePlayPage`), `Frame`, `Tile`, `HearPage`, `BuildPage`, `MissingPage`, `makeRound(module)`.                      |
| `components/WbdMini.tsx`                       | `WbdMini` (home card miniature: picture + tiles, vowel coloured), `WordBuilderIcon` (Library card, inline SVG).                     |
| `constants/rounds.ts` (222)                    | `ModuleId`, `MODULES`, `WORDS`, `REVIEW`, `ROUNDS`, `pageOf`, clip ids, `soundOf`, `sayOf`, `trayFor`, `missingFor`, `checkRounds`. |
| `styles/word-builder.css` (248)                | All `wbd-` rules.                                                                                                                   |
| `NEW-CLIPS.json`                               | Notes: the 10 `wbd-*` lines. All recorded. Nothing reads it.                                                                        |
| `cards/word-builder-<v>.how-to-play.json` (×5) | Notes: the How to Play lines (live copy in `howToPlay.ts`).                                                                         |

## 4. Architecture

### 4.1 Screen flow

NgShell's machine (`screen` in the store): `home` (title + one Play card, `single`) → How to Play
card (gated) → `play` rounds 0–11 with a break card (NgShell `paused`) after rounds 3, 6 and 9 →
`complete` (star card). `useGameSession` buckets: `"menu"` on home, `"play"` otherwise; browser
Back from a round returns home. Pages are keyed `${module}-${round}` and remount every round.

### 4.2 State

`createModuleStore("word-builder-<v>-progress", [v], ROUNDS)` (WordBuilderShell.tsx:26), one store
per card. Fields `screen`, `module`, `round`, `misses`, `best`; actions `setScreen`, `toHome`,
`start`, `advance`, `miss`, `restart`, `record` (NgShell kit). `persist` name as above, no
`version`; `partialize` → `{ best }`; `merge` → `numberMap(best, [v], 1, 3)`.

Local state: `HearPage` `heard[3]` + `heardRef`, `saying` (tile lit during the echo; 3 = all),
`echoing` ref; `BuildPage` `filled[3]` + `filledRef`; `MissingPage` `found`, `wiggle[3]`.
`usePlayPage` gives `ready`, `misses`, `act`, `miss`.

### 4.3 Data model

All in `constants/rounds.ts`; everything a page shows is derived from the word.

- `WORDS: Record<ModuleId, [w1, w2, w3]>` — 15 words, three different letters each, vowel in the middle.
- `pageOf(module, round)` → `{ word, wi, step }`. Teaching: `wi = floor(round / 3)`,
  `step = ["hear","build","missing"][round % 3]`. Review (`round >= 9`): `REVIEW[round - 9]`
  = `[2,"build"]`, `[0,"missing"]`, `[1,"build"]`, with `wi = index + 1` so the tray and missing
  letter differ from the first time.
- `trayFor(word, seed)` — the word's letters + one consonant not in the word (the first of
  `m s t p n d g b r l f k` after a seeded `unit()` shuffle), shuffled by `unit()` and rotated
  if the first three spell the word.
- `missingFor(word, wi)` — hides letter `[1, 0, 2][wi % 3]` (middle, first, last); options are the
  right letter + two of the same kind (vowel/consonant) not in the word, the right one placed at
  `(wi * 2 + 1) % 3`.
- `soundOf(letter)` = `phonics-<letter>` (letter **sound**, never its name); `sayOf(word)` =
  `wordClip(word)`.
- **Self-check:** `checkRounds(has = () => true)` (rounds.ts:165) — words distinct across lessons,
  three letters, vowel right, word recorded, letter sounds (only if a real `has` is passed), tray of
  four distinct letters not already spelled, missing options fair and in three different places,
  review pages differ from the first time, `pageOf` maps rounds 0–8 right. **Nothing in the repo
  calls it, so the check must be run by hand today.**

### 4.4 Component tree

```
WordBuilderAGame = makeWordBuilder("a")
└─ WordBuilderLesson                         div.apa-game.wbd-game
   └─ NgShell {title "Word Builder: a words", guided, single, roundCount=12, breakEvery=3,
               voice=VOICE, store, modules=[a], rounds={a: makeRound("a")}, Mini=WbdMini,
               world=<SiteScene calm/>}
      └─ WbdRound (pageOf) → HearPage | BuildPage | MissingPage
         └─ Frame {page, rp, p, say, hand, ghost} → NgStage {playClass "wbd-play wbd-play--<page>",
              world <SiteScene calm/>, overlay = cheer + ghost + TeachingHand}
              └─ div.wbd-board › motion.div.wbd-picture (WordPicture) + div.wbd-side (page content: Tile…)
```

### 4.5 Shared code used

| Shared piece                                                                               | Used for                                                           |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| NgShell kit: `NgShell`, `NgStage`, `createModuleStore`, `usePlayPage`, `RoundProps`        | shell, stage, store, intro + celebration (`cheerSeed = round + 6`) |
| `usePageHand` (`shared/kits/word-lesson/components/usePage.ts`)                            | the teaching hand (idle rule, "Watch carefully!")                  |
| `useDragDrop`, `slideBack`                                                                 | BUILD drags                                                        |
| `SiteScene` (`shared/worlds/SiteScene`) `calm`                                             | the building-site world (home, pages, star card)                   |
| `WordPicture` (`shared/art/words/WordPicture`)                                             | the word's picture (photo for animals)                             |
| `unit` (`shared/utils/hash`)                                                               | deterministic tray / option order                                  |
| `wordClip`, `voice` (`playClip`, `playSequence`, `playSequenceChecked`, `clipText`), `sfx` | audio                                                              |
| `TeachingHand`                                                                             | the hand                                                           |

## 5. Round lifecycle

1. NgShell mounts `WbdRound`; `pageOf` picks the page. Round 0 is wrapped in `FirstPlayHand`.
2. `usePage(props, line)` → `usePlayPage({ round, intro: [line], cast: [WordPicture] })`: after
   400 ms the line plays (`wbd-hear` / `wbd-build` / `wbd-missing`); `ready` when it ends or the child moves.
3. Hand: `usePageHand` armed when `ready && !solved` (+ `dragging === null` on BUILD, + a tile still
   unheard on HEAR). HEAR points at the next unheard tile; BUILD drags from the tray letter for the
   next empty place to that place; MISSING taps the right option.
4. **HEAR:** each tap `act()`, marks `heardRef[i]`, plays `phonics-<l>`. The tap that completes all
   three sets `echoing`, star pop + burst, then `playSequenceChecked([sound(i), word, (s1 s2 s3 word) ×2], 320)`
   with `setSaying` per part; when it ends `finish(row)`. Taps are ignored while echoing.
5. **BUILD:** `onDrop(tile, slot, info)`: not moved → say the letter's sound. Moved onto an empty slot
   whose letter matches → fill, star pop, sound (or `playSequence([sound, word], 450)` + burst +
   `finish` on the last). Anything else → `slideBack`; if it was over a slot: `p.miss()` + "Try again!".
6. **MISSING:** right → `found`, star pop, `playSequence([sound, word], 450)`, burst, `finish`.
   Wrong → wiggle, `miss()`, `playSequence([instr-try-again, wbd-missing], 200)`.
7. `finish` → cheer; after `ROUND_MS` (2800) and the cheer clip, `onDone` → `store.advance()`; break
   card after rounds 3/6/9; `complete` at 12 → stars from store `misses` → `record`.

## 6. Lessons (split games only)

Not applicable — not split; each vowel is its own card instead.

## 7. Audio

| Clip                                       | Where                        | Text                                                                                                        |
| ------------------------------------------ | ---------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `wbd-welcome`, `wbd-done`                  | `public/audio/word-builder/` | "Word Builder!", "You built every word!"                                                                    |
| `wbd-mode-a` … `wbd-mode-u`                | same                         | "Let's build a words!" …                                                                                    |
| `wbd-hear`, `wbd-build`, `wbd-missing`     | same                         | "Tap each letter to hear its sound!", "Build the word!", "Which letter is missing?"                         |
| `phonics-<letter>`                         | `public/audio/phonics/`      | letter sounds; all letters the kit can show (`a b c d e f g h i k l m n o p r s t u x`) are in the manifest |
| word clips                                 | `wordClip()`                 | all 15 words recorded (`name-*`, `word-*`)                                                                  |
| `instr-try-again`, `instr-watch-carefully` | shared                       |                                                                                                             |

No clip is unrecorded. Screen text: `clipText(HEAR/BUILD/MISSING)`; the cheer from `cheerFor`.
SFX: `playStarPop`, `playPickUpSound`, `playIncorrectSound` (via `usePlayPage.miss`), `playCorrectSound`.

## 8. Styling and layout

- `styles/word-builder.css`, prefix `wbd-` (unique). Wrapper `apa-game` hides the teacher.
- Sizes from the `ng` container: `--wbd-tile: min(24cqh, 12cqw)`, `--wbd-pic: min(54cqh, 30cqw)`.
- `@container ng (max-height: 520px)` (css:225): smaller tile/picture; `@container ng (orientation: portrait)`
  (css:236): picture on top, letters below (`flex-direction: column`). There the tile is
  `min(19cqw, 12cqh)` (four tiles and the board's rim fit a 393px phone), the board may use
  the floor down to `bottom: 9cqh` (no teacher stands under it) and is `safe center`, so the
  picture never rises under the instruction bar.
- Tiles: `.wbd-tile` (`.is-heard` glow ring, `.is-saying` lifted, `.is-pulse` keyframe `wbd-pulse`);
  slots `.wbd-slot--drop` (`.is-lit`, `.is-hint`, `.is-filled`), `.wbd-slot--gap` for "?".
- Only `transform` / `box-shadow` animate.

## 9. How to extend

**Change a lesson's words.** Edit `WORDS` in `constants/rounds.ts`. Each word must be three
different letters with the lesson's vowel in the middle, have a `wordClip`, a `WordPicture`, and a
`phonics-<letter>` clip for each letter; the distractor pool is `CONSONANTS`. Update the card's
`description` in `games.ts`, the module `tag` in `MODULES`, and `WbdMini`/icon word in `series.tsx`
if the first word changes. Run `checkRounds(has)` by hand (pass a `has` that looks clips up in
`manifest.json`, or the letter-sound check does nothing).

**Add a review page or change the order.** `REVIEW` (rounds.ts:86) — `ROUNDS` follows. Re-run the
check (review pages must differ from the first time). Consider `breakEvery`.

**Add a vowel card / lesson.** Add the id to `ModuleId` + `MODULE_IDS`, a `MODULES` entry
(`clip: "wbd-mode-<x>"`), `WORDS[x]`; record `wbd-mode-<x>` (manifest + `public/audio/word-builder/`

- `NEW-CLIPS.json`); two lines in `series.tsx`; then wire `games.ts`, `GamePlayer.tsx`,
  `GameSceneIcons.tsx`, `howToPlay.ts` (lines + `GATED_GAMES`), `cards/<id>.how-to-play.json`, and the
  "Word Builder" ids in `ContentLibraryAdmin.tsx` `GAME_SERIES`.

**Timings.** `WORD_MS = 450`, `ECHOES = 2`, `ECHO_GAP_MS = 320`, `ENTER` (WbdRounds.tsx:31-37).

Keep in sync: `WORDS` ↔ word clips ↔ phonics ↔ `games.ts` descriptions ↔ `MODULES.tag`;
`ROUNDS` is passed to both the store and NgShell.

## 10. Gotchas

- **Letters are keys.** Tiles and slots use the letter as React `key` (`WbdRounds.tsx:191, 318, 332, 408, 415, 424`);
  a word with a repeated letter would break rendering. `checkRounds` guards it — run it.
- **Letter sounds, not names.** `soundOf` uses `phonics-*`; never swap in `letters/` clips (GAME_DEV).
- **A right letter on the wrong place is a miss**: BUILD checks `word[slot] === letter`, not just "in the word".
- **The run's star trail shows all 12 rounds** (no `RoundCountContext` override, unlike First Words).
- `HearPage` ignores taps while echoing (`echoing` ref) and only wins when the echo sequence ends,
  even if it was cut short (the `.then` runs on either result).
- The Library page imports `series.tsx`, whose module body creates all five stores (section 11).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/word-builder/constants/rounds.ts:165` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:27 MODULE_IDS`, `rounds.ts:83 Step`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (6 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `components/WbdRounds.tsx:65, 74, 98` — `Frame`'s `pictureRef` prop is never passed by any caller
  (lines 187, 299, 403). Fix: remove the prop.
- `checkRounds` (`constants/rounds.ts:165`) has no caller in the repo, so the data is never actually
  checked; run it from a shared check script or a test. Its `has` defaults to `() => true`, so even
  when run without an argument the letter-sound check passes trivially.

### Duplication

- `Frame` (`WbdRounds.tsx:58`) and `ENTER` (`:31`) are copies of the same NgStage wrapper and spring
  in `word-lesson/components/Pages.tsx:46/43`, `rainbow-words/components/RbwRounds.tsx:55/38`,
  `our-world/components/OwdRounds.tsx:67/50`, `sticker-studio/components/StkRounds.tsx:185/36`. Fix: one
  `PageFrame` + `ENTER` in the NgShell kit.
- `makeWordBuilder` (`WordBuilderShell.tsx:24-48`) is the same factory as `makeRainbowWords`,
  `makeOurWorld`, `makeTryIt`, `makeStickerStudio` (filter `MODULES`, `createModuleStore("<kit>-<id>-progress")`,
  `{[id]: makeRound(id)}`, `<div className="apa-game …"><NgShell guided single …/></div>`). Fix: one
  `makeSingleLesson({ cls, title, modules, id, rounds, voice, Mini, world, roundCount, breakEvery })`
  in the NgShell kit.
- The "play a line, then finish if still mounted" pattern (`live` ref + `playSequenceChecked(...).then`)
  in `HearPage` (`WbdRounds.tsx:133-166`) is repeated in `RbwRounds.tsx:117-138` and `:295-320`.
  `shared/hooks/useAfterVoice.ts` (`thenAfter`) does this but also stops the voice on unmount, which
  may cut the next page's intro during the cross-fade — check before swapping.
- `WordBuilderIcon` (`WbdMini.tsx:29`) re-implements `Diorama` (`shared/components/icons/IconParts.tsx:13`).
- `hand` prop type is written inline (`WbdRounds.tsx:72`) instead of `HandPath` (`shared/hooks/useHandAt.ts`).

### Oversized / mixed responsibilities

- `BuildPage` (`WbdRounds.tsx:219-354`, ~135 lines) mixes drop rules, hint targeting and JSX. Fix: move
  the drop decision into a pure `dropResult(word, tray, filled, tile, slot)` in `constants/rounds.ts`.
- `series.tsx` is imported by `GameSceneIcons.tsx` for the icons, so every Library page runs
  `makeWordBuilder` ×5 (five zustand `persist` stores reading `localStorage`) and bundles NgShell,
  `SiteScene` and the pages. Fix: icons in their own module with no game imports.

### Security

None found. Client-only; no HTML injection, URL input, fetches or storage other than the validated
`best` stars (`numberMap` in the store's `merge`).

### Other issues noticed

None.
