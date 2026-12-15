# First Words (word-lesson kit) — developer notes

> Folder: `src/playlab/shared/kits/word-lesson/` · Root: `series.tsx` (`WordsAnimalsGame` … `WordsBodyGame`, each made by `makeWordsGame`) → `components/WordLesson.tsx` (`export function WordLessonShell`, `makeLesson`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> This kit runs inside the NgShell kit: see `../../ng/game-dev/README.md` for `NgShell`, `NgStage`, `createModuleStore`, `useRoundCelebration`, the break card and the star card.

## 1. What the child does

**My First Words** is a vocabulary kit for three- and four-year-olds. It has no game folder;
it serves five Library **series cards**, one per lesson. Each card is a one-module NgShell game
(`guided`, `single`): a title screen with one big Play card over the lesson's room, the pages,
a break card between sets, and the star card.

Every lesson is played **three words at a time** (`Lesson.sets`, three sets of three words), and
each set is the same **9 pages** (`SET_ROUNDS = 9`) so the child learns the routine:

| Page in set (`round % 9`) | Component         | What the child does                                                                                                                                                          |
| ------------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 MEET                    | `MeetPage`        | Three picture cards drop in one by one as each is named, then "Tap each one!". Tapping a card says the word and bounces it; the page is won when all three have been tapped. |
| 1–3 FIND                  | `ChoicePage`      | Three cards, "Where is the cat?" — tap it. Each of the set's words is asked once, the cards in a new order each time.                                                        |
| 4 PEEKABOO                | `ChoicePage peek` | Three hiding spots (hay bale, crate, cushion, bush or pillow by room), a corner of each thing peeking out: "Peekaboo! Where is the duck?" — tap the spot; it opens.          |
| 5 PUT IT AWAY             | `PutPage`         | Two pictures and the room's container: "Put the cow in the barn!" — drag the named one in.                                                                                   |
| 6–8 PUZZLE                | `PuzzlePage`      | "Put the four pieces together!" — each word's picture cut in four; drag every quarter onto its place on a faint guide picture.                                               |

Right answer: star pop, the word is said, confetti from the element, the round cheer, next page.
Wrong answer (never punishing): the card wiggles, "Try again!" and the ask again; after one miss
the right card glows (`is-hint`), after two it also pulses (`is-pulse`). On the puzzle a piece
dropped on the wrong place slides home with "Try again!". Nothing is crossed out in this kit.

A run is `3 sets × 9 = 27` pages (`lessonRounds(lesson)`); the shell's break card (Continue /
Back) shows after page 9 and page 18 (`breakEvery={SET_ROUNDS}`). The star card gives 3 stars
for no misses, 2 for 1–3 misses, 1 otherwise (`starsFor`, NgShell kit).

### The five series cards

| Card id         | Title (games.ts)           | Export in `series.tsx`                  | Lesson file                | `scene` (room) | Container (`putIn`)         | Sets                                                      |
| --------------- | -------------------------- | --------------------------------------- | -------------------------- | -------------- | --------------------------- | --------------------------------------------------------- |
| `words-animals` | First Words: Animals       | `WordsAnimalsGame` / `WordsAnimalsIcon` | `lessons/words-animals.ts` | `barn`         | barn (`fw-in-barn`)         | cow duck dog · hen cat goat · rabbit frog fish            |
| `words-food`    | First Words: Food          | `WordsFoodGame` / `WordsFoodIcon`       | `lessons/words-food.ts`    | `kitchen`      | basket (`fw-in-basket`)     | apple banana cake · milk egg grapes · pizza cheese orange |
| `words-home`    | First Words: At Home       | `WordsHomeGame` / `WordsHomeIcon`       | `lessons/words-home.ts`    | `living`       | cupboard (`fw-in-cupboard`) | bed chair cup · clock door key · spoon bowl lamp          |
| `words-out`     | First Words: Out and About | `WordsOutGame` / `WordsOutIcon`         | `lessons/words-out.ts`     | `park`         | red wagon (`fw-in-wagon`)   | car tree ball · sun bus kite · flower train bike          |
| `words-body`    | First Words: Clothes       | `WordsBodyGame` / `WordsBodyIcon`       | `lessons/words-body.ts`    | `bedroom`      | wardrobe (`fw-in-wardrobe`) | hat shoe jacket · watch cap shirt · tie crown ring        |

Each card is wired the same way: `makeWordsGame(LESSON_X, "<id>-progress")` builds the store and
the component; the icon is `<LessonIcon sky floor edge words={[w1, w2]} />`.

### What this kit gives other kits

Two pieces of this kit are imported by **eleven other kits** between them, so a change here
changes them too:

| Export                                                     | File                            | Imported by                                                                                                                          |
| ---------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `usePageHand` (the teaching hand on the PlayLab idle rule) | `components/usePage.ts:131`     | `word-builder`, `rainbow-words`, `our-world`, `sticker-studio`, `tot-kit`, `make-it`, `peek-a-boo`                                   |
| `LessonWorld` (the five rooms)                             | `components/LessonWorld.tsx:19` | `our-world` (park), `try-it` (park), `sticker-studio` (barn, park), `big-small`, `feed-me`, `goes-together`, `make-it`, `peek-a-boo` |

## 2. How it is wired into the portal

| Where                                                                         | What                                                                                                                                                                                                   |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/constants/games.ts:603-647`                                              | Five cards `words-animals`, `words-food`, `words-home`, `words-out`, `words-body`; `category: "literacy"`; none hidden. Titles are typed here and again in each `lessons/words-*.ts` (`LESSON.title`). |
| `src/constants/gameLessons.ts`                                                | not split (no entry)                                                                                                                                                                                   |
| `src/constants/shelfTitles.ts:85-88`                                          | "First Words" title (literacy) lists the five ids — but `ContentLibraryAdmin.tsx:781` filters this title out of `LESSON_SERIES` because the section is already made from `GAME_SERIES`                 |
| `src/features/super-admin/library/ContentLibraryAdmin.tsx:587-591`            | `GAME_SERIES` "First Words" section (literacy), the five ids in order                                                                                                                                  |
| `src/features/super-admin/library/GamePlayer.tsx:167-181`                     | `"words-animals"` → `@shared/kits/word-lesson/series` `.WordsAnimalsGame` (and Food/Home/Out/Body the same way)                                                                                        |
| `src/playlab/shared/constants/howToPlay.ts:776-780`                           | Same two lines for all five: "Look and listen to each word." / "Tap or drag the one I say."                                                                                                            |
| `howToPlay.ts:981-985`                                                        | All five in `GATED_GAMES` (NgHome's Play button opens the card). Not in `LESSON_HOME_GAMES` (not split).                                                                                               |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:53-59, 220-224`       | `WordsAnimalsIcon` … `WordsBodyIcon` imported from `series.tsx`                                                                                                                                        |
| `src/playlab/playlab.css:73`                                                  | `@import "./shared/kits/word-lesson/styles/word-lesson.css";`                                                                                                                                          |
| `public/audio/first-words/`                                                   | 21 MP3s (kit lines, per-lesson welcome/mode/container lines)                                                                                                                                           |
| `public/games/fluent3d/` (via `fluentSrc`), animal photos (via `animalPhoto`) | the pictures; nothing under `public/games/words-*`                                                                                                                                                     |

## 3. File map

| File                                            | Purpose                                                                                                                                                                                |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `series.tsx`                                    | The five cards: `makeWordsGame(lesson, storeKey)` (store + kit + component) and each card's `*Icon`.                                                                                   |
| `components/WordLesson.tsx`                     | `makeLesson(lesson)` → `LessonKit` (`rounds.learn`, `Mini`, `world`); `WordLessonShell` (NgShell props); `LessonIcon` (Library card picture, inline SVG).                              |
| `components/Pages.tsx` (**933 lines**)          | Every page: `Frame`, `Card`, `MeetPage`, `ChoicePage` + `Spot`, `ShadowPage`, `PutPage`, `PuzzlePage` + `Quarter` + `TRAYS`, `SetPage`, `LessonPage` (router).                         |
| `components/usePage.ts`                         | `usePage` (stage/board refs, celebration, intro, `act`, `miss`, `ready`), `usePageHand` (teaching hand; used by 7 other kits), `wordText`.                                             |
| `components/LessonWorld.tsx` (281)              | `LessonWorld` — the five rooms as one full-bleed SVG each (`Barn`, `Kitchen`, `Living`, `Park`, `Bedroom`).                                                                            |
| `components/LessonArt.tsx` (212)                | `WlPic` (the `<img>`), `BoxBack` / `BoxFront` (page 6 containers, two layers), `Cover` (page 5 hiding spots).                                                                          |
| `constants/lesson.ts` (204)                     | The data shape (`Lesson`, `SceneId`), `SET_ROUNDS`, `LESSON_ROUNDS`, `lessonRounds`, `setPages`, clip ids, `picOf` / `shapeOf` / `sayOf`, `lessonWords`, `answerSlots`, `checkLesson`. |
| `lessons/words-{animals,food,home,out,body}.ts` | One `LESSON` each + `checkRounds()` (calls `checkLesson`).                                                                                                                             |
| `styles/word-lesson.css` (600)                  | All `wl-` rules.                                                                                                                                                                       |
| `NEW-CLIPS.json`                                | Notes: the six kit lines (`fw-meet` … `fw-done`). Nothing reads it.                                                                                                                    |
| `cards/<id>.how-to-play.json` (×5)              | Notes: the How to Play lines (the live copy is `howToPlay.ts`).                                                                                                                        |
| `cards/<id>.new-clips.json` (×5)                | Notes: each lesson's `fw-<x>-welcome`, `fw-<x>-mode`, `fw-in-<container>`. All recorded.                                                                                               |

## 4. Architecture

### 4.1 Screen flow

The screen machine is NgShell's (store field `screen`), not this kit's:

```
home (NgHome, single: title + one Play card with Mini)
  │ Play → How to Play card (GATED) → store.start("learn")
  ▼
play: round 0..26 ──► every 9th round (9, 18): break card (NgShell `paused`, NgCheckpoint)
  │                     Continue → next page · Back → home
  ▼ advance() at round 27
complete (NgComplete: stars, Play again → restart(), Back → home)
```

`useGameSession` buckets are NgShell's: `step` = `"menu"` on home, `"play"` otherwise;
`onHistoryPop` = `handlePop` (back to play/complete if a run is live, else home); `onEnter` =
`toHome`; `silentScreen: "home"`. Each page is mounted under the key `${module}-${round}`, so
every page starts with fresh state.

Inside a round, `LessonPage` (Pages.tsx:912) picks the page: with `lesson.sets` (all five lessons)
it hands off to `SetPage` (Pages.tsx:881), which picks by `round % SET_ROUNDS` and builds the set's
pages from `sets[Math.floor(round / SET_ROUNDS) % sets.length]`.

### 4.2 State

Store: `createModuleStore(storeKey, LESSON_MODULES, lessonRounds(lesson))` in `series.tsx:20`
(NgShell kit, `shared/kits/ng/store/createModuleStore.ts`).

| Field / action                                                         | Meaning                                                                       |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `screen`                                                               | `"home" \| "play" \| "complete"`                                              |
| `module`                                                               | `"learn"` or `null`                                                           |
| `round`                                                                | 0–27                                                                          |
| `misses`                                                               | wrong taps/drops this run (star count)                                        |
| `best`                                                                 | best stars per module — the only persisted field                              |
| `setScreen`, `toHome`, `start`, `advance`, `miss`, `restart`, `record` | NgShell's actions; `advance` and `miss` do nothing unless `screen === "play"` |

`persist` name = `words-animals-progress`, `words-food-progress`, `words-home-progress`,
`words-out-progress`, `words-body-progress` (no `version`). `partialize` keeps `{ best }` only;
`merge` runs `numberMap(asRecord(persisted)?.best, ["learn"], 1, 3)`, so a bad save is dropped.

Local state that matters:

- NgShell: `paused` (break card up).
- `usePage`: `ready` (the hand may come), `misses` (this page's), `acted` ref (a move skips the intro).
- `MeetPage`: `shown` (cards dropped in so far), `tapped[3]`, `bounce[3]`.
- `ChoicePage`: `found`, `wiggle[]`. `ShadowPage`: `placed`, `wiggle`. `PutPage`: `placed`, `wiggle[2]`.
- `PuzzlePage`: `placed[4]` + `placedRef` (the ref is read inside the drop handler so two fast drops
  never lose one).

### 4.3 Data model

`Lesson` (constants/lesson.ts:41): `id`, `title`, `scene: SceneId`, `voice: GameVoice`,
`module: ModuleInfo<"learn">`, `putIn` (clip id), `meet: Trio`, `where2`, `where3`, `shadow`,
`peek`, `put`, and optional `sets: Trio[]`.

- **Set lessons** (all five today): only `sets` is played. `setPages([a, b, c])` (lesson.ts:89)
  derives everything — never stored twice:
  - `meet: [a, b, c]`
  - `finds: [{[b,c,a] → a}, {[c,a,b] → c}, {[a,b,c] → b}]` (each word once, answer in a new place)
  - `peek: { spots: [c, a, b], target: b }`, `put: { options: [c, b], target: c }`
  - `puzzles: [a, b, c]`
- **Six-page lessons** (no `sets`): `meet`, `where2`, `where3`, `shadow`, `peek`, `put` played in
  that order (`LESSON_ROUNDS = 6`, `LessonPage` switch). No lesson uses this path today, but every
  lesson file must still fill those fields (the type requires them and `checkLesson` checks them).
- Pictures: `picOf(w)` = animal photo (`animalPhoto`, `shared/art/PictureArt.tsx`) else Fluent 3D
  (`fluentSrc`, `shared/constants/fluent3d.ts`). `shapeOf(w)` = Fluent only (the shadow page needs a
  cut-out). Sound: `sayOf(w)` = `wordClip(w)` (`shared/audio/wordClips.ts`), `""` if none.
- Puzzle tray order: `TRAYS` (Pages.tsx:720), picked by `round % 3`, never in solved order.
- **Self-check:** `checkLesson(l)` (lesson.ts:161) — every word has a Fluent picture and a word clip,
  at least six words, no picture twice on a page, every page's answer on the page and not always in
  one place, five different words asked, module id `learn`; for sets: no word in two sets, each
  set asks each word once in three different places, peek/put have answers. Each lesson file exports
  `checkRounds = () => checkLesson(LESSON)`. **Nothing in the repo calls these today, so the check
  must be run by hand** (e.g. a throwaway script or a test that imports the five `checkRounds`).

### 4.4 Component tree

```
WordsAnimalsGame (series.tsx, from makeWordsGame)
└─ WordLessonShell {lesson, store, kit}           div.apa-game.wl-game.wl-game--<scene>
   └─ NgShell {title, guided, single, roundCount=27, breakEvery=9, voice, store,
               modules=[lesson.module], rounds={learn: Round}, Mini, world=<LessonWorld/>}
      ├─ NgHome (Mini = two meet cards, WlPic)
      ├─ NgCheckpoint (break card)
      ├─ Round = makeLesson(lesson).Round → LessonPage {lesson, ...RoundProps}
      │  └─ SetPage {sets} → MeetPage | ChoicePage (Card | Spot+Cover) | PutPage (BoxBack/BoxFront)
      │                      | PuzzlePage (Quarter) ; (ShadowPage only on the six-page path)
      │     └─ Frame {page, lesson, rp, stageRef, boardRef, solved, say, cheers, hand, ghost}
      │        └─ RoundCountContext(SET_ROUNDS) › NgStage {playClass="wl-play wl-play--<page>",
      │              world=<LessonWorld/>, round=round % 9, overlay=cheers+ghost+TeachingHand}
      │              └─ div.wl-board.wl-board--<page> › page content
      └─ NgComplete (star card)
```

`makeLesson` is called once per card at module level so `Round` and `Mini` keep the same identity.

### 4.5 Shared code used

| Shared piece                                                                                                                 | Used for                                                                                        |
| ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| NgShell kit: `NgShell`, `NgStage`, `createModuleStore`, `RoundProps`, `RoundCountContext`, `useRoundCelebration`, `centreIn` | shell, stage chrome, store, round cheer, hand coordinates                                       |
| `useDragDrop` (`@shared/hooks/useDragDrop`)                                                                                  | Shadow, Put and Puzzle drags (`slopPx` 24 / 30 / 24); ghost is `.pl-drag-ghost` + `.ng-carried` |
| `slideBack` (`@shared/utils/slideBack`)                                                                                      | a missed or dropped-nowhere piece glides home                                                   |
| `useIdleHand` (`@shared/hooks/useIdleHand`) + `TeachingHand`                                                                 | inside `usePageHand`; first hint at once, later ones after 10 s                                 |
| `@shared/audio/voice` (`playClip`, `playSequence`, `playSequenceChecked`, `stopVoice`, `clipText`)                           | every line                                                                                      |
| `@shared/audio/sfx` (`playStarPop`, `playPickUpSound`, `playIncorrectSound`)                                                 | taps, pick-ups, misses                                                                          |
| `fluentSrc`, `animalPhoto`, `wordClip`                                                                                       | pictures and word clips                                                                         |
| `distinct`, `GameVoice`, `ModuleInfo` (`shared/kits/ng/constants/kit.ts`)                                                    | types and the self-check                                                                        |
| `GameLesson`                                                                                                                 | not used directly (NgShell calls `useGameLesson()`; these cards are not split)                  |

## 5. Round lifecycle

1. **Mount.** NgShell mounts the page (`key = learn-<round>`). Round 0 is wrapped in
   `FirstPlayHand` (guided). `usePage` (usePage.ts:34) creates the stage/board refs, the `cast`
   (the page's pictures, for the cheer), and `useRoundCelebration({ cheerSeed: round + SCENE_SEED[scene] })`.
2. **Intro.** After `INTRO_MS = 400` the page's opening plays with `playSequenceChecked(intro, 250, onIntroPart)`;
   `ready` turns on when it ends. On round 0 `ready` is forced after `ARM_CAP_MS = 900` so the first
   hint shows almost at once. If the child moves first, `act()` stops the voice and the opening is skipped.
   - MEET intro: the three word clips then `fw-meet`; `onIntroPart` drops each card in as its name
     starts; a 3800 ms fallback shows all three even if clips are slow (Pages.tsx:165).
   - FIND: `fw-where` + word. PEEK: `fw-peek` + word. PUT: `fw-put` + word + `putIn`.
     PUZZLE: `jigsaw-pieces-4`. SHADOW: word + `fw-shadow`.
3. **Hint hand.** `usePageHand({ armed, resetKey, misses, round, stageRef, from, to })` →
   `useIdleHand(armed, "<resetKey>#<misses>")`; when idle it measures `from`/`to` with `centreIn`
   on a 0 ms timer (and on resize) and returns a `HandPath` for `TeachingHand`. It says
   "Watch carefully!" (`instr-watch-carefully`) except on round 0 and after a second miss.
   `armed` is `ready && !solved` (+ `dragging === null` on drag pages, + the next card is shown on MEET).
4. **Input.** Taps: `motion.button` `onClick`. Drags: `onPointerDown` → `useDragDrop.start`; a drop
   with `info.moved === false` is a tap (says the word). Every input first checks `p.isSolved()` and
   calls `p.act()`.
5. **Right.** `playStarPop()`, the word clip, `p.burst(el)` (confetti), `p.finish(el)`.
   `finish` (NgKit `useRoundCelebration`): the cheer layer and star stamp on the next frame,
   `playCorrectSound()` + spoken cheer (`cheerFor(seed)`) at 350 ms, and `onDone()` only when both
   `ROUND_MS = 2800` and the cheer clip have finished.
6. **Wrong.** `p.miss()`: page `misses + 1`, `playIncorrectSound()`, `onMiss()` (store `misses + 1`);
   wiggle; `playSequence([instr-try-again, ask, word], 200)`; hint classes from page misses.
7. **Advance.** `onDone` = NgShell `roundDone` → `store.advance()`; if the next round is a multiple
   of 9 and not the last, the break card shows (`paused`).
8. **End.** `advance()` at round 27 sets `screen: "complete"`; NgComplete computes stars from
   `misses` and calls `record("learn", stars)`; only `best` is saved.

## 6. Lessons (split games only)

Not applicable — none of the five cards is in `gameLessons.ts`. (NgShell still calls
`useGameLesson()`; it returns nothing for these ids, so the shell behaves as a plain `single` game.)

## 7. Audio

| Clip                                                                              | Where                                                                  | Text                                                                                                                    |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `fw-meet`, `fw-where`, `fw-shadow`, `fw-peek`, `fw-put`, `fw-done`                | `public/audio/first-words/`, kit `NEW-CLIPS.json`                      | "Tap each one!", "Where is the", "Put it on its shadow!", "Peekaboo! Where is the", "Put the", "You learned new words!" |
| `fw-<x>-welcome`, `fw-<x>-mode` (x = `animals`, `food`, `home`, `out`, `clothes`) | same folder, `cards/<id>.new-clips.json`                               | NgHome welcome and the Play card's line                                                                                 |
| `fw-in-barn`, `fw-in-basket`, `fw-in-cupboard`, `fw-in-wagon`, `fw-in-wardrobe`   | same folder                                                            | the `putIn` tail ("in the barn!")                                                                                       |
| `instr-try-again`, `instr-watch-carefully`                                        | `public/audio/instructions/`                                           | shared                                                                                                                  |
| `jigsaw-pieces-4`                                                                 | `public/audio/jigsaw/`                                                 | "Put the four pieces together!" (Jigsaw Fun's line)                                                                     |
| word clips                                                                        | via `wordClip(w)` (`name-*`, `treat-word-*`, `blend-word-*`, `word-*`) | every lesson word; all 45 present                                                                                       |

All 21 `fw-*` ids are in `shared/audio/manifest.json` and on disk; no clip is still unrecorded.
Screen text comes from `clipText` (the guide bar line is built from `clipText(ask)` + `wordText(word)`,
where `wordText` = `clipText(sayOf(w)) || w`). Praise: `cheerFor` inside `useRoundCelebration`.
SFX: `playStarPop`, `playPickUpSound`, `playIncorrectSound`, `playCorrectSound`. Music: NgShell's
`useGameSession`. `fw-shadow` is recorded but never heard (see section 11).

## 8. Styling and layout

- File: `styles/word-lesson.css`, prefix `wl-` (unique: only this file defines `.wl-*`). Shell
  pieces are `ng-` / `pl-`; the wrapper `apa-game` (`shared/kits/ng/styles/sum-parts.css:12`) hides
  the teacher.
- Colours per lesson from the wrapper `.wl-game--<scene>`: `--wl-edge`, `--wl-glow` (css:9-29).
- Units: the NgShell `ng` container's `cqh`/`cqw`. Card size `--wl-card` per page class
  (`.wl-play`, `.wl-play--where2`, `--shadow`, `--put`, `--peek`), puzzle size `--wl-puz`
  (`min(58cqh, 34cqw)`).
- `@container ng (max-height: 520px)` (css:536) — sideways phone sizes;
  `@container ng (orientation: portrait)` (css:553) — the board stacks in a column, the puzzle tray
  becomes a 4-column row, the put page puts the container on top (`column-reverse`).
- Z-order: on page 6, `.wl-box-item` (z 1) sits between `BoxBack` and `.wl-box-front` (z 2) so a
  thing put away looks inside the basket/wagon.
- Animations: `wl-glow`, `wl-pulse`, `wl-wiggle`, `wl-bounce` keyframes (transform / box-shadow);
  `.wl-pic--dark` uses `filter: brightness(0)` but only on static shadows.
- Photos (`.jpg` src) get `.wl-pic--photo` (`object-fit: contain`, rounded) and the card gets padding
  via `.wl-card:has(.wl-pic--photo)`.

## 9. How to extend

**Change a lesson's words.** Edit `sets` in `lessons/words-<x>.ts`. Every new word needs a Fluent
picture (`FLUENT_PICTURE` in `shared/constants/fluent3d.ts`) and a recorded clip in
`shared/audio/wordClips.ts`; for an animal, a photo in `ANIMAL_PHOTO` (`shared/art/PictureArt.tsx`) is
used instead. Then run that file's `checkRounds()` by hand — nothing runs it for you. The
six-page fields (`where2` … `put`) must also stay valid because `checkLesson` checks them.

**Add a set.** Append a fourth `Trio` to `sets`. `lessonRounds` grows to 36 by itself and the shell
and store both read it; a third break card appears.

**Add a First Words card (new lesson).**

1. `lessons/words-<x>.ts` with a `LESSON` (copy one) and `checkRounds`.
2. A new room only if needed: add the id to `SceneId` (lesson.ts:36), a scene function in
   `LessonWorld.tsx`, the scene's branch in `BoxBack` / `BoxFront` / `Cover` (LessonArt.tsx), a
   `SCENE_SEED` entry (usePage.ts:19), and CSS `.wl-game--<scene>`, `.wl-world--<scene>`,
   `.wl-box--<scene> .wl-box-item`.
3. Record `fw-<x>-welcome`, `fw-<x>-mode`, `fw-in-<container>`: add them to
   `shared/audio/manifest.json` and `public/audio/first-words/`; note them in
   `cards/<id>.new-clips.json`.
4. Two lines in `series.tsx`: `export const WordsXGame = makeWordsGame(LESSON_X, "words-x-progress")`
   and `export const WordsXIcon = () => <LessonIcon … />`.
5. Wire it: `games.ts` card, `GamePlayer.tsx` loader, `GameSceneIcons.tsx` icon,
   `howToPlay.ts` (`HOW_TO_PLAY` lines + `GATED_GAMES`), `cards/<id>.how-to-play.json`, the
   "First Words" ids in `ContentLibraryAdmin.tsx` `GAME_SERIES` and in `shelfTitles.ts`.

**Change the set's page order.** `setPages` (the derived data), the `step` switch in `SetPage`
(Pages.tsx:898-907), `SET_ROUNDS`, and the set checks in `checkLesson` must move together.

**Change timings.** `INTRO_MS`, `ARM_CAP_MS` (usePage.ts), the 3800 ms MEET fallback and `ENTER`
spring (Pages.tsx). `ROUND_MS`, the cheer and the 10 s hint delay are shared (NgKit, `useIdleHand`) —
changing them changes every NgShell game.

**Change the teaching hand or a room.** `usePageHand` (7 other kits) and `LessonWorld` (8 other
kits) are listed in section 1; check them all.

Keep in sync: lesson words ↔ `fluent3d.ts` / `wordClips.ts`; `LESSON.title` ↔ `games.ts` title;
store key ↔ card id (renaming loses saved stars); how-to-play lines in `howToPlay.ts` ↔ `cards/*.json`.

## 10. Gotchas

- **The six-page path is not played.** All five lessons have `sets`, so `LessonPage`'s switch,
  `ShadowPage`, `shapeOf` and `fw-shadow` never run; editing `where2`/`where3`/`shadow` changes nothing
  on screen.
- **`words-body` is the Clothes lesson** (title "First Words: Clothes", clips `fw-clothes-*`). The id
  stayed for saved progress.
- **Stars per set, not per run.** `Frame` wraps the stage in `RoundCountContext` = `SET_ROUNDS` and
  passes `round % SET_ROUNDS`, so the trail shows 9 stars that refill each set. Other NgShell kits show
  the whole run.
- **`roundCount` and the store's `rounds` must match.** Both come from `lessonRounds(lesson)`
  (series.tsx:20 and WordLesson.tsx:72); `advance()` uses the store's number to reach `complete`.
- **Shadows need cut-outs.** The shadow page uses `shapeOf` (Fluent PNG) because a photo with
  `brightness(0)` is a black square.
- **`usePageHand`'s `from`/`to` must be stable callbacks** (`useCallback`), or the measuring effect
  re-runs every render.
- **A tap during the opening is a real move**: it stops the voice and the opening is skipped
  (`acted` ref), on purpose.
- **Library cards load the whole kit.** `GameSceneIcons.tsx` imports `series.tsx`, whose module body
  calls `makeWordsGame` → `createModuleStore` for every card (see section 11).

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/word-lesson/lessons/words-animals.ts:38` — `checkRounds()`
- `src/playlab/shared/kits/word-lesson/lessons/words-body.ts:38` — `checkRounds()`
- `src/playlab/shared/kits/word-lesson/lessons/words-food.ts:38` — `checkRounds()`
- `src/playlab/shared/kits/word-lesson/lessons/words-home.ts:38` — `checkRounds()`
- `src/playlab/shared/kits/word-lesson/lessons/words-out.ts:38` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `Pages.tsx:146 MeetPage`, `Pages.tsx:251 ChoicePage`, `Pages.tsx:407 ShadowPage`, `Pages.tsx:561 PutPage`, `Pages.tsx:739 PuzzlePage`, `WordLesson.tsx:18 LessonKit`, `lesson.ts:32 LESSON_ROUNDS`, `lesson.ts:38 Pair`, `lesson.ts:39 Trio`, `lesson.ts:79 SetPages`, `lesson.ts:129 lessonWords`, `lesson.ts:145 answerSlots`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (11 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- 10 lines, 3 copies: `src/playlab/shared/hooks/useHandAt.ts:25-34` · `src/playlab/shared/hooks/useQuietHand.ts:22-31` · `src/playlab/shared/kits/word-lesson/components/usePage.ts:151-162`
- 10 lines, 2 copies: `src/playlab/shared/hooks/useQuietHand.ts:23-33` · `src/playlab/shared/kits/word-lesson/components/usePage.ts:154-164`

<!-- /AUTO:DEAD-CODE -->

- `components/Pages.tsx:912-933` (`LessonPage` switch), `Pages.tsx:403-555` (`ShadowPage`),
  `constants/lesson.ts:124` (`shapeOf`), `lesson.ts:109` (`SHADOW` / `fw-shadow`), `lesson.ts:32`
  (`LESSON_ROUNDS`) — only reached by a lesson without `sets`; all five lessons have `sets`, so this
  is unreachable today. The required `where2`, `where3`, `shadow` fields in every `lessons/words-*.ts`
  (and `peek`/`put`, which `SetPage` overrides) are data nobody plays. CSS for it: `.wl-play--where2`
  (css:82, 541, 578 — set pages are `where3`), `.wl-shadow*` (css:194, 199, 263-288), `.wl-targets`,
  `.wl-home` (css:102-116).
  Fix: decide whether the six-page lesson is still wanted; if not, make `sets` required and delete the
  path, its fields, its checks and its CSS; if yes, add one lesson that uses it.
- `checkRounds` (`lessons/words-*.ts:38`, ×5) and `checkLesson` (`constants/lesson.ts:161`) have no
  caller in the repo, so the data is never actually checked; run it from a shared check script or a test.
- `constants/lesson.ts:118` — a stale JSDoc line left above the real `picOf` comment.
- `components/WordLesson.tsx:55` — comment says "six pages"; a run is 27 pages in three sets.

### Duplication

- `usePage` (`components/usePage.ts:34-122`) re-implements `usePlayPage`
  (`shared/kits/ng/components/usePlayPage.ts:23`): same intro timer, `act`, `miss`, `ready`. It adds
  `boardRef`, `onIntroPart`, the round-one `ARM_CAP_MS` and a scene cheer seed, but lacks
  `usePlayPage`'s stop-the-voice-if-unmounted-mid-intro guard. Fix: add the extras as options to
  `usePlayPage` and use it here.
- `usePageHand` (`usePage.ts:131`) and shape-lesson's `usePageHand` (`shared/kits/shape-lesson/components/lessonKit.ts:76`)
  have the same signature and rule; shape-lesson's is built on the shared `useQuietHand`, this one
  re-measures on a timer. Seven other kits import this one from `word-lesson`. Fix: move one version to
  `shared/hooks/` (or the NgShell kit) and import it everywhere.
- The hint ladder `misses >= 2 ? "is-hint is-pulse" : misses >= 1 ? "is-hint" : ""` is written three
  times (`Pages.tsx:295-302`, `500-507`, `653-660`). Fix: one `hintClass(misses, isAnswer)` helper.
- `Frame` (`Pages.tsx:46`) is the same NgStage wrapper as `WbdRounds.tsx:58`, `RbwRounds.tsx:55`,
  `OwdRounds.tsx:67` and the inline one in `StkRounds.tsx:185`; `ENTER` spring is copied in the same
  five files. Fix: one `PageFrame` + `ENTER` in the NgShell kit.
- `LessonIcon` (`WordLesson.tsx:90`) re-implements the `Diorama` wrapper from
  `shared/components/icons/IconParts.tsx:13`, and `OurWorldIcon` (`our-world/components/OurWorldShell.tsx:74`)
  is the same two-tilted-cards drawing.

### Oversized / mixed responsibilities

- `components/Pages.tsx` is 933 lines with six page components; `PutPage` (~155 lines), `ShadowPage`
  (~150), `PuzzlePage` (~140) each mix drag rules, hint logic, audio and JSX. Fix: one file per page
  (`MeetPage.tsx`, `ChoicePage.tsx` + `Spot`, `PutPage.tsx`, `PuzzlePage.tsx`), `Frame`/`Card` in a
  small `pageParts.tsx`, the router in `LessonPage.tsx`.
- `usePageHand` and `LessonWorld` live in this kit but are de facto shared (eleven other kits use
  one or both). Fix: move
  them to `shared/hooks/` and `shared/worlds/`.
- `series.tsx` mixes the card pictures with the games: `GameSceneIcons.tsx` imports it for the icons,
  and its module body runs `makeWordsGame` → `createModuleStore` (a zustand `persist` store that reads
  `localStorage`) for all five cards whenever a Library page loads, and pulls NgShell and all pages
  into that bundle. Fix: put the `*Icon` exports in their own `icons.tsx` with no game imports, and
  import that from `GameSceneIcons`.

### Security

None found. No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, URL input, fetches or `window.open`.
Persisted data is only `best` stars, validated in the store's `merge` (`numberMap`, 1–3, `["learn"]`).

### Other issues noticed

None beyond the above.
